# API

Documentacion viva via **OpenAPI/Swagger**. El equipo Back la completa en la Semana 4.

## Convenciones

- Route Handlers en `src/app/api/**`.
- Validacion de entrada/salida con **Zod**.
- Autorizacion efectiva en servidor (sesion + rol) en cada ruta protegida.
- Respuestas de error homogeneas (status + `{ error }`).
- Nunca confiar en totales/precios del cliente: recalcular en servidor.

## Endpoints previstos

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| ALL | `/api/auth/[...all]` | Better Auth |
| GET | `/api/products` | Catalogo (busqueda, filtros, paginacion) |
| GET/POST | `/api/cart` | Carrito persistente |
| GET | `/api/products/[slug]/impact` | Cálculo CO₂e determinístico (producción + transporte + embalaje) sin persistir |
| POST | `/api/products/[slug]/impact` | Recalcula y agrega una fila en `impact_calculations` (ADMIN o BRAND_MANAGER de la marca) |
| POST | `/api/inventory/validate` | Valida stock disponible en tiempo real (público) |
| POST | `/api/inventory/reservations` | Crea una reserva de stock atómica y todo-o-nada (sesión requerida) |
| GET | `/api/inventory/reservations/[id]` | Consulta una reserva (dueño o ADMIN) |
| POST | `/api/inventory/reservations/[id]/release` | Libera una reserva activa (dueño o ADMIN) |
| POST | `/api/inventory/reservations/[id]/confirm` | Confirma la reserva y descuenta stock (ADMIN) |
| POST | `/api/orders` | Crear orden |
| POST | `/api/payments/webhook` | Webhook Mercado Pago (firma + verificacion) |
| POST | `/api/ai/sustainability-advisor` | Eco-Asistente (Gemini + fallback) |

> Pendiente: definir contratos Zod y publicar `openapi.yaml`.

## Reserva y validación de inventario

- `POST /api/inventory/validate` (público): body `{ items: [{ productId, quantity }] }`. Responde `200` con `{ data: { available: true, items: [{ productId, requested, available, sufficient }] } }`; si algún ítem no alcanza responde `409` con `{ error: "Insufficient stock.", details: { items: [{ productId, requested, available }] } }`.
- `POST /api/inventory/reservations` (sesión requerida, cualquier rol): reserva atómica todo-o-nada. Responde `201` con `{ data: Reservation }`; `409` por stock insuficiente. La reserva vence a los 15 minutos.
- `GET /api/inventory/reservations/[id]` (dueño o `ADMIN`): devuelve `200` con `{ data: Reservation }`; `403` si no es dueño ni `ADMIN`; `404` si no existe.
- `POST /api/inventory/reservations/[id]/release` (dueño o `ADMIN`): libera el stock reservado y responde `200` con `{ data: Reservation }`; es idempotente si ya está `RELEASED` o `EXPIRED`; `409` si está `CONFIRMED`.
- `POST /api/inventory/reservations/[id]/confirm` (`ADMIN`): confirma la reserva para pago aprobado y descuenta `quantity` y `reserved` en una transacción; es idempotente si ya está `CONFIRMED`; `409` si está `RELEASED` o `EXPIRED`.

Reglas de validación y errores:

- `items`: 1 a 50 entradas con `productId` único (1 a 64 caracteres) y `quantity` entero positivo hasta 1,000,000.
- Disponible = `max(0, quantity - reserved)`; producto inexistente, inactivo, marca inactiva o sin inventario equivale a disponible `0`.
- Estados de reserva: `ACTIVE | CONFIRMED | RELEASED | EXPIRED`. Las reservas `ACTIVE` vencidas se liberan de forma perezosa al inicio de cada operación de inventario.
- `Reservation`: `{ id, userId, status, expiresAt, createdAt, items: [{ productId, quantity }] }` (fechas ISO 8601).
- Las actualizaciones de stock usan SQL condicional atómico dentro de transacciones y ordenan los `productId` para evitar sobreventa y deadlocks en solicitudes concurrentes.
- Payload inválido o JSON inválido responden `400` (`{ error, details }` para validación Zod); sin sesión en rutas protegidas `401`; rol insuficiente `403`.
