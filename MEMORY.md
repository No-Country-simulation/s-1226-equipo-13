# MEMORY.md — EcoShop E-commerce Platform

Memoria entre sesiones (máx. ~50 líneas). Refleja solo lo verificado; leer `AGENTS.md` antes de trabajar. Actualizar al terminar cada tarea.

## Estado actual (2027-01-01)

- Repo: `No-Country-simulation/s-1226-equipo-13`. `develop` en `eb4115e` (PR #24 mergeado); `main` en `7e16639`; ambas protegidas (PR + CI + 1 review + `enforce_admins=true`).
- Hoja de ruta: MVP 4 semanas (14/12/2026–08/01/2027). Inicio de Semana 3 con pendientes de S1/S2 (ficha, carrito, stock).
- Stack real: Next.js 16.5 (App Router), React 19, TS strict (sin `any`), Tailwind 4, Prisma 7 (`prisma.config.ts` + adapter-pg), Better Auth, Zod, Biome, Docker PostgreSQL 17.
- Local: `.env` creado (ignorado), DB Docker + migraciones + seed aplicados, `npm run dev` operativo en :3000.
- Seed: 3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios demo (password `EcoShop123!`); login demo corregido (`accountId = user.id`).
- CI: lint + typecheck + build en verde. `pnpm test` (85 tests) corre local, NO en CI.
- PRs mergeados recientes: #23 (MEMORY), #24 (inventario transaccional), #21 (CRUD factores + fix seed), #19 (catálogo `/productos`); #14/#16/#17/#18 antes.
- PRs abiertos: #20 (`refactor-landingPage` → develop). Rama local `feat/aislamiento-marca` (aislamiento por marca) sin PR aún.
- Issues abiertos: #15 carrito, #13 página Products (implementada en #19, cerrar), #12 stock (PR #24), #11 factores y #7 seed (implementados, cerrar).

## Implementado (verificado en código)

- Prisma: 20 tablas + 2 migraciones (`20261217000512_init`, `20261221120000_add_packaging_weight_to_environmental_profiles`).
- Auth: Better Auth en `/api/auth/[...all]`; roles `CUSTOMER`, `BRAND_MANAGER`, `ADMIN`; `getServerUser()`.
- Catálogo público: `GET /api/products` (q, filtros, sort, 12/pág, 30 productos) y `GET /api/products/[slug]`.
- Front: Home + layout/header/footer + `/productos` (filtro por categoría y paginación de 12, shadcn/Base UI); botones de detalle/carrito deshabilitados.
- Sustainability: calculadora determinística (BigInt, fórmula `v1` = producción + transporte + embalaje); niveles `LOW` ≤0.500, `MEDIUM` ≤2.000, `HIGH` >2.000 kg CO2e/unidad; `GET` público y `POST` protegido `/api/products/[slug]/impact`; CRUD ADMIN `/api/environmental-factors` (PR #14/#21).
- Tooling: `opencode.json` con MCP chrome-devtools/context7 y skills en `.agents/skills/` (requiere reiniciar OpenCode).
- Seed idempotente por upsert de `slug`; impactos generados por el motor.
- Aislamiento por marca (`feat/aislamiento-marca`, local sin commitear al 2027-01-01): 10 endpoints `/api/brand/**` (contexto, CRUD productos, stock, perfil ambiental) con scope resuelto en servidor desde `brand_members`; `ADMIN` requiere `?brandId=` en colecciones; producto ajeno/inexistente → 404; `PUT` de stock exige `quantity >= reserved`; `BRAND_MANAGER` no puede fijar `sourceType: CERTIFIED` (403, solo `ADMIN`). `docs/api.md` actualizado.

## Planificado / no implementado

- Front: búsqueda/filtros (marca/precio/orden) en `/productos`, `/producto/[slug]`, comparador (3), carrito con impacto acumulado, paneles `/marca`, `/admin`, `/cuenta`, login/registro UI, widget IA.
- Back: carrito persistente (#15), endpoints de comparación, aprobación ADMIN de marcas/certificaciones, órdenes/checkout, Mercado Pago Sandbox + webhook idempotente, Eco-Asistente IA con fallback, export/eliminar cuenta.
- Módulos vacíos: `users`, `cart`, `orders`, `payments`, `ai-advisor`.
- Entrega/hardening: `openapi.yaml`, Vercel + Neon, release `develop` → `main`, WCAG 2.2 AA / Lighthouse ≥90, rate limiting, CSP/HSTS, `src/proxy.ts`, tests en CI.

## Aprendizajes y decisiones

- Slugs solo ASCII (`^[a-z0-9]+(?:-[a-z0-9]+)*$`): `gorra-cañamo` rompía detalle e impacto con 400 (corregido en PR #16).
- Factor de embalaje por keywords de `packagingType` (falla 422 si no matchea, nunca estima); región: país → LATAM → GLOBAL.
- `src/config/env.ts` valida con Zod de forma lazy y solo 3 variables; mantener lazy para no romper el build en CI.
- Seed no renombra slugs existentes: una DB ya seedeada requiere actualizar la fila o `db:reset` (destructivo, avisar).
- Token `gh` (scopes `gist, repo, workflow`) sin `read:project`/`read:org`: usar REST, no GraphQL para Kanban/reviewers.
- `enforce_admins=true`: el autor de un PR no puede auto-aprobar; requiere review de otro miembro.
- Los bloques `nextjs-agent-rules`/`nextjs-agent-upgrade` al inicio de `AGENTS.md` los gestiona `next dev`: no borrarlos.
- CI no tiene `workflow_dispatch`: cerrar/reabrir un PR dispara CI sobre el mismo head sin cambiar commits (usado en #17).
- Catálogo con 12 fijos por página (sin `perPage` en API); shadcn/Base UI inicializado en #19 (acordado) y `cn` local en `src/lib/utils.ts`.
- Aislamiento por marca: nunca tomar `brandId` del body; el scope de `BRAND_MANAGER` sale de `BrandMember`, y los ids ajenos se buscan con `brandId` en el `where` para responder 404 sin filtrar existencia. `EnvironmentalProfile.packagingWeightKg` ya existía. Smoke HTTP con Postgres+seed (36/36) OK: 401/403/404 cruzados entre marcas, stock 409 bajo `reserved`, perfil `CERTIFIED` 403, slug duplicado 409; datos de seed restaurados (30/30/30).

## Próximos pasos sugeridos

1. Completar front: búsqueda/filtros en `/productos`, ficha `/producto/[slug]` con impacto y links desde cards; luego carrito (#15) y comparador.
2. Pushear `feat/aislamiento-marca` y abrir PR (commits locales listos); resolver #20 (landing).
3. Semana 3: órdenes/checkout Mercado Pago, paneles B2B/Admin e IA.
4. Docs/entrega: `openapi.yaml`, Vercel + Neon, release `develop` → `main`, QA E2E; evaluar `npm test` en CI.
