# PLAN — BO-06: Implementar BFF (Backend for Frontend)

## 📋 Requisito (Backlog)
- **Dependencias:** BO-02, BO-03 (políticas y decisiones)
- **Criterio de aceptación:**
  - Servicio ejecutable
  - Valida identidad
  - Resuelve permisos en servidor
  - Maneja configuración sin exponer credenciales
  - Pruebas de rechazo a solicitudes no autorizadas

## 🎯 Objetivo

Crear un **Backend for Frontend (BFF)** confiable que:
1. **Autentica** al usuario administrativo (mecanismo local para MVP)
2. **Valida permisos** antes de conectar con microservicios
3. **Integra** con Catalog, Inventory y Commerce
4. **Maneja errores** sin exponer credenciales internas
5. **NO expone** credenciales de los microservicios al navegador

## 🏗️ Arquitectura

```
Frontend (React/TypeScript)
    ↓ HTTPS/CORS
BFF (Node.js/NestJS)
    ├─ Auth (JWT/Session)
    ├─ Permission resolver
    ├─ Request validation
    └─ Microservice proxies
        ├─ Catalog
        ├─ Inventory
        └─ Commerce
```

## 📦 Stack Tecnológico Propuesto

Usar **NestJS** (ya usado en los microservicios existentes):

```bash
npm install @nestjs/core @nestjs/common @nestjs/jwt @nestjs/passport passport-jwt
npm install class-validator class-transformer
npm install dotenv
npm install --save-dev @nestjs/cli
```

## 📁 Estructura de Carpetas

```
bff/
├── src/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── jwt.strategy.ts
│   │   └── local.strategy.ts (para desarrollo local)
│   ├── permissions/
│   │   ├── permissions.module.ts
│   │   ├── permissions.service.ts
│   │   └── permissions.guard.ts
│   ├── catalog/
│   │   ├── catalog.module.ts
│   │   ├── catalog.service.ts
│   │   └── catalog.controller.ts
│   ├── inventory/
│   │   ├── inventory.module.ts
│   │   ├── inventory.service.ts
│   │   └── inventory.controller.ts
│   ├── orders/
│   │   ├── orders.module.ts
│   │   ├── orders.service.ts
│   │   └── orders.controller.ts
│   ├── common/
│   │   ├── decorators/
│   │   ├── filters/
│   │   └── interceptors/
│   ├── config/
│   │   └── configuration.ts
│   ├── app.module.ts
│   └── main.ts
├── test/
├── .env.example
├── package.json
└── tsconfig.json
```

## 🔑 Componentes Clave

### 1. **Autenticación Local (MVP)**

Para desarrollo local, implementar simple:
```typescript
// auth.service.ts
- Generar JWT con claims mínimos: { id, email, role }
- NO usar credenciales de Catalog/Inventory/Commerce
- Validar contra una tabla local `users`
- Expiración: 1 hora (por ahora)
```

**Criterios de Supabase future-proof:**
- Usar formato JWT estándar
- Role en claims
- Preparar para migrate later

### 2. **Permission Resolver**

Implementar lógica basada en tabla local `roles_permissions`:
```typescript
// permissions.service.ts
{
  ADMIN: ['*'],  // All operations
  MANAGER: [
    'catalog:read', 'catalog:write',
    'inventory:read', 'inventory:write',
    'orders:read', 'orders:update-status', 'orders:process-payment'
  ],
  OPERATOR: [
    'catalog:read',
    'inventory:read', 'inventory:write',
    'orders:read', 'orders:update-status'
  ]
}
```

**Decisión BO-06 importante:**
> Transferencias: ADMIN + MANAGER (como aprobado)
> Operador NO tiene permiso para transferencias

### 3. **Microservice Proxies**

No exponer credenciales en frontend:

```typescript
// catalog.service.ts
async listProducts(query) {
  // BFF tiene credenciales internas
  const response = await fetch(`http://localhost:3001/api/products`, {
    headers: {
      'Authorization': `Bearer ${process.env.CATALOG_SERVICE_KEY}`,
      'X-Request-ID': generateId()
    },
    body: JSON.stringify(query)
  });
  
  // Enriquecer respuesta antes de enviar al frontend
  return sanitizeResponse(response);
}
```

### 4. **Error Handling**

```typescript
// Nunca exponer esto al frontend:
❌ Database connection strings
❌ Internal service URLs
❌ Service credentials
❌ Full stack traces

✅ Exponer:
✓ Error code (AUTHORIZATION_DENIED, NOT_FOUND, etc.)
✓ User-friendly message
✓ Request ID para logging
```

## 🧪 Pruebas Mínimas (BO-06)

```typescript
// auth.spec.ts
✓ POST /auth/login - valida credenciales
✓ POST /auth/logout - invalida sesión
✓ GET /auth/me - retorna usuario actual
✓ Rechaza token inválido (401)
✓ Rechaza token expirado (401)

