# Ownership del equipo

La separacion Front/Back en Next.js es **logica** (por capas/dominios), no por carpetas
fisicas. Cada equipo trabaja en zonas distintas para evitar conflictos de merge.

## Front End

- `src/app/**` (paginas, layouts; **no** `src/app/api`)
- `src/components/**`
- `*.tsx` dentro de `src/modules/*/components` (si se agregan)
- `src/hooks/**`, `src/config/**`

## Back End

- `src/app/api/**` (Route Handlers)
- `src/modules/*/{schemas,services,repositories}` e `index.ts`
- `prisma/**`
- `src/lib/**` (db, auth, utils)

## Full Stack

- Arquitectura, `src/lib`, integraciones (pagos, IA), seguridad, CI/CD, Vercel/Neon.

## QA Manual

- `qa/**`, `tests/**`
- Matriz de pruebas, regresion E2E, informe final.

## CODEOWNERS

`.github/CODEOWNERS` define los reviewers por area. Ajustar handles/teams reales.
