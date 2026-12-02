# Manual técnico — Casa Vet

- **Proyecto:** Veterinaria API
- **Versión documental:** 1.0
- **Fecha:** 2 de diciembre de 2026
- **Audiencia:** desarrolladores y responsables de despliegue

## 1. Propósito y alcance

Este manual describe la arquitectura, configuración, ejecución, API y despliegue
del sistema Casa Vet según el código disponible en el repositorio. La aplicación
permite crear cuentas, iniciar sesión, registrar mascotas y gestionar citas.

La guía de entrega adjunta menciona funcionalidades como administración por
roles, carga de fotografías y Cloudinary. **No se documentan como
funcionalidades disponibles**, porque no se encontraron implementadas en el
frontend ni en la API revisados. La interfaz actual tampoco ofrece edición de
mascotas ni reprogramación de citas, aunque la API sí incluye esos endpoints.

## 2. Arquitectura

```text
Navegador
  └── React + Vite + React Router
        └── Axios (API HTTPS + JWT)
              └── Node.js + Express
                    └── Mongoose
                          └── MongoDB Atlas
```

- **Frontend:** aplicación React; Vite sirve el entorno local y construye los
  archivos estáticos de publicación. React Router administra la navegación.
- **Backend:** API REST en Express. Valida solicitudes, autentica usuarios y
  limita los datos de mascotas/citas al usuario autenticado.
- **Base de datos:** MongoDB, accedida mediante Mongoose.
- **Autenticación:** JWT Bearer. Las contraseñas se guardan usando bcryptjs.
- **Documentación de API:** Swagger UI en `/api-docs` y JSON OpenAPI en
  `/api-docs.json`.

## 3. Tecnologías y estructura

### Tecnologías principales

- Node.js 22 para el entorno de desarrollo y CI.
- Frontend: React, Vite, React Router DOM y Axios.
- Backend: Node.js, Express, Mongoose, MongoDB, `jsonwebtoken` y `bcryptjs`.
- Pruebas: Jest y Supertest en backend; Jest/React Testing Library en frontend;
  colección Postman/Newman para peticiones HTTP.

### Carpetas relevantes

```text
backend/
  src/
    app.js                  Middleware, límites y montaje de rutas
    server.js               Carga entorno, conecta Mongo y levanta Express
    config/                 Configuración de entorno y base de datos
    controllers/            Traducción de solicitudes a respuestas HTTP
    middlewares/            JWT, validación y errores
    models/                 Esquemas Mongoose de User, Pet y Appointment
    routes/                 Rutas HTTP
    services/               Reglas de negocio y acceso a datos
    utils/                  JWT, logging y utilidades
  tests/
    unit/
    integration/
frontend/
  src/
    auth/                   Formularios y estado de sesión
    layout/                 Estructura de las páginas autenticadas
    pages/                  Inicio, panel, mascotas, citas y 404
    router/                 Rutas y guard de páginas privadas
    services/api.js         Instancia Axios e interceptores
  e2e/
```

## 4. Flujo de autenticación y seguridad

1. `POST /api/auth/register` valida nombre, correo y contraseña. Mongoose
   normaliza el correo y el hook del modelo almacena la contraseña como hash
   bcrypt (factor de trabajo 12). La respuesta no incluye la contraseña.
2. `POST /api/auth/login` compara la contraseña con el hash y emite un JWT que
   contiene el identificador de usuario (`sub`). La duración se define con
   `JWT_EXPIRES_IN`; por defecto es `1h`.
3. El frontend guarda la sesión en `localStorage` y el interceptor de Axios
   adjunta `Authorization: Bearer <token>` a las solicitudes.
4. `authMiddleware` verifica la firma y expiración del JWT y comprueba que el
   usuario aún exista en MongoDB. Si no es válido, devuelve `401`.
5. Las operaciones de mascotas consultan y actualizan registros por propietario.
   Las citas se asocian a mascotas y la API comprueba que la mascota pertenezca
   al usuario antes de gestionarlas.

El guard de React Router mejora la navegación, pero **no es la frontera de
seguridad**: la API vuelve a autenticar cada solicitud protegida. El token
guardado en `localStorage` puede ser accesible a código malicioso ejecutado en
el mismo origen; el backend debe seguir siendo la autoridad de autorización.
El cierre de sesión elimina el token del navegador, pero no revoca el JWT en el
servidor: deja de servir cuando expira.

