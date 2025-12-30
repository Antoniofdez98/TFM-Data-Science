# 🔧 Backend - NestJS con Arquitectura Hexagonal

API REST desarrollada con NestJS 10 y TypeScript siguiendo los principios de Arquitectura Hexagonal (Ports & Adapters). Gestiona usuarios, autenticación y proyectos científicos con integración a Scopus API.

## ✨ Características

- 🏗️ **Arquitectura Hexagonal**: Separación clara entre dominio, aplicación e infraestructura
- 🔐 **Autenticación JWT**: Sistema seguro con bcrypt y tokens
- 🗄️ **Dual Database**: MySQL para usuarios + MongoDB para proyectos
- 📡 **Integración Scopus**: Búsqueda e importación de artículos científicos
- ✅ **Validación Robusta**: class-validator + DTOs
- 📝 **TypeScript**: Type-safe en toda la aplicación
- 🐳 **Docker Ready**: Containerización completa

## 📁 Estructura del Proyecto

```
src/
├── domain/                         # Capa de dominio (núcleo del negocio)
│   ├── entities/                  # Entidades de dominio
│   │   ├── user.entity.ts         # Usuario (MySQL) - TypeORM
│   │   ├── project.entity.ts      # Proyecto (MongoDB) - Mongoose
│   │   └── author.entity.ts       # Autor científico (MongoDB) - Mongoose
│   ├── repositories/              # Interfaces de repositorios (ports)
│   │   ├── user.repository.interface.ts
│   │   ├── project.repository.interface.ts
│   │   └── author.repository.interface.ts
│   └── value-objects/             # Objetos de valor
│       ├── email.value-object.ts
│       └── password.value-object.ts
│
├── application/                    # Capa de aplicación
│   ├── use-cases/                 # Casos de uso (lógica de negocio)
│   │   ├── auth/
│   │   │   ├── register.use-case.ts       # Registro de usuarios
│   │   │   └── login.use-case.ts          # Inicio de sesión
│   │   ├── users/
│   │   │   ├── create-user.use-case.ts
│   │   │   └── find-user.use-case.ts
│   │   └── projects/
│   │       ├── search-scopus.use-case.ts        # Búsqueda en Scopus
│   │       ├── import-from-scopus.use-case.ts   # Importación desde Scopus
│   │       └── list-projects.use-case.ts        # Listado con población
│   ├── dtos/                      # Data Transfer Objects
│   │   ├── register.dto.ts
│   │   ├── login.dto.ts
│   │   ├── project.dto.ts         # Incluye authors[] poblado
│   │   └── author.dto.ts
│   └── services/                  # Servicios de aplicación
│       └── scopus.service.ts      # Cliente Scopus API
│
└── infrastructure/                 # Capa de infraestructura (adaptadores)
    ├── modules/                   # Módulos de NestJS
    │   ├── auth/
    │   │   ├── auth.module.ts
    │   │   └── strategies/        # JWT Strategy
    │   ├── user/
    │   │   ├── user.module.ts
    │   │   └── user.controller.ts
    │   └── project/
    │       ├── project.module.ts
    │       └── project.controller.ts
    ├── repositories/              # Implementaciones de repositorios
    │   ├── user.repository.ts     # TypeORM (MySQL)
    │   ├── project.repository.ts  # Mongoose (MongoDB)
    │   └── author.repository.ts   # Mongoose (MongoDB)
    ├── schemas/                   # Schemas de Mongoose
    │   ├── project.schema.ts      # Schema de Project
    │   └── author.schema.ts       # Schema de Author
    ├── config/                    # Configuración
    │   ├── database.config.ts     # MySQL + MongoDB
    │   └── jwt.config.ts          # JWT settings
    └── app.module.ts              # Módulo raíz
```

## 🚀 Instalación y Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

```bash
cp config/.env.example config/.env
```

Editar `config/.env`:

```env
# Servidor
PORT=3000
NODE_ENV=development

# MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=root_password
MYSQL_DATABASE=research_platform

# MongoDB
MONGODB_URI=mongodb://localhost:27017/research_platform

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# Scopus API
SCOPUS_API_KEY=your_scopus_api_key
SCOPUS_API_URL=https://api.elsevier.com/content

# CORS
FRONTEND_URL=http://localhost:3001
```

