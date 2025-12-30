# 🎨 Frontend - Next.js 14 con TypeScript

Aplicación web moderna desarrollada con Next.js 14, TypeScript y Tailwind CSS. Interfaz de usuario para la exploración, búsqueda y gestión de proyectos de investigación científica.

## ✨ Características

- ⚡ **Next.js 14**: App Router con Server Components
- 🎨 **Tailwind CSS**: Diseño responsive y moderno
- 🔐 **Autenticación**: Context API con JWT
- 📱 **Responsive**: Mobile-first design
- 🔍 **Búsqueda Avanzada**: Integración con Scopus API
- 📊 **Estadísticas**: Visualización en tiempo real
- 🎯 **Feature-based**: Organización por funcionalidad
- ✅ **TypeScript**: Type-safe en toda la aplicación

## 📁 Estructura del Proyecto

```
src/
├── app/                           # App Router de Next.js
│   ├── layout.tsx                 # Layout principal con navegación
│   ├── page.tsx                   # Página de inicio (estadísticas)
│   ├── globals.css                # Estilos globales + Tailwind
│   │
│   ├── auth/                      # Autenticación
│   │   ├── login/page.tsx         # Inicio de sesión
│   │   └── register/page.tsx      # Registro de usuario
│   │
│   ├── browse/                    # Exploración pública
│   │   └── page.tsx               # Listado con filtros (sin auth)
│   │
│   ├── projects/                  # Gestión de proyectos
│   │   ├── page.tsx               # Mis proyectos (autenticado)
│   │   └── search/page.tsx        # Búsqueda en Scopus (autenticado)
│   │
│   ├── profile/                   # Perfil de usuario
│   │   └── page.tsx               # Información personal y stats
│   │
│   └── settings/                  # Configuración
│       └── page.tsx               # Edición de perfil y preferencias
│
├── features/                      # Funcionalidades por dominio
│   └── projects/
│       └── components/
│           ├── ProjectCard.tsx    # Tarjeta de proyecto
│           └── SearchResults.tsx  # Resultados de Scopus
│
├── shared/                        # Recursos compartidos
│   ├── components/
│   │   └── Navigation.tsx         # Navbar con menú usuario
│   └── contexts/
│       └── AuthContext.tsx        # Estado global de autenticación
│
├── services/                      # Servicios de API
│   ├── api.service.ts             # Cliente HTTP base
│   ├── auth.service.ts            # Autenticación
│   └── project.service.ts         # Proyectos
│
└── types/                         # Tipos TypeScript
    ├── index.ts                   # Tipos generales
    └── project.ts                 # Tipos de proyectos y Scopus
```

## 🚀 Instalación y Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

```bash
cp config/.env.example config/.env.local
# O también funciona en la raíz
cp .env.example .env.local
```

Editar `.env.local`:

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en **http://localhost:3001**

### 4. Build para Producción

```bash
npm run build
npm run start
```

---

## 📄 Páginas Principales

### 🏠 Inicio (`/`)

- **Acceso**: Público
- **Características**:
  - Estadísticas en tiempo real (proyectos, autores, citaciones)
  - Proyectos destacados (6 tarjetas)
  - Hero section con CTA
  - Sección de features
  - Footer completo

### 🌐 Explorar Proyectos (`/browse`)

- **Acceso**: Público
- **Características**:
  - 280+ proyectos científicos precargados
  - Búsqueda en tiempo real por título, autor, keywords
  - Filtro por año de publicación
  - Ordenar por fecha o citaciones
  - Paginación (12 por página)
  - Tarjetas con DOI y Scopus links
  - Sin necesidad de login

### 🔍 Buscar en Scopus (`/projects/search`)

- **Acceso**: Requiere autenticación
- **Características**:
  - Búsqueda directa en Scopus API
  - Sintaxis avanzada (TITLE, AUTHOR-NAME, KEY, etc.)
  - Ejemplos colapsables
  - Resultados con paginación
  - Importación con un clic
  - Indicadores de proyectos importados
  - Mensajes de éxito/error

### 📚 Mis Proyectos (`/projects`)

- **Acceso**: Requiere autenticación
- **Características**:
  - Listado de proyectos importados
  - Búsqueda local
  - Filtrado
  - Gestión personal
  - Link a búsqueda en Scopus

### 👤 Perfil (`/profile`)

