# 02_DECISIONES.md

FORMATO: 1.0

## Reglas

Guardar unicamente decisiones tecnicas o de arquitectura que no deben volver
a discutirse.

Una decision puede ser reemplazada por otra. Nunca se borra historial: la
decision vieja se marca como REEMPLAZADA.

Solo registrar decisiones reales tomadas. No opiniones ni propuestas no aprobadas.

Cuando se registra una decision, indicar el numero siguiente libre
(D-001, D-002, etc).

## Indice

| ID | Decision | Fecha | Estado |
|----|----------|-------|--------|
| D-001 | Modelo de datos MVP completo en Prisma (S1) con snapshot ambiental/precio en order_items | 2026-12-16 | VIGENTE |
| D-002 | Seed idempotente con usuarios demo y contraseña hasheada compatible con Better Auth | 2026-12-16 | VIGENTE |

## Detalle

### D-001

Fecha: 2026-12-16

Decision: Definir en `prisma/schema.prisma` el modelo MVP completo (users/sessions/accounts/verifications, brands/brand_members/categories/certifications/brand_certifications, products/inventory/environmental_profiles/environmental_factors/impact_calculations, carts/cart_items/orders/order_items/payments/user_impact) con enums de rol/estado y campos de snapshot en `order_items` (`unitPrice`, `co2ePerUnit`, `totalCo2e`, `impactSnapshot`).

Motivo: Cumplir Semana 1 del plan maestro y dejar base trazable para auth, catálogo, carrito, checkout, impacto ambiental y paneles sin rehacer esquema.

Consecuencias: La migración inicial crea estas tablas; cambios futuros deben hacerse con migraciones Prisma. La lógica de cálculo/checkout deberá persistir snapshots inmutables en `order_items`.

Reemplaza a: NINGUNA

Estado: VIGENTE

### D-002

Fecha: 2026-12-16

Decision: `prisma/seed.ts` recrea datos en orden (limpieza + inserción) y crea 4 usuarios demo con password hasheada vía `better-auth/crypto` (`EcoShop123!`) y cuentas `providerId=credential`; incluye 3 marcas, 5 categorías, 6 certificaciones, 30 productos con inventario/perfil ambiental/cálculo de impacto.

Motivo: Permitir `migrate reset + seed` reproducible y dejar usuarios listos para la integración posterior de Better Auth sin almacenar contraseñas en texto plano.

Consecuencias: El seed es destructivo sobre datos existentes; usar solo en entorno local/dev. La integración de Better Auth debe reutilizar estas tablas/campos.

Reemplaza a: NINGUNA

Estado: VIGENTE

Al tomar una decision nueva, agregar una ficha con el ID siguiente y
actualizar el indice.

Al reemplazar una decision, marcar la ficha anterior como REEMPLAZADA por
D-XXX y agregar la nueva.

Registrar bajo confirmacion del TEAM LEAD.
