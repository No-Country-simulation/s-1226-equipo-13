# EcoShop E-commerce Platform

**Plan Maestro de Ingeniería y Ejecución**

Marketplace de comercio electrónico sostenible que conecta marcas responsables con consumidores, midiendo, calculando y visualizando el impacto ambiental real de cada producto y compra.

- **Período de desarrollo:** 14 de diciembre de 2026 – 8 de enero de 2027.
- **Duración:** 20 días hábiles.
- **Infraestructura:** Free Tier / Sandbox.
- **Metodología:** Desarrollo modular con equipos Full Stack, Front End, Back End y QA Manual.

---

## 1. Descripción del proyecto

EcoShop es una plataforma de comercio electrónico sostenible que permite conectar marcas responsables con consumidores mediante información ambiental transparente.

Cada producto y compra permite medir y visualizar:

- Huella de carbono (CO₂e).
- Materiales reciclados.
- Impacto del transporte.
- Certificaciones ambientales.
- Impacto ambiental acumulado de las compras.

### Objetivos del MVP

1. Implementar un marketplace funcional.
2. Incorporar un motor de cálculo de huella de carbono.
3. Permitir comparar hasta tres productos.
4. Implementar un carrito de compras multimarca.
5. Integrar Mercado Pago Checkout Pro en Sandbox.
6. Desarrollar paneles de administración para marcas y administradores.
7. Incorporar un asistente de recomendaciones sostenibles mediante IA.

## 2. Stack tecnológico

Todas las herramientas seleccionadas cuentan con planes gratuitos o entornos Sandbox.

| Capa | Tecnología | Justificación |
|---|---|---|
| Framework | Next.js 16 (App Router) | Renderizado híbrido y optimización SEO. |
| UI | React 19 | Interactividad y componentes. |
| Lenguaje | TypeScript (Strict) | Tipado estricto. Prohibido `any`. |
| Estilos | Tailwind CSS 4 | Sistema de estilos. |
| Componentes | shadcn/ui | Componentes accesibles y personalizables. |
| Iconos | lucide-react | Iconografía ligera. |
| Base de datos | PostgreSQL en Neon Free | Persistencia y database branching. |
| ORM | Prisma 7 + `@prisma/adapter-pg` | Acceso tipado a PostgreSQL. |
| Autenticación | Better Auth | Sesiones seguras mediante cookies HttpOnly / Secure. |
| Validación | Zod | Validación estricta de datos. |
| API | Next.js Route Handlers | Endpoints del servidor. |
| Documentación API | Swagger / OpenAPI | Contratos y documentación técnica. |
| Pagos | Mercado Pago Checkout Pro | Integración de pagos en Sandbox. |
| IA | Google Gemini API / Groq | Recomendaciones sostenibles. |
| Calidad | Biome | Formateo y linting. |
| Git Hooks | Husky + lint-staged | Validaciones antes de cada commit. |
| CI/CD | GitHub Actions | Automatización de verificaciones. |
| Hosting | Vercel Hobby | Despliegue y previews. |
| Email | Resend Free Tier (opcional) | Envío de correos. |

### Roles y permisos (RBAC)

| Rol | Permisos |
|---|---|
| `CUSTOMER` | Navegación, comparación, compras y consulta del impacto ambiental. |
| `BRAND_MANAGER` | Administración de productos, inventario y perfil ambiental de su marca. |
| `ADMIN` | Administración general, aprobación de marcas y certificaciones. |

## 3. Arquitectura del sistema

Se adopta una arquitectura de **Monolito Modular en Next.js (App Router)**, descartando la complejidad operativa de un monorepo multipaquete.

La separación por dominios permite que los equipos trabajen en paralelo y minimiza conflictos de integración.

### Estructura de módulos

Ubicación principal: `src/modules/`

