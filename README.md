# Lección: Login y registro con Supabase Auth en Next.js

Ejemplo mínimo de autenticación con **Next.js (App Router)** + **Supabase Auth**, adaptado de un backend Spring Boot que antes usaba Keycloak.
Solo incluye **login** y **registro**.

## Flujo

```
Registro:  Next.js → supabase.auth.signUp()            → crea identidad en auth.users
           Next.js → POST /api/v1/users/me (Bearer)    → backend crea perfil (rol VIEWER)

Login:     Next.js → supabase.auth.signInWithPassword() → access_token (JWT)
           Next.js → API Spring Boot (Bearer token)     → valida con SUPABASE_JWT_SECRET
```

Supabase guarda la **identidad** (email y contraseña). El backend guarda el **perfil** (nombre, rol).

## Estructura

```
app/
  page.tsx                 Página protegida (muestra el usuario y botón de logout)
  login/page.tsx           Formulario de inicio de sesión
  register/page.tsx        Formulario de registro
  auth/callback/route.ts   Recibe el enlace de confirmación del correo
components/
  LogoutButton.tsx
lib/
  supabase/client.ts       Cliente de Supabase para el navegador
  supabase/server.ts       Cliente de Supabase para el servidor (cookies)
  api.ts                   apiFetch() y ensureProfile() hacia Spring Boot
middleware.ts              Refresca la sesión y protege rutas
```

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completa tus valores
npm run dev
```

Abre http://localhost:3000. Sin sesión te redirige a `/login`.

### Variables de entorno

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave `sb_publishable_...` (segura para el navegador) |
| `NEXT_PUBLIC_API_BASE_URL` | URL del backend Spring Boot |

> ⚠️ Nunca uses `sb_secret_...` ni el JWT secret en el frontend.

## Configuración en Supabase

1. **Authentication → URL Configuration → Redirect URLs**: agrega `http://localhost:3000/auth/callback` y la URL de producción.
2. **Authentication → Providers → Email**: si desactivas *Confirm email*, el usuario entra directo tras registrarse.

## Configuración en el backend

- Ejecutar el script `docs/supabase-auth-migration.sql` (tabla `app_users`).
- Variable `SUPABASE_JWT_SECRET` correcta (si no, todo responde 401).
- Variable `FRONTEND_URL` con la URL de este frontend (CORS).

## Puntos clave de la lección

1. **Dos clientes de Supabase**: uno para componentes cliente y otro para servidor, porque la sesión vive en cookies.
2. **Middleware**: refresca el token y protege las rutas en un solo lugar.
3. **Identidad vs. perfil**: Supabase autentica, el backend guarda los datos de negocio.
4. **El rol no se elige en el registro**: el backend asigna `VIEWER`. Un administrador lo cambia después.
5. **`ensureProfile` es idempotente**: se llama en registro y en login para cubrir la confirmación por email.

## Códigos de respuesta a manejar

| Código | Significado |
|---|---|
| 400 | Datos inválidos |
| 401 | Token ausente, expirado o secreto mal configurado |
| 403 | Token válido, sin permisos |
| 409 | Conflicto (email duplicado) |
| 429 | Supabase limitó los correos de registro |
