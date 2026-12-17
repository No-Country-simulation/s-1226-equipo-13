# 00_MEMORIA.md

FORMATO: 1.0

## Proyecto

EcoShop

Marketplace de comercio electrónico sostenible (MVP, 4 semanas) que conecta marcas responsables con consumidores y muestra impacto ambiental (CO2e, materiales, transporte, certificaciones) por producto y compra. No es un monorepo multipaquete: es un monolito modular en Next.js.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript strict (`noImplicitAny`, `noUncheckedIndexedAccess`).
- Tailwind CSS 4, shadcn/ui, lucide-react (UI base aún mínima).
- PostgreSQL + Prisma 7 (`@prisma/adapter-pg`, `prisma.config.ts` con `env("DATABASE_URL")`).
- Better Auth (dependencia instalada; integración pendiente).
- Zod, Mercado Pago (sandbox, pendiente), Gemini/Groq (pendiente).
- Biome + Husky + lint-staged; GitHub Actions CI (`lint`, `typecheck`, `build`).

## Arquitectura

Flujo previsto (monolito modular): `src/app` (UI/rutas) + `src/app/api` (Route Handlers) -> `src/modules/*` (schemas/services/repositories) -> `prisma`/DB. Compartido: `src/lib`, `src/types`, `src/config`, `src/hooks`.

Nunca romper este flujo.

- `src/app/**` (sin `api`): UI y composición.
- `src/modules/*`: reglas de negocio por dominio.
- `prisma/`: esquema, migraciones y seed.

Reglas inviolables:
- No usar `any`.
- No confiar en totales/precios del cliente; recalcular en servidor.
- Autorización efectiva en servidor (sesión + rol) en rutas protegidas.
- No commitear secretos (`.env` ignorado; usar `.env.example`).

## Objetivo actual

Semana 1 (fundaciones Back): esquema Prisma completo, migración inicial y seed reproducible para habilitar auth/catálogo/impacto. Queda pendiente confirmación del TEAM LEAD y luego continuar con Better Auth + endpoints públicos de catálogo.

## Plan activo

Estado del ciclo: IMPLEMENTACION

Registrar aqui unicamente el paso en curso. Actualizar bajo confirmacion del TEAM LEAD.

Siguiente paso: validar migración/seed en DB local del equipo y configurar Better Auth + endpoints de catálogo.

Ciclo en curso (2026-12-16, orden de prioridad definido por TEAM LEAD):
1) Implementar `schema.prisma` completo, migración inicial y `prisma/seed.ts` (3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios).
2) Configurar Better Auth y endpoints públicos de catálogo.

## Fuentes de verdad

`docs/` contiene la documentacion funcional y de producto. No se duplica en AI/.

- `README.md` - setup, scripts y estructura.
- `docs/plan-maestro.md` - plan maestro 4 semanas, alcance MVP y DoD.
- `docs/architecture.md` - arquitectura modular y motor de impacto.
- `docs/database.md` - convenciones de DB/modelo.
- `docs/api.md` - convenciones/endpoints previstos.
- `docs/team-ownership.md` - ownership por áreas.
- `docs/git-workflow.md` - ramas y flujo Git.
- `prisma/schema.prisma` - modelo de datos real.
- `prisma/migrations/*` - historial de migraciones.

## Archivos de esta memoria

Leer en este orden segun la tarea.

- `01_ESTADO.md` - estado real por modulo. Solo el TEAM LEAD confirma CONSOLIDADO.
- `02_DECISIONES.md` - decisiones tecnicas preservadas (IDs D-XXX).
- `03_PROBLEMAS.md` - problemas conocidos (IDs P-XXX) y resueltos.

## Rutas de lectura por tarea

Toda tarea: leer este archivo y `01_ESTADO.md`.

- Tarea de implementacion: leer ademas `02_DECISIONES.md` y las secciones de `03_PROBLEMAS.md` que afecten al modulo.
- Tarea de arquitectura o tecnologia: leer `02_DECISIONES.md` completo y `docs/architecture.md`.
- Tarea de diagnostico o bug: leer `03_PROBLEMAS.md` completo y `01_ESTADO.md` del modulo.
- Tarea de producto o UX: consultar `docs/plan-maestro.md` y `README.md`.
- Tarea de modelo de datos/migraciones: leer `prisma/schema.prisma`, `prisma/migrations/`, `docs/database.md`, `02_DECISIONES.md`.
- Tarea de API/auth: leer `docs/api.md`, `docs/architecture.md`, `02_DECISIONES.md`.

## Reglas de la memoria

Solo el TEAM LEAD confirma que una etapa esta terminada, aprobada y funcionando.

Nunca auto-consolidar una etapa.

Una implementacion existente pero no confirmada no es CONSOLIDADO.

Lo que falla se registra en `03_PROBLEMAS.md`.

Lo que se decide se registra en `02_DECISIONES.md`.

Lo que se confirma se registra en `01_ESTADO.md`.

No guardar conversaciones, logs, razonamientos internos ni opiniones temporales.

No duplicar la documentacion de producto.

La memoria permite a cualquier modelo continuar el trabajo sin conocer conversaciones anteriores.
