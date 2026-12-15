# Plan Maestro de Pruebas - EcoShop

## Alcance

Validacion del MVP durante las 4 semanas (14 dic 2026 - 8 ene 2027).

## Estrategia

- Pruebas manuales por historia de usuario y criterios de aceptacion.
- Smoke tests por release semanal en el entorno de Vercel.
- Regresion E2E del recorrido critico en Semana 4.

## Recorrido critico de aceptacion

1. Admin habilita marca.
2. Marca publica producto.
3. Comprador busca, filtra y compara (hasta 3).
4. Comprador consulta Eco-Asistente IA.
5. Comprador paga en Mercado Pago Sandbox (aprobado/pendiente/rechazado).
6. Comprador verifica impacto acumulado en `/cuenta`.

## Matriz de pruebas (plantilla)

| ID | Modulo | Caso | Pasos | Resultado esperado | Estado |
| --- | --- | --- | --- | --- | --- |
| S1-AUTH-01 | Auth | Registro valido | ... | Usuario creado + sesion | Pendiente |
| S1-CAT-01 | Catalogo | Filtros combinados | ... | Resultados correctos | Pendiente |
| S2-ENV-01 | Ambiental | Calculo CO2e | ... | Formula exacta | Pendiente |
| S2-CART-01 | Carrito | Sin stock | ... | Bloqueo | Pendiente |
| S3-PAY-01 | Pagos | Aprobado Sandbox | ... | Orden PAID + stock | Pendiente |
| S3-RBAC-01 | Seguridad | Acceso cruzado marcas | ... | 403 | Pendiente |

## Casos borde

- Comparador con 0, 2, 3 y >3 productos.
- Carrito invitado -> login (sincronizacion).
- Webhook duplicado (idempotencia).
- Stock limite y concurrencia.
- Limite de cuota IA (fallback activo).

## Criterios de salida

- 0 bloqueantes en flujo publico, auth, pagos y RBAC.
- 100% de precision en formulas de CO2e.
- Informe final de calidad firmado.
