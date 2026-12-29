<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md — EcoShop E-commerce Platform

Marketplace de comercio electrónico sostenible que conecta marcas responsables con consumidores. Permite explorar productos, comparar su impacto ambiental, realizar compras y visualizar la huella de carbono asociada.

Proyecto colaborativo con arquitectura Full Stack modular y una hoja de ruta de 4 semanas. El código debe ser claro, mantenible, seguro y fácil de integrar entre los distintos equipos.

Al iniciar cada sesión, leer `AGENTS.md` y `MEMORY.md` (estado real del repositorio) antes de tocar código. No asumir que algo planificado ya está implementado: verificarlo en el código.

## Stack y arquitectura

- Next.js 16 con App Router y React 19.
- TypeScript en modo strict. Prohibido utilizar `any`.
- Tailwind CSS 4 para estilos.
- `lucide-react` para iconografía. Utilidades de UI disponibles: `class-variance-authority`, `clsx` y `tailwind-merge`. `shadcn/ui` todavía no está inicializado (no existe `components.json` ni dependencias Radix): no instalarlo sin coordinar con el equipo.
- PostgreSQL (Neon en producción) + Prisma 7 con `@prisma/adapter-pg`.
- Better Auth para autenticación y gestión de sesiones.
- Zod para validaciones y contratos de datos.
- Next.js Route Handlers para APIs.
- Swagger/OpenAPI para documentación de endpoints (previsto para Semana 4; `openapi.yaml` pendiente).
- Biome para formato y linting (ignora `*.md`).
- Husky y lint-staged para controles previos al commit (configurados).
- GitHub Actions para CI: lint, typecheck y build.
- Vercel para despliegue.
- Docker Compose exclusivamente para PostgreSQL en desarrollo local.
- Mercado Pago Checkout Pro (Sandbox) para pagos.
- Google Gemini API (Free Tier) o Groq para funcionalidades de IA.
- Pruebas: `node --import tsx --test` (`npm test`, archivos `src/**/*.test.ts`).

**Arquitectura:** Monolito modular dentro de Next.js. No implementar microservicios ni monorepo multi-paquete.

## Estructura del proyecto

- `src/app/`: páginas, layouts, navegación y rutas de la aplicación (`src/app/api/**` para Route Handlers).
- `src/modules/`: módulos de dominio y lógica de negocio (`schemas`, `services`, `repositories`, `index.ts`).
- `src/components/`: componentes de UI (`ui`, `shared`, `layout`).
- `src/config/`: configuración transversal. La validación de entorno vive en `src/config/env.ts` (`getServerEnv()` con Zod) y valida `DATABASE_URL`, `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL`.
- `src/lib/`: cliente Prisma (`src/lib/prisma.ts`) y utilidades compartidas.
- `prisma/schema.prisma`: modelo de datos.
- `prisma.config.ts`: configuración de Prisma 7 (ruta de migraciones, seed y `DATABASE_URL` vía `env("DATABASE_URL")`). En Prisma 7 la URL no va en `schema.prisma`.
- `prisma/seed.ts`: datos iniciales reproducibles e idempotentes.
- `docs/`: documentación técnica y funcional (`plan-maestro.md`, `architecture.md`, `database.md`, `api.md`, `git-workflow.md`, `team-ownership.md`).
- `MEMORY.md`: memoria breve del proyecto entre sesiones.

### Módulos de dominio

Los módulos previstos son:

- `auth`: autenticación y sesiones (implementado con Better Auth y roles).
- `users`: usuarios y perfiles (scaffold vacío).
- `brands`: marcas y miembros (scaffold vacío).
- `products`: catálogo y productos (implementado: listado, filtros, paginación y detalle).
- `inventory`: stock y disponibilidad (scaffold vacío).
- `sustainability`: cálculo y trazabilidad ambiental (implementado: calculadora y endpoints de impacto).
- `cart`: carrito de compras (scaffold vacío).
- `orders`: pedidos y compras (scaffold vacío).
- `payments`: integración de pagos y webhooks (scaffold vacío).
- `ai-advisor`: asistente de recomendaciones sostenibles (scaffold vacío).

Cada módulo debe mantener separadas sus responsabilidades: validaciones Zod, lógica de negocio, servicios y acceso a datos mediante Prisma. Antes de crear una estructura nueva, revisar la organización existente y respetar las convenciones del repositorio.

## Convenciones de desarrollo

