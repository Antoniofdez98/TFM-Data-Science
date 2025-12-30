# 🔬 Plataforma de Gestión de Proyectos de Investigación Científica

Plataforma full-stack moderna para la exploración, búsqueda y gestión de proyectos de investigación científica. Integra la API de Scopus para acceder a millones de artículos científicos indexados, permitiendo a investigadores descubrir, importar y gestionar proyectos de investigación.

## ✨ Características Principales

- 🔍 **Búsqueda en Scopus**: Acceso directo a la base de datos de Scopus con búsqueda avanzada
- 📚 **Exploración Pública**: 280+ proyectos precargados de 30 áreas científicas diferentes
- 🎯 **Filtrado Inteligente**: Búsqueda por título, autor, palabra clave, año y citaciones
- 👤 **Gestión Personal**: Importa y organiza tus proyectos de investigación favoritos
- 🔐 **Autenticación JWT**: Sistema seguro de registro e inicio de sesión
- 📊 **Estadísticas en Tiempo Real**: Visualiza métricas de proyectos, autores y citaciones
- 🎨 **Interfaz Moderna**: Diseño responsive con Tailwind CSS y animaciones fluidas
- 🏗️ **Arquitectura Escalable**: Backend hexagonal + Frontend por features

## 📁 Estructura del Proyecto

```
Plataforma/
├── backend/                  # API REST con NestJS + TypeScript
│   ├── src/
│   │   ├── domain/          # Lógica de negocio pura (entidades, repositorios)
│   │   │   ├── entities/    # User, Project, Author
│   │   │   └── repositories/# Interfaces de repositorios
│   │   ├── application/     # Casos de uso, DTOs, servicios
│   │   │   ├── use-cases/   # Lógica de negocio por módulo
│   │   │   └── dtos/        # Data Transfer Objects
│   │   └── infrastructure/  # Adaptadores externos
│   │       ├── modules/     # Módulos NestJS (auth, user, project)
│   │       ├── repositories/# Implementaciones (TypeORM, Mongoose)
│   │       └── schemas/     # Schemas MongoDB
│   ├── config/              # Variables de entorno
│   └── docker/              # Dockerfiles y compose
│
└── frontend/                 # Aplicación Next.js 14 + TypeScript
    ├── src/
    │   ├── app/             # App Router (páginas con Server Components)
    │   │   ├── page.tsx             # Inicio con estadísticas
    │   │   ├── browse/page.tsx      # Explorar proyectos públicos
    │   │   ├── projects/
    │   │   │   ├── page.tsx         # Mis proyectos (autenticado)
    │   │   │   └── search/page.tsx  # Búsqueda en Scopus
    │   │   ├── profile/page.tsx     # Perfil de usuario
    │   │   ├── settings/page.tsx    # Configuración
    │   │   └── auth/                # Login y registro
    │   ├── features/        # Funcionalidades por dominio
    │   │   └── projects/    # Componentes de proyectos
    │   ├── shared/          # Componentes, contexts compartidos
    │   │   ├── components/  # Navigation, etc.
    │   │   └── contexts/    # AuthContext
    │   ├── services/        # Cliente API (auth, project)
    │   └── types/           # Tipos TypeScript
    └── public/              # Assets estáticos
```

---

## 📚 Tabla de Contenidos

