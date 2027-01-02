# API

Documentacion viva via **OpenAPI/Swagger** (pendiente de publicar `openapi.yaml` en Semana 4).

## Convenciones

- Route Handlers en `src/app/api/**`.
- Validacion de entrada/salida con **Zod**.
- Autorizacion efectiva en servidor (sesion + rol) en cada ruta protegida.
- Respuestas de error homogeneas (status + `{ error }`).
- Nunca confiar en totales/precios del cliente: recalcular en servidor.

## Endpoints implementados

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| ALL | `/api/auth/[...all]` | Better Auth (login, registro, logout, sesion) |
| GET | `/api/products` | Catalogo publico: `q`, `category`, `brand`, `minPrice`, `maxPrice`, `sort`, `page` (12/pag) |
| GET | `/api/products/[slug]` | Detalle publico de producto por slug |
| GET | `/api/products/[slug]/impact` | Cálculo CO₂e determinístico (producción + transporte + embalaje) sin persistir |
| POST | `/api/products/[slug]/impact` | Recalcula y agrega una fila en `impact_calculations` (ADMIN o BRAND_MANAGER de la marca) |
| GET | `/api/environmental-factors` | Lista factores de emisión con filtros `type`, `isActive`, `region` (ADMIN) |
| POST | `/api/environmental-factors` | Crea un factor de emisión (ADMIN) |
| GET | `/api/environmental-factors/[id]` | Detalle de un factor de emisión (ADMIN) |
| PATCH | `/api/environmental-factors/[id]` | Actualización parcial de un factor; baja lógica con `isActive: false` (ADMIN) |
| POST | `/api/inventory/validate` | Valida stock disponible en tiempo real (público) |
| POST | `/api/inventory/reservations` | Crea una reserva de stock atómica y todo-o-nada (sesión requerida) |
| GET | `/api/inventory/reservations/[id]` | Consulta una reserva (dueño o ADMIN) |
| POST | `/api/inventory/reservations/[id]/release` | Libera una reserva activa (dueño o ADMIN) |
| POST | `/api/inventory/reservations/[id]/confirm` | Confirma la reserva y descuenta stock (ADMIN) |
| GET | `/api/cart` | Carrito persistente del usuario autenticado |
| DELETE | `/api/cart` | Vacía el carrito del usuario autenticado |
| POST | `/api/cart/items` | Agrega o incrementa un producto (201, sesión requerida) |
| PATCH | `/api/cart/items/[productId]` | Actualiza la cantidad de un ítem (sesión requerida) |
| DELETE | `/api/cart/items/[productId]` | Elimina un ítem del carrito (sesión requerida) |
| POST | `/api/cart/sync` | Sincroniza/fusiona el carrito de invitado con idempotencia |
| POST | `/api/cart/preview` | Valida y calcula un carrito de invitado contra el catálogo (público) |
| GET | `/api/brand` | Contexto de marca del usuario (`BRAND_MANAGER` o `ADMIN` con `?brandId=`) |
| GET | `/api/brand/products` | Lista productos de la marca (paginado 12/pág; `ADMIN` requiere `brandId`) |
| POST | `/api/brand/products` | Crea un producto en la marca (`BRAND_MANAGER`, `ADMIN`) |
| GET | `/api/brand/products/[id]` | Detalle de un producto de la marca |
| PATCH | `/api/brand/products/[id]` | Actualización parcial de un producto de la marca |
| DELETE | `/api/brand/products/[id]` | Baja lógica (`isActive: false`) de un producto de la marca |
| GET | `/api/brand/products/[id]/inventory` | Stock del producto (`quantity`, `reserved`, `available`) |
| PUT | `/api/brand/products/[id]/inventory` | Fija el stock absoluto del producto (`quantity`) |
| GET | `/api/brand/products/[id]/environmental-profile` | Perfil ambiental del producto |
| PUT | `/api/brand/products/[id]/environmental-profile` | Reemplaza el perfil ambiental del producto |

## Endpoints planificados

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| POST | `/api/orders` | Crear orden |
| POST | `/api/payments/webhook` | Webhook Mercado Pago (firma + verificacion) |
| POST | `/api/ai/sustainability-advisor` | Eco-Asistente (Gemini + fallback) |

