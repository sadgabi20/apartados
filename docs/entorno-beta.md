# Entorno beta (apartados:beta)

> Estado: beta en vivo desde el 2026-12-08. Pasos 1–6 del checklist
> (§5) completados; quedan pendientes el 7 (proteger la rama `beta`) y
> el 8 (probar beta de punta a punta). La rama `beta` ya existe en
> GitHub (desde main `e53d456`).

## 1. Qué es y para qué sirve

Beta es una copia completa de Apartados para probar sin tocar producción:
misma app, otra base de datos, otro dominio. Todo lo que se haga en beta
(reservas, negocios, usuarios, campañas de lealtad) vive en su propio
Supabase y no afecta a prod.

**Beta NO es el demo del hackatón.** El demo se presenta desde producción
(https://apartados.app). Beta es solo para probar cambios antes de
llevarlos a prod.

## 2. Las tres piezas

| Pieza | Servicio | URL | Código |
|---|---|---|---|
| Web beta | Vercel, proyecto `apartados` (el mismo de prod) | https://beta.apartados.app | rama `beta` (branch domain) |
| API beta | Render, servicio `apartados-api-beta` (plan free, región oregon) | https://apartados-api-beta.onrender.com | rama `beta` |
| Base de datos beta | Supabase, proyecto NUEVO (separado de prod) | session pooler, puerto 5432 | migraciones del repo |

La web beta vive en el mismo proyecto Vercel que prod, no en uno
aparte: el dominio `beta.apartados.app` está asignado a la rama `beta`
(branch domain) y el deploy de esa rama corre como Preview. La variable
`NEXT_PUBLIC_API_URL` va en scope Preview con el valor del API beta y
en scope Production con el del API de prod (ver §3). Los previews de los
PRs también apuntan al API beta, lo cual es aceptable: la base de beta
está aislada de prod.

Cómo sabe la web beta a qué API hablar: las páginas leen
`NEXT_PUBLIC_API_URL` (`apps/web/app/**/page.tsx`, por defecto
`http://localhost:3001`). En el proyecto `apartados`, esa variable es
`https://apartados-api-beta.onrender.com` en scope Preview. La API beta
responde con CORS solo a `https://beta.apartados.app`.

Dos detalles de Vercel que ya mordieron:

- La autenticación de Vercel (Deployment Protection) viene activa para
  Preview: con ella, `beta.apartados.app` pide login. Hay que
  desactivarla para Preview (Settings > Deployment Protection); prod no
  se toca.
- Las variables `NEXT_PUBLIC_*` se fijan en el build: un deploy
  construido antes de poner la variable queda con el fallback
  `http://localhost:3001` y hay que hacer Redeploy de la rama `beta`
  para que tome la variable de Preview.

## 3. Qué variable vive dónde

**Vercel (proyecto `apartados`, scope Preview):**

| Variable | Valor en beta |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://apartados-api-beta.onrender.com` |

**Render (servicio `apartados-api-beta`, definidas en `render.yaml` o en el dashboard):**

| Variable | Valor en beta |
|---|---|
| `NODE_ENV` | `production` |
| `WEB_URL` | `https://beta.apartados.app` |
| `CORS_ORIGINS` | `https://beta.apartados.app` |
| `DATABASE_URL` | string del Supabase NUEVO (`sync: false`, en dashboard) |
| `PEY_API_KEY`, `PEY_WEBHOOK_SECRET` | credenciales de PRUEBAS de Pey (`sync: false`) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | cliente OAuth "Apartados Web" (`sync: false`) |
| `GOOGLE_REDIRECT_URI` | `https://apartados-api-beta.onrender.com/google/callback` (`sync: false`) |
| `AUTH_GOOGLE_REDIRECT_URI` | `https://apartados-api-beta.onrender.com/auth/google/callback` (`sync: false`) |
| `OAUTH_STATE_SECRET` | secreto NUEVO, distinto del de prod (`sync: false`) |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | clave NUEVA, distinta de la de prod (`sync: false`) |
| `DEMO_OWNER_GOOGLE_SUB` | mismo googleSub de Axel, si quiere ser dueño de la demo también en beta (`sync: false`) |

**Reglas que no se rompen entre entornos:**

- `GOOGLE_TOKEN_ENCRYPTION_KEY` es distinta por entorno y nunca cambia
  una vez puesta: los refresh tokens se cifran con ella, y con otra clave
  no se descifran. Beta lleva una nueva (generar con
  `openssl rand -base64 32`).
- `OAUTH_STATE_SECRET` también es nuevo por entorno
  (`openssl rand -hex 32`).
- Nada de prod en beta: ni la `DATABASE_URL` de prod, ni la `PEY_API_KEY`
  de prod, ni la clave de cifrado de prod. Y al revés tampoco.

## 4. Ramas y despliegue

- `main` → producción (protegida: solo vía PR, Axel mergea).
- `beta` → entorno beta (debe quedar protegida igual que `main`: solo vía
  PR, nada de push directo).
- Flujo de un cambio (beta primero): PR a `beta` → merge → Render
  auto-despliega la API beta y Vercel la web beta → probar en
  https://beta.apartados.app → si pasa, merge de `beta` a `main` (vía
  PR a `main`) para llevarlo a prod. Nada llega a prod sin pasar antes
  por beta.