### 3. Iniciar Bases de Datos

**Con Docker:**

```bash
docker-compose up -d mysql mongodb
```

**Localmente:**

- MySQL 8.0+ en puerto 3306
- MongoDB 7.0+ en puerto 27017

### 4. Ejecutar Migraciones (MySQL)

```bash
npm run typeorm migration:run
```

### 5. Iniciar el Servidor

```bash
# Desarrollo (hot-reload)
npm run start:dev

# Producción
npm run build
npm run start:prod
```

El servidor estará disponible en **http://localhost:3000**

---

## 📡 API Endpoints

### Autenticación

#### Registro

```http
POST /auth/register
Content-Type: application/json

{
  "email": "researcher@university.edu",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "RESEARCHER",
  "institution": "Stanford University",
  "bio": "AI Researcher specializing in NLP"
}

Response: 201 Created
{
  "id": 1,
  "guid": "123e4567-e89b-12d3-a456-426614174000",
  "email": "researcher@university.edu",
  "firstName": "John",
  "lastName": "Doe",
  "fullName": "John Doe",
  "role": "RESEARCHER",
  "institution": "Stanford University",
  "bio": "AI Researcher specializing in NLP",
  "isActive": true,
  "emailVerified": false,
  "createdAt": "2025-12-29T10:00:00Z",
  "updatedAt": "2025-12-29T10:00:00Z"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "researcher@university.edu",
  "password": "SecurePass123"
}

Response: 200 OK
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "guid": "123e4567-e89b-12d3-a456-426614174000",
    "email": "researcher@university.edu",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "role": "RESEARCHER",
    "institution": "Stanford University",
    "bio": "AI Researcher specializing in NLP"
  }
}
```

#### Perfil

```http
GET /auth/profile
Authorization: Bearer {token}

Response: 200 OK
{
  "id": 1,
  "guid": "123e4567-e89b-12d3-a456-426614174000",
  "email": "researcher@university.edu",
  "firstName": "John",
  "lastName": "Doe",
  "role": "RESEARCHER"
}
```

### Proyectos

#### Listar Proyectos Públicos

```http
GET /projects/public?limit=50&skip=0

Response: 200 OK
[
  {
    "id": "64a1b2c3d4e5f6789012",
    "scopusId": "2-s2.0-85123456789",
    "title": "Deep Learning for Medical Image Analysis",
    "abstract": "This study presents...",
    "doi": "10.1016/j.artmed.2024.102345",
    "publicationDate": "2024-03-15T00:00:00Z",
    "citationCount": 45,
    "sourceTitle": "Artificial Intelligence in Medicine",
    "scopusUrl": "https://www.scopus.com/record/display.uri?...",
    "keywords": ["deep learning", "medical imaging", "CNN"],
    "authors": [
      {
        "authId": "57123456789",
        "authName": "Smith, J.",
        "affiliation": "Stanford Medical School",
        "scopusAuthorId": "57123456789"
      }
    ],
    "createdBy": null,
    "createdAt": "2025-12-29T10:00:00Z",
    "updatedAt": "2025-12-29T10:00:00Z"
  }
]
```

#### Listar Mis Proyectos

```http
GET /projects/my-projects?limit=50&skip=0
Authorization: Bearer {token}

Response: 200 OK (mismo formato que /public)
```

#### Buscar en Scopus

```http
GET /projects/search/scopus?query=machine learning&limit=25&start=0
Authorization: Bearer {token}

Response: 200 OK
{
  "totalResults": 152340,
  "startIndex": 0,
  "itemsPerPage": 25,
  "entries": [
    {
      "scopusId": "2-s2.0-85987654321",
      "title": "Advances in Machine Learning Algorithms",
      "authors": [
        {
          "fullName": "Zhang, W.",
          "scopusAuthorId": "57987654321"
        }
      ],
      "sourceTitle": "Nature Machine Intelligence",
      "publicationDate": "2024-11-20T00:00:00Z",
      "citationCount": 12,
      "doi": "10.1038/s42256-024-00891-x",
      "url": "https://www.scopus.com/record/display.uri?...",
      "keywords": ["machine learning", "algorithms", "optimization"],
      "openAccess": true
    }
  ]
}
```

#### Importar Proyecto desde Scopus