> Pendiente: definir contratos Zod de los endpoints planificados y publicar `openapi.yaml`.

## Gestión de factores de emisión

Todas las rutas exigen sesión activa con rol `ADMIN`: sin sesión responden `401`, con otro rol `403`.

- `GET /api/environmental-factors`: devuelve `{ data: EnvironmentalFactor[] }` ordenado por `type`, `name`, `id`. Filtros opcionales por query string: `type` (`PRODUCTION | TRANSPORT | PACKAGING`), `isActive` (`true | false`), `region` (se normaliza a mayúsculas).
- `POST /api/environmental-factors`: body `{ name, type, unit, value, sourceType, region?, isActive? }`. Responde `201` con `{ data: EnvironmentalFactor }`.
- `GET /api/environmental-factors/[id]`: responde `200` con `{ data: EnvironmentalFactor }`, o `404` si no existe.
- `PATCH /api/environmental-factors/[id]`: body parcial con al menos un campo de la creación (incluido `isActive`). La baja es lógica (`isActive: false`), nunca física, para conservar trazabilidad. Responde `200` con `{ data: EnvironmentalFactor }`.

Reglas de validación y errores:

- `value`: string decimal mayor a cero, hasta 6 dígitos enteros y 6 decimales (precisión `Decimal(12, 6)`); se devuelve con 6 decimales.
- `name`: 1 a 120 caracteres; `unit`: 1 a 30; `sourceType`: `DECLARED | CERTIFIED | ESTIMATED` (obligatorio, sin default); `region`: 2 a 10 letras, se guarda en mayúsculas, admite `null`.
- Duplicado (mismo `type`, `region` y `name` sin distinguir mayúsculas) responde `409`. La unicidad se verifica a nivel aplicacion antes de escribir (no hay indice unico en la base), por lo que dos altas concurrentes con la misma identidad podrian duplicarse.
- Payload o filtros invalidos responden `400` con `{ error, details }`, donde `details` es el resultado de `flatten()` de Zod (`fieldErrors` y `formErrors`).
- Cambiar o desactivar un factor no recalcula los `impact_calculations` ya persistidos (son snapshots); recalcular sigue siendo explícito vía `POST /api/products/[slug]/impact`.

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

## Carrito persistente y sincronización

- Invitado: `localStorage` versionado (`ecoshop:guest-cart`), sin confiar en precios ni totales locales; `POST /api/cart/preview` recalcula precios, subtotales, stock disponible e impacto CO₂e desde el catálogo.
- Autenticado: `carts` y `cart_items` en PostgreSQL, protegidos por sesión (`401` sin sesión). Todas las mutaciones usan transacciones serializables con reintento ante conflictos `P2034`/`P2002`.
- `POST /api/cart/sync`: body `{ operationId: UUID, items: [{ productId, quantity }] }`. Fusiona cantidades con el carrito persistente del usuario y registra `cart_sync_operations` (`@@unique([userId, operationId])`) para idempotencia: reenviar el mismo `operationId` devuelve el estado actual sin duplicar. El cliente conserva el carrito local hasta recibir `200`.
- Validación de stock todo-o-nada: disponible = `max(0, quantity - reserved)`; si algún ítem excede el stock responde `409` con `{ error: "Insufficient stock.", code: "INSUFFICIENT_STOCK", details: { items: [{ productId, requested, available }] } }` sin escribir cambios. Crear o modificar el carrito **no descuenta stock**; el descuento ocurre al confirmar una compra/reserva.
- `CartResponse`: `{ items, totalItems, totalSubtotal, currency, totalCo2eKg }`; cada ítem incluye `unitPrice`, `lineSubtotal`, `availableStock`, `sellable`, `co2ePerUnitKg` y `lineCo2eKg`. Los importes usan aritmética entera (BigInt) y no punto flotante.

## Gestión por marca (BRAND_MANAGER / ADMIN)

Aislamiento estricto por marca: la marca activa de un `BRAND_MANAGER` se resuelve siempre en el servidor desde su fila en `brand_members`, nunca desde el payload ni desde un identificador enviado por el cliente. Un `ADMIN` puede operar cualquier marca; en las rutas de colección debe indicar `?brandId=<id>` (las rutas de ítem aceptan `brandId` opcional para acotar la búsqueda).

Reglas de autorización:

