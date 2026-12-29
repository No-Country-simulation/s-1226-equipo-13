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

## Endpoints planificados

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| GET/POST | `/api/cart` | Carrito persistente |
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
