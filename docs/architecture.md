# Arquitectura

## Enfoque

**Monolito modular en Next.js (App Router)**. Se descarta el monorepo multi-paquete para
reducir complejidad operativa y permitir trabajo paralelo por dominios.

- **Front:** `src/app` (rutas/paginas) + `src/components` (UI) + `*.tsx` de modulo.
- **Back:** `src/app/api` (Route Handlers) + `src/modules/*/{services,repositories,schemas}`
  + `prisma/`.
- **Compartido:** `src/lib`, `src/types`, `src/config`, `src/hooks`.

## Modulos de dominio (`src/modules`)

`auth`, `users`, `brands`, `products`, `inventory`, `sustainability`, `cart`, `orders`,
`payments`, `ai-advisor`.

Cada modulo encapsula: `schemas/` (Zod), `services/` (logica de negocio),
`repositories/` (acceso Prisma) e `index.ts` (API publica del modulo).

Estado actual: implementados `auth` (Better Auth + roles), `products` (catalogo publico)
y `sustainability` (calculadora CO2e + factores de emision). El resto son scaffolds
vacios. El front tiene Home + `/productos` (catalogo con filtro y paginacion) +
layout/header/footer.

## Motor de impacto ambiental

```
CO2e total (kg) = Emisiones Produccion + Emisiones Transporte + Emisiones Embalaje
```

Factores configurables y trazables (Declarado / Respaldado / Estimado). Al confirmar una
compra, `order_items` guarda un snapshot inmutable de precio e indicadores ambientales
(flujo de compra pendiente).

## IA (Eco-Asistente)

`POST /api/ai/sustainability-advisor` -> Gemini (free tier) con cache y **fallback
deterministico** (consultas SQL ordenadas por menor CO2e) ante limite de cuota.
Pendiente de implementacion.

## Docker

Solo la **base de datos** corre en Docker local (`postgres:17-alpine` + `adminer`).
La app corre con `npm run dev`. Produccion: Vercel + Neon (sin Docker).

Un `Dockerfile` para la app queda como opcion futura (self-host/demo offline).