- Los textos de la interfaz deben estar en español.
- Nombres de variables, funciones, tipos y archivos descriptivos.
- TypeScript strict en todo el proyecto.
- Prohibido utilizar `any`. Preferir tipos explícitos, interfaces, genéricos y `unknown` cuando corresponda.
- Evitar duplicación de código y lógica de negocio en componentes visuales.
- Mantener una separación clara entre Frontend, Backend y acceso a datos.
- Validar los datos recibidos del cliente en el servidor utilizando Zod; usar `safeParse` en los límites de API.
- Utilizar Server Components por defecto y Client Components únicamente cuando sean necesarios.
- No exponer secretos, credenciales ni información sensible al cliente. Solo usar `NEXT_PUBLIC_*` para valores públicos.
- Mantener componentes reutilizables y accesibles.
- No agregar dependencias sin justificar su necesidad y comprobar que no exista una alternativa disponible.
- Respetar `docs/team-ownership.md` y los límites de edición de cada rol para evitar conflictos.
- Respetar el formato de Biome (LF, comillas dobles, punto y coma, ancho 100); no reformatear archivos ajenos al cambio.

## Base de datos y datos

- PostgreSQL es la base de datos principal.
- Prisma es el ORM para consultas y migraciones; la configuración está en `prisma.config.ts`.
- Mantener el esquema de datos coherente con los dominios del negocio.
- Utilizar migraciones reproducibles (`npx prisma migrate deploy` en CI/producción; `npm run db:migrate` en desarrollo). No regenerar migraciones manualmente sin evaluar el impacto.
- Mantener `prisma/seed.ts` idempotente y reproducible. El seed hace upsert por `slug`: no renombra filas existentes; si se cambia un slug, actualizar la fila o recrear la base local con aviso previo.
- El seed previsto contempla 3 marcas, 5 categorías, 6 certificaciones, 30 productos y 4 usuarios de prueba con distintos roles (password demo `EcoShop123!`).
- Utilizar `select` explícito en las consultas Prisma para evitar recuperar información innecesaria.
- Aplicar transacciones en operaciones que involucren pedidos, pagos y stock.
- Utilizar ramas de base de datos para pruebas aisladas de QA cuando estén disponibles.
- Entidades actuales del schema (modelos Prisma → tabla `@@map`): `User` (`users`), `Session` (`sessions`), `Account` (`accounts`), `Verification` (`verifications`), `Brand` (`brands`), `BrandMember` (`brand_members`), `Category` (`categories`), `Certification` (`certifications`), `BrandCertification` (`brand_certifications`), `Product` (`products`), `Inventory` (`inventory`), `EnvironmentalProfile` (`environmental_profiles`), `EnvironmentalFactor` (`environmental_factors`), `ImpactCalculation` (`impact_calculations`), `Cart` (`carts`), `CartItem` (`cart_items`), `Order` (`orders`), `OrderItem` (`order_items`), `Payment` (`payments`), `UserImpact` (`user_impact`).
- Los slugs deben ser ASCII: `^[a-z0-9]+(?:-[a-z0-9]+)*$` (validado con Zod en el catálogo).

## Roles y permisos

La aplicación contempla tres roles:

- `CUSTOMER`: consumidor.
- `BRAND_MANAGER`: administrador de una marca.
- `ADMIN`: administrador general.

Reglas obligatorias:

- La autorización debe verificarse siempre en el servidor.
- Proxy (`src/proxy.ts`, antes middleware; `middleware.ts` está deprecado en Next.js 16) puede utilizarse para mejorar la experiencia de navegación, pero nunca como único mecanismo de seguridad.
- Toda ruta protegida, Server Action y Route Handler debe verificar sesión y permisos.
- Un `BRAND_MANAGER` solamente puede gestionar productos, inventario y perfil ambiental pertenecientes a su `brandId`.
- Un usuario no debe poder acceder ni modificar recursos de otra marca mediante la manipulación de identificadores (IDOR).
- No confiar en permisos, roles o identificadores enviados por el cliente.

## Sostenibilidad y cálculo ambiental

El cálculo de impacto ambiental es una funcionalidad central del producto.

Fórmula obligatoria:

CO2e total (kg) = Emisiones de Producción + Emisiones de Transporte + Emisiones de Embalaje.

Consideraciones:

