# Despliegue — Apartados

> **Estado actual.** Este documento es la vista general del despliegue
> como está en `main` (verificado contra el código y la configuración),
> no una propuesta. El paso a paso de la API en Render está en
> [`deploy-render.md`](deploy-render.md); aquí está el mapa completo
> (las tres piezas, los dominios y qué variable vive dónde).

## 1. Mapa: tres piezas

| Pieza | Dónde | Detalle |
| --- | --- | --- |
| Web | Vercel, proyecto `apartados` (raíz `apps/web`) | Dominio `https://apartados.app` |
| API | Render, plan gratis, región Oregón, servicio `apartados-api` | `https://apartados-api.onrender.com`, salud en `/health` |
| Base de datos | Supabase, Postgres gratis, región us-east-1 | Conexión por session pooler (puerto 5432) |

Dominio: `https://apartados.app` redirige con 308 a
`https://www.apartados.app`, así que el origen real del sitio es
`www.apartados.app`. Por eso `CORS_ORIGINS` lleva los dos orígenes
(ver §4): con solo el apex, el navegador bloqueaba todos los fetch desde
la web.

## 2. Web en Vercel

- Proyecto `apartados`, raíz `apps/web` (Next.js, App Router).
- `NEXT_PUBLIC_API_URL` apunta a la URL pública de la API
  (`https://apartados-api.onrender.com`, sin `/` al final). Las variables
  `NEXT_PUBLIC_*` se fijan en el build: cambiarlas exige redeploy, no
  basta con guardarlas.
- El dominio personalizado `apartados.app` se añadió en Vercel (el apex
  redirige a `www`).

## 3. API en Render (plan gratis)

Blueprint en `render.yaml`: servicio web `apartados-api`, runtime Node,
región Oregón (la más cercana a México), plan `free`, build `pnpm
install --frozen-lockfile`, start `pnpm --filter @apartados/api start`
(`tsx src/index.ts`, sin build), health check en `/health`. Sin `corepack
enable` en el build: en Render falla con `EROFS` porque intenta crear el
symlink de pnpm en `/usr/bin` (solo lectura); el runtime Node de Render
ya trae pnpm. `.node-version`: `24.22.1`.

Limitaciones del plan gratis (detalle en
[`deploy-render.md`](deploy-render.md)):

- **Se duerme tras 15 min sin uso y tarda ~1 min en despertar.** Antes de
  la demo, abrir `https://apartados-api.onrender.com/health` y esperar a
  que responda; si no, la primera reserva se come el hold de 10 min
  esperando a que despierte.
- **750 horas gratis al mes**: un solo servicio 24/7 son ~720 h, así que
  alcanza para el hackatón (cierra el 12 dic 2026).
- **Sin pre-deploy commands**: las migraciones de Prisma se corren a mano
  desde la PC cada vez que un PR trae una migración nueva (ver
  [`base-de-datos.md`](base-de-datos.md) §3).
- **Persistencia**: con `DATABASE_URL` en Render, citas, negocios y
  sesiones viven en Supabase y sobreviven a reinicios y redeploys. Sin
  esa variable, el store es en memoria y cada reinicio borra citas y
  sesiones.

## 4. Qué variable vive dónde

`render.yaml` es el Blueprint; el **dashboard de Render pisa** lo que diga
el archivo para las variables que ahí se cambian. `WEB_URL` ni siquiera
está en `render.yaml`: solo existe como variable del dashboard.

| Variable | En `render.yaml` | En el dashboard de Render | En `.env` local |
| --- | --- | --- | --- |
| `NODE_ENV=production` | Sí | — | — |
| `CORS_ORIGINS` | `https://apartados.app,https://www.apartados.app` | Sí (el valor del dashboard manda) | `http://localhost:3000` |
| `WEB_URL` | No | Sí: `https://apartados.app` | `http://localhost:3000` |
| `PEY_API_KEY`, `PEY_WEBHOOK_SECRET` | `sync: false` (el secreto lo pide Render) | Sí | Sí |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | `sync: false` | Sí | Sí |
| `DATABASE_URL` | `sync: false` | Sí | Sí |
| `AUTH_GOOGLE_REDIRECT_URI`, `OAUTH_STATE_SECRET`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `DEMO_OWNER_GOOGLE_SUB` | No (no están en el Blueprint) | Sí | Sí |
| `NEXT_PUBLIC_API_URL` | — | — | — (es variable de Vercel, no de Render) |

Los secretos nunca van en el repo: en `render.yaml` van como `sync:
false` y Render los pide en el dashboard. Tampoco se pegan en chat: llegan
como archivo.

Al cambiar variables en Render, el servicio redeploya solo. En Google
Cloud, las redirect URIs de producción (`/google/callback` y
`/auth/google/callback` en `https://apartados-api.onrender.com`) deben
estar registradas en el cliente OAuth "Apartados Web", además de las de
`localhost` para el desarrollo local.

## 5. Base de datos en Supabase

Proyecto gratis, región us-east-1, conexión por session pooler (ver
[`base-de-datos.md`](base-de-datos.md) §6). Las migraciones se aplican a
mano desde la PC con `prisma migrate deploy --schema
prisma/schema.prisma` desde `packages/db`, antes del deploy, cada vez que
un PR trae una migración nueva. El seed crea barberia-demo al arrancar la
API con `DATABASE_URL` (si `DEMO_OWNER_GOOGLE_SUB` está puesto).

## 6. Verificación post-deploy

1. `https://apartados-api.onrender.com/health` responde `{"ok": true}`
   (tras ~1 min si estaba dormida).
2. `https://apartados.app/b/barberia-demo` muestra los 8 horarios
   (10:00–17:00) en vez del error "No se pudo contactar a la API".
3. El preflight desde `https://www.apartados.app` permite `PATCH`
   (métodos explícitos en el CORS de la API).
4. Entrar con Google aterriza en `https://apartados.app/dashboard`
   (eso verifica `WEB_URL` en el dashboard, que no se puede comprobar
   desde fuera).

## 7. Entorno beta

Beta (`apartados:beta`) es una copia completa de Apartados para probar
sin tocar producción: misma app, otra base de datos, otro dominio. Todo
lo que se haga en beta (reservas, negocios, usuarios, campañas de
lealtad) vive en su propio Supabase y no afecta a prod. **El demo del
hackatón se presenta desde producción, no desde beta.**

| Pieza | Dónde | Detalle |
| --- | --- | --- |
| Web beta | Vercel, proyecto `apartados` (el mismo de prod) | `https://beta.apartados.app`, dominio asignado a la rama `beta` |
| API beta | Render, plan gratis, región Oregón, servicio `apartados-api-beta` | `https://apartados-api-beta.onrender.com`, salud en `/health` |
| Base de datos beta | Supabase, proyecto NUEVO (separado de prod) | Conexión por session pooler (puerto 5432) |

- La rama `beta` es la rama de despliegue de beta; `main` sigue siendo
  producción. Un cambio llega a beta mergeando `main` en `beta`.
- La web beta es un deploy Preview del proyecto `apartados` (no un
  proyecto aparte): `NEXT_PUBLIC_API_URL` va en scope Preview con el
  valor del API beta y en scope Production con el de prod.
- La API beta en Render free también se duerme a los 15 min sin uso:
  abrir `/health` antes de probar.

El detalle completo (variables por entorno, checklist de puesta en
marcha y qué no hacer en beta) está en
[`entorno-beta.md`](entorno-beta.md).
