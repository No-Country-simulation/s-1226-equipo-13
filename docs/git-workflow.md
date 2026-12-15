# Flujo Git

## Ramas

- `main`: produccion (Vercel), protegida. Solo via PR desde `develop`.
- `develop`: integracion, protegida. Base de todo trabajo.
- Ramas cortas: `feat/modulo-tarea`, `fix/bug`, `chore/tarea`, `docs/tema`.

## Reglas de proteccion (main y develop)

- Requiere Pull Request antes de merge.
- Requiere CI en verde (lint, typecheck, build).
- Al menos 1 aprobacion (Code Review).
- Sin force-push ni borrado.

## Commits (Conventional Commits)

`feat:`, `fix:`, `chore:`, `docs:`, `security:`, `refactor:`

## Release

`develop` -> PR -> `main` para cada demostracion semanal.