// permissions.spec.ts
✓ MANAGER puede listar productos
✓ MANAGER CANNOT hacer transferencia
✓ OPERATOR CANNOT actualizar roles
✓ Rechaza sin token (401)
✓ Rechaza sin permiso (403)

// catalog.spec.ts
✓ Proxy GET /products
✓ Enriquece respuesta sin exponer URLs
✓ Maneja errores del servicio
```

## 📋 Tareas Específicas

### Tarea 1: Setup NestJS
```bash
cd ../bff
npm install -g @nestjs/cli
nest new bff --package-manager npm
```

### Tarea 2: Configuración env
```env
# bff/.env.example
NODE_ENV=development
PORT=3000
JWT_SECRET=your-secret-key (cambiar en producción)
JWT_EXPIRATION=3600

# Microservice URLs (local)
CATALOG_SERVICE_URL=http://localhost:3001
INVENTORY_SERVICE_URL=http://localhost:3002
COMMERCE_SERVICE_URL=http://localhost:3003

# Service credentials (nunca exponer)
CATALOG_SERVICE_KEY=internal-key-123
INVENTORY_SERVICE_KEY=internal-key-456
COMMERCE_SERVICE_KEY=internal-key-789
```

### Tarea 3: Base de datos local
```sql
-- Usuarios para MVP
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(50) NOT NULL, -- ADMIN, MANAGER, OPERATOR
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed inicial
INSERT INTO users VALUES
  ('admin-id', 'admin@licores.local', 'hashed', 'ADMIN', NOW()),
  ('manager-id', 'manager@licores.local', 'hashed', 'MANAGER', NOW()),
  ('operator-id', 'operator@licores.local', 'hashed', 'OPERATOR', NOW());

-- Matriz de permisos
CREATE TABLE role_permissions (
  role VARCHAR(50),
  permission VARCHAR(100),
  PRIMARY KEY (role, permission)
);
```

### Tarea 4: Endpoints mínimos
```
POST   /auth/login              → { email, password } → { token, user }
POST   /auth/logout             → invalida sesión
GET    /auth/me                 → usuario autenticado
GET    /auth/permissions        → permisos del usuario

GET    /api/products            → proxy de Catalog
GET    /api/products/:id        → proxy de Catalog
GET    /api/stock/:locationId   → proxy de Inventory
GET    /api/orders              → proxy de Commerce
```

### Tarea 5: Guards y Decorators
```typescript
// @UseGuards(JwtAuthGuard)
// @Permissions(['catalog:read'])
@Get('/products')
async getProducts() { ... }
```

## 🔗 Integración con Frontend

El frontend **BO-07** conectará así:

```typescript
// src/services/authService.ts (BO-07)
export async function login(email: string, password: string) {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    credentials: 'include', // Si usamos cookies
    body: JSON.stringify({ email, password })
  });
  return response.json(); // { token, user: { id, email, role } }
}

// src/services/catalogService.ts (BO-09)
export async function fetchProducts(query) {
  const response = await fetch('http://localhost:3000/api/products', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.json(); // Respuesta enriquecida, sin credenciales
}
```

## 📊 Checklist de Verificación (BO-06)

- [ ] Servidor NestJS ejecutable en puerto 3000
- [ ] Login local con JWT válido
- [ ] Logout invalida token
- [ ] Rechaza sin token (401)
- [ ] Rechaza permiso insuficiente (403)
- [ ] Proxy a Catalog sin exponer credenciales
- [ ] Proxy a Inventory sin exponer credenciales
- [ ] Manejo de errores sin stack traces
- [ ] CORS configurado para localhost:5173
- [ ] Variables de entorno en .env
- [ ] Tests de autenticación
- [ ] Tests de autorización
- [ ] No hay credenciales en respuestas
- [ ] Request IDs para trazabilidad

## ⚠️ Decisiones Pendientes (antes de BO-06)

1. **¿BDD o SQLite local?**
   - Propuesta: SQLite para MVP (simple, local, sin dependencias)
   - Después: Migrar a PostgreSQL con Supabase

2. **¿JWT en cookie o header?**
   - Propuesta: Header (`Authorization: Bearer token`)
   - Más seguro contra CSRF

3. **¿Expiración de sesión?**
   - Propuesta: 1 hora para desarrollo
   - Implementar refresh token después

4. **¿Validar password en BFF?**
   - Propuesta: bcrypt simple para MVP
   - Después: Integrar Supabase Auth

## 🚀 Después de BO-06

- **BO-07:** Autenticación y sesión frontend
- **BO-08:** Layout administrativo
- **BO-09:** Integración frontend-BFF
- **BO-10:** Componentes compartidos
- **BO-11+:** Módulos de negocio