## 5. Rutas de la API

Base local: `http://localhost:3000/api`. Todas las rutas de mascotas y citas
requieren `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Uso |
|---|---|---|---|
| `POST` | `/auth/register` | Público | Crear una cuenta |
| `POST` | `/auth/login` | Público | Autenticar y recibir JWT |
| `GET` | `/health` | JWT | Comprobar la sesión y la API |
| `POST` | `/pets` | JWT | Registrar mascota |
| `GET` | `/pets` | JWT | Listar mascotas propias |
| `GET` | `/pets/:id` | JWT | Consultar mascota propia |
| `PUT` | `/pets/:id` | JWT | Actualizar campos de mascota propia |
| `POST` | `/appointments` | JWT | Crear cita |
| `GET` | `/appointments` | JWT | Listar citas de mascotas propias |
| `GET` | `/appointments/:id` | JWT | Consultar cita propia |
| `PATCH` | `/appointments/:id/reschedule` | JWT | Reprogramar cita propia |
| `PATCH` | `/appointments/:id/cancel` | JWT | Cancelar cita propia |

### Datos principales

- **Usuario:** nombre, correo único normalizado, hash de contraseña y marcas de
  tiempo.
- **Mascota:** propietario, nombre, especie, raza, edad, género, peso, color,
  fecha de nacimiento y notas. En el formulario del frontend se solicitan como
  requeridos el nombre y la especie; los otros campos disponibles allí son
  opcionales.
- **Cita:** mascota, fecha, hora (`HH:mm`), estado (`scheduled` o `cancelled`)
  y marcas de tiempo. La API solo acepta fechas/horas futuras y no permite
  reprogramar citas canceladas.

La API responde normalmente con JSON que contiene `success`, un mensaje
opcional y/o `data`. Los códigos habituales incluyen `200` (consulta o cambio
correcto), `201` (creación), `400` (datos no válidos), `401` (credenciales o
token inválidos), `403` (operación no permitida), `404` (recurso inexistente) y
`409` (correo ya registrado).

## 6. Variables de entorno

### Backend

Plantilla: `backend/.env.example`. El cargador busca primero
`.env.<NODE_ENV>` (por ejemplo, `.env.development`) en `backend/` y luego usa
`.env` como alternativa. Las variables ya definidas en el entorno del proceso
tienen prioridad sobre dotenv.

| Variable | Requerida | Descripción |
|---|---:|---|
| `NODE_ENV` | No | Entorno; local usa `development`, pruebas usan `test` y producción debe usar `production`. |
| `PORT` | No | Puerto HTTP; por defecto `3000`. Render asigna el puerto al servicio. |
| `MONGODB_URI` | Sí | URI de MongoDB Atlas o de otra instancia compatible. |
| `MONGODB_DNS_SERVERS` | No | IPs DNS separadas por coma; déjala vacía salvo problemas de resolución SRV. |
| `JWT_SECRET` | Sí | Secreto largo, aleatorio y exclusivo para firmar tokens. |
| `JWT_EXPIRES_IN` | No | Duración JWT; valor predeterminado `1h`. |
| `API_RATE_LIMIT_MAX` | No | Solicitudes máximas por IP en 15 minutos; valor predeterminado `100`. |

No se deben versionar archivos `.env` reales ni compartir secretos. Codifica los
caracteres especiales de usuario o contraseña de MongoDB dentro de la URI.

### Frontend

Plantilla: `frontend/.env.example`. El cliente de Axios admite
`VITE_API_BASE_URL` o `VITE_API_URL`. Se recomienda configurar
`VITE_API_BASE_URL` con la URL del backend y el prefijo `/api`, por ejemplo:

```dotenv
VITE_API_BASE_URL=https://tu-servicio.onrender.com/api
```

El cliente normaliza la URL y agrega `/api` si no estaba presente. Las variables
con prefijo `VITE_` se incorporan al JavaScript que recibe el navegador: nunca
guardar allí `JWT_SECRET`, URI de MongoDB u otras credenciales.

## 7. Instalación y ejecución local (PowerShell)

Requisitos: Node.js 22, npm y una instancia accesible de MongoDB.

```powershell
cd backend
Copy-Item .env.example .env.development
npm install
```

Edita `backend/.env.development` con `MONGODB_URI` y un `JWT_SECRET` propio.
Luego inicia la API:

```powershell
npm run dev
```

En otra terminal, inicia el frontend:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Configura `VITE_API_BASE_URL` en `frontend/.env`; para una API local suele ser
`http://localhost:3000/api`. Vite muestra la URL del frontend en la terminal.
Con la API funcionando, Swagger UI está en `http://localhost:3000/api-docs`.