- **Acceso**: Requiere autenticación
- **Características**:
  - Avatar con iniciales
  - Información completa del usuario
  - Estadísticas personales:
    - Proyectos guardados
    - Días como miembro
    - Estado de verificación
  - Acciones rápidas (settings, proyectos, buscar, explorar)

### ⚙️ Configuración (`/settings`)

- **Acceso**: Requiere autenticación
- **Características**:
  - **Edición de perfil**: Nombre, institución, biografía
  - **Seguridad**: Cambio de contraseña, verificación email
  - **Preferencias**: Notificaciones, perfil público
  - **Zona de peligro**: Eliminación de cuenta

### 🔐 Autenticación (`/auth/*`)

- **Login** (`/auth/login`):
  - Formulario de inicio de sesión
  - Validación de campos
  - Gestión de errores
  - Redirección post-login
- **Registro** (`/auth/register`):
  - Formulario completo
  - Validación en tiempo real
  - Campos opcionales (institución, bio)
  - Selección de rol

---

## 🎨 Componentes Principales

### Navigation (`shared/components/Navigation.tsx`)

```typescript
// Barra de navegación responsive
- Logo con link a inicio
- Menú principal:
  - Inicio (siempre visible)
  - Explorar Proyectos (siempre visible)
  - Buscar en Scopus (siempre visible)
  - Mis Proyectos (solo autenticado)
- Usuario autenticado:
  - Dropdown menu con:
    - Mi Perfil
    - Configuración
    - Cerrar sesión
- Usuario no autenticado:
  - Botón Iniciar sesión
  - Botón Registrarse
```

### ProjectCard (`features/projects/components/ProjectCard.tsx`)

```typescript
// Tarjeta de proyecto reutilizable
interface Props {
  project: Project;
  onDelete?: (id: string) => void;
}
// Muestra: título, autores, año, citaciones, keywords, enlaces
```

### SearchResults (`features/projects/components/SearchResults.tsx`)

```typescript
// Resultados de búsqueda en Scopus
interface Props {
  results: ScopusSearchEntry[];
  importingIds: Set<string>;
  importedIds: Set<string>;
  onImport: (scopusId: string) => void;
}
// Tarjetas con botón de importar, indicadores de estado
```

---

## 🔐 Autenticación

### AuthContext

```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

// Uso en componentes
const { user, isAuthenticated, logout } = useAuth();
```

### Protección de Rutas

```typescript
// En páginas que requieren autenticación
useEffect(() => {
  if (!isLoading && !isAuthenticated) {
    router.push('/auth/login');
  }
}, [isAuthenticated, isLoading, router]);
```

### Almacenamiento de Token

```typescript
// authService.ts
localStorage.setItem('auth_token', token);
localStorage.setItem('user', JSON.stringify(user));
```

---

## 🌐 Servicios

### authService

```typescript
class AuthService {
  async register(data: RegisterData): Promise<UserResponse>;
  async login(data: LoginData): Promise<LoginResponse>;
  async getProfile(): Promise<UserResponse>;
  logout(): void;
  getToken(): string | null;
  getUser(): User | null;
}
```

### projectService

```typescript
class ProjectService {
  // Públicos
  async getPublicProjects(limit, skip): Promise<Project[]>;

  // Autenticados
  async getMyProjects(limit, skip): Promise<Project[]>;
  async searchScopus(query, limit, start): Promise<ScopusSearchResult>;
  async importFromScopus(scopusId): Promise<Project>;
}
```

---

## 🎯 Tipos TypeScript

### Proyecto

```typescript
interface Project {
  id: string;
  scopusId: string;
  title: string;
  abstract?: string;
  doi?: string;
  publicationDate: string;
  citationCount: number;
  sourceTitle?: string;
  scopusUrl?: string;
  keywords?: string[];
  authors?: Author[];
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}
```

### Autor

```typescript
interface Author {
  authId: string;
  authName: string;
  affiliation?: string;
  scopusAuthorId?: string;
  areaOfResearch?: string;
}
```

### Usuario

```typescript
interface User {
  id: number;
  guid: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  institution?: string;
  bio?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Resultado de Scopus

```typescript
interface ScopusSearchResult {
  totalResults: number;
  startIndex: number;
  itemsPerPage: number;
  entries: ScopusSearchEntry[];
}

