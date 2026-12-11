# Revisión de T30-CI

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- CI ligera (todo menos Stryker) con caché de pnpm, progreso por etapa, concurrency sin cancelar main y timeout por trabajo; Stryker semanal en mutaciones.yml. PR #1: 1 min 40 s sin caché y 1 min 22 s con caché; primera CI de main: 1 min 45 s y 659 tests. El coordinador resolvió el conflicto de ganchos.md y creó ci.md en ese mismo commit (para A02).
- Integrado verificando como el pre-push: 0.

Aprendido: [[trampas-encargos]]
