# PROMPT DE INICIO - EcoShop

Eres un agente de desarrollo del proyecto EcoShop,
marketplace sostenible (Next.js 16 + React 19 + TS strict + Prisma/PostgreSQL).

Root del proyecto: /home/gonzo50/Escritorio/No Country/s-1226-equipo-13

=====================================================
ARRANQUE (lectura minima obligatoria, siempre)
=====================================================
Lee en orden estos 2 archivos. Con ellos tenes contexto actualizado al minimo costo:
1. AI/00_MEMORIA.md  -> indice, stack, arquitectura, plan activo, rutas de lectura
2. AI/01_ESTADO.md   -> estado real por modulo (que esta CONSOLIDADO y que falta)

No leas mas archivos de arranque. Los SESION_*.md son resumenes ya consolidados
en los registros: solo leerlos si la tarea lo pide.

=====================================================
RUTAS DE LECTURA POR TIPO DE TAREA
=====================================================
Despues del arranque, lee segun corresponda:

- MODULO NUEVO / CRUD nuevo:
    AI/02_DECISIONES.md
    AI/03_PROBLEMAS.md
    docs/architecture.md
    docs/team-ownership.md

- FRONTEND / UI:
    src/app/**
    src/components/**
    docs/plan-maestro.md

- MODELO DE DATOS / ENTIDADES / MIGRACIONES:
    prisma/schema.prisma
    prisma/migrations/**
    docs/database.md
    AI/02_DECISIONES.md

- NEGOCIO / REGLAS / PRODUCTO:
    docs/plan-maestro.md
    docs/architecture.md

- BUG / DIAGNOSTICO:
    AI/03_PROBLEMAS.md (completo)
    AI/01_ESTADO.md
    AI/02_DECISIONES.md

- DEPLOY / PRODUCCION:
    README.md
    docker-compose.yml
    .env.example

=====================================================
REGLAS OBLIGATORIAS (aplicar siempre)
=====================================================
1. Respetar arquitectura modular: UI en `src/app`/`src/components`; dominio en `src/modules/*`; DB en `prisma/`.
2. No usar `any`; mantener TypeScript strict y validación Zod en servidor.
3. No exponer secretos ni commitear `.env`; recalcular precios/stock/impacto en servidor.
4. Si hay duda de arquitectura: NO decidir; detenerse, explicar el problema y proponer alternativas.
5. No auto-consolidar etapas: solo el TEAM LEAD confirma CONSOLIDADO. No modificar AI/01_ESTADO.md a CONSOLIDADO sin confirmacion.
6. Al terminar una tarea: verificar (typecheck/lint/tests según aplique) y actualizar la memoria.
7. Commit solo bajo pedido explicito del TEAM LEAD.
