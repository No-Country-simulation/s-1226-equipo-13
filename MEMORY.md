# MEMORY.md — EcoShop E-commerce Platform

Memoria entre sesiones (máx. ~50 líneas). Refleja solo lo verificado; leer `AGENTS.md` antes de trabajar. Actualizar al terminar cada tarea.

## Estado actual (2026-12-30)

- Repo: `No-Country-simulation/s-1226-equipo-13`. Rama de trabajo `feat/carrito_persistente` (commits locales, PR pendiente); `develop` en `e06aa57`; `main` en `7e16639`; ambas protegidas (PR + CI + 1 review + `enforce_admins=true`).
- Hoja de ruta: MVP 4 semanas (14/12/2026–08/01/2027), Semana 3 en curso.
- Stack real: Next.js 16.5 (App Router), React 19, TS strict (sin `any`), Tailwind 4, Prisma 7 (`prisma.config.ts` + adapter-pg), Better Auth (server + cliente React), Zod, Biome, Docker PostgreSQL 17.
- Local: `.env` (ignorado), DB Docker + migraciones + seed aplicados, `npm run db:seed` re-ejecutado para refrescar hashes demo (`EcoShop123!`).
- Seed: 3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios demo; `accountId = user.id` para login credential.
- Verificación en verde: `npm run lint` (0 errores/warnings), `npm run typecheck`, `npm run build`, `npm test` (55 tests; 32 nuevos de carrito), smoke test HTTP contra build de producción (preview invitado, 401 en 6 rutas, login, 409 stock, fusión 2+3=5, idempotencia, rollback todo-o-nada).
- CI: lint + typecheck + build; `npm test` corre solo local. PRs mergeados: #17–#21, #14/#16; abiertos: #20, #23, #24.

## Implementado (verificado en código)

- Prisma: 23 modelos + 4 migraciones (`20261217000512_init`, `20261221120000_add_packaging_weight_to_environmental_profiles`, `20261226205623_add_stock_reservations`, `20261230101858_add_cart_sync_operations` → `cart_sync_operations`).
- Auth: `/api/auth/[...all]`; roles `CUSTOMER`, `BRAND_MANAGER`, `ADMIN`; `getServerUser()`; cliente `src/lib/auth-client.ts` + `/login`.
- Catálogo público: `GET /api/products` (q, filtros, sort, 12/pág) y `GET /api/products/[slug]`.
- Sustainability: calculadora determinística (BigInt, `v1` = producción + transporte + embalaje); `LOW` ≤0.500, `MEDIUM` ≤2.000, `HIGH` >2.000 kg/unidad; CRUD ADMIN `/api/environmental-factors`.
- Inventory: validación y reservas transaccionales (`validateStock`, `StockReservation`, 15 min TTL).
- Cart: `src/modules/cart/**` + `/api/cart{,/items,/items/[productId],/sync,/preview}`; invitado en `localStorage` versionado, autenticado en DB con `Serializable`, `syncCart` idempotente por `cart_sync_operations`, stock todo-o-nada 409 (`code: "INSUFFICIENT_STOCK"`), sin descuento de stock; front `CartProvider`, `/carrito`, badge y botón "Comprar".
- Front: Home + layout/header/footer + `/productos`, `/login` (redirige a `/productos` tras autenticar), `/carrito`.

## Planificado / no implementado

- Ficha `/producto/[slug]`, comparador (3), paneles `/marca`, `/admin`, `/cuenta`, widget IA.
- Back: órdenes/checkout, Mercado Pago Sandbox + webhook idempotente, Eco-Asistente IA, export/eliminar cuenta.
- Módulos vacíos: `users`, `brands`, `orders`, `payments`, `ai-advisor`.
- Entrega: `openapi.yaml`, Vercel + Neon, release `develop` → `main`, WCAG 2.2 AA / Lighthouse ≥90, rate limiting, CSP/HSTS, `src/proxy.ts`, `npm test` en CI.

## Aprendizajes y decisiones

- Slugs solo ASCII (`^[a-z0-9]+(?:-[a-z0-9]+)*$`); factor de embalaje por keywords (falla 422 si no matchea); región país → LATAM → GLOBAL.
- `src/config/env.ts` valida lazy 3 variables para no romper build sin `.env`; `BETTER_AUTH_URL="http://localhost:3000"` (Better Auth exige header `Origin` en llamadas directas).
- Seed no renombra slugs, pero sí refresca el password de cuentas demo existentes.
- shadcn/Base UI inicializado (`components.json`); `AGENTS.md` estaba desactualizado al negarlo.
- Un componente `"use client"` no debe importar del barrel `src/modules/cart`: arrastra `pg`/Prisma al bundle; usar `src/modules/cart/schemas/cart.schema.ts`.
- `enforce_admins=true`: requiere review de otro miembro; CI sin `workflow_dispatch` (cerrar/reabrir PR dispara CI).
- `AI/01_ESTADO.md`: no auto-consolidar etapas; solo TEAM LEAD confirma CONSOLIDADO.

## Próximos pasos sugeridos

1. Revisar/abrir PR de `feat/carrito_persistente` hacia `develop` (no commitear sin pedido).
2. Checkout/órdenes con Mercado Pago Sandbox (descuento de stock al confirmar compra).
3. Ficha `/producto/[slug]` + comparador; luego paneles y Eco-Asistente.
4. Docs/entrega: `openapi.yaml`, Vercel + Neon, QA E2E en navegador (Chrome no disponible en este entorno).
