# EcoShop — Plan de entregables en 5 semanas

> **Esto es solo documentación.** No crea la aplicación, no instala dependencias y no modifica código. Es el plano que se usará cuando el equipo decida empezar a construir.

EcoShop es una tienda online de productos sostenibles que no solo vende: **explica y mide el impacto ambiental de cada compra**. El objetivo de la simulación es entregar una experiencia completa —descubrir, entender el impacto, comprar y ver el resultado— en cinco semanas.

---

## Cómo usar este paquete

1. Lee primero [`00-brief-y-alcance.md`](00-brief-y-alcance.md). Ahí están el problema, el MVP, el stack y las decisiones que evitan discutir lo mismo cada semana.
2. Trabaja **un entregable por semana**. Cada archivo `01`–`05` es una especificación cerrada: objetivo, alcance, tareas, contratos, criterios de aceptación, demo y recorte de emergencia.
3. Usa [`06-modelo-de-datos.md`](06-modelo-de-datos.md) y [`07-contratos-tecnicos-y-seguridad.md`](07-contratos-tecnicos-y-seguridad.md) como referencia transversal. No los implementes completos el primer día: son el contrato hacia el que crece el producto.
4. Usa [`08-diseno-qa-y-entrega.md`](08-diseno-qa-y-entrega.md) para diseño, contenido, pruebas, demo y presentación final.
5. Si una idea nueva no ayuda al flujo **“descubrir producto → entender impacto → comprar → ver impacto”**, va al backlog. No interrumpe la semana en curso.

**Regla de oro:** cada viernes debe existir una URL desplegada con el entregable de esa semana funcionando, aunque falten detalles. Un entregable a medias pero demostrable vale más que tres features perfectas sin integrar.

---

## Resumen del proyecto

| Campo | Valor |
| --- | --- |
| Producto | EcoShop — e-commerce sostenible con impacto ambiental visible |
| Objetivo | Vender productos ecológicos y comunicar huella de carbono, materiales y certificaciones de forma comprensible |
| Duración | 5 semanas |
| Modalidad | Simulación / trabajo en equipo |
| Rol principal | Full Stack |
| Stack base | Next.js 16.4 · React 19 · TypeScript · Tailwind 4 · shadcn/ui |
| Auth | Better Auth 1.7 + Prisma adapter |
| Datos | PostgreSQL (Neon) + Prisma 7 + `@prisma/adapter-pg` |
| Pagos | MercadoPago Checkout Pro (sandbox); Stripe opcional |
| Deploy | Vercel + Neon |
| Entregables | 5, uno por semana |

---

## Los 5 entregables

| # | Semana | Entregable | Resultado demostrable | Archivo |
| --- | --- | --- | --- | --- |
| D1 | Semana 1 | Base + storefront | Landing, auth, datos semilla y catálogo con filtros, búsqueda y ficha básica, desplegado | [`01-entregable-1-base-y-catalogo.md`](01-entregable-1-base-y-catalogo.md) |
| D2 | Semana 2 | Impacto + experiencia de producto | Motor de impacto reproducible, eco-badges, ficha completa, certificaciones, metodología y recomendaciones | [`02-entregable-2-impacto-y-ficha.md`](02-entregable-2-impacto-y-ficha.md) |
| D3 | Semana 3 | Compra | Carrito persistente, checkout, pago sandbox, pedido, impacto del pedido, email y historial | [`03-entregable-3-carrito-y-checkout.md`](03-entregable-3-carrito-y-checkout.md) |
| D4 | Semana 4 | Panel de marcas | Acceso por rol, CRUD de productos, inventario, certificaciones, pedidos y métricas verdes | [`04-entregable-4-panel-de-marcas.md`](04-entregable-4-panel-de-marcas.md) |
| D5 | Semana 5 | Cuenta + cierre | Dashboard de impacto del usuario, eco-wallet/comparador, calidad, deploy final y demo | [`05-entregable-5-dashboard-y-cierre.md`](05-entregable-5-dashboard-y-cierre.md) |

### Dependencias

```txt
D1 ──► D2 ──► D3 ──► D4 ──► D5
 │      │      │      │
 └──────┴──────┴──────┘
   Base de datos, auth, diseño y deploy se usan en todos.
```

- D2 necesita el catálogo y los datos de producto de D1.
- D3 necesita auth, productos y cálculo de impacto de D1–D2.
- D4 necesita auth por roles, productos y pedidos de D1–D3.
- D5 necesita pedidos, puntos y métricas de D3–D4.

---

## Calendario de trabajo

### Semana 1 — Base + storefront

