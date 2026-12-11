# Revisión de T12-JUEZ (y T12-JUEZB)

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. T12-JUEZ (`high`, 677 s) construyó el juez; T12-JUEZB (`medium`, 241 s) añadió los
tests de ramas que faltaban cuando el auditor amplió la medición a `eval/`.

## Comprobado

- `pnpm verificar` → 0 tras el rebase, con Stryker y la cobertura ya midiendo `eval/`. Cobertura de ramas: `eval/run.ts`
  97 % y `eval/fixtures.ts` 100 %.
- El juez corrige dos falsos positivos que Codex reprodujo: afirmaciones sin marcador y citas con un fragmento inventado.
  `summarize` nunca aprueba la v1 con `vigencia_falsa` (propiedad con fast-check). El test anti-fuga se comprobó en negativo.

## Hallazgos

- **P1: `judge.ts` está al 68 % en Stryker (93 supervivientes) y `schema.ts` al 73 %.** El juez es la vara de medir de la v1;
  no se usa para medir hasta que T12-JUEZC lo lleve a ≥ 90 %.
- P3: dos ramas inalcanzables en `eval/run.ts` (líneas 51 y 80), justificadas por Codex.

Aprendido: [[calidad]]
