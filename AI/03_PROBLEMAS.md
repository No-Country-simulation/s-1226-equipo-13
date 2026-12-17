FORMATO: 1.0

## Reglas

Guardar problemas conocidos que no estan resueltos.

Un problema resuelto se mueve a RESUELTOS con causa y solucion: es patron
a no repetir.

## Problemas

- P-001: Puerto local Postgres 5432 ocupado por contenedor externo (`next_ministore-db-1`) al ejecutar `docker compose up -d db`. Síntoma: bind `0.0.0.0:5432` failed. Causa: conflicto de puerto en la máquina. Afecta: arranque DB local/Prisma Studio/migrate en entorno del agente; el equipo debe usar su DB local o ajustar puerto/`DATABASE_URL`.

## RESUELTOS

- P-002: `prisma migrate dev`/`prisma validate` fallaba con `PrismaConfigEnvError: Cannot resolve environment variable: DATABASE_URL`. Causa: no existía `.env` local. Solución: crear `.env` desde `.env.example` (no commiteado). Resuelto 2026-12-16.
- P-003: Ejecución de seed falló con `MODULE_NOT_FOUND @prisma/client` tras migración. Causa: cliente Prisma no generado en `node_modules`. Solución: ejecutar `npx prisma generate` antes de `npm run db:seed`. Resuelto 2026-12-16.