| Día | Foco |
| --- | --- |
| Lunes | Repo, variables de entorno, Neon, Prisma, Better Auth, CI, deploy inicial |
| Martes | Modelo de datos, seed de marcas/categorías/certificaciones/productos |
| Miércoles | Design tokens, layout, landing |
| Jueves | Catálogo, filtros, búsqueda, ficha básica, auth UI |
| Viernes | Responsive, accesibilidad básica, deploy y demo de D1 |

### Semana 2 — Impacto + ficha

| Día | Foco |
| --- | --- |
| Lunes | Motor de impacto puro + tests |
| Martes | Panel de impacto en ficha, desglose y eco-badges |
| Miércoles | Certificaciones, metodología, comparación con promedio |
| Jueves | Recomendaciones, filtros por impacto, SEO de producto |
| Viernes | QA, contenido, deploy y demo de D2 |

### Semana 3 — Compra

| Día | Foco |
| --- | --- |
| Lunes | Carrito (estado, persistencia, stock) |
| Martes | Checkout, dirección, totales en servidor y orden pendiente |
| Miércoles | Preferencia MercadoPago y redirect sandbox |
| Jueves | Webhook idempotente, estados de pedido, stock y email |
| Viernes | Confirmación, historial, E2E de compra, demo de D3 |

### Semana 4 — Panel de marcas

| Día | Foco |
| --- | --- |
| Lunes | Roles, acceso por marca y shell de admin |
| Martes | CRUD de productos + impacto con preview |
| Miércoles | Inventario, imágenes y certificaciones |
| Jueves | Pedidos de la marca y métricas verdes |
| Viernes | Autorización, QA, deploy y demo de D4 |

### Semana 5 — Cuenta + cierre

| Día | Foco |
| --- | --- |
| Lunes | Dashboard de impacto del usuario e historial |
| Martes | Eco-wallet y comparador (bonus) |
| Miércoles | Calidad: a11y, performance, seguridad, SEO, tests |
| Jueves | **Feature freeze** y preparación de demo |
| Viernes | Deploy final, smoke test, presentación |

> **Feature freeze:** jueves de la semana 5. Desde ese momento solo se corrigen bugs, se pule copy y se prepara la demo. No se agregan funcionalidades.

---

## Equipo y frentes de trabajo

Si son 4 personas, esta división permite avanzar en paralelo sin pisarse:

| Frente | Responsabilidad | Entregables principales |
| --- | --- | --- |
| **Platform / Data** | Prisma, auth, Server Actions, pagos, webhooks, seguridad | D1, D3, soporte D4 |
| **Storefront** | Landing, catálogo, ficha, carrito, checkout UI | D1, D2, D3 |
| **Admin / Impact** | Motor de impacto, panel de marcas, métricas, gráficos | D2, D4 |
| **Design / QA / Content** | Design system, contenido educativo, pruebas, demo, deploy | Todos, D5 |

Si son 2–3 personas:

- Junten Platform + Admin y Storefront + Design.
- Recorten primero los bonus y las recomendaciones, nunca el flujo de compra.
- Mantengan una persona como dueña de la integración y del deploy.

Si es una sola persona:

- Sigan el orden D1 → D5 sin saltar.
- Implementen solo lo marcado como **MVP obligatorio**.
- Usen el modo mock de pago para la demo si la integración real consume demasiado tiempo.

---

## Reglas globales de ejecución

1. **Vertical slices.** Cada semana deja un flujo usable de punta a punta; no “primero todo el backend y después todo el frontend”.
2. **Deploy desde la semana 1.** Un preview en Vercel por semana, como mínimo. Integrar tarde cuesta más.
3. **El servidor es la verdad.** Precios, stock, totales, impacto, roles y estado de pago se validan en el servidor. La UI solo refleja.
4. **Server-first.** Lecturas en Server Components; mutaciones en Server Actions; cliente solo para interacción real (carrito, filtros instantáneos, gráficos, comparador).
5. **Nada de greenwashing.** Todo dato ambiental se muestra como **estimación** y con metodología visible. No inventar sellos ni claims absolutos.
6. **Presupuesto de alcance.** Si una feature no entra en el MVP, va al backlog. No se negocia a mitad de semana.
7. **Una sola fuente de verdad por dato.** No duplicar el estado del servidor en `useState` sin motivo.
8. **Documentar lo que cambia.** Decisiones importantes en `docs/DECISIONS.md` del proyecto; avance semanal en la bitácora.

---

## Definition of Done global

Una tarea está terminada cuando:

- [ ] Funciona de punta a punta en local y en el preview desplegado.
- [ ] La autorización se valida en el servidor (sesión + ownership + rol).
- [ ] Tiene estados de carga, error y vacío.
- [ ] Es responsive y navegable con teclado.
- [ ] `bun run lint`, `bun run typecheck` y los tests relevantes pasan.
- [ ] No hay secretos ni datos privados expuestos.
- [ ] Los datos semilla permiten demostrar el flujo sin crear todo a mano.
- [ ] Se actualizó la documentación o bitácora correspondiente.

