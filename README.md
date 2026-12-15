# EcoShop

Marketplace de comercio electronico sostenible que conecta marcas responsables con
consumidores, midiendo y visualizando el impacto ambiental de cada producto y compra.

> Simulacion laboral - MVP de 4 semanas. Monolito modular en Next.js (App Router).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** + shadcn/ui + lucide-react
- **PostgreSQL** (Neon en prod / Docker local) + **Prisma 7**
- **Better Auth**, **Zod**, **Mercado Pago Checkout Pro (Sandbox)**
- **Google Gemini / Groq** (IA con fallback)
- **Biome** + **Husky** + **lint-staged**, **GitHub Actions**, **Vercel**

## Requisitos

- Node.js >= 24
- Docker (solo para la base de datos local)

## Puesta en marcha

```bash
# 1. Dependencias
npm install

# 2. Variables de entorno
cp .env.example .env        # completar valores locales

# 3. Base de datos local (Postgres en Docker)
npm run db:up

# 4. Prisma (cuando el equipo Back defina modelos)
npm run db:migrate
npm run db:seed

# 5. Desarrollo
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
| `npm run db:up` / `db:down` | Levanta / baja Postgres local |
| `npm run db:migrate` | Migraciones Prisma |
| `npm run db:seed` | Datos semilla |
| `npm run db:reset` | Resetea la base |

## Estructura

```
src/
  app/            # Front: rutas (App Router). Sin estructura de navegacion aun.
  components/     # Front: UI (ui/, layout/, shared/)
  modules/        # Back: dominios (services/, repositories/, schemas/) - vacios
  lib/  hooks/  types/  config/
prisma/           # schema (stub), migrations, seed
docker/           # init SQL local
docs/             # arquitectura, api, database, git, ownership
qa/               # plan de pruebas y reportes
```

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
- [Plan de pruebas QA](qa/plan-de-pruebas.md)

## Seguridad

- Nunca subir `.env` ni credenciales. Solo `.env.example` con placeholders.
- Validacion de entorno y secretos via variables (Vercel/Neon).
- Autorizacion efectiva en servidor (RBAC + prevencion de IDOR).
