# Veterinaria

Repositorio organizado como monorepo. Incluye una API REST con Express y
MongoDB en [`backend/`](backend/) y una aplicación web con React y Vite en
[`frontend/`](frontend/). Los workflows de integración y publicación están en
[`.github/workflows/`](.github/workflows/).

## Release notes

### v1.0.0 — Casa Vet

#### Funcionalidades incluidas

- Registro e inicio de sesión con contraseñas almacenadas como hash bcrypt y
  autenticación mediante JWT.
- Interfaz web responsive con inicio público, formularios de acceso y registro,
  panel privado, sección de mascotas y agenda de citas.
- Registro y consulta de mascotas asociadas a la cuenta autenticada.
- Creación, consulta y cancelación de citas veterinarias desde la interfaz.
- API REST documentada con Swagger UI y especificación OpenAPI.
- Configuración por entorno para la API y despliegue automatizado del frontend
  en GitHub Pages desde la rama `develop`.

#### Seguridad y calidad

- Middleware backend que verifica JWT y confirma la existencia del usuario
  antes de procesar solicitudes protegidas.
- Validación de datos, cabeceras de seguridad, compresión y límite de
  solicitudes en la API.
- Pruebas unitarias y de integración para el backend; pruebas de rutas en el
  frontend y colección HTTP ejecutable con Postman/Newman.

#### Alcance no incluido en esta versión

- Panel de administración, roles diferenciados y gestión de usuarios.
- Carga o almacenamiento de imágenes de mascotas mediante Cloudinary.
- Edición o eliminación de mascotas desde la interfaz.
- Reprogramación de citas desde la interfaz (la API sí expone el endpoint).

Consulta el [manual técnico](docs/manual-tecnico.md) para instalación,
configuración y despliegue; el [manual de usuario](docs/manual-usuario.md)
describe los flujos disponibles en la aplicación.

## Backend

Consulta la [guía del backend](backend/README.md) para endpoints, MongoDB Atlas,
variables de entorno y pruebas.
También está disponible el [documento del parcial](backend/SegundoParcial.md).

Para desarrollo local, desde la raíz del repositorio:

```powershell
cd backend
Copy-Item .env.example .env.development
npm install
npm run dev
```

Configura `MONGODB_URI` y `JWT_SECRET` en `backend/.env.development` antes de
iniciar el servidor. Ejecuta las pruebas desde `backend/` con `npm test`.

## Render

Al actualizar la configuración del servicio existente, usa:

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm run start`
