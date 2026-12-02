# Casa Vet — frontend

Interfaz web responsive para organizar mascotas y citas veterinarias. Está
construida con React, Vite y React Router DOM.

## Desarrollo local

Requiere Node.js 22. Desde `frontend/`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

En `.env`, configura `VITE_API_BASE_URL` con la URL pública actual de la API de
Render, incluido el prefijo `/api`:

```dotenv
VITE_API_BASE_URL=https://tu-servicio.onrender.com/api
```

Para desarrollo local, usa la URL del backend local, por ejemplo
`http://localhost:3000/api`. No guardes credenciales ni secretos en variables
`VITE_*`: Vite las publica en el navegador.

## Navegación y API

- Públicas: `/`, `/login` y `/register`.
- Protegidas: `/dashboard`, `/pets` y `/appointments`; sin sesión se redirige
  a la página principal, desde donde se puede iniciar sesión.
- `src/services/api.js` exporta la instancia compartida de Axios. El interceptor
  toma el JWT de la sesión y lo envía como `Authorization: Bearer <token>`.
- El inicio de sesión valida la sesión con `GET /api/health`; mascotas y citas
  consumen sus endpoints protegidos. Un `401` cierra la sesión local.
- El JWT se guarda en `localStorage` para conservar la sesión entre recargas.
  Como cualquier dato accesible al navegador, puede ser leído por código
  malicioso ejecutado en el mismo origen; el backend sigue siendo responsable
  de validar el token y autorizar cada operación.
- El servidor que aloje el frontend debe devolver `index.html` para las rutas
  del navegador al cargar o actualizar una página interna.

## Publicación en GitHub Pages

El workflow `.github/workflows/deploy.yml` compila y publica el frontend al
recibir cambios en `develop` y también se puede ejecutar manualmente. El build
usa la ruta base `/Veterinaria_api/`.

1. En GitHub, abre **Settings > Pages** y selecciona **GitHub Actions** como
   fuente de publicación.
2. En **Settings > Secrets and variables > Actions > Variables**, crea la
   variable de repositorio `VITE_API_BASE_URL` con la URL pública HTTPS de la
   API de Render, incluyendo `/api`, sin credenciales ni parámetros. El
   despliegue falla si la variable falta o no es una URL HTTPS válida.
3. Envía los cambios a `develop` o ejecuta **Deploy frontend to GitHub Pages**
   manualmente desde la pestaña **Actions**.
4. Abre `https://arango115.github.io/Veterinaria_api/`. La publicación usa rutas
   como `/#/login` para que las páginas internas funcionen al recargar en
   GitHub Pages; el desarrollo local conserva las rutas sin `#`.

La URL de la API se incluye en el JavaScript publicado: no introduzcas secretos.
El backend desplegado debe estar disponible por HTTPS y permitir solicitudes
desde el origen de GitHub Pages mediante CORS.

## Publicación en Render

En el Static Site del frontend, abre **Redirects/Rewrites** y agrega una regla:
**Source** `/*`, **Destination** `/index.html`, **Action** `Rewrite`. Guarda
la configuración. Así se puede abrir o recargar una ruta interna y React Router
decide si permite el acceso. Esta regla se configura en Render; el archivo
`vercel.json` no se aplica allí.

## Publicación en Vercel

En la configuración del proyecto de Vercel, selecciona `frontend` como
**Root Directory**, Vite como framework y `dist` como directorio de salida.
Agrega `VITE_API_BASE_URL` en las variables de entorno de Vercel con la URL
pública HTTPS de la API, incluido `/api`. No configures `VITE_GITHUB_PAGES` en
Vercel: esa variable activa la ruta base y la navegación de GitHub Pages.

Vercel usa `/` como ruta base. El archivo `frontend/vercel.json` permite abrir
y recargar rutas como `/login` y `/dashboard`. Tras cambiar variables de
entorno o configuración, genera un nuevo despliegue. El backend debe permitir
solicitudes CORS desde el dominio de Vercel.

## Validaciones

Desde `frontend/`:

```powershell
npm run lint
npm test -- --runInBand
npm run build
```

### Pruebas de navegador con Selenium

Se requieren Chrome, Node.js 22, las dependencias instaladas tanto en
`frontend/` como en `backend/`, y el ejecutable `mongod` de MongoDB disponible
en el PATH. Si `mongod` no está en el PATH, indica su ruta antes de ejecutar:

```powershell
cd frontend
$env:MONGOD_BINARY = 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe'
npm run test:e2e
```

La ruta de MongoDB depende de la instalación. La prueba inicia una instancia
local con una base temporal, el backend y Vite en puertos locales; no usa MongoDB
Atlas ni la API de producción. Al finalizar elimina la base temporal. Las
capturas se guardan en una carpeta nueva dentro de `e2e/screenshots/`, ignorada
por Git. Se cubren acceso protegido, credenciales incorrectas, inicio de sesión,
registro de mascota, programación y cancelación de cita; la persistencia se
comprueba recargando la pantalla. Las capturas son de pruebas locales, no de UAT
en producción. El resultado de la ejecución se muestra en la terminal.
