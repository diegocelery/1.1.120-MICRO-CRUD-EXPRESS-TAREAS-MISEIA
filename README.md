# Task Management API

Una API REST completa para gestión de tareas construida con Express.js y MongoDB.

## Características

✅ **Autenticación JWT** - Tokens seguros para proteger endpoints  
✅ **CRUD de Tareas** - Crear, leer, actualizar y eliminar tareas  
✅ **Paginación y Filtrado** - Búsqueda avanzada con filtros por estado y prioridad  
✅ **Rate Limiting** - Protección contra abuso de API  
✅ **CORS Habilitado** - Soporte para peticiones desde diferentes orígenes  
✅ **Swagger/OpenAPI** - Documentación interactiva  
✅ **MongoDB** - Base de datos NoSQL escalable  
✅ **Testing Automatizado** - Suite completa de tests con Jest y Supertest  

## Requisitos Previos

- **Node.js** >= 14.0.0
- **MongoDB** corriendo en `localhost:27018`
- **npm** >= 6.0.0

## Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar variables de entorno:**

Crea un archivo `.env` con las siguientes variables (ya incluido):
```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27018/task-management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=1h
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
BCRYPT_ROUNDS=10
```

## Ejecución

### Modo Desarrollo
```bash
npm run dev
```

### Modo Producción
```bash
npm start
```

El servidor estará disponible en: `http://localhost:3000`

## Endpoints

### Documentación Interactiva
```
http://localhost:3000/api-docs
```

### Autenticación

**Login:**
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600,
    "user": {
      "id": "...",
      "email": "user@example.com",
      "name": "User Name"
    }
  }
}
```

### Tareas

**Crear Tarea:**
```bash
POST /api/v1/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Completar proyecto",
  "description": "Implementar todos los endpoints",
  "priority": "high",
  "dueDate": "2026-05-20T23:59:59Z",
  "tags": ["importante", "proyecto"]
}
```

**Obtener Todas las Tareas:**
```bash
GET /api/v1/tasks?page=1&pageSize=20&status=pending
Authorization: Bearer <token>
```

**Obtener Tarea por ID:**
```bash
GET /api/v1/tasks/{id}
Authorization: Bearer <token>
```

**Actualizar Tarea (parcial):**
```bash
PATCH /api/v1/tasks/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed",
  "priority": "medium"
}
```

**Reemplazar Tarea:**
```bash
PUT /api/v1/tasks/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Nuevo título",
  "description": "Nueva descripción",
  "priority": "low",
  "status": "pending",
  "dueDate": "2026-05-30T23:59:59Z",
  "tags": ["tag1", "tag2"]
}
```

**Eliminar Tarea:**
```bash
DELETE /api/v1/tasks/{id}
Authorization: Bearer <token>
```

**Obtener Estadísticas:**
```bash
GET /api/v1/tasks/stats/summary
Authorization: Bearer <token>
```

## Testing

### Ejecutar Tests
```bash
npm test
```

### Ejecutar Tests en Modo Watch
```bash
npm run test:watch
```

### Ver Cobertura de Tests
```bash
npm run test:coverage
```

## Seed de Datos

Para poblar la base de datos con datos de prueba:

```bash
npm run seed
```

Esto creará:
- 3 usuarios de prueba
- 8-15 tareas por usuario
- Con datos aleatorios generados por Faker

## Estructura del Proyecto

```
├── src/
│   ├── config/          # Configuración (DB, constants, swagger)
│   ├── controllers/     # Lógica de controladores
│   ├── middleware/      # Middleware (autenticación, etc)
│   ├── models/          # Modelos de MongoDB
│   ├── routes/          # Definición de rutas
│   ├── scripts/         # Scripts (seed, etc)
│   ├── tests/           # Suite de tests
│   ├── utils/           # Utilidades (errores, validación)
│   └── server.js        # Punto de entrada principal
├── .env                 # Variables de entorno
├── jest.config.js       # Configuración de Jest
├── package.json         # Dependencias y scripts
└── README.md            # Este archivo
```

## Modelos de Datos

### User
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  title: String (3-200 chars),
  description: String (max 2000 chars),
  priority: String (low, medium, high),
  status: String (pending, in_progress, completed, cancelled),
  dueDate: Date,
  tags: [String] (max 10),
  createdAt: Date,
  updatedAt: Date
}
```

## Códigos de Estado HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests (Rate Limit) |
| 500 | Internal Server Error |

## Códigos de Error Personalizados

| Código | Descripción |
|--------|-------------|
| InvalidCredentials | Email o contraseña inválidos |
| Unauthorized | Token faltante o inválido |
| Forbidden | Acceso denegado |
| NotFound | Recurso no encontrado |
| ValidationError | Error de validación en entrada |
| Conflict | Conflicto (ej: email duplicado) |
| RateLimitExceeded | Límite de peticiones excedido |
| InternalServerError | Error interno del servidor |

## Rate Limiting

- **Límite:** 100 peticiones por 15 minutos por IP
- **Headers Retornados:**
  - `X-RateLimit-Limit`: Límite máximo
  - `X-RateLimit-Remaining`: Peticiones restantes
  - `X-RateLimit-Reset`: Timestamp cuando se reinicia el contador

## Configuración de CORS

Orígenes permitidos:
- `http://localhost:3000`
- `http://localhost:3001`
- `http://127.0.0.1:3000`
- `http://127.0.0.1:3001`

Métodos: GET, POST, PUT, PATCH, DELETE, OPTIONS

Headers: Content-Type, Authorization, X-Requested-With, Accept

## Variables de Entorno

```
NODE_ENV              # Ambiente (development, production, test)
PORT                  # Puerto del servidor (default: 3000)
MONGODB_URI           # URI de conexión a MongoDB
MONGODB_TEST_URI      # URI para base de datos de testing
JWT_SECRET            # Clave secreta para firmar JWT
JWT_EXPIRE            # Tiempo de expiración del token (default: 1h)
RATE_LIMIT_WINDOW_MS  # Ventana de rate limit en ms (default: 900000)
RATE_LIMIT_MAX_REQUESTS # Máx peticiones por ventana (default: 100)
BCRYPT_ROUNDS         # Rounds para hashing de contraseña (default: 10)
```

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

MIT License

## Soporte

Para reportar bugs o sugerencias, contacta a: diego_celery@hotmail.com

---

**API Version:** 1.0.0  
**Last Updated:** 2026-05-09