interface ScopusSearchEntry {
  scopusId: string;
  title: string;
  authors?: ScopusAuthor[];
  sourceTitle?: string;
  publicationDate?: string;
  citationCount?: number;
  doi?: string;
  url?: string;
  keywords?: string[];
  openAccess?: boolean;
}
```

---

## 🎨 Estilos y Diseño

### Tailwind CSS

Configuración en `tailwind.config.js`:

```javascript
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // blue-600
        secondary: '#64748b', // slate-500
      },
    },
  },
};
```

### Clases Comunes

```css
/* Botones primarios */
.btn-primary {
  @apply px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition;
}

/* Tarjetas */
.card {
  @apply bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition;
}

/* Inputs */
.input {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500;
}
```

---

## 📱 Responsive Design

### Breakpoints

```
sm:   640px   # Small devices (phones)
md:   768px   # Medium devices (tablets)
lg:   1024px  # Large devices (desktops)
xl:   1280px  # Extra large devices
2xl:  1536px  # 2X large devices
```

### Ejemplo

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* 1 columna en móvil, 2 en tablet, 3 en desktop */}
</div>
```

---

## 🔧 Scripts NPM

```bash
npm run dev          # Desarrollo (puerto 3001)
npm run build        # Build optimizado
npm run start        # Servidor de producción
npm run lint         # ESLint
npm run format       # Prettier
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
EXPOSE 3001
CMD ["npm", "run", "start"]
```

### Docker Compose

```yaml
frontend:
  build: ./frontend
  ports:
    - '3001:3001'
  environment:
    - NEXT_PUBLIC_API_URL=http://backend:3000
  depends_on:
    - backend
```

---

## 🧪 Testing (Futuro)

```bash
npm run test          # Jest tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

---

## 📊 Optimizaciones

### Next.js

- **App Router**: Server Components por defecto
- **Image Optimization**: next/image
- **Font Optimization**: next/font
- **Code Splitting**: Automático
- **Static Generation**: Páginas públicas

### Performance

- Lazy loading de componentes
- Debounce en búsquedas
- Paginación de resultados
- Caché de datos en Context
- Optimistic UI updates

---

## 🔒 Seguridad

- Validación de formularios en cliente y servidor
- Sanitización de inputs
- HTTPS en producción
- HttpOnly cookies (futuro)
- CSRF protection (futuro)
- XSS prevention (React escaping)

---

## 📚 Recursos

- [Next.js 14 Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

**Versión**: 1.0.0  
**Última actualización**: Diciembre 2025

## 🧪 Scripts Disponibles

- `npm run dev` - Ejecuta en modo desarrollo
- `npm run build` - Compila el proyecto
- `npm run start` - Ejecuta en producción
- `npm run lint` - Ejecuta el linter
- `npm run format` - Formatea el código

## 🏗️ Arquitectura

### Organización por Features

Cada feature tiene su propia carpeta con componentes, hooks y servicios específicos:

```
features/
  user/
    components/
    hooks/
    services/
```

### Server Components vs Client Components

- Por defecto usa Server Components (mejor rendimiento)
- Usa `'use client'` solo cuando necesites interactividad

### Comunicación con Backend

El servicio API está centralizado en [src/services/api.service.ts](src/services/api.service.ts):

```typescript
import { apiService } from '@/services/api.service';

const data = await apiService.get('/endpoint');
```

## 🌍 Variables de Entorno

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Variables con `NEXT_PUBLIC_` son accesibles en el cliente.

## 📚 Buenas Prácticas

- Usar Server Components por defecto
- Client Components solo cuando sea necesario (interactividad, hooks)
- Organizar por features/dominios
- Centralizar llamadas API en services
- Usar TypeScript estricto
- Loading y Error boundaries para mejor UX
- Tailwind CSS para estilos consistentes

## 🔗 Conexión con Backend

El frontend está configurado para conectarse al backend NestJS:

- Backend: http://localhost:3000
- Frontend: http://localhost:3001

### API Endpoints Principales

- `POST /auth/register` - Registro de usuario
- `POST /auth/login` - Autenticación
- `GET /projects/search/scopus` - Búsqueda en Scopus
- `POST /projects/import/scopus` - Importar artículo (crea/reutiliza autores automáticamente)
- `GET /projects` - Listar proyectos (incluye autores poblados con datos completos)

## 🎨 Tailwind CSS

Utiliza clases de Tailwind para estilos. Configuración en [tailwind.config.js](tailwind.config.js).