```http
POST /projects/import/scopus
Authorization: Bearer {token}
Content-Type: application/json

{
  "scopusId": "2-s2.0-85987654321"
}

Response: 201 Created
{
  "id": "64a1b2c3d4e5f6789013",
  "scopusId": "2-s2.0-85987654321",
  "title": "Advances in Machine Learning Algorithms",
  "authors": [...],
  "createdBy": "123e4567-e89b-12d3-a456-426614174000",
  ...
}
```

---

## 🗄️ Schemas de Base de Datos

### MySQL - User Entity

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 36, unique: true })
  guid: string; // UUID

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string; // Hash bcrypt

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  fullName?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.RESEARCHER,
  })
  role: UserRole;

  @Column({ type: 'varchar', length: 255, nullable: true })
  institution?: string;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

### MongoDB - Project Schema

```typescript
@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, unique: true, index: true })
  scopusId: string; // EID de Scopus

  @Prop({ required: true })
  title: string;

  @Prop()
  abstract?: string;

  @Prop()
  doi?: string;

  @Prop({ type: Date })
  publicationDate?: Date;

  @Prop({ default: 0 })
  citationCount: number;

  @Prop()
  sourceTitle?: string;

  @Prop()
  scopusUrl?: string;

  @Prop({ type: [String], default: [] })
  keywords: string[];

  @Prop({ type: [mongoose.Schema.Types.ObjectId], ref: 'Author', default: [] })
  authorIds: mongoose.Types.ObjectId[];

  @Prop({ type: String, nullable: true, index: true })
  createdBy?: string | null; // GUID del usuario (null = público)
}
```

### MongoDB - Author Schema

```typescript
@Schema({ timestamps: true })
export class Author {
  @Prop({ required: true, unique: true, index: true })
  scopusAuthorId: string;

  @Prop()
  authId?: string;

  @Prop({ required: true })
  authName: string;

  @Prop()
  affiliation?: string;

  @Prop()
  areaOfResearch?: string;
}
```

---

## 🔒 Autenticación y Autorización

### JWT Strategy

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.sub,
      guid: payload.guid,
      email: payload.email,
      role: payload.role,
    };
  }
}
```

### Guards

```typescript
// Proteger rutas con JWT
@UseGuards(JwtAuthGuard)
@Get('my-projects')
async listMyProjects(@Request() req) {
  const userGuid = req.user.guid;
  return this.listProjectsUseCase.execute(50, 0, userGuid);
}
```

---

## 🔬 Integración con Scopus API

### ScopusService

```typescript
@Injectable()
export class ScopusService {
  private readonly apiKey = process.env.SCOPUS_API_KEY;
  private readonly baseUrl = process.env.SCOPUS_API_URL;

  async search(query: string, count: number, start: number) {
    const response = await axios.get(`${this.baseUrl}/search/scopus`, {
      params: { query, count, start },
      headers: {
        'X-ELS-APIKey': this.apiKey,
        Accept: 'application/json',
      },
    });
    return this.parseSearchResults(response.data);
  }

  async getArticleDetails(scopusId: string) {
    const response = await axios.get(`${this.baseUrl}/abstract/eid/${scopusId}`, {
      headers: {
        'X-ELS-APIKey': this.apiKey,
        Accept: 'application/json',
      },
    });
    return this.parseArticleDetails(response.data);
  }
}
```

### Sintaxis de Búsqueda Soportada

```
TITLE(climate change)          # Por título
AUTHOR-NAME(Smith)             # Por autor
KEY(machine learning)          # Por palabra clave
AFFIL(Stanford)                # Por afiliación
SRCTITLE(Nature)               # Por revista

# Operadores lógicos
query AND query
query OR query
query AND NOT query
```

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

---

## 📊 Logs y Debugging

### Niveles de Log

```typescript
console.log('[PROJECT CONTROLLER] 🔍 Búsqueda en Scopus iniciada');
console.log('[PROJECT CONTROLLER] Query:', searchDto.query);
console.log('[PROJECT CONTROLLER] ✅ Resultados:', result.totalResults);
```

### Logs en Desarrollo

```bash
npm run start:dev
# Ver logs en consola con colores
```

---

## 🐳 Docker

### Dockerfile

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "run", "start:prod"]
```

### Docker Compose