---

## Stack decidido

| Capa | Elección | Nota |
| --- | --- | --- |
| Framework | Next.js 16.4 App Router + React 19 | Server Components, Server Actions, rutas dinámicas |
| Lenguaje | TypeScript `strict` | Sin `any` innecesarios |
| UI | Tailwind CSS 4 + shadcn/ui + lucide-react | Design system propio y editable |
| Auth | Better Auth 1.7 + Prisma adapter | Email/password; Google OAuth opcional |
| Base de datos | PostgreSQL en Neon | Free tier, branching, buen fit con Vercel |
| ORM | Prisma 7 + `@prisma/adapter-pg` | Migraciones versionadas y tipos generados |
| Validación | Zod 4 + React Hook Form | Formularios y Server Actions |
| Pagos | MercadoPago Checkout Pro | Sandbox; abstracción para cambiar de proveedor |
| Emails | Resend | Confirmación de pedido; en dev se loguea |
| Imágenes | Cloudinary (unsigned preset) o URL | Fallback a URL para no bloquear el MVP |
| Gráficos | Recharts | Solo en dashboards |
| Tests | Vitest + Playwright | Unidad para impacto/dinero; E2E para compra/admin |
| Tooling | Bun · Biome 2.6 · Husky · GitHub Actions | Consistente con el stack actual |
| Deploy | Vercel + Neon | Preview por rama y producción separada |

> **Nota:** el proyecto CodeBug de este repo usa Prisma 7 en `package.json`, aunque su `docs/PLAN.md` mencione Drizzle. Para EcoShop se usa **Prisma 7**, que es lo que ya está instalado y evita una migración innecesaria.

---

## Qué NO se construye ahora

- No se crea el proyecto Next.js.
- No se instalan dependencias.
- No se escribe el esquema Prisma real ni las migraciones.
- No se implementa ninguna página.

Cuando el equipo decida arrancar, el primer paso es crear el repositorio y ejecutar D1. Estos documentos son el contrato previo.

---

## Decisiones que se pueden cambiar sin romper el plan

| Decisión | Default | Alternativa |
| --- | --- | --- |
| Pasarela | MercadoPago Checkout Pro | Stripe Checkout |
| Moneda | ARS configurable | USD, MXN, COP, CLP |
| Checkout | Requiere cuenta | Guest checkout + email |
| Carrito | `localStorage` + validación server-side | Carrito en base de datos |
| Imágenes | Cloudinary unsigned | Vercel Blob, UploadThing o URL manual |
| Modo oscuro | Opcional en D5 | Solo tema claro |
| Bonus | Eco-wallet + comparador | Solo uno de los dos |
| Analítica | Vercel Analytics opcional | Sin analítica en MVP |

Cada cambio se anota como ADR corta en el proyecto. No se re-discute cada semana.

---

## Archivos de este paquete

| Archivo | Para qué |
| --- | --- |
| [`00-brief-y-alcance.md`](00-brief-y-alcance.md) | Contexto, usuarios, MVP, stack, decisiones, riesgos |
| [`01-entregable-1-base-y-catalogo.md`](01-entregable-1-base-y-catalogo.md) | Semana 1 |
| [`02-entregable-2-impacto-y-ficha.md`](02-entregable-2-impacto-y-ficha.md) | Semana 2 |
| [`03-entregable-3-carrito-y-checkout.md`](03-entregable-3-carrito-y-checkout.md) | Semana 3 |
| [`04-entregable-4-panel-de-marcas.md`](04-entregable-4-panel-de-marcas.md) | Semana 4 |
| [`05-entregable-5-dashboard-y-cierre.md`](05-entregable-5-dashboard-y-cierre.md) | Semana 5 |
| [`06-modelo-de-datos.md`](06-modelo-de-datos.md) | Entidades, campos, relaciones, índices y seed |
| [`07-contratos-tecnicos-y-seguridad.md`](07-contratos-tecnicos-y-seguridad.md) | Rutas, acciones, pagos, caché, authz y variables |
| [`08-diseno-qa-y-entrega.md`](08-diseno-qa-y-entrega.md) | Diseño, contenido, accesibilidad, pruebas y demo |

---

## Primer paso cuando se decida construir

1. Confirmar o ajustar las decisiones de la tabla anterior.
2. Crear el repositorio y leer la documentación local de Next.js 16 en `node_modules/next/dist/docs/`.
3. Abrir `01-entregable-1-base-y-catalogo.md` y ejecutarlo completo.
4. No abrir la semana 2 hasta cumplir los criterios de aceptación de D1.