## 8. Pruebas y validaciones

Desde `backend/`:

```powershell
npm test
npm run test:unit
npm run test:integration
npm run test:ci
npm run postman:run
```

`npm run test:ci` genera cobertura; las pruebas backend están separadas en
`tests/unit/` y `tests/integration/`. Newman ejecuta
`backend/postman/Veterinaria-API.postman_collection.json` usando el entorno local.

Desde `frontend/`:

```powershell
npm run lint
npm test -- --runInBand
npm run build
```

El frontend también declara `npm run test:e2e`; su ejecución requiere que las
condiciones de Selenium/WebDriver y la aplicación definidas en
`frontend/e2e/app.e2e.js` estén disponibles. No reportar métricas de cobertura o
resultados de E2E sin ejecutar esos comandos y conservar sus evidencias.

## 9. Despliegue según la configuración del repositorio

### API en Render

El README raíz indica esta configuración del servicio:

- **Tipo:** Web Service.
- **Root Directory:** `backend`.
- **Build Command:** `npm install` (preferible `npm ci` si Render instala desde
  el `package-lock.json` del backend).
- **Start Command:** `npm run start`.
- **Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` y, si se
  necesita, `JWT_EXPIRES_IN` y `API_RATE_LIMIT_MAX`.

La API conecta a MongoDB antes de empezar a escuchar. Configura Atlas para
permitir la conexión de red del servicio y no pongas credenciales en el código.
Verifica el estado con el endpoint público de login/registro y prueba una ruta
protegida con un token; `/api/health` también requiere JWT.

### Frontend

- El workflow `.github/workflows/deploy.yml` publica GitHub Pages cuando hay
  cambios en `develop` o se ejecuta manualmente. Requiere la variable de
  repositorio `VITE_API_BASE_URL` con una URL HTTPS válida que incluya `/api`;
  define `VITE_GITHUB_PAGES=true` al compilar y la app usa `HashRouter`.
- El README de `frontend/` documenta además Vercel como alternativa, con
  `frontend` como directorio raíz, `dist` como salida y `frontend/vercel.json`
  para redirigir las rutas de la SPA.
- La configuración Vite actual establece `/Veterinaria_api/` como base de los
  builds y preview. Esa ruta corresponde a GitHub Pages; antes de publicar en
  Render Static Site u otro host en la raíz, hay que configurar `base: '/'` para
  esa plataforma y confirmar que las rutas internas se reescriban a
  `index.html`. No se debe asumir que el build actual es portable sin ese
  ajuste.

El backend usa actualmente `cors()` sin lista de orígenes permitidos. Para una
publicación de producción estable, conviene restringir CORS al dominio real del
frontend y verificarlo en el entorno desplegado.

## 10. Operación y límites conocidos

- Errores DNS de Atlas (`querySrv`) apuntan primero a resolución de red; revisar
  DNS SRV, salida HTTPS/TLS, puerto 27017 y Network Access de Atlas. `JWT_SECRET`
  no corrige problemas de conexión con la base.
- Un `401` en mascotas o citas indica token ausente, inválido o expirado;
  volver a iniciar sesión.
- No existe panel administrativo ni gestión de roles en la aplicación actual.
- No se encontró integración de Cloudinary ni flujo de carga de imágenes.
- La UI permite registrar y listar mascotas, pero no editar/eliminar. Permite
  agendar, consultar y cancelar citas; no ofrece reprogramación aunque la API
  expone `PATCH /appointments/:id/reschedule`.
- El sistema no publica aquí una URL del frontend confirmada. Sustituir cualquier
  URL de ejemplo por la URL vigente del despliegue.