1. [Inicio Rápido](#-inicio-rápido)
2. [Stack Tecnológico](#-stack-tecnológico)
3. [Funcionalidades](#-funcionalidades)
4. [API Endpoints](#-api-endpoints)
5. [Integración con Scopus](#-integración-con-scopus)
6. [Base de Datos](#-base-de-datos)
7. [Autenticación](#-autenticación)
8. [Variables de Entorno](#-variables-de-entorno)
9. [Docker](#-docker)
10. [Desarrollo](#-desarrollo)

---

## 🚀 Inicio Rápido

### Opción 1: Con Docker (Recomendado)

```bash
# 1. Clonar el repositorio
git clone <repository-url>
cd Plataforma

# 2. Configurar variables de entorno
cp backend/config/.env.example backend/config/.env
cp frontend/config/.env.example frontend/config/.env

# Editar backend/config/.env y agregar:
# - SCOPUS_API_KEY (obtener en https://dev.elsevier.com)
# - JWT_SECRET
# - Credenciales de MySQL y MongoDB

# 3. Levantar servicios con Docker
docker-compose up -d

# 4. Acceder a la aplicación
# Frontend: http://localhost:3001
# Backend: http://localhost:3000
# MySQL: localhost:3306
# MongoDB: localhost:27017
```

### Opción 2: Desarrollo Local

```bash
# Backend
cd backend
npm install
npm run start:dev  # Puerto 3000

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev  # Puerto 3001
```

---

## 🛠️ Stack Tecnológico

### Backend

- **Framework**: NestJS 10.x
- **Lenguaje**: TypeScript 5.x
- **Arquitectura**: Hexagonal (Ports & Adapters)
- **Base de Datos**:
  - MySQL 8.0 (usuarios)
  - MongoDB 7.0 (proyectos, autores)
- **ORMs**: TypeORM + Mongoose
- **Autenticación**: JWT + bcrypt
- **Validación**: class-validator
- **API Externa**: Elsevier Scopus API

### Frontend

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript 5.x
- **Estilos**: Tailwind CSS 3.x
- **Estado**: React Context API
- **HTTP Client**: Axios
- **Organización**: Feature-based architecture

---

## ✨ Funcionalidades

### 🌐 Públicas (sin autenticación)

#### 1. Página de Inicio

- Estadísticas globales en tiempo real
- Contador de proyectos, autores y citaciones
- Proyectos destacados
- Call-to-action para registro

#### 2. Explorar Proyectos (`/browse`)

- 280+ proyectos científicos precargados
- Búsqueda en tiempo real por:
  - Título
  - Resumen
  - Autores
  - Palabras clave
- Filtros:
  - Por año de publicación
  - Ordenar por fecha o citaciones
- Paginación (12 proyectos por página)
- Enlaces directos a DOI y Scopus

### 🔐 Privadas (requieren autenticación)

#### 3. Búsqueda en Scopus (`/projects/search`)

- Búsqueda directa en la API de Scopus
- Sintaxis avanzada:
  - `AUTHOR-NAME(Smith)`
  - `KEY(machine learning)`
  - `AFFIL(Stanford)`
  - `TITLE(climate change)`
  - `SRCTITLE(Nature)`
- Paginación de resultados
- Importación a biblioteca personal
- Indicadores visuales de proyectos importados

#### 4. Mis Proyectos (`/projects`)

- Gestión de proyectos importados
- Lista personalizada del usuario
- Búsqueda y filtrado local
- Eliminación de proyectos

#### 5. Perfil (`/profile`)

- Información personal completa
- Avatar con iniciales
- Estadísticas de uso:
  - Proyectos guardados
  - Días como miembro
  - Estado de verificación
- Acciones rápidas

#### 6. Configuración (`/settings`)

- Edición de perfil
- Cambio de contraseña
- Preferencias de notificaciones
- Configuración de privacidad
- Eliminación de cuenta

---

## 📡 API Endpoints

### Autenticación

```http
POST   /auth/register          # Registro de nuevo usuario
POST   /auth/login             # Inicio de sesión (retorna JWT)
GET    /auth/profile           # Obtener perfil del usuario autenticado (JWT requerido)
```

### Proyectos

```http
# Públicos (sin autenticación)
GET    /projects/public?limit=50&skip=0     # Listar proyectos públicos

# Autenticados (JWT requerido)
GET    /projects/my-projects?limit=50&skip=0  # Listar proyectos del usuario
GET    /projects/search/scopus?query=AI&limit=25&start=0  # Buscar en Scopus
POST   /projects/import/scopus                 # Importar proyecto desde Scopus
       Body: { "scopusId": "string" }
```

### Usuarios (futuro)

```http
GET    /users                  # Listar usuarios (ADMIN)
GET    /users/:id              # Obtener usuario por ID
PUT    /users/:id              # Actualizar usuario
DELETE /users/:id              # Eliminar usuario
```

---

## 🔬 Integración con Scopus

### Configuración

1. Obtener API Key en [Elsevier Developer Portal](https://dev.elsevier.com)
2. Agregar la clave en `backend/config/.env`:
   ```env
   SCOPUS_API_KEY=your_api_key_here
   ```

### Búsqueda Avanzada

La plataforma soporta la sintaxis completa de búsqueda de Scopus:

```
# Búsqueda por campo
TITLE(climate change)               # En el título
AUTHOR-NAME(Smith)                  # Por autor
KEY(machine learning)               # Por palabra clave
AFFIL(Stanford)                     # Por afiliación
SRCTITLE(Nature)                    # En revista específica

# Operadores lógicos
machine learning AND healthcare     # Ambos términos
cancer OR tumor                     # Cualquiera
climate NOT weather                 # Excluir término

# Combinaciones
TITLE(AI) AND AUTHOR-NAME(LeCun) AND KEY(deep learning)
```

### Datos Importados

Al importar un proyecto desde Scopus, se almacenan:

- **Proyecto**: ID Scopus, título, resumen, DOI, URL, fecha, citaciones
- **Autores**: ID Scopus autor, nombre completo, afiliación, área de investigación
- **Palabras clave**: Lista de keywords del artículo
- **Metadatos**: Revista, volumen, páginas, tipo de publicación

---

## 🗄️ Base de Datos

### MySQL (Usuarios)

**Tabla: users**

```sql
id              INT AUTO_INCREMENT PRIMARY KEY
guid            VARCHAR(36) UNIQUE NOT NULL     # UUID del usuario
email           VARCHAR(255) UNIQUE NOT NULL
password        VARCHAR(255) NOT NULL           # Hash bcrypt
firstName       VARCHAR(100) NOT NULL
lastName        VARCHAR(100) NOT NULL
fullName        VARCHAR(255)                    # Computed
role            ENUM('ADMIN', 'RESEARCHER', 'COLLABORATOR')
institution     VARCHAR(255)
bio             TEXT
isActive        BOOLEAN DEFAULT TRUE
emailVerified   BOOLEAN DEFAULT FALSE
createdAt       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updatedAt       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

### MongoDB (Proyectos y Autores)

**Colección: projects**

```javascript
{
  _id: ObjectId,
  scopusId: String,                    // EID de Scopus (unique)
  title: String,
  abstract: String,
  doi: String,
  publicationDate: Date,
  citationCount: Number,
  sourceTitle: String,                 // Nombre de la revista
  scopusUrl: String,
  keywords: [String],
  authorIds: [ObjectId],               // Referencias a authors
  createdBy: String | null,            // GUID del usuario (null = público)
  createdAt: Date,
  updatedAt: Date
}
```

**Colección: authors**

```javascript
{
  _id: ObjectId,
  scopusAuthorId: String,              // ID del autor en Scopus (índice unique)
  authId: String,                      // ID alternativo
  authName: String,                    // Nombre completo
  affiliation: String,                 // Institución
  areaOfResearch: String,              // Área de investigación
  createdAt: Date,
  updatedAt: Date
}
```

### Datos Precargados

La plataforma incluye **280+ proyectos científicos** de 30 áreas diferentes:

- Inteligencia Artificial & Machine Learning
- Ciencias de la Salud & Medicina
- Cambio Climático & Sostenibilidad
- Tecnologías Emergentes (Blockchain, Quantum, IoT)
- Ciencias Sociales & Educación
- Ciencias Exactas (Física, Química, Matemáticas)

Todos estos proyectos son **públicos** (`createdBy: null`) y visibles sin autenticación.

---

## 🔐 Autenticación

### Flujo de Autenticación

1. **Registro**:

   ```
   POST /auth/register
   → Hash password con bcrypt
   → Crear usuario en MySQL
   → Generar GUID único
   ```

2. **Login**:

   ```
   POST /auth/login
   → Validar credenciales
   → Generar JWT token (expira en 24h)
   → Retornar token + datos de usuario
   ```

3. **Acceso a Recursos Protegidos**:
   ```
   Header: Authorization: Bearer <jwt_token>
   → JwtAuthGuard valida token
   → Extrae user.guid del payload
   → Inyecta en @Request()
   ```

### JWT Payload

```typescript
{
  email: "user@example.com",
  guid: "123e4567-e89b-12d3-a456-426614174000",
  role: "RESEARCHER",
  sub: 1,                    // ID numérico
  iat: 1735488000,          // Issued at
  exp: 1735574400           // Expires at (24h)
}
```

### Protección de Rutas (Frontend)

```typescript
// Redirección automática si no está autenticado
useEffect(() => {
  if (!isLoading && !isAuthenticated) {
    router.push("/auth/login");
  }
}, [isAuthenticated, isLoading, router]);
```

---

## ⚙️ Variables de Entorno

### Backend (`backend/config/.env`)

```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de datos MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=root_password
MYSQL_DATABASE=research_platform

# Base de datos MongoDB
MONGODB_URI=mongodb://localhost:27017/research_platform

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=24h

# Scopus API
SCOPUS_API_KEY=your_scopus_api_key_from_elsevier
SCOPUS_API_URL=https://api.elsevier.com/content

# CORS
FRONTEND_URL=http://localhost:3001
```

### Frontend (`frontend/config/.env` o `frontend/.env.local`)

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 🐳 Docker

### Docker Compose

El proyecto incluye un `docker-compose.yml` completo con todos los servicios:

```yaml
services:
  mysql: # Puerto 3306
  mongodb: # Puerto 27017
  backend: # Puerto 3000
  frontend: # Puerto 3001
```

### Comandos Docker

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend

# Reiniciar un servicio
docker-compose restart backend

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (⚠️ borra datos)
docker-compose down -v

# Reconstruir imágenes
docker-compose build
docker-compose up -d --build
```

### Volúmenes Persistentes

```bash
# MySQL data
./backend/docker/mysql-data

# MongoDB data
./backend/docker/mongo-data
```

---

## 💻 Desarrollo

### Instalación de Dependencias

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### Scripts Disponibles

#### Backend

```bash
npm run start:dev      # Desarrollo con hot-reload
npm run start:prod     # Producción
npm run build          # Compilar TypeScript
npm run lint           # Linter
npm run format         # Prettier
```

#### Frontend

```bash
npm run dev            # Desarrollo (puerto 3001)
npm run build          # Build para producción
npm run start          # Servidor de producción
npm run lint           # Linter
```

### Estructura de Commits (Recomendado)

```
feat: agregar búsqueda por institución
fix: corregir paginación en /browse
docs: actualizar README con endpoints
style: formatear código con prettier
refactor: reorganizar servicios de proyecto
test: agregar tests para AuthService
chore: actualizar dependencias
```

---

## 🧪 Testing (Futuro)

```bash
# Backend
npm run test              # Unit tests
npm run test:e2e          # Integration tests
npm run test:cov          # Coverage

# Frontend
npm run test              # Jest tests
npm run test:watch        # Watch mode
```

---

## 📊 Monitoreo y Logs

### Backend Logs

```typescript
// Logs estructurados con NestJS Logger
[PROJECT CONTROLLER] 🔍 Búsqueda en Scopus iniciada
[PROJECT CONTROLLER] Query: artificial intelligence
[PROJECT CONTROLLER] Límite: 25
[PROJECT CONTROLLER] ✅ Búsqueda completada. Resultados: 1523
```

### Frontend Logs

```javascript
// Console logs en desarrollo
console.log("[AUTH] Usuario autenticado:", user.email);
console.error("[PROJECT SERVICE] Error cargando proyectos:", error);
```

---

## 🚀 Deployment

### Backend (NestJS)

```bash
# Build
npm run build

# Start production
NODE_ENV=production npm run start:prod
```

### Frontend (Next.js)

```bash
# Build optimizado
npm run build

# Start servidor
npm run start
```

### Variables de Entorno en Producción

```env
# Backend
NODE_ENV=production
JWT_SECRET=<strong_random_secret>
MYSQL_HOST=<production_mysql_host>
MONGODB_URI=mongodb://<production_mongo_host>:27017/research_platform
SCOPUS_API_KEY=<your_production_key>
FRONTEND_URL=https://your-domain.com

# Frontend
NEXT_PUBLIC_API_URL=https://api.your-domain.com
```

---

## 📝 Licencia

Este proyecto es privado y confidencial. Todos los derechos reservados.

---

## 👨‍💻 Autor

Desarrollado como parte del TFM (Trabajo Fin de Máster) en Ciberseguridad y Desarrollo de Software.

---

## 🤝 Contribuir

Este es un proyecto académico. Para dudas o sugerencias, contactar al autor.

---

## 📚 Recursos Adicionales

- [NestJS Documentation](https://docs.nestjs.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Scopus API Documentation](https://dev.elsevier.com/documentation/ScopusSearchAPI.wadl)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeORM Documentation](https://typeorm.io)
- [Mongoose Documentation](https://mongoosejs.com/docs)

---

**Versión**: 1.0.0  
**Última actualización**: Diciembre 2025

| Rol              | Descripción               | Permisos                                                      |
| ---------------- | ------------------------- | ------------------------------------------------------------- |
| **ADMIN**        | Administrador del sistema | Gestión completa de usuarios, proyectos y configuración       |
| **RESEARCHER**   | Investigador principal    | Puede crear proyectos, gestionar equipos, publicar resultados |
| **COLLABORATOR** | Colaborador               | Puede participar en proyectos, editar contenido asignado      |

### Modelo de Usuario

```typescript
{
  id: number (autoincremental)    // ID numérico interno
  guid: string (UUID)              // Identificador único global (usado en JWT y proyectos)
  email: string (único)
  password: string (hash bcrypt)
  firstName: string
  lastName: string
  fullName: string (calculado)
  role: 'ADMIN' | 'RESEARCHER' | 'COLLABORATOR'
  institution?: string
  bio?: string
  isActive: boolean
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
}
```

### Value Objects

El sistema implementa Value Objects para garantizar la validez de los datos:

- **Email**: Valida formato de email
- **Password**:
  - Mínimo 8 caracteres
  - Al menos 1 mayúscula
  - Al menos 1 minúscula
  - Al menos 1 número
  - Hash con bcrypt (10 rounds)
- **UserRole**: Enum validado (ADMIN, RESEARCHER, COLLABORATOR)

---

## 🔌 API Endpoints

### Base URL

```
http://localhost:3000
```

### 1. Autenticación

#### Registro de Usuario

```http
POST /auth/register
Content-Type: application/json

{
  "email": "researcher@example.com",
  "password": "SecurePass123",
  "firstName": "María",
  "lastName": "García",
  "role": "RESEARCHER",         // Opcional, default: RESEARCHER
  "institution": "Universidad",  // Opcional
  "bio": "Investigadora..."      // Opcional
}

Response 201:
{
  "id": "uuid",
  "email": "researcher@example.com",
  "firstName": "María",
  "lastName": "García",
  "fullName": "María García",
  "role": "RESEARCHER",
  "institution": "Universidad",
  "bio": "Investigadora...",
  "isActive": true,
  "emailVerified": false,
  "createdAt": "2025-12-25T12:00:00.000Z",
  "updatedAt": "2025-12-25T12:00:00.000Z"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "researcher@example.com",
  "password": "SecurePass123"
}

Response 200:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "researcher@example.com",
    "firstName": "María",
    "lastName": "García",
    "fullName": "María García",
    "role": "RESEARCHER",
    "institution": "Universidad",
    "bio": "Investigadora..."
  }
}
```

#### Obtener Perfil (Requiere autenticación)

```http
GET /auth/profile
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "email": "researcher@example.com",
  "role": "RESEARCHER"
}
```

### 2. Gestión de Usuarios

#### Crear Usuario

```http
POST /users
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "COLLABORATOR"
}

Response 201: UserResponse
```

#### Listar Usuarios (Requiere autenticación)

```http
GET /users
Authorization: Bearer {token}

Response 200:
[
  {
    "id": "uuid",
    "email": "user1@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "role": "RESEARCHER",
    ...
  },
  ...
]
```

#### Obtener Usuario por ID (Requiere autenticación)

```http
GET /users/:id
Authorization: Bearer {token}

Response 200: UserResponse
```

#### Actualizar Usuario (Requiere autenticación)

```http
PUT /users/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstName": "John Updated",
  "institution": "Nueva Universidad",
  "bio": "Nueva biografía"
}

Response 200: UserResponse
```

#### Eliminar Usuario (Requiere autenticación)

```http
DELETE /users/:id
Authorization: Bearer {token}

Response 200:
{
  "message": "User deleted successfully"
}
```

### 3. Health Check

#### Verificar Estado del Servidor

```http
GET /health

Response 200:
{
  "status": "ok",
  "timestamp": "2025-12-25T12:00:00.000Z",
  "uptime": 3600
}
```

---

## 🔬 Gestión de Proyectos

El sistema integra la gestión de proyectos de investigación con datos obtenidos de **Scopus API** (Elsevier). Los proyectos se almacenan en MongoDB con soporte para búsqueda avanzada.

### Características

- **Búsqueda en Scopus**: Consulta artículos académicos directamente desde la API
- **Importación automática**: Guarda artículos de Scopus en la base de datos local
- **Proyectos por usuario**: Cada usuario tiene su propia colección de proyectos importados
- **Múltiples usuarios, mismo artículo**: Varios usuarios pueden importar el mismo artículo científico
- **Protección contra duplicados**: Un usuario NO puede importar el mismo artículo dos veces
- **Búsqueda local**: Búsqueda de texto completo en proyectos guardados
- **Filtros avanzados**: Por autor, palabra clave, afiliación, fecha
- **Metadata completa**: Autores, afiliaciones, keywords, citas, DOI, ISSN

### Sistema de Proyectos por Usuario

Cada proyecto guardado está vinculado al usuario que lo importó:

- ✅ **Usuario A** puede importar "Machine Learning in Healthcare"
- ✅ **Usuario B** puede importar el **mismo artículo**
- ✅ Ambos verán el proyecto en sus colecciones respectivas
- ❌ **Usuario A** NO puede importar el mismo artículo dos veces

Esto se implementa mediante:

- **Índice compuesto único**: `{ scopusId: 1, createdBy: 1 }` en MongoDB
- **Filtrado por usuario**: `GET /projects` solo devuelve proyectos del usuario autenticado
- **createdBy**: Campo que almacena el GUID del usuario (UUID del JWT)

### Modelo de Datos del Proyecto

```typescript
Project {
  id: string                          // MongoDB ObjectId
  scopusId: string                    // ID único de Scopus (eid)
  title: string                       // Título del artículo
  abstract: string                    // Resumen
  publicationName: string             // Nombre de la revista/conferencia
  publicationDate: Date               // Fecha de publicación
  authorIds: string[]                 // Referencias a autores (normalizado)
  keywords: string[]                  // Palabras clave
  affiliations: string[]              // Instituciones afiliadas
  citationCount: number               // Número de citas
  doi?: string                        // Digital Object Identifier
  url?: string                        // URL en Scopus
  openAccess: boolean                 // Acceso abierto
  coverDate?: string                  // Fecha de cobertura
  volume?: string                     // Volumen
  issueIdentifier?: string            // Número de edición
  pageRange?: string                  // Rango de páginas
  createdBy?: string                  // GUID del usuario que importó (UUID)
  createdAt: Date
  updatedAt: Date
}

Author {
  id: string                          // MongoDB ObjectId
  scopusAuthorId: string              // ID único de Scopus (@auid)
  indexedName: string                 // Nombre indexado (ej: "Smith J.")
  fullName: string                    // Nombre completo
  givenName?: string                  // Nombre
  surname?: string                    // Apellido
  affiliationIds: string[]            // IDs de afiliaciones
  publicationCount: number            // Contador de publicaciones
  createdAt: Date
  updatedAt: Date
}
```

### Endpoints de Proyectos

#### Buscar en Scopus

```http
GET /projects/search/scopus?query={search_query}&limit=25&start=0
Authorization: Bearer {token}

Query Parameters:
- query: string (búsqueda libre o avanzada)
- limit: number (máximo 25, default 25)
- start: number (offset para paginación, default 0)

Ejemplos de búsqueda:
- "machine learning"                          # Búsqueda simple
- "AUTHOR-NAME(Smith) AND KEY(cancer)"       # Por autor y palabra clave
- "AFFIL(MIT) AND PUBYEAR > 2020"            # Por afiliación y año
- "TITLE(climate change) AND SUBJAREA(ENVI)" # Por título y área

Response 200:
{
  "totalResults": 1523,
  "startIndex": 0,
  "itemsPerPage": 25,
  "entries": [
    {
      "scopusId": "2-s2.0-85123456789",
      "title": "Machine Learning Applications in Healthcare",
      "abstract": "This study explores...",
      "publicationDate": "2024-03-15",
      "authors": [
        {
          "fullName": "John Smith",
          "scopusId": "12345678900",
          "affiliation": "MIT"
        }
      ],
      "sourceTitle": "Journal of AI Research",
      "citationCount": 42,
      "doi": "10.1016/j.ai.2024.123456",
      "keywords": ["machine learning", "healthcare", "AI"],
      "openAccess": true
    },
    ...
  ]
}
```

#### Importar Proyecto desde Scopus

```http
POST /projects/import/scopus
Authorization: Bearer {token}
Content-Type: application/json

{
  "scopusId": "2-s2.0-85123456789"
}

NOTA:
- El proyecto se vincula al usuario autenticado (createdBy = user.guid)
- Múltiples usuarios pueden importar el MISMO artículo
- Un usuario NO puede importar el mismo artículo dos veces (409 Conflict)

Response 201:
{
  "id": "uuid-generated",
  "scopusId": "2-s2.0-85123456789",
  "title": "Machine Learning Applications in Healthcare",
  "abstract": "This study explores...",
  "publicationDate": "2024-03-15T00:00:00.000Z",
  "authors": [...],
  "sourceTitle": "Journal of AI Research",
  "citationCount": 42,
  "doi": "10.1016/j.ai.2024.123456",
  "issn": "1234-5678",
  "keywords": ["machine learning", "healthcare", "AI"],
  "affiliations": ["MIT", "Stanford University"],
  "openAccess": true,
  "url": "https://www.scopus.com/inward/record.uri?eid=2-s2.0-85123456789",
  "aggregationType": "Journal",
  "createdBy": "user-guid-uuid",
  "createdAt": "2025-12-25T12:00:00.000Z",
  "updatedAt": "2025-12-25T12:00:00.000Z"
}

Response 409 (Conflicto - ya importado por este usuario):
{
  "statusCode": 409,
  "message": "You have already imported this project"
}
```

#### Listar Proyectos Guardados (Del Usuario Autenticado)

```http
GET /projects?limit=50&skip=0
Authorization: Bearer {token}

Query Parameters:
- limit: number (default 50)
- skip: number (default 0)

NOTA: Este endpoint devuelve SOLO los proyectos importados por el usuario autenticado.
Cada usuario ve únicamente sus propios proyectos.

Response 200:
[
  {
    "id": "uuid",
    "scopusId": "2-s2.0-85123456789",
    "title": "Machine Learning Applications",
    "abstract": "...",
    "authors": [...],
    "createdBy": "user-guid-uuid",
    ...
  },
  ...
]
```

#### Buscar Proyectos Locales

```http
GET /projects/search?query={text}
Authorization: Bearer {token}

Response 200: Project[]
```

#### Buscar por Autor

```http
GET /projects/author/{authorName}
Authorization: Bearer {token}

Response 200: Project[]
```

#### Buscar por Palabra Clave

```http
GET /projects/keyword/{keyword}
Authorization: Bearer {token}

Response 200: Project[]
```

#### Obtener Proyecto por ID

```http
GET /projects/{id}
Authorization: Bearer {token}

Response 200: Project
```

#### Eliminar Proyecto

```http
DELETE /projects/{id}
Authorization: Bearer {token}

Response 200:
{
  "message": "Project deleted successfully"
}
```

---

## 📡 Integración con Scopus API

El sistema utiliza la **Elsevier Scopus API** para acceder a una de las bases de datos bibliográficas más grandes del mundo con más de 80 millones de documentos.

### Configuración

La API key de Scopus se configura en el archivo `.env` del backend:

```env
SCOPUS_API_KEY=92bbe03da3e9b6a8a507ed53531823bf
SCOPUS_API_BASE_URL=https://api.elsevier.com/content
```

### Sintaxis de Búsqueda Avanzada

Scopus soporta búsqueda avanzada con operadores booleanos y campos específicos:

#### Operadores Booleanos

- `AND`: Ambos términos deben estar presentes
- `OR`: Cualquiera de los términos
- `AND NOT`: Excluir términos

#### Campos de Búsqueda

- `TITLE()`: Buscar en título
- `ABS()`: Buscar en abstract
- `KEY()`: Buscar en keywords
- `AUTHOR-NAME()`: Buscar por nombre de autor
- `AFFIL()`: Buscar por afiliación
- `PUBYEAR`: Año de publicación
- `SUBJAREA()`: Área temática
- `DOCTYPE()`: Tipo de documento (ar=article, re=review, cp=conference paper)

#### Ejemplos de Consultas

```
# Búsqueda simple
"artificial intelligence"

# Búsqueda por autor específico
AUTHOR-NAME(García) AND KEY(cancer)

# Por institución y año
AFFIL(Universidad Complutense) AND PUBYEAR > 2020

# Búsqueda compleja
TITLE(climate change) AND (KEY(mitigation) OR KEY(adaptation)) AND PUBYEAR = 2024

# Por área temática
SUBJAREA(COMP) AND KEY(machine learning)

# Excluir términos
KEY(AI) AND NOT KEY(ethics)
```

### Códigos de Área Temática (SUBJAREA)

- `COMP`: Computer Science
- `ENGI`: Engineering
- `MEDI`: Medicine
- `PHYS`: Physics
- `CHEM`: Chemistry
- `BIOC`: Biochemistry
- `ENVI`: Environmental Science
- `SOCI`: Social Sciences
- [Ver lista completa en documentación de Scopus]

### Limitaciones

- **Rate Limit**: 20,000 requests por semana por API key
- **Resultados por página**: Máximo 25 items
- **Timeout**: 30 segundos por request
- **Acceso**: Requiere suscripción institucional o API key válida

### Flujo de Trabajo

1. **Usuario busca en Scopus** → Frontend envía query a `/projects/search/scopus`
2. **Backend consulta Scopus API** → ScopusService hace request con API key
3. **Resultados presentados** → Frontend muestra lista paginada
4. **Usuario importa artículo** → Frontend envía scopusId a `/projects/import/scopus`
5. **Backend procesa autores** → Busca/crea autores en colección `authors`
6. **Backend guarda proyecto** → ProjectRepository crea documento con referencias a autores
7. **Confirmación** → Frontend muestra proyecto guardado con autores poblados

### Sistema de Autores Normalizado

La plataforma implementa un sistema de base de datos normalizado para autores:

#### Ventajas

- ✅ **Sin duplicación**: Cada autor se guarda una sola vez por su Scopus ID
- ✅ **Reutilización**: Autores compartidos entre proyectos son referenciados
- ✅ **Contador automático**: `publicationCount` se incrementa con cada nuevo proyecto
- ✅ **Búsquedas eficientes**: Índices optimizados para búsquedas por autor
- ✅ **Actualización centralizada**: Cambios en autor se reflejan en todos los proyectos

#### Colecciones MongoDB

**`projects`** - Proyectos de investigación

```typescript
{
  _id: ObjectId,
  scopusId: string,
  title: string,
  authorIds: [ObjectId],  // Referencias a colección 'authors'
  keywords: [string],
  // ... otros campos
}
```

**`authors`** - Catálogo de autores científicos

```typescript
{
  _id: ObjectId,
  scopusAuthorId: string,  // Único por autor
  fullName: string,
  givenName: string,
  surname: string,
  publicationCount: number,  // Auto-incrementado
  // ... otros campos
}
```

#### Proceso de Importación

1. **Obtener datos de Scopus** → API devuelve artículo con autores
2. **Para cada autor**:
   - Buscar en BD por `scopusAuthorId`
   - Si existe → Reutilizar e incrementar `publicationCount`
   - Si no existe → Crear nuevo registro
3. **Guardar proyecto** → Con array de `authorIds` (referencias)
4. **Al listar proyectos** → Populate automático de autores

---

## 🧪 Testing

### 3. Health Check

"timestamp": "2025-12-25T12:00:00.000Z",
"uptime": 12345.67
}

````

---

## 🔐 Autenticación y Autorización

### Sistema JWT

La plataforma utiliza JSON Web Tokens (JWT) para la autenticación:

1. **Login**: Usuario envía credenciales → Backend valida → Devuelve JWT
2. **Almacenamiento**: Frontend guarda el token en `localStorage`
3. **Requests**: Token se envía en header `Authorization: Bearer {token}`
4. **Validación**: Backend valida token en cada request protegido
5. **Expiración**: Tokens válidos por 24 horas

### Payload del Token

```typescript
{
  sub: string,      // User ID
  email: string,    // User email
  role: string,     // User role
  iat: number,      // Issued at
  exp: number       // Expiration
}
````

### Rutas Protegidas

Rutas que requieren autenticación (`@UseGuards(JwtAuthGuard)`):

- `GET /auth/profile`
- `GET /users`
- `GET /users/:id`
- `PUT /users/:id`
- `DELETE /users/:id`

### Estrategia de Seguridad

1. **Contraseñas**: Hash con bcrypt (10 rounds, salt incluida)
2. **Validación**: Validación en capa de aplicación (DTOs + Class Validator)
3. **Value Objects**: Validación en capa de dominio
4. **CORS**: Configurado para permitir solo el frontend
5. **SQL Injection**: Prevenido por TypeORM (prepared statements)

---

## 🗄️ Base de Datos

### MySQL - Usuarios

```sql
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'RESEARCHER', 'COLLABORATOR') DEFAULT 'RESEARCHER',
  institution VARCHAR(255),
  bio TEXT,
  isActive TINYINT DEFAULT 1,
  emailVerified TINYINT DEFAULT 0,
  createdAt DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_email (email)
);
```

### Conexión

- **Host**: localhost (o mysql en Docker)
- **Puerto**: 3306
- **Base de datos**: plataforma_db
- **Usuario**: plataforma_user
- **Contraseña**: plataforma_pass

### TypeORM

- **Sincronización automática** en desarrollo (`synchronize: true`)
- **Logging activado** para debugging
- **Migraciones** (para producción - futuro)

---

## 🎯 Flujos de Usuario

### 1. Registro e Inicio de Sesión

```
1. Usuario → /auth/register (Frontend)
2. Completa formulario con datos personales
3. Frontend → POST /auth/register (Backend)
4. Backend valida datos con Value Objects
5. Backend hashea contraseña con bcrypt
6. Backend guarda en MySQL
7. Backend devuelve UserResponse
8. Frontend redirige a /auth/login
9. Usuario ingresa credenciales
10. Frontend → POST /auth/login (Backend)
11. Backend valida credenciales
12. Backend genera JWT token
13. Backend devuelve token + datos usuario
14. Frontend guarda token en localStorage
15. Frontend actualiza Context de autenticación
16. Frontend redirige a home (/)
```

### 2. Navegación Autenticada

```
1. Usuario autenticado visita cualquier página
2. AuthContext verifica token en localStorage
3. Si existe token:
   - Navigation muestra "Hola, {nombre}"
   - Muestra botón "Cerrar sesión"
4. Si no existe token:
   - Navigation muestra "Iniciar sesión" y "Registrarse"
```

### 3. Llamadas API Autenticadas

```
1. Usuario realiza acción que requiere autenticación
2. Frontend obtiene token de localStorage
3. Frontend añade header: Authorization: Bearer {token}
4. Backend recibe request
5. JwtAuthGuard intercepta
6. JwtStrategy valida token
7. Si válido: continúa con el request
8. Si inválido: devuelve 401 Unauthorized
```

### 4. Cierre de Sesión

```
1. Usuario click en "Cerrar sesión"
2. Frontend llama authService.logout()
3. Se elimina token de localStorage
4. Se limpia estado del usuario en Context
5. Frontend redirige a home (/)
```

---

## 📚 Documentación Adicional

- [Backend README](./backend/README.md) - Detalles de arquitectura hexagonal
- [Frontend README](./frontend/README.md) - Detalles de estructura y componentes

## � Docker

El proyecto incluye configuración completa de Docker con:

- **Backend**: NestJS en desarrollo con hot-reload
- **Frontend**: Next.js en desarrollo con hot-reload
- **MySQL**: Base de datos relacional (puerto 3306)
- **MongoDB**: Base de datos NoSQL (puerto 27017)

### Comandos Docker

```bash
# Desarrollo (con hot-reload)
docker-compose up -d

# Producción
docker-compose -f docker-compose.prod.yml up -d

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend

# Detener servicios
docker-compose down

# Detener y eliminar todo (incluyendo volúmenes)
docker-compose down -v
```

---

## 🐳 Docker

### Servicios

```yaml
Servicios disponibles:
  - mysql: Puerto 3306 (base de datos usuarios y autenticación)
  - mongo: Puerto 27017 (base de datos proyectos y autores)
  - backend: Puerto 3000 (API REST)
  - frontend: Puerto 3001 (Aplicación web)
```

### Variables de Entorno

#### Backend (.env)

```bash
# Base de datos MySQL (usuarios)
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=plataforma_user
DB_PASSWORD=plataforma_pass
DB_NAME=plataforma_db

# Base de datos MongoDB (proyectos)
MONGO_URI=mongodb://mongo:27017/plataforma_projects

# Scopus API
SCOPUS_API_KEY=92bbe03da3e9b6a8a507ed53531823bf
SCOPUS_API_BASE_URL=https://api.elsevier.com/content

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# App
PORT=3000
NODE_ENV=development
```

#### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Comandos Docker Útiles

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend

# Reconstruir imágenes
docker-compose build

# Reiniciar un servicio
docker-compose restart backend

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (CUIDADO: borra datos)
docker-compose down -v

# Ejecutar comandos en contenedor
docker exec -it plataforma-backend sh
docker exec -it plataforma-mysql mysql -uplataforma_user -pplataforma_pass plataforma_db
docker exec -it plataforma-mongo mongosh plataforma_projects
```

### Volúmenes Persistentes

Los datos se mantienen entre reinicios gracias a volúmenes Docker:

- `mysql_data`: Datos de usuarios y autenticación (MySQL)
- `mongo_data`: Proyectos de investigación importados de Scopus (MongoDB)

---

## 🔗 URLs

- **Backend API**: http://localhost:3000
- **Frontend App**: http://localhost:3001
- **Health Check**: http://localhost:3000/health
- **MySQL**: localhost:3306
- **MongoDB**: localhost:27017

---

## 📂 Estructura Frontend

```
frontend/src/
├── app/
│   ├── layout.tsx                    # Layout principal
│   ├── page.tsx                      # Home
│   ├── auth/
│   │   ├── login/page.tsx           # Página de login
│   │   └── register/page.tsx        # Página de registro
│   └── projects/
│       ├── page.tsx                  # Lista de proyectos guardados
│       └── search/page.tsx           # Búsqueda en Scopus
├── components/
│   └── Navigation.tsx                # Barra de navegación
├── features/
│   ├── auth/
│   │   ├── components/              # Componentes de autenticación
│   │   ├── context/                 # AuthContext
│   │   └── services/                # authService
│   └── projects/
│       ├── components/
│       │   ├── ProjectCard.tsx      # Tarjeta de proyecto
│       │   └── SearchResults.tsx    # Resultados de búsqueda
│       └── services/
│           └── project.service.ts   # API de proyectos
├── services/
│   └── api.service.ts               # Cliente HTTP base
└── types/
    ├── auth.types.ts                # Tipos de autenticación
    └── project.ts                   # Tipos de proyectos
```

---

## 📝 Estado del Proyecto

### ✅ Completado

**Infraestructura y Configuración:**

- [x] Estructura de proyecto con arquitectura hexagonal
- [x] Configuración de TypeORM con MySQL
- [x] Configuración de Mongoose con MongoDB
- [x] Dockerización completa (MySQL, MongoDB, Backend, Frontend)
- [x] Variables de entorno configuradas
- [x] CORS configurado
- [x] Health check endpoint

**Gestión de Usuarios:**

- [x] Sistema de gestión de usuarios completo
- [x] Autenticación JWT
- [x] Registro y login de usuarios
- [x] Validación con Value Objects
- [x] Hash de contraseñas con bcrypt
- [x] CRUD completo de usuarios

**Frontend:**

- [x] Frontend con Next.js 14
- [x] Sistema de autenticación en frontend
- [x] Context API para estado global
- [x] Páginas de login y registro
- [x] Navegación con estado de autenticación
- [x] Diseño responsive con Tailwind CSS

**Gestión de Proyectos:**

- [x] Integración con Scopus API (Elsevier)
- [x] Búsqueda avanzada en Scopus
- [x] Importación de artículos desde Scopus
- [x] Almacenamiento en MongoDB
- [x] Búsqueda de texto completo local
- [x] Filtros por autor, keyword, afiliación
- [x] Páginas de búsqueda y listado de proyectos
- [x] Componentes ProjectCard y SearchResults
- [x] Paginación de resultados (25 items/página)
- [x] API REST completa para proyectos

### 🚧 En Desarrollo

- [ ] Sistema de equipos y colaboradores
- [ ] Dashboard de usuario con estadísticas
- [ ] Visualización de métricas de proyectos
- [ ] Exportación de datos (CSV, PDF)
- [ ] Sistema de favoritos y colecciones

### 📋 Próximos Pasos

1. Implementar sistema de equipos y colaboración
2. Dashboard con gráficos y estadísticas
3. Sistema de notificaciones
4. Roles y permisos por proyecto
5. Upload de archivos y documentos
6. Testing (Jest + React Testing Library)
7. CI/CD con GitHub Actions
8. Despliegue en producción
9. Caché de resultados de Scopus
10. Sincronización automática de citas

---

## 📚 Documentación Adicional

- [Backend README](./backend/README.md) - Detalles de arquitectura hexagonal
- [Frontend README](./frontend/README.md) - Detalles de estructura y componentes

## 🤝 Buenas Prácticas

- Mantener dominio libre de dependencias
- Usar inyección de dependencias
- Validar en el edge (DTOs)
- Tipado estricto
- Commits convencionales
- Code review antes de merge