- Utilizar factores de emisión configurables y trazables (`environmental_factors`).
- Clasificar los datos ambientales como:
  - `DECLARED`: declarado por marca.
  - `CERTIFIED`: respaldado documentalmente.
  - `ESTIMATED`: estimado.
- Mantener cálculos determinísticos y auditables. La implementación actual (fórmula `v1`) usa aritmética entera (BigInt) con redondeo half-up a 3 decimales, sin punto flotante.
- Implementación actual: niveles por unidad `LOW` (≤ 0,500 kg), `MEDIUM` (≤ 2,000 kg) y `HIGH` (> 2,000 kg). Documentar en `docs/` cualquier cambio de umbrales o fórmula.
- El factor de embalaje se resuelve por palabras clave de `packagingType`; si no coincide con un material conocido debe fallar (422), nunca estimar a ciegas. El origen se resuelve por región: país → LATAM → GLOBAL.
- No inventar indicadores ambientales ni presentar estimaciones como datos verificados.
- Al confirmar una compra, guardar en `order_items` una instantánea (snapshot) inmutable del precio y de los indicadores ambientales vigentes.
- El comparador debe permitir hasta 3 productos.
- El carrito debe mostrar el impacto ambiental acumulado.

## Seguridad y privacidad

- Utilizar cookies HttpOnly y Secure para las sesiones, según el entorno.
- Validar las variables de entorno con Zod en `src/config/env.ts`. Mantener la validación lazy (al primer uso, no en import/build) para no romper el build de CI, que compila sin `.env`; ampliar el schema al integrar nuevos servicios.
- Mantener actualizado `.env.example`.
- Nunca subir `.env`, credenciales, tokens ni claves privadas al repositorio. `.env` está ignorado por git; solo `.env.example` se versiona.
- Nunca imprimir tokens ni secretos en consola, logs, tests o documentación.
- No confiar en precios, descuentos ni disponibilidad de stock enviados desde el cliente.
- Recalcular precios y stock en el servidor antes de generar una preferencia de pago.
- Verificar la firma y el origen de las notificaciones de Mercado Pago.
- Consultar la API de Mercado Pago antes de marcar un pedido como `PAID`.
- Procesar pagos y descuentos de stock de forma transaccional.
- Implementar idempotencia para evitar procesar dos veces un mismo webhook.
- Aplicar rate limiting en endpoints críticos.
- Incorporar cabeceras de seguridad CSP y HSTS según el entorno.
- Minimizar los datos personales almacenados.
- Contemplar exportación y eliminación de cuentas.
- No registrar secretos ni información sensible en logs.

## Inteligencia artificial

El Eco-Asistente debe cumplir dos funciones:

1. Explicar la información ambiental de un producto en lenguaje sencillo.
2. Recomendar alternativas del catálogo con menor huella de CO2e.

Reglas:

- Utilizar información real del catálogo como fuente de contexto.
- No inventar certificaciones, características ni indicadores ambientales.
- Implementar caché por producto cuando corresponda.
- Incorporar un fallback determinístico mediante consultas ordenadas por menor CO2e.
- Contemplar límites de cuota y errores de los proveedores de IA.
- No exponer claves de API en el navegador.
- Las respuestas generadas deben ser coherentes con los datos disponibles.

## Frontend, accesibilidad y rendimiento

- Diseño responsive para móvil, tablet y escritorio.
- Cumplimiento de WCAG 2.2 AA.
- Navegación mediante teclado.
- Contraste adecuado.
- Etiquetas accesibles y atributos ARIA cuando correspondan.
- Estados de carga, error y contenido vacío.
- Optimización de imágenes mediante `next/image`, WebP y AVIF.
- Catálogo paginado: 12 productos por página.
- Evitar consultas y renderizados innecesarios.
- Objetivo de carga inferior a 2 segundos.
- Objetivo Lighthouse de Performance y Accesibilidad igual o superior a 90.

## Límites

- No implementar funcionalidades fuera del MVP sin autorización del equipo. La única excepción es actualizar `MEMORY.md`, que es obligatorio en cada tarea.
- No introducir arquitecturas o dependencias innecesariamente complejas.
- No modificar contratos API sin coordinar con Frontend, Backend y QA.
- No alterar el esquema de datos sin evaluar las migraciones y su impacto.
- No confiar en validaciones exclusivamente del lado del cliente.
- No implementar pagos reales: utilizar Mercado Pago Sandbox.
- No almacenar información sensible en el repositorio.
- No modificar ramas protegidas directamente, ni desactivar protecciones o forzar push sin autorización explícita del equipo.
- No ejecutar `npm run db:reset` ni operaciones destructivas sobre bases compartidas sin aviso previo.

