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
  al inicio de sesión.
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

## Validaciones

Desde `frontend/`:

```powershell
npm run lint
npm test -- --runInBand
npm run build
```
