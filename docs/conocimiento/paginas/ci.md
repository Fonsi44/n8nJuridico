---
titulo: Integración continua en GitHub Actions (T30)
fuentes: [.github/workflows/verificar.yml, .github/workflows/mutaciones.yml, herramientas/verificar.mjs, herramientas/lib/verificar.mjs]
actualizado: 2026-12-11
---

- **En cada push a `main` y en cada PR** → `verificar.mjs ci`: todo menos Stryker (seguridad, typecheck, lint,
  cobertura con Postgres 17 y duplicados), con caché del almacén de pnpm (`pnpm/action-setup` antes de
  `actions/setup-node`). Cada push a `main` conserva su ejecución; los PR cancelan las anteriores de su rama.
- **Semanal y a mano** (`mutaciones.yml`) → `verificar.mjs mutaciones`: Stryker con Postgres 17 (ver [[calidad]]).
- Stryker también corre en cada pre-push, en el Mac (ver [[ganchos]]).
- Los binarios que descarga la CI van en `$RUNNER_TEMP` (D26). Cada trabajo tiene `timeout-minutes`.
- Medido en el PR #1 (2026-12-11): 1 min 40 s sin caché y 1 min 22 s con caché, frente a más de 39 min de la CI anterior
  (cancelada sin terminar). Cada etapa imprime su inicio, su fin y su duración.
