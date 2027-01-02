# MEMORY.md — EcoShop E-commerce Platform

Memoria entre sesiones (máx. ~50 líneas). Refleja solo lo verificado; leer `AGENTS.md` antes de trabajar. Actualizar al terminar cada tarea.

## Estado actual (2027-01-02)

- Repo: `No-Country-simulation/s-1226-equipo-13`. `develop` incluye #19 (catálogo), #23 (docs), #24 (inventario), #25 (carrito) y #27 (aislamiento por marca); `main` en `7e16639`; ambas protegidas (PR + CI + 1 review + `enforce_admins=true`).
- Hoja de ruta: MVP 4 semanas (14/12/2026–08/01/2027). Semana 3 en curso.
- Stack real: Next.js 16.5 (App Router), React 19, TS strict (sin `any`), Tailwind 4, Prisma 7 (`prisma.config.ts` + adapter-pg), Better Auth, Zod, Biome, Docker PostgreSQL 17; shadcn/Base UI inicializado.
- Local: `.env` (ignorado), DB Docker + migraciones + seed aplicados; login demo `EcoShop123!`.
- Seed: 3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios demo; `accountId = user.id` para login credential.
- CI: `Lint, Typecheck & Build` en verde; `npm test` corre solo local (85+ tests unitarios).
- PRs abiertos: #28 (ficha de producto y filtros de catálogo) y #20 (refactor landing, desactualizado; pendiente de corregir). Issues #13/#11/#7/#12 implementados en PRs mergeados.
- Rama `fix-filter` (desde develop, commit `c9d5ec2` ya pusheado a origin) con fix del select Categoría de `/productos`; al cierre no tenía PR creado.

## Implementado (verificado en código)

- Prisma: 23 modelos + 4 migraciones (`20261217000512_init`, `20261221120000_add_packaging_weight_to_environmental_profiles`, `20261226205623_add_stock_reservations`, `20261230101858_add_cart_sync_operations`).
- Auth: `/api/auth/[...all]`; roles `CUSTOMER`, `BRAND_MANAGER`, `ADMIN`; `getServerUser()`; cliente React `src/lib/auth-client.ts` + `/login`.
- Catálogo: `GET /api/products` (q, filtros, sort, 12/pág), `GET /api/products/[slug]`; front `/productos` con búsqueda, categoría/marca/precio/orden y paginación; ficha `/producto/[slug]` con desglose de impacto, perfil ambiental y "Ver detalles" activo (PR #28).
- Sustainability: fórmula determinística `v1` (producción + transporte + embalaje, BigInt, 3 decimales); `LOW` ≤0.500, `MEDIUM` ≤2.000, `HIGH` >2.000 kg CO₂e/unidad; CRUD ADMIN de factores; `GET/POST /api/products/[slug]/impact`.
- Inventory: validación y reservas atómicas todo-o-nada (`StockReservation`, 15 min TTL); `POST /api/inventory/validate` y rutas de reservas.
- Carrito: `src/modules/cart/**`; invitado en `localStorage` versionado + preview servidor; autenticado en DB con transacciones serializables; `POST /api/cart/sync` idempotente (`cart_sync_operations`); stock 409 `INSUFFICIENT_STOCK`; front `CartProvider`, `/carrito`, indicador y botón "Comprar"; sin descuento de stock.
- Marcas: 10 endpoints `/api/brand/**` (contexto, CRUD productos, stock, perfil ambiental); `BRAND_MANAGER` acotado por membresía resuelta en servidor; `ADMIN` requiere `?brandId=` en colecciones; ajeno/inexistente → 404; `CERTIFIED` solo ADMIN.
- Front: Home + layout/header/footer + `/productos` + `/producto/[slug]` + `/login` + `/carrito`; comparador (3) pendiente.

## Planificado / no implementado

- Front: comparador (3), paneles `/marca`, `/admin`, `/cuenta`, widget IA; quitar links muertos.
- Back: comparación, aprobación ADMIN de marcas/certificaciones, órdenes/checkout, Mercado Pago Sandbox + webhook idempotente, Eco-Asistente IA con fallback, export/eliminar cuenta.
- Módulos vacíos: `users`, `orders`, `payments`, `ai-advisor`.
- Entrega: `openapi.yaml`, Vercel + Neon, release `develop` → `main`, WCAG 2.2 AA / Lighthouse ≥90, rate limiting, CSP/HSTS, `src/proxy.ts`, `npm test` en CI.

## Aprendizajes y decisiones

- Slugs solo ASCII (`^[a-z0-9]+(?:-[a-z0-9]+)*$`); factor de embalaje por keywords de `packagingType` (422 si no matchea, nunca estima); región país → LATAM → GLOBAL.
- `src/config/env.ts` valida lazy 3 variables para no romper build sin `.env`; `BETTER_AUTH_URL="http://localhost:3000"`.
- Seed idempotente por upsert de `slug`; no renombra slugs existentes.
- Un componente `"use client"` no debe importar del barrel `src/modules/cart`: arrastra Prisma/pg al bundle; importar `src/modules/cart/schemas/cart.schema.ts`.
- SelectFilter se controla por URL solo cuando `value` es `undefined` (`value ?? searchParams.get(param)`): pasar `value=""` lo fija en la opción "Todos". El 02/01 `CategoryFilter` coercionaba `undefined→""` y ProductFilters no le pasaba valor; se corrigió pasando `value={searchParams.get("category") ?? ""}` (verificado en browser: selección, cambio, limpiar, deep-link, back/forward y SSR).
- Aislamiento por marca: el `brandId` de `BRAND_MANAGER` sale de `BrandMember`; nunca del body; los ids ajenos se filtran en el `where` para responder 404 sin revelar existencia.
- `enforce_admins=true`: autor no puede autoaprobar; CI sin `workflow_dispatch` (cerrar/reabrir PR dispara CI).
- Los bloques `nextjs-agent-rules`/`nextjs-agent-upgrade` de `AGENTS.md` los gestiona `next dev`; no borrarlos.

## Próximos pasos sugeridos

1. Validar `/productos` (búsqueda, filtros de marca/precio, orden y paginación; el filtro Categoría quedó verificado el 02/01) y `/producto/[slug]` en local; luego comparador.
2. Checkout/órdenes con Mercado Pago Sandbox (reserva y descuento de stock al confirmar compra).
3. Paneles marca/admin y Eco-Asistente; revisar #20 cuando lo actualicen.
4. Docs/entrega: `openapi.yaml`, Vercel + Neon, release `develop` → `main`, QA E2E, evaluar `npm test` en CI.
