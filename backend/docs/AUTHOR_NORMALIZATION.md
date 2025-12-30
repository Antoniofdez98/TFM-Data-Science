# Sistema de Normalización de Autores

## 📋 Tabla de Contenidos

- [Introducción](#introducción)
- [Problema que Resuelve](#problema-que-resuelve)
- [Arquitectura de la Solución](#arquitectura-de-la-solución)
- [Flujo de Importación](#flujo-de-importación)
- [Flujo de Listado](#flujo-de-listado)
- [Estructura de Datos](#estructura-de-datos)
- [Ventajas del Diseño](#ventajas-del-diseño)
- [Ejemplos de Código](#ejemplos-de-código)

## Introducción

Este documento explica el sistema de **normalización de autores** implementado en la plataforma. El sistema evita la duplicación de datos de autores científicos en la base de datos MongoDB, utilizando un patrón de referencias similar a las bases de datos relacionales.

## Problema que Resuelve

### ❌ Problema Original (Sin Normalización)

Cuando se importan artículos científicos desde Scopus, cada artículo trae sus propios autores. Sin normalización, cada proyecto almacenaría los autores **embedidos** (incrustados) en el documento:

```json
// Proyecto 1
{
  "_id": "proj1",
  "title": "Machine Learning in Healthcare",
  "authors": [
    {
      "scopusAuthorId": "12345",
      "fullName": "John Smith",
      "givenName": "John",
      "surname": "Smith"
    },
    {
      "scopusAuthorId": "67890",
      "fullName": "Mary Johnson"
    }
  ]
}

// Proyecto 2
{
  "_id": "proj2",
  "title": "Deep Learning Applications",
  "authors": [
    {
      "scopusAuthorId": "12345",  // ❌ DUPLICADO!
      "fullName": "John Smith",
      "givenName": "John",
      "surname": "Smith"
    }
  ]
}
```

**Problemas de este enfoque:**

- ❌ **Duplicación de datos**: John Smith se almacena múltiples veces
- ❌ **Inconsistencias**: Si John cambia su nombre, hay que actualizar N documentos
- ❌ **Desperdicio de espacio**: Misma información repetida
- ❌ **Contador de publicaciones inexacto**: Difícil saber cuántos artículos tiene cada autor
- ❌ **Búsquedas ineficientes**: No se puede buscar fácilmente todos los proyectos de un autor

## Arquitectura de la Solución

### ✅ Solución Implementada (Con Normalización)

La solución separa los autores en su propia colección y usa **referencias** (similar a foreign keys en SQL):

```
┌─────────────────────────┐         ┌──────────────────────────┐
│   Collection: projects  │         │   Collection: authors    │
├─────────────────────────┤         ├──────────────────────────┤
│ _id: ObjectId           │         │ _id: ObjectId            │
│ scopusId: "2-s2.0-..."  │         │ scopusAuthorId: "12345"  │
│ title: "ML in Health"   │───┐     │ fullName: "John Smith"   │
│ authorIds: [            │   │     │ publicationCount: 2      │
│   ObjectId("auth1"),    │───┼────>│ ...                      │
│   ObjectId("auth2")     │───┘     └──────────────────────────┘
│ ]                       │
│ keywords: [...]         │
│ ...                     │
└─────────────────────────┘
```

**MongoDB:**

```json
// Collection: projects
{
  "_id": ObjectId("proj1"),
  "scopusId": "2-s2.0-123456",
  "title": "Machine Learning in Healthcare",
  "authorIds": [
    ObjectId("auth1"),  // ✅ Solo referencias!
    ObjectId("auth2")
  ]
}

// Collection: authors
{
  "_id": ObjectId("auth1"),
  "scopusAuthorId": "12345",  // UNIQUE index
  "fullName": "John Smith",
  "publicationCount": 2  // Auto-incrementado
}
```

## Flujo de Importación

### Paso a Paso del Proceso

```typescript
// 1. Usuario hace POST /projects/import/scopus
// 2. ImportFromScopusUseCase.execute() inicia

// 3. Consultar Scopus API
const scopusData = await scopusService.getArticleDetails(scopusId);

// 4. Procesar cada autor del artículo
const authorIds: string[] = [];
for (const authorData of article.authors) {
  // 5. PATRÓN FIND-OR-CREATE (clave del sistema)
  const author = await authorRepository.findOrCreate(authorData.scopusAuthorId, {
    fullName: authorData.fullName,
    givenName: authorData.givenName,
    surname: authorData.surname,
  });

  // 6. Guardar ID para el proyecto
  authorIds.push(author.id);

  // 7. Incrementar contador de publicaciones
  await authorRepository.incrementPublicationCount(author.id);
}

// 8. Crear proyecto con REFERENCIAS a autores
const project = Project.create(
  id,
  scopusId,
  title,
  abstract,
  // ...
  authorIds, // ← Array de IDs, NO objetos completos
  // ...
);

// 9. Guardar proyecto
await projectRepository.save(project);
```

### Método findOrCreate (Núcleo del Sistema)

```typescript
async findOrCreate(scopusAuthorId: string, authorData: Partial<Author>): Promise<Author> {
  // PASO 1: Buscar si ya existe
  let doc = await this.authorModel.findOne({ scopusAuthorId }).exec();

  if (doc) {
    // ✅ Ya existe → REUTILIZAR (evita duplicados)
    return this.toDomain(doc);
  }

  // PASO 2: No existe → CREAR NUEVO
  doc = new this.authorModel({
    scopusAuthorId,
    fullName: authorData.fullName,
    publicationCount: 0  // Inicia en 0
  });

  const saved = await doc.save();
  return this.toDomain(saved);
}
```

## Flujo de Listado

### Problema: Proyectos solo tienen IDs

Cuando listamos proyectos, MongoDB solo devuelve los `authorIds`:

```json
{
  "title": "Machine Learning in Healthcare",
  "authorIds": ["auth1", "auth2"] // ❌ Solo IDs, no nombres
}
```

### Solución: Population Eficiente

```typescript
async execute(limit: number, skip: number): Promise<ProjectResponseDto[]> {
  // 1. Cargar proyectos (solo tienen authorIds)
  const projects = await projectRepository.findAll(limit, skip);

  // 2. Extraer TODOS los IDs únicos de autores
  const allAuthorIds = [...new Set(projects.flatMap(p => p.authorIds))];

  // 3. Cargar TODOS los autores en UNA SOLA consulta (eficiente!)
  const authors = await authorRepository.findByIds(allAuthorIds);

  // 4. Crear Map para lookup O(1)
  const authorMap = new Map(authors.map(a => [a.id, a]));

  // 5. Popular cada proyecto
  return projects.map(project => {
    const projectAuthors = project.authorIds
      .map(id => authorMap.get(id))  // Lookup rápido
      .filter(a => a !== undefined);

    return new ProjectResponseDto({
      ...project,
      authors: projectAuthors  // ✅ Autores completos
    });
  });
}
```

**Ventaja clave:** Solo **2 consultas a BD** (proyectos + autores) en lugar de N+1 queries.

## Estructura de Datos

### Colección `authors`

```typescript
{
  _id: ObjectId,                  // ID único de MongoDB
  scopusAuthorId: string,         // ID de Scopus (@auid) - UNIQUE
  indexedName: string,            // "Smith, J."
  fullName: string,               // "John Smith"
  givenName?: string,             // "John"
  surname?: string,               // "Smith"
  affiliationIds: string[],       // IDs de instituciones
  publicationCount: number,       // Contador auto-incrementado
  createdAt: Date,
  updatedAt: Date
}
```

**Índices:**

```javascript
// Buscar por Scopus ID (find-or-create)
{ scopusAuthorId: 1 }  // UNIQUE

// Búsqueda de texto completo
{ fullName: 'text', indexedName: 'text' }

// Búsqueda exacta por nombre
{ fullName: 1 }
```

### Colección `projects`

```typescript
{
  _id: ObjectId,
  scopusId: string,                           // UNIQUE
  title: string,
  abstract: string,
  authorIds: ObjectId[],                      // ← REFERENCIAS
  keywords: string[],
  publicationDate: Date,
  citationCount: number,
  // ...
}
```

**Índices:**

```javascript
// Búsqueda de proyectos por autor
{ authorIds: 1 }

// Búsqueda de texto completo
{ title: 'text', abstract: 'text', keywords: 'text' }

// Ordenar por fecha
{ publicationDate: -1 }
```

## Ventajas del Diseño

### ✅ 1. No Hay Duplicación

Cada autor se almacena **UNA SOLA VEZ** por su `scopusAuthorId`:

```javascript
// Proyecto 1 → authorIds: [ObjectId("auth1")]
// Proyecto 2 → authorIds: [ObjectId("auth1")]  // Misma referencia!
// ✅ Un solo documento de autor en la BD
```

### ✅ 2. Contador Automático de Publicaciones

```javascript
// Al importar proyecto con John Smith:
await authorRepository.incrementPublicationCount(johnSmithId);

// En MongoDB (operación atómica):
db.authors.updateOne({ _id: johnSmithId }, { $inc: { publicationCount: 1 } });
```

### ✅ 3. Búsquedas Eficientes

```javascript
// Buscar todos los proyectos de un autor:
db.projects.find({ authorIds: ObjectId('auth1') });
// ✅ Rápido gracias al índice en authorIds

// Buscar autores más prolíficos:
db.authors.find().sort({ publicationCount: -1 });
```

### ✅ 4. Actualizaciones Centralizadas

```javascript
// Si John Smith cambia su nombre:
db.authors.updateOne({ scopusAuthorId: '12345' }, { $set: { fullName: 'John M. Smith' } });
// ✅ Se refleja automáticamente en TODOS los proyectos
```

### ✅ 5. Escalabilidad

- **Sin normalización**: 100 proyectos con 5 autores cada uno = 500 documentos de autores
- **Con normalización**: 100 proyectos con 5 autores únicos = 5 documentos de autores
- **Ahorro:** 99% menos datos duplicados

## Ejemplos de Código

### Ejemplo 1: Importar Artículo

```typescript
// POST /projects/import/scopus
{
  "scopusId": "2-s2.0-85123456789"
}

// Backend procesa:
// 1. Consulta Scopus: obtiene 4 autores
// 2. Para cada autor:
//    - findOrCreate busca por scopusAuthorId
//    - Si es nuevo → crea en BD
//    - Si existe → reutiliza
// 3. Guarda proyecto con authorIds: [id1, id2, id3, id4]
// 4. Incrementa publicationCount de cada autor

// Respuesta:
{
  "id": "proj123",
  "title": "Machine Learning in Healthcare",
  "authors": [
    {
      "authId": "12345",
      "fullName": "John Smith"
    },
    {
      "authId": "67890",
      "fullName": "Mary Johnson"
    }
  ],
  // ...
}
```

### Ejemplo 2: Listar Proyectos

```typescript
// GET /projects?limit=10

// Backend ejecuta:
// 1. Carga 10 proyectos (solo authorIds)
// 2. Extrae IDs únicos: [id1, id2, id3, id4]
// 3. Carga autores: findByIds([id1, id2, id3, id4])
// 4. Mapea autores a cada proyecto
// 5. Retorna DTOs con autores completos

// Respuesta:
[
  {
    id: 'proj1',
    title: 'ML in Healthcare',
    authors: [{ fullName: 'John Smith' }, { fullName: 'Mary Johnson' }],
  },
  {
    id: 'proj2',
    title: 'Deep Learning',
    authors: [
      { fullName: 'John Smith' }, // Mismo autor, datos consistentes
    ],
  },
];
```

### Ejemplo 3: Verificar Problema N+1 (Lo que NO hacemos)

```typescript
// ❌ MAL: N+1 queries (ineficiente)
const projects = await projectRepository.findAll();
for (const project of projects) {
  for (const authorId of project.authorIds) {
    const author = await authorRepository.findById(authorId);
    // ❌ 1 consulta por autor → muchas consultas!
  }
}

// ✅ BIEN: Solo 2 consultas (eficiente)
const projects = await projectRepository.findAll();
const allAuthorIds = [...new Set(projects.flatMap((p) => p.authorIds))];
const authors = await authorRepository.findByIds(allAuthorIds);
const authorMap = new Map(authors.map((a) => [a.id, a]));
// ✅ Solo 2 consultas totales!
```

## Conclusión

El sistema de normalización de autores implementa las mejores prácticas de diseño de bases de datos:

1. **Normalización**: Sin duplicación de datos
2. **Eficiencia**: Consultas optimizadas (2 queries en lugar de N+1)
3. **Consistencia**: Una fuente de verdad por autor
4. **Escalabilidad**: Funciona bien con miles de proyectos
5. **Mantenibilidad**: Código claro y bien documentado

Este patrón es aplicable a cualquier sistema que maneje relaciones muchos-a-muchos (projects ↔ authors) en MongoDB u otras bases de datos NoSQL.
