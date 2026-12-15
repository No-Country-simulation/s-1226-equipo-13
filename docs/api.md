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
| POST | `/api/orders` | Crear orden |
| POST | `/api/payments/webhook` | Webhook Mercado Pago (firma + verificacion) |
| POST | `/api/ai/sustainability-advisor` | Eco-Asistente (Gemini + fallback) |

> Pendiente: definir contratos Zod y publicar `openapi.yaml`.
