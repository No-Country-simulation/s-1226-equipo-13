# Contributing

## Flujo de ramas

1. Actualiza `develop`: `git checkout develop && git pull`.
2. Crea una rama corta: `git checkout -b feat/modulo-tarea` (o `fix/…`, `chore/…`, `docs/…`).
3. Commits con Conventional Commits.
4. PR hacia `develop`. Requiere CI en verde y al menos 1 review.
5. `develop` -> `main` solo para releases estables.

## Conventional Commits

- `feat:` nueva funcionalidad
- `fix:` correccion de bug
- `chore:` tooling / infra
- `docs:` documentacion
- `security:` hardening
- `refactor:` refactor sin cambio funcional

Ejemplo: `feat(products): agregar filtro por rango de CO2e`

## Reglas

- TypeScript estricto: prohibido `any`.
- Lint/formato con Biome (`npm run lint:fix`).
- No commitear secretos: `.env` esta ignorado; usa `.env.example`.
- Pre-commit corre `lint-staged` automaticamente (Husky).

## Definicion de Done

- CI en verde (lint, typecheck, build).
- Probado localmente.
- Documentacion/QA actualizada si aplica.