- La infra es compartida: el mismo `render.yaml` vive en `main` y en
  `beta`, con la rama fijada por servicio (`branch: main` en
  `apartados-api`, `branch: beta` en `apartados-api-beta`). Aunque el
  Blueprint se sincronice desde main, cada servicio sigue desplegando
  de su rama. En Vercel, el dominio `beta.apartados.app` está asignado
  a la rama `beta` en el proyecto `apartados` (Domains); el deploy de
  esa rama corre como Preview. Si no, beta desplegaría código de
  `main` y no se sabría qué se está probando.
- La API beta en Render free también se duerme a los 15 min sin uso y
  tarda ~1 min en despertar, igual que prod: abrir `/health` antes de
  probar.

## 5. Checklist de puesta en marcha (pasos manuales de Axel)

En orden. El detalle con lo que hay que tener a mano está en
`entorno-beta-checklist.md` (fuera del repo, en los archivos del goal).

1. **Supabase: proyecto nuevo. ✅ Hecho 2026-12-08.** Proyecto free
   nuevo, región us-west-2 (no us-east-1), session pooler puerto 5432.
   String pasado como archivo (nunca en chat). Migraciones aplicadas
   con `prisma migrate deploy --schema prisma/schema.prisma` desde
   `packages/db` (sin el `--schema` Prisma no encuentra las
   migraciones); `migrate status` dice "Database schema is up to
   date!".
2. **Render: servicio `apartados-api-beta`. ✅ Hecho 2026-12-08.**
   Servicio creado desde el `render.yaml`, con su rama en `beta` y las
   variables de la tabla de arriba.
   `https://apartados-api-beta.onrender.com/health` responde
   `{"ok":true}`. Ojo: el `DATABASE_URL` crudo falló con Prisma P1013
   (el `#` del password corta la URL); se arregló codificando en
   porcentaje en Render: `#` → `%23` y `%` → `%25`.
3. **Vercel: dominio en el proyecto `apartados`. ✅ Hecho 2026-12-08.**
   Sin proyecto separado: `beta.apartados.app` asignado a la rama `beta`
   (branch domain) en el proyecto `apartados`, variable
   `NEXT_PUBLIC_API_URL=https://apartados-api-beta.onrender.com` en
   scope Preview, y Vercel Authentication desactivada para Preview.
   Verificado que los JS del deploy contienen la URL del API beta y no
   el fallback `http://localhost:3001`.
4. **Namecheap: DNS. ✅ Hecho 2026-12-08.** Registro CNAME `beta`
   apuntando al destino que Vercel mostró al agregar el dominio; el
   dominio ya resuelve y carga.
5. **Google Cloud: cliente "Apartados Web". ✅ Hecho 2026-12-08.**
   Redirect URIs
   `https://apartados-api-beta.onrender.com/auth/google/callback` y
   `https://apartados-api-beta.onrender.com/google/callback`, origen JS
   `https://beta.apartados.app` y dominio autorizado
   `beta.apartados.app`. Sin esto el login y la conexión de calendario
   fallan en beta.
6. **Pey: credenciales de pruebas. ✅ Hecho 2026-12-08.** Llave de
   pruebas (no la de prod) y secreto del webhook creado con la URL
   `https://apartados-api-beta.onrender.com/webhooks/pey` en
   portal.pey.mx > Desarrollador > API Keys > Apartados > Configuración.
7. **GitHub: protección de la rama `beta`. ⏳ Pendiente.** La rama ya
   existe (desde main `e53d456`); la protección no se pudo aplicar con
   las herramientas disponibles (el conector de GitHub no expone esa
   API). En github.com/sadgabi20/apartados: Settings > Branches,
   replicar en `beta` las mismas reglas que tiene `main` (solo cambios
   vía PR).
8. **Probar beta de punta a punta. ⏳ Pendiente.** Entrar a
   `beta.apartados.app`, crear un negocio de prueba, reservar, y
   comprobar que nada de eso aparece en prod. La base de beta está
   vacía: primero hay que crear el negocio.

## 6. Qué NO hacer en beta

- No registrar la CLABE real de un negocio ni cobrar de verdad: beta usa
  las credenciales de pruebas de Pey.
- No presentar el demo del hackatón desde beta.
- No copiar variables de prod a beta (ver §3).

## 7. Enlaces

- Vista general de despliegue: `despliegue.md`; detalle de Render:
  `deploy-render.md`.
- Base de datos y migraciones: `base-de-datos.md`.
- Desarrollo local y variables: `desarrollo-local.md`.
- Arquitectura y flujo de reserva: `arquitectura.md`, `flujo-reserva.md`.