- `auth`: autenticación y sesiones.
- `users`: gestión de usuarios.
- `brands`: gestión de marcas.
- `products`: catálogo de productos.
- `inventory`: gestión de inventario.
- `sustainability`: cálculo e información ambiental.
- `cart`: carrito de compras.
- `orders`: gestión de pedidos.
- `payments`: procesamiento de pagos.
- `ai-advisor`: asistente de sostenibilidad.

Cada módulo encapsula:

- Esquemas de validación Zod.
- Lógica de negocio (servicios).
- Acceso a Prisma (repositorios).

### Modelo de datos

El esquema completo se implementa desde la Semana 1.

Entidades:

- `users`
- `brands`
- `brand_members`
- `categories`
- `products`
- `inventory`
- `environmental_profiles`
- `environmental_factors`
- `certifications`
- `impact_calculations`
- `carts`
- `orders`
- `order_items`
- `payments`
- `user_impact`

### Datos semilla (Seed)

El archivo `prisma/seed.ts` debe generar un entorno reproducible con:

| Entidad | Cantidad |
|---|---:|
| Marcas | 3 |
| Categorías | 5 |
| Certificaciones | 6 |
| Productos | 30 |
| Usuarios de prueba | 4 |

Los cuatro usuarios de prueba deben contemplar distintos roles.

### Motor de impacto ambiental

Cada producto y pedido calcula su huella ambiental estimada mediante factores configurables y trazables.

Los factores se clasifican en:

- Declarado por marca.
- Respaldado documentalmente.
- Estimado.

**Fórmula de cálculo:**

```text
CO2e total (kg) =
Emisiones de Producción +
Emisiones de Transporte +
Emisiones de Embalaje
```

Al confirmar una compra, `order_items` almacena una instantánea (`snapshot`) inmutable de:

- Precio vigente.
- Indicadores ambientales vigentes.

Esto garantiza la trazabilidad histórica de cada operación.

## 4. Estrategia de inteligencia artificial

La IA se implementa en dos frentes complementarios.

### 4.1. IA integrada en el producto (Eco-Asistente)

Endpoint:

`POST /api/ai/sustainability-advisor`

Conectado a Google Gemini API Free Tier.

Funciones:

1. Traducir la ficha técnica ambiental de un producto a una explicación sencilla para el consumidor.
2. Sugerir alternativas del catálogo con menor huella de CO₂e.

**Disponibilidad y fallback:**

- Caché en base de datos o memoria por producto.
- Motor de respaldo determinístico.
- Consultas SQL ordenadas por menor CO₂e.
- Disponibilidad continua ante límites de peticiones gratuitas.

### 4.2. IA para el equipo de ingeniería

Uso guiado de IA generativa para:

1. Crear un dataset realista de 30 productos sostenibles para `seed.ts`.
2. Asistir en la revisión de Pull Requests, buscando vulnerabilidades de seguridad y fallos de tipado.
3. Redactar casos de prueba límite (`edge cases`) y datos de prueba para QA Manual.

## 5. Seguridad, privacidad y buenas prácticas

### 5.1. Autorización efectiva en servidor

- El middleware o proxy se utiliza únicamente para redirecciones optimistas de UX.
- Toda ruta protegida, Server Action y Route Handler verifica la sesión y el rol en el servidor.
- Un `BRAND_MANAGER` solo puede editar productos e inventario pertenecientes a su `brandId`.
- Se previene el acceso no autorizado mediante IDOR.

### 5.2. Integridad financiera y Webhooks

- Los precios, descuentos y disponibilidad de stock se recalculan siempre en el servidor.
- Nunca se confía en los totales enviados desde el cliente.
- El webhook de Mercado Pago valida la firma y el origen de la notificación.
- Se consulta directamente la API de Mercado Pago antes de marcar un pedido como `PAID`.
- El descuento de stock se realiza de forma transaccional.

### 5.3. Gestión de secretos y GDPR

