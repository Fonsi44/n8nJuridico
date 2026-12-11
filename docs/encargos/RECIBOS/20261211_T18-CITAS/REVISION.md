# Revisión de T18-CITAS

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 988 s.

- Corrige P1-3, P1-4 y P2-2 de T16, cada uno con su test en rojo. La extracción y la vinculación de citas viven ya en
  un solo sitio (`src/core/citas.ts`), compartido por el auditor y el juez. Solo cambian archivos permitidos.
- La batería v1.1 sigue validando sin tocarla (100 oros aprueban, las corruptas suspenden y los canarios fallan).
- `pnpm verificar` → 0 tras el rebase sobre T19, ejecutado por Claude (Stryker 89,76 %).

Aprendido: nada nuevo
