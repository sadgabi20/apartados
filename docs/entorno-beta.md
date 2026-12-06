# Entorno beta (apartados:beta)

> Estado: la infraestructura como código está en el repo (este doc,
> `render.yaml` con el servicio `apartados-api-beta` y la sección beta de
> `.env.example`). Faltan los pasos manuales del checklist de abajo:
> proyecto Supabase nuevo, servicio en Render, proyecto en Vercel, DNS y
> Google Cloud. La rama `beta` ya existe en GitHub (desde main `e53d456`);
> su protección está pendiente de aplicar a mano (ver §5).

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
| Web beta | Vercel, proyecto `apartados-beta` (nuevo, separado de `apartados`) | https://beta.apartados.app | rama `beta` |
| API beta | Render, servicio `apartados-api-beta` (plan free, región oregon) | https://apartados-api-beta.onrender.com | rama `beta` |
| Base de datos beta | Supabase, proyecto NUEVO (separado de prod) | session pooler, puerto 5432 | migraciones del repo |

Por qué un proyecto Vercel separado y no solo un preview: los previews
de los PRs ya existen y apuntan a prod; un proyecto aparte con su propia
rama de producción (`beta`) y sus propias variables no se mezcla con eso
ni con el proyecto de prod.

Cómo sabe la web beta a qué API hablar: las páginas leen
`NEXT_PUBLIC_API_URL` (`apps/web/app/**/page.tsx`, por defecto
`http://localhost:3001`). En el proyecto `apartados-beta` esa variable
es `https://apartados-api-beta.onrender.com`. La API beta responde con
CORS solo a `https://beta.apartados.app`.

## 3. Qué variable vive dónde

**Vercel (proyecto `apartados-beta`):**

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
- Flujo de un cambio: PR a `main` → merge → merge de `main` en `beta`
  (vía PR a `beta`, porque está protegida) → push a `beta` → Render
  auto-despliega la API beta y Vercel la web beta.
- En Render, el servicio `apartados-api-beta` debe tener su rama en
  `beta` (dashboard: Settings > Build & Deploy > Branch). En Vercel, el
  proyecto `apartados-beta` debe tener su Production Branch en `beta`
  (Settings > Git > Production Branch). Si no, beta desplegaría código
  de `main` y no se sabría qué se está probando.
- La API beta en Render free también se duerme a los 15 min sin uso y
  tarda ~1 min en despertar, igual que prod: abrir `/health` antes de
  probar.

## 5. Checklist de puesta en marcha (pasos manuales de Axel)

En orden. El detalle con lo que hay que tener a mano está en
`entorno-beta-checklist.md` (fuera del repo, en los archivos del goal).

1. **Supabase: proyecto nuevo.** Crear un proyecto free (región
   us-east-1), ir a Connect > Direct > Session pooler, copiar el string
   y pasarlo como archivo (nunca en chat). Aplicar las migraciones del
   repo contra ese proyecto:
   `prisma migrate deploy --schema prisma/schema.prisma` desde
   `packages/db` (sin el `--schema` Prisma no encuentra las migraciones).
2. **Render: servicio `apartados-api-beta`.** New > Blueprint con el
   repo (el `render.yaml` ya trae el servicio) o crearlo a mano en el
   dashboard. Poner su rama en `beta` y cargar las variables de la
   tabla de arriba. Verificar `https://apartados-api-beta.onrender.com/health`
   → `{"ok":true}`.
3. **Vercel: proyecto `apartados-beta`.** Proyecto nuevo con el mismo
   repo, raíz `apps/web`, Production Branch `beta`, variable
   `NEXT_PUBLIC_API_URL=https://apartados-api-beta.onrender.com`.
   Agregar el dominio `beta.apartados.app`.
4. **Namecheap: DNS.** Crear el registro CNAME `beta` apuntando al
   destino que Vercel muestre al agregar el dominio.
5. **Google Cloud: cliente "Apartados Web".** Agregar las redirect URIs
   `https://apartados-api-beta.onrender.com/auth/google/callback` y
   `https://apartados-api-beta.onrender.com/google/callback`, el origen
   JS `https://beta.apartados.app` y el dominio autorizado
   `beta.apartados.app`. Sin esto el login y la conexión de calendario
   fallan en beta.
6. **Pey: credenciales de pruebas.** Usar las de pruebas (no las de
   prod) y crear el secreto del webhook con la URL
   `https://apartados-api-beta.onrender.com/webhooks/pey` en
   portal.pey.mx > Desarrollador > API Keys > Apartados > Configuración.
7. **GitHub: protección de la rama `beta`.** La rama ya existe (desde
   main `e53d456`); la protección no se pudo aplicar con las herramientas
   disponibles (el conector de GitHub no expone esa API). En
   github.com/sadgabi20/apartados: Settings > Branches, replicar en
   `beta` las mismas reglas que tiene `main` (solo cambios vía PR).
8. **Probar beta de punta a punta.** Entrar a `beta.apartados.app`,
   crear un negocio de prueba, reservar, y comprobar que nada de eso
   aparece en prod.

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