- Validación estricta de variables de entorno al iniciar.
- Archivo `src/lib/env.ts` implementado con Zod.
- Archivo `.env.example` actualizado.
- Prohibición de subir credenciales al repositorio.
- Política de privacidad clara.
- Minimización de datos personales.
- Opción de exportación y eliminación de cuentas de usuario.

### 5.4. Sostenibilidad digital y rendimiento

Objetivo de carga: **menos de 2 segundos**.

- Optimización de imágenes mediante `next/image`.
- Formatos WebP y AVIF.
- Paginación controlada: 12 productos por página.
- Consultas Prisma con `select` explícito.
- Modo oscuro opcional para reducir el consumo energético en pantallas OLED.

---

## 6. Plan de ejecución de 4 semanas

**Cronograma maestro:** 14 de diciembre de 2026 – 8 de enero de 2027.

Cada semana finaliza con una demostración funcional en el entorno público de Vercel y una validación formal de QA.

### Semana 1 (14 al 18 de diciembre): Fundaciones, base de datos, autenticación y Storefront público

| Equipo | Responsabilidades y entregables | Criterios de aceptación (DoD) |
|---|---|---|
| **Full Stack** | Inicializar Next.js 16 + TypeScript Strict + Biome + Husky. Configurar GitHub Actions (`lint`, `typecheck`, `build`), variables de entorno (`env.ts`) y despliegue inicial en Vercel conectado a Neon. | Repositorio protegido con ramas `main`, `develop` y `feat/*`. URL pública operativa desde el Día 2. |
| **Back End** | Implementar `schema.prisma` completo, migraciones iniciales y `seed.ts` (3 marcas, 5 categorías, 6 certificaciones, 30 productos y 4 usuarios). Configurar Better Auth y endpoints públicos de catálogo. | `migrate reset` + `seed` recrea la base desde cero sin errores. Login, registro y logout con cookies seguras. |
| **Front End** | Construir Shell visual (Header, Footer, menú móvil y estados de carga/error/vacío), Landing Page, catálogo (`/productos`) con búsqueda, filtros y paginación, y ficha de producto (`/producto/[slug]`). | Navegación fluida en móvil y desktop. Búsqueda y filtros combinados funcionales. |
| **QA Manual** | Configurar entorno de pruebas, redactar el Plan Maestro de Pruebas y ejecutar smoke tests de autenticación, registro, filtros del catálogo y responsividad móvil. | Matriz de casos de prueba S1 ejecutada. Cero bloqueantes en flujo público y autenticación. |

### Semana 2 (21 al 25 de diciembre): Motor ambiental, comparador, carrito e inventario

| Equipo | Responsabilidades y entregables | Criterios de aceptación (DoD) |
|---|---|---|
| **Full Stack** | Integrar flujo del carrito persistente (invitado sincronizado al iniciar sesión), validación de stock en tiempo real y arquitectura del módulo `sustainability`. | Sincronización exacta entre estado local y carrito en base de datos al autenticarse. |
| **Back End** | Desarrollar calculadora de CO₂e (producción + transporte + embalaje), gestión de factores de emisión, endpoints de comparación de productos y reserva/validación de inventario. | Cálculos determinísticos auditables y validación estricta de stock insuficiente en API. |
| **Front End** | Diseñar visualización de eco-badges (Bajo/Medio/Neutro impacto), desglose de huella de carbono en ficha, vista de Comparador (hasta 3 productos lado a lado) y drawer/página de Carrito con impacto acumulado. | Comparador claro con métricas homogéneas y actualización instantánea de CO₂e en carrito. |
| **QA Manual** | Validar exactitud matemática de la calculadora ambiental contra casos de prueba manuales, pruebas de límites en comparador (0, 2, 3 y más de 3 ítems) y control de stock en carrito. | 100% de precisión en fórmulas de CO₂e y bloqueo efectivo ante falta de stock. |

### Semana 3 (28 de diciembre al 1 de enero): Pagos, paneles B2B/Admin e IA

