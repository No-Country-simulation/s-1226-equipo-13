# EcoShop

Marketplace de comercio electronico sostenible que conecta marcas responsables con
consumidores, midiendo y visualizando el impacto ambiental de cada producto y compra.

> Simulacion laboral - MVP de 4 semanas. Monolito modular en Next.js (App Router).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** + shadcn/ui (Base UI) + `lucide-react` + `class-variance-authority`/`clsx`/`tailwind-merge`
- **PostgreSQL** (Neon en prod / Docker local) + **Prisma 7**
- **Better Auth**, **Zod**, **Mercado Pago Checkout Pro (Sandbox)**
- **Google Gemini / Groq** (IA con fallback)
- **Biome** + **Husky** + **lint-staged**, **GitHub Actions**, **Vercel**

## Estado actual

Implementado: API de Better Auth con roles, catalogo publico (`GET /api/products` y
`GET /api/products/[slug]`), pagina `/productos` (filtro por categoria y paginacion de 12),
calculadora CO2e + endpoints de impacto, CRUD ADMIN de factores de emision, y Home +
layout/header/footer.

Pendiente: ficha `/producto/[slug]`, busqueda y filtros de marca/precio/orden en el
catalogo, carrito persistente, comparador, checkout con Mercado Pago Sandbox, paneles
`/marca` y `/admin`, dashboard `/cuenta` y Eco-Asistente IA. Ver `MEMORY.md` y
`docs/plan-maestro.md`.

## Requisitos

- Node.js >= 24
- Docker (solo para la base de datos local)

## Puesta en marcha

```bash
# 1. Dependencias
npm install

# 2. Variables de entorno
cp .env.example .env        # completar valores locales

# 3. Cliente Prisma (necesario para typecheck/build)
npm run db:generate

# 4. Base de datos local (Postgres en Docker)
npm run db:up

# 5. Migraciones y datos semilla
npm run db:migrate
npm run db:seed

# 6. Desarrollo
npm run dev                 # http://localhost:3000
```

Adminer (consola SQL web): http://localhost:8080 (server: `db`, user/pass: `ecoshop`).

## Scripts

| Script | Descripcion |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de produccion |
| `npm run start` | Servidor de produccion |
| `npm run lint` | Lint + formato (Biome) |
| `npm run lint:fix` | Corrige lint/formato |
| `npm run typecheck` | Chequeo de tipos estricto |
| `npm test` | Tests unitarios (`node --import tsx --test`) |
| `npm run db:up` / `db:down` | Levanta / baja Postgres local |
| `npm run db:migrate` | Migraciones Prisma |
| `npm run db:seed` | Datos semilla |
| `npm run db:reset` | Resetea la base |

## Estructura

```
src/
  app/            # Front: rutas (App Router) y API Route Handlers
  components/     # Front: UI (layout/, shared/, ui/)
  modules/        # Dominios: schemas/, services/, repositories/
  config/         # Validacion de entorno (Zod, lazy)
  lib/  hooks/  types/
prisma/           # schema, migrations, seed
docker/           # init SQL local
docs/             # arquitectura, api, database, git, ownership
```

Implementados: modulos `auth`, `products` y `sustainability`. El resto
(`users`, `brands`, `inventory`, `cart`, `orders`, `payments`, `ai-advisor`) son
scaffolds vacios.

La separacion Front/Back se hace por **dominios y capas**, no por carpetas fisicas:
Next.js unifica UI y API. Ver `docs/team-ownership.md`.

## Ramas y flujo

- `main` -> produccion (protegida)
- `develop` -> integracion (protegida)
- `feat/*`, `fix/*`, `chore/*`, `docs/*` -> PR a `develop`

Ver `CONTRIBUTING.md` y `docs/git-workflow.md`.

## Documentacion

- [Arquitectura](docs/architecture.md)
- [Base de datos](docs/database.md)
- [API](docs/api.md)
- [Flujo Git](docs/git-workflow.md)
- [Ownership del equipo](docs/team-ownership.md)
- [Plan maestro](docs/plan-maestro.md)

## Seguridad

- Nunca subir `.env` ni credenciales. Solo `.env.example` con placeholders.
- Validacion de entorno y secretos via variables (Vercel/Neon).
- Autorizacion efectiva en servidor (RBAC + prevencion de IDOR).
