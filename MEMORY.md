# MEMORY.md — EcoShop E-commerce Platform

Memoria entre sesiones (máx. ~50 líneas). Refleja solo lo verificado; leer `AGENTS.md` antes de trabajar. Actualizar al terminar cada tarea.

## Estado actual (2026-12-23)

- Repo: `No-Country-simulation/s-1226-equipo-13`. `develop` en `ec35fb5`; `main` en `7e16639`; ambas protegidas (PR + CI + 1 review + `enforce_admins=true`).
- Hoja de ruta: MVP 4 semanas (14/12/2026–08/01/2027).
- Stack real: Next.js 16.5 (App Router), React 19, TS strict (sin `any`), Tailwind 4, Prisma 7 (`prisma.config.ts` + adapter-pg), Better Auth, Zod, Biome, Docker PostgreSQL 17.
- Local: `.env` creado (ignorado), DB Docker + migraciones + seed aplicados, `npm run dev` operativo en :3000.
- Seed: 3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios demo (password `EcoShop123!`).
- CI: lint + typecheck + build en verde. `npm test` (12 tests de la calculadora) corre local, NO en CI.
- PRs abiertos: #17 `docs/agents-memory` (este cambio). #14 (calculadora CO2e) y #16 (slug ASCII) ya mergeados. Issue #10 comentado.
- Issues abiertos: #15 carrito, #13 página Products, #12 stock transaccional, #11 factores de emisión, #10, #8, #7.

## Implementado (verificado en código)

- Prisma: 20 tablas + 2 migraciones (`20261217000512_init`, `20261221120000_add_packaging_weight_to_environmental_profiles`).
- Auth: Better Auth en `/api/auth/[...all]`; roles `CUSTOMER`, `BRAND_MANAGER`, `ADMIN`; `getServerUser()`.
- Catálogo público: `GET /api/products` (q, filtros, sort, 12/pág, 30 productos) y `GET /api/products/[slug]`.
- Front: Home storefront + layout/header/footer (PR #6 mergeado).
- Sustainability: calculadora determinística (BigInt, fórmula `v1` = producción + transporte + embalaje); niveles `LOW` ≤0.500, `MEDIUM` ≤2.000, `HIGH` >2.000 kg CO2e/unidad; `GET` público y `POST` protegido `/api/products/[slug]/impact` (PR #14 mergeado).
- Seed idempotente por upsert de `slug`; impactos generados por el motor.

## Planificado / no implementado

- Página Productos (#13), carrito persistente invitado/auth (#15), stock transaccional (#12), gestión/CRUD de factores (#11), endpoints de comparación.
- Módulos vacíos: `users`, `brands`, `inventory`, `cart`, `orders`, `payments`, `ai-advisor`.
- Checkout Mercado Pago Sandbox + webhook idempotente, Eco-Asistente IA con fallback, paneles `/marca` y `/admin`, dashboard de impacto, comparador (3 productos), OpenAPI (`openapi.yaml`), tests en CI.

## Aprendizajes y decisiones

- Slugs solo ASCII (`^[a-z0-9]+(?:-[a-z0-9]+)*$`): `gorra-cañamo` rompía detalle e impacto con 400 (corregido en PR #16, mergeado en `ec35fb5`).
- Factor de embalaje por keywords de `packagingType` (falla 422 si no matchea, nunca estima); región: país → LATAM → GLOBAL.
- `src/config/env.ts` valida con Zod de forma lazy y solo 3 variables; mantener lazy para no romper el build en CI.
- Seed no renombra slugs existentes: una DB ya seedeada requiere actualizar la fila o `db:reset` (destructivo, avisar).
- Token `gh` (scopes `gist, repo, workflow`) sin `read:project`/`read:org`: no se puede leer el Kanban ni asignar reviewers por GraphQL; usar REST `requested_reviewers`. `PATCH` a la protección de rama devolvió 404.
- `enforce_admins=true`: el autor de un PR no puede auto-aprobar; requiere review de otro miembro.
- Los bloques `nextjs-agent-rules`/`nextjs-agent-upgrade` al inicio de `AGENTS.md` los gestiona `next dev`: no borrarlos.

## Próximos pasos sugeridos

1. Mergear PR #17 (docs) y actualizar `develop` local (ya incluye PR #16).
2. Tomar #13 (página Productos) o #15 (carrito) según asignación del equipo.
3. Evaluar sumar `npm test` al CI (requiere acuerdo).
4. Configurar Neon/Vercel y preparar release semanal `develop` → `main`.
