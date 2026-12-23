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
| POST | `/api/orders` | Crear orden |
| POST | `/api/payments/webhook` | Webhook Mercado Pago (firma + verificacion) |
| POST | `/api/ai/sustainability-advisor` | Eco-Asistente (Gemini + fallback) |

> Pendiente: definir contratos Zod y publicar `openapi.yaml`.