## Forma de trabajar

- Hacer únicamente lo solicitado. No agregar funcionalidades por iniciativa propia (actualizar `MEMORY.md` al finalizar es parte obligatoria de cada tarea).
- Antes de modificar código, revisar `AGENTS.md`, `MEMORY.md`, los archivos y las convenciones existentes.
- Realizar cambios pequeños, enfocados y fáciles de revisar.
- No reescribir código que ya funciona sin una justificación técnica.
- Respetar la división de responsabilidades entre Frontend, Backend, Full Stack y QA (`docs/team-ownership.md`).
- Coordinar los cambios que afecten contratos, modelos o funcionalidades compartidas.
- Documentar decisiones técnicas relevantes.
- Al terminar, resumir los archivos modificados, los cambios realizados y cualquier decisión pendiente; actualizar `MEMORY.md`.

### Reglas obligatorias

- ✅ Siempre: mantener TypeScript strict y evitar `any`.
- ✅ Siempre: validar los datos en el servidor.
- ✅ Siempre: respetar la separación por módulos.
- ✅ Siempre: verificar permisos y roles en el servidor.
- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.
- ⚠️ Preguntar antes: incorporar dependencias nuevas, modificar contratos existentes o ampliar el alcance del MVP.
- ❌ Nunca: subir secretos, imprimir tokens, confiar en datos financieros enviados por el cliente o realizar operaciones protegidas sin autorización.

## Git y Pull Requests

- `main`: producción estable.
- `develop`: integración (base de todo trabajo).
- `feat/*`: nuevas funcionalidades.
- `fix/*`: correcciones.
- `chore/*`, `docs/*`: mantenimiento y documentación.

Flujo obligatorio:

1. Crear una rama `feat/*`, `fix/*` o `docs/*` desde `develop`.
2. Implementar los cambios.
3. Ejecutar verificaciones locales.
4. Abrir Pull Request hacia `develop`.
5. Obtener CI aprobado y al menos una revisión de código.
6. Integrar mediante Pull Request.
7. Promover cambios estables a `main` mediante release.

Nota operativa: `main` y `develop` tienen protección con PR obligatorio, CI requerido, 1 review aprobatoria y `enforce_admins=true`. El autor de un PR no puede auto-aprobarlo; se requiere review de otro miembro. No bypasear la protección.

Convención de commits (Conventional Commits):

- `feat:` nuevas funcionalidades.
- `fix:` correcciones.
- `chore:` mantenimiento.
- `docs:` documentación.
- `security:` mejoras de seguridad.
- `refactor:` refactorización.

Nunca realizar push directo a `main` o `develop`.

## Verificación

Antes de solicitar revisión o abrir un PR, ejecutar:

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npm test` cuando existan pruebas de la funcionalidad modificada

La integración continua debe mantener en verde:

1. Lint.
2. Typecheck.
3. Build.

Nota: hoy el CI corre lint + typecheck + build; `npm test` corre solo en local (sumarlo al CI requiere acuerdo del equipo).

No considerar una tarea terminada únicamente porque compila. Verificar también su comportamiento, permisos, validaciones y criterios de aceptación.

## Comandos útiles (desarrollo local)

1. `npm run db:up` (Docker Postgres 17, contenedor `ecoshop-db`).
2. `npm run db:generate`.
3. `npx prisma migrate deploy` (o `npm run db:migrate` en desarrollo).
4. `npm run db:seed`.
5. `npm run dev` (http://localhost:3000; Adminer opcional en :8080 con `docker compose up -d`).
6. `npm test`.

## Documentación y memoria

- Mantener la documentación técnica actualizada (`docs/api.md`, `docs/database.md`, `docs/architecture.md`, según corresponda).
- Registrar cambios importantes en los documentos correspondientes de `docs/`.
- Actualizar `MEMORY.md` al finalizar cada tarea.
- La memoria debe reflejar el estado real del repositorio, no funcionalidades planificadas como si ya estuvieran implementadas.
- Mantener `MEMORY.md` breve, con un máximo aproximado de 50 líneas.
- Registrar aprendizajes, errores encontrados, decisiones técnicas y próximos pasos.
- No eliminar decisiones anteriores que sigan siendo relevantes.
