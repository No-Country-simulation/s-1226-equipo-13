# Base de datos

- **Motor:** PostgreSQL (Neon en prod, `postgres:17-alpine` en local).
- **ORM:** Prisma 7 con `@prisma/adapter-pg`.
- **Schema:** `prisma/schema.prisma` (stub). El equipo Back define los modelos en Semana 1.
- **Migraciones:** `prisma/migrations/` (`npm run db:migrate`).
- **Seed:** `prisma/seed.ts` (`npm run db:seed`) reproducible.

## Entidades previstas

`users`, `brands`, `brand_members`, `categories`, `products`, `inventory`,
`stock_reservations`, `stock_reservation_items`,
`environmental_profiles`, `environmental_factors`, `certifications`,
`impact_calculations`, `carts`, `orders`, `order_items`, `payments`, `user_impact`.

## Convenciones

- `select` explicito en consultas Prisma (evitar over-fetching).
- Indices en columnas de filtro/orden (categoria, marca, CO2e, estado de orden).
- Snapshots ambientales y de precio inmutables en `order_items`.
- `inventory.quantity` es stock físico e `inventory.reserved` acumula holds `ACTIVE` de `stock_reservations`; confirmar una reserva descuenta ambos; liberar o expirar solo libera `reserved`.
- `environmental_profiles.packaging_weight_kg` (kg) es la masa de embalaje de la calculadora CO₂e; si falta, el cálculo falla (422) en lugar de asumir un valor.
- Ramas de base de datos (Neon branching) para pruebas de QA sin tocar produccion.

## Local

```
DATABASE_URL="postgresql://ecoshop:ecoshop@localhost:5432/ecoshop?schema=public"
```

Adminer: http://localhost:8080