| Equipo | Responsabilidades y entregables | Criterios de aceptación (DoD) |
|---|---|---|
| **Full Stack** | Implementar flujo de Checkout completo, generación de preferencia en Mercado Pago Sandbox, Webhook de confirmación de pago y creación de órdenes con snapshot ambiental. | Compra aprobada en Sandbox actualiza pedido a `PAID` y descuenta stock automáticamente. |
| **Back End** | Construir APIs protegidas para `BRAND_MANAGER` (CRUD de productos, stock y perfil ambiental) y `ADMIN` (aprobar marcas/certificaciones), más integración del Eco-Asistente con Gemini API. | Aislamiento estricto por marca (RBAC) y respuesta del asistente IA con fallback activo. |
| **Front End** | Desarrollar Panel de Marca (`/marca`), Panel de Administración (`/admin`), Dashboard de Impacto del Comprador (`/cuenta`, con historial de pedidos y CO₂e evitado) y widget de Recomendador IA. | Flujos completos de gestión para marcas/admin y visualización clara del impacto histórico del usuario. |
| **QA Manual** | Ejecutar pruebas end-to-end de pagos en Mercado Pago Sandbox (aprobado, pendiente, rechazado), pruebas de seguridad de roles (intento de acceso cruzado entre marcas) y validación de respuestas IA. | Cero brechas de autorización entre roles y manejo correcto de estados de pago. |

### Semana 4 (4 al 8 de enero): Estabilización, auditoría QA/Seguridad, performance y entrega final

| Equipo | Responsabilidades y entregables | Criterios de aceptación (DoD) |
|---|---|---|
| **Full Stack** | Hardening de seguridad (rate limiting en endpoints críticos, cabeceras CSP/HSTS), optimización de tiempos de carga (menos de 2 segundos) y congelamiento de código (`code freeze`) el miércoles 6 de enero. | Lighthouse Performance y Accesibilidad ≥ 90; cero errores críticos en logs de Vercel. |
| **Back End** | Documentar endpoints en OpenAPI/Swagger, optimizar índices en PostgreSQL/Neon, verificar idempotencia de webhooks y refinar script de demostración final. | Documentación API completa y pruebas de idempotencia ante webhooks duplicados superadas. |
| **Front End** | Auditoría de accesibilidad WCAG 2.2 AA (navegación por teclado, contraste y etiquetas ARIA), pulido responsive y, solo si el core está 100% estable, incorporación opcional de modo oscuro o sección educativa. | Interfaz pulida, consistente y sin regresiones visuales en móvil, tablet y escritorio. |
| **QA Manual** | Ejecutar suite completa de regresión E2E sobre el recorrido crítico de aceptación: Admin habilita marca → Marca publica producto → Comprador compara, consulta IA, compra en Mercado Pago Sandbox y verifica su impacto acumulado. Emitir Informe Final de Calidad. | Acta de aprobación QA firmada y demostración final lista para entrega el viernes 8 de enero. |

---

## 7. Gobernanza del equipo, flujo Git y entregables finales

### 7.1. Flujo de trabajo en GitHub

Se establece el siguiente esquema de ramas:

| Rama | Propósito |
|---|---|
| `main` | Producción estable en Vercel. |
| `develop` | Integración continua. |
| `feat/modulo-tarea` | Desarrollo de nuevas funcionalidades. |
| `fix/bug` | Corrección de errores. |

**Reglas obligatorias:**

- Ningún código llega a `develop` o `main` sin superar GitHub Actions.
- Todo cambio requiere al menos una revisión de código (`Code Review`).
- Las ramas de funcionalidades y correcciones deben ser cortas.
- Se mantiene la trazabilidad de los cambios mediante Pull Requests.

### 7.2. Convención de commits

Se utilizará Conventional Commits para mantener una trazabilidad uniforme.