- Sin sesión: `401` en todas las rutas.
- Rol `CUSTOMER` o `BRAND_MANAGER` sin membresía de marca: `403`.
- `BRAND_MANAGER` que envía `brandId` de otra marca (colección o ítem): `403`.
- Producto inexistente o de otra marca: `404` con el mismo mensaje (`Product not found.`), sin revelar su existencia.
- `brandId` en el body se ignora: el alta siempre usa la marca resuelta y `PATCH` nunca cambia `brandId`.
- `ADMIN` sin `brandId` en colección: `400`; `brandId` con formato inválido: `400`; marca inexistente: `404`.

Endpoints:

- `GET /api/brand`: devuelve `{ data: { role, brand: { id, name, slug, isActive } } }`.
- `GET /api/brand/products`: query `page` (entero positivo, 12 por página), `isActive` (`true | false`), `brandId` (solo `ADMIN`). Devuelve `{ data: BrandProduct[], pagination: { page, perPage, total, totalPages } }`.
- `POST /api/brand/products`: body `{ name, categoryId, price, description?, currency?, imageUrl?, isActive?, slug? }`; responde `201` con `{ data: BrandProduct }`. La categoría inexistente responde `400`; el slug duplicado `409`.
- `GET /api/brand/products/[id]`: `{ data: BrandProduct }`.
- `PATCH /api/brand/products/[id]`: actualización parcial con al menos un campo de la creación; `200` con `{ data: BrandProduct }`.
- `DELETE /api/brand/products/[id]`: baja lógica (`isActive: false`), `200` con `{ data: BrandProduct }`.
- `GET /api/brand/products/[id]/inventory`: `{ data: { quantity, reserved, available } }` con `available = max(0, quantity - reserved)`; sin fila de inventario devuelve ceros.
- `PUT /api/brand/products/[id]/inventory`: body `{ quantity }`; `200` con `{ data: { quantity, reserved, available } }`; `409` si `quantity` es menor que `reserved`.
- `GET /api/brand/products/[id]/environmental-profile`: `{ data: BrandEnvironmentalProfile }`; `404` si el producto aún no tiene perfil.
- `PUT /api/brand/products/[id]/environmental-profile`: reemplaza el perfil completo (los campos omitidos se guardan como `null` y `sourceType` omitido queda en `ESTIMATED`); `200` con `{ data: BrandEnvironmentalProfile }`.

Reglas de validación y errores:

- `BrandProduct`: `{ id, brandId, name, slug, description, price, currency, imageUrl, isActive, createdAt, updatedAt, category: { id, name, slug }, inventory: { quantity, reserved, available } | null }`; `price` se devuelve con 2 decimales.
- `name` 1-120; `description` hasta 2000 o `null`; `price` decimal positivo hasta 8 enteros y 2 decimales; `currency` ISO de 3 letras (por defecto `ARS`, se guarda en mayúsculas); `imageUrl` URL válida hasta 500 o `null`; `slug` ASCII `^[a-z0-9]+(?:-[a-z0-9]+)*$` hasta 80 caracteres; si se omite, se deriva de `name` (acentos plegados, separadores a `-`).
- El alta crea también la fila de `inventory` en `0` dentro de la misma transacción.
- `quantity` de stock: entero entre 0 y 1,000,000. `reserved` pertenece al flujo de reservas y no es escribible por la marca; la actualización usa una condición atómica (`reserved <= quantity`) para no invalidar reservas concurrentes.
- Perfil ambiental: `recycledMaterials` 0-100 con 2 decimales; `carbonFootprintKg` y `packagingWeightKg` hasta 7 enteros y 3 decimales; `waterUsageLiters`, `energyUsageKwh` y `transportDistanceKm` hasta 8 enteros y 2 decimales; `originCountry` 2-56 letras (incluye acentos); `packagingType` 1-60; `notes` hasta 1000; `sourceType` `DECLARED | CERTIFIED | ESTIMATED`. Un `BRAND_MANAGER` solo puede declarar `DECLARED` o `ESTIMATED`: `CERTIFIED` responde `403` (reservado a `ADMIN` hasta disponer de aprobación de certificaciones).
- Payload inválido o JSON inválido: `400` con `{ error, details }` (`details` es el `flatten()` de Zod); id de producto con formato inválido: `400`.
