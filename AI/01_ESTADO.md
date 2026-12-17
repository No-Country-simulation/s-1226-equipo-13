FORMATO: 1.0

## Regla de estados

CONSOLIDADO - probado y confirmado explicitamente por el TEAM LEAD como terminado, aprobado y funcionando.

EN PROGRESO - trabajo activo, aun no terminado ni confirmado.

PENDIENTE - no evaluado.

## Estado actual

- Fundaciones repo/tooling (Next 16, TS strict, Biome, Husky, CI, Docker DB, docs base): EN PROGRESO (2026-12-16, detectado en repo; sin confirmación TEAM LEAD).
- Modelo de datos Prisma (`schema.prisma` completo, entidades MVP + relaciones/índices): EN PROGRESO (2026-12-16, implementado en código; sin confirmación TEAM LEAD).
- Migración inicial Prisma (`20261217000512_init`): EN PROGRESO (2026-12-16, generada/aplicada en DB temporal local; pendiente validar en DB del equipo/Neon).
- Seed reproducible (`prisma/seed.ts`: 3 marcas, 5 categorías, 6 certificaciones, 30 productos, 4 usuarios con password hasheada): EN PROGRESO (2026-12-16, ejecutado OK en DB temporal; sin confirmación TEAM LEAD).
- Better Auth (config/endpoints/sesión): PENDIENTE.
- Endpoints públicos de catálogo: PENDIENTE.
- Frontend storefront (home/catálogo/ficha): EN PROGRESO (solo landing placeholder; sin confirmación TEAM LEAD).
- Carrito/checkout/pagos/IA/paneles: PENDIENTE.