| Prefijo | Uso |
|---|---|
| `feat:` | Nuevas funcionalidades. |
| `fix:` | Correcciones de errores. |
| `chore:` | Tareas de mantenimiento. |
| `docs:` | Documentación. |
| `security:` | Cambios relacionados con seguridad. |

Ejemplos:

```bash
feat: implement sustainable product catalog
fix: correct carbon footprint calculation
chore: configure biome and husky
docs: update project README
security: validate brand manager permissions
```

### 7.3. Gestión del alcance y control de riesgos

Las siguientes funcionalidades quedan fuera del MVP Core y se documentan como **Fase 2 (Post-MVP)**:

- Eco-Wallet con puntos verdes.
- Sistema de logros gamificados.
- Pagos divididos entre vendedores.
- Logística en tiempo real.

Esta decisión permite garantizar una entrega funcional y de calidad dentro de las cuatro semanas comprometidas.

### 7.4. Paquete de entrega final

**Fecha de entrega: 8 de enero de 2027**

Los entregables obligatorios son:

1. Aplicación desplegada en Vercel y conectada a Neon.
2. Repositorio con:
   - `README.md` técnico.
   - `.env.example`.
   - `prisma/seed.ts`.
3. Documentación de API.
4. Reporte de pruebas.
5. Matriz de trazabilidad QA.

---

## 8. Criterios generales de finalización del MVP

El proyecto se considera finalizado cuando se cumplen los siguientes objetivos:

- [ ] Aplicación desplegada y accesible públicamente.
- [ ] Base de datos PostgreSQL operativa en Neon.
- [ ] Migraciones y datos semilla reproducibles.
- [ ] Autenticación y autorización RBAC funcionales.
- [ ] Catálogo público con búsqueda, filtros y paginación.
- [ ] Motor de cálculo ambiental operativo y auditable.
- [ ] Comparador funcional de hasta tres productos.
- [ ] Carrito multimarca persistente.
- [ ] Checkout integrado con Mercado Pago Sandbox.
- [ ] Webhooks verificados e idempotentes.
- [ ] Panel de administración funcional.
- [ ] Panel de gestión de marcas funcional.
- [ ] Dashboard de impacto ambiental del comprador.
- [ ] Eco-Asistente IA con fallback determinístico.
- [ ] Controles de seguridad y privacidad implementados.
- [ ] Accesibilidad WCAG 2.2 AA auditada.
- [ ] Pipeline CI/CD operativo.
- [ ] Suite de regresión E2E aprobada.
- [ ] Documentación técnica y reporte QA entregados.

---

## 9. Recursos e infraestructura

| Servicio | Plan / modalidad | Utilización |
|---|---|---|
| Vercel | Hobby | Hosting y despliegues. |
| Neon | Free | Base de datos PostgreSQL. |
| GitHub Actions | Free | CI/CD y verificaciones automáticas. |
| Mercado Pago | Sandbox | Procesamiento de pagos de prueba. |
| Google Gemini | Free Tier | Eco-Asistente IA. |
| Groq | Free Tier | Alternativa para IA. |
| Resend | Free Tier opcional | Envío de correos. |

**Presupuesto operativo previsto: USD 0**, utilizando los planes gratuitos y entornos Sandbox seleccionados.

---

## 10. Referencias técnicas

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Neon Documentation](https://neon.com/docs)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Zod Documentation](https://zod.dev/)
- [Mercado Pago Developers](https://www.mercadopago.com/developers/)
- [Google Gemini API](https://ai.google.dev/gemini-api/docs)
- [Groq Documentation](https://console.groq.com/docs)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Vercel Documentation](https://vercel.com/docs)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

---

## Licencia y estado del proyecto

**Proyecto:** EcoShop E-commerce Platform

**Tipo:** Simulación laboral / MVP de comercio electrónico sostenible.

**Estado:** Planificación técnica consolidada.

**Duración prevista:** 4 semanas (20 días hábiles).

**Entrega final:** 8 de enero de 2027.