```yaml
backend:
  build: ./backend
  ports:
    - '3000:3000'
  environment:
    - MYSQL_HOST=mysql
    - MONGODB_URI=mongodb://mongodb:27017/research_platform
  depends_on:
    - mysql
    - mongodb
```

---

## 📝 Scripts NPM

```bash
npm run start          # Iniciar (producción)
npm run start:dev      # Desarrollo con hot-reload
npm run start:debug    # Modo debug
npm run build          # Compilar TypeScript
npm run format         # Formatear con Prettier
npm run lint           # Linter con ESLint
npm run test           # Tests unitarios
npm run test:e2e       # Tests E2E
npm run test:cov       # Coverage
```

---

## 🔧 Configuración Adicional

### CORS

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
});
```

### Validation Pipe

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

---

## 📚 Recursos

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Mongoose Documentation](https://mongoosejs.com)
- [Scopus API Docs](https://dev.elsevier.com/documentation/ScopusSearchAPI.wadl)

---

**Versión**: 1.0.0  
**Última actualización**: Diciembre 2025
npm install

# Copiar archivo de variables de entorno

cp config/.env.example config/.env

# O copiar el de la raíz (para compatibilidad)

cp .env.example .env

````

## 🏃‍♂️ Ejecución

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
````

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Cobertura
npm run test:cov
```

## 📝 Scripts Disponibles

- `npm run start:dev` - Ejecuta en modo desarrollo con hot-reload
- `npm run build` - Compila el proyecto
- `npm run lint` - Ejecuta el linter
- `npm run format` - Formatea el código con Prettier

## 🏗️ Arquitectura Hexagonal

### Principios

1. **Domain**: Contiene la lógica de negocio pura, sin dependencias externas
   - `Author.entity.ts`: Modelo de autor con `incrementPublicationCount()`
   - `Project.entity.ts`: Modelo de proyecto con referencias `authorIds[]`
   - Interfaces de repositorios (ports)

2. **Application**: Orquesta los casos de uso y define los DTOs
   - `ImportFromScopusUseCase`: Usa patrón findOrCreate para autores
   - `ListProjectsUseCase`: Popula autores desde IDs

3. **Infrastructure**: Implementa los adaptadores (DB, HTTP, servicios externos)
   - `AuthorRepository`: Implementa findOrCreate con upsert
   - `ProjectRepository`: Gestiona referencias a autores
   - Schemas de Mongoose con índices optimizados

### Flujo de datos

```
HTTP Request → Controller → Use Case → Repository Interface → Repository Implementation → Database
```

### Sistema de Autores Normalizado

```
Importar desde Scopus:
1. ScopusService obtiene artículo con autores
2. ImportFromScopusUseCase procesa cada autor:
   - AuthorRepository.findOrCreate(scopusAuthorId)
   - Si existe: incrementa publicationCount
   - Si no existe: crea nuevo registro
3. ProjectRepository guarda con authorIds[]

Listar proyectos:
1. ProjectRepository obtiene proyectos con authorIds
2. ListProjectsUseCase llama AuthorRepository.findByIds()
3. Mapea autores a cada proyecto
4. Devuelve DTOs con autores completos
```

## 🔌 Endpoints

### Auth

- `POST /auth/register` - Registro de usuario
- `POST /auth/login` - Inicio de sesión
- `GET /auth/profile` - Perfil del usuario autenticado

### Users

- `GET /users` - Listar todos los usuarios
- `GET /users/:id` - Obtener usuario por ID
- `PUT /users/:id` - Actualizar usuario
- `DELETE /users/:id` - Eliminar usuario

### Projects

- `GET /projects/search/scopus` - Buscar artículos en Scopus
- `POST /projects/import/scopus` - Importar artículo desde Scopus (crea autores si no existen)
- `GET /projects` - Listar proyectos guardados (con autores poblados)

### Health

- `GET /health` - Health check del servidor

## 🌍 Variables de Entorno

Ver `.env.example` para la configuración necesaria.

## 📚 Buenas Prácticas

- Las entidades de dominio no deben conocer el framework
- Los casos de uso dependen de interfaces, no de implementaciones
- Usar inyección de dependencias para desacoplar capas
- Validar datos en los DTOs con class-validator
- Separar entidades de dominio de entidades de base de datos
