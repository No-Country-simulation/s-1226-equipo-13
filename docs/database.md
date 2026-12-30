# Base de datos

- **Motor:** PostgreSQL (Neon en prod, `postgres:17-alpine` en local).
- **ORM:** Prisma 7 con `@prisma/adapter-pg`.
- **Schema:** `prisma/schema.prisma` (22 modelos; migraciones en `prisma/migrations/`).
- **Migraciones:** `prisma/migrations/` (`npm run db:migrate`; `npx prisma migrate deploy` en CI/prod).
- **Seed:** `prisma/seed.ts` (`npm run db:seed`) idempotente por upsert de `slug`.

## Entidades actuales

Better Auth: `users`, `sessions`, `accounts`, `verifications`.

Negocio: `brands`, `brand_members`, `categories`, `certifications`,
`brand_certifications`, `products`, `inventory`, `stock_reservations`,
`stock_reservation_items`, `environmental_profiles`, `environmental_factors`,
`impact_calculations`, `carts`, `cart_items`, `orders`, `order_items`,
`payments`, `user_impact`.

## Convenciones

- `select` explicito en consultas Prisma (evitar over-fetching).
- Indices en columnas de filtro/orden (categoria, marca, CO2e, estado de orden).
- Snapshots ambientales y de precio inmutables en `order_items`.
- `inventory.quantity` es stock físico e `inventory.reserved` acumula holds `ACTIVE` de `stock_reservations`; confirmar una reserva descuenta ambos; liberar o expirar solo libera `reserved`.
- `environmental_profiles.packaging_weight_kg` (kg) es la masa de embalaje de la calculadora CO₂e; si falta, el cálculo falla (422) en lugar de asumir un valor.
- Ramas de base de datos (Neon branching) para pruebas de QA sin tocar produccion.

## Seed

Genera 3 marcas, 5 categorías, 6 certificaciones, 30 productos y 4 usuarios demo
(password `EcoShop123!`), y calcula los impactos con el motor ambiental. Los slugs son
ASCII y el seed no renombra filas existentes: si cambia un slug, actualizar la fila o
recrear la base local con aviso previo.

Las cuentas demo usan `accountId = user.id` para que Better Auth pueda iniciar sesión.

## Local

```
DATABASE_URL="postgresql://ecoshop:ecoshop@localhost:5432/ecoshop?schema=public"
```

Adminer: http://localhost:8080