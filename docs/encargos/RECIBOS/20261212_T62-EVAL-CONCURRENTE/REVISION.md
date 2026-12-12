# Revisión de T62-EVAL-CONCURRENTE

integrar la rama: SÍ
verificado: SÍ (rama `codex/eval-concurrente`, base `8873db3`; reanudado tras el reinicio del Mac)

Auditado por Claude el 2026-12-12.

- Solo cambian los cuatro archivos permitidos. `--concurrencia N` (entero ≥ 1, por defecto 1) limita los casos en
  vuelo por réplica con trabajadores sobre una cola; las réplicas siguen en serie y el informe conserva el orden de la
  batería. El estado transitorio del vigilante del BOE va aislado por caso con `AsyncLocalStorage` (Codex encontró y
  corrigió un 403 imputado al caso equivocado). Cada caso guarda su duración y el resumen añade mediana y p95.
  `JUEZ` sube a `juez-v3`. `eval/cli.ts` pasa la concurrencia y usa `PG_POOL_MAX` (20 por defecto).
- Repetido por el coordinador en el worktree: `vitest run tests/eval` da 285/285, y con `GIT_DIR=/nonexistent` también
  285/285; `tsc` y `eslint` a 0. Codex: `pnpm verificar --sin-mutantes` 1.007/1.007, Stryker de `eval/run.ts` 89,88 %;
  `validez.py`, `alcance.py` y `bloques.py` leen sin error un informe con fixtures y N = 4.
- P3: sobrevive una mutación aritmética de la duración, así que la puntuación no prueba por sí sola el cálculo de
  tiempos.
- Sin medir: ninguna ejecución real (el rendimiento con el modelo y la búsqueda local se medirá aparte, con criterio
  comiteado antes).

Aprendido: nada nuevo

## Commit

T62-EVAL-CONCURRENTE: el evaluador puede lanzar los casos de una réplica en paralelo, con juez v3

Por qué: decisión del propietario (2026-12-12): lanzar las preguntas a la vez para probar el sistema; el juez v3
(declarado en eval/PRERREGISTRO.md) debe constar en toda medición nueva.
Qué: --concurrencia N con cola acotada y orden de batería; estado del BOE por caso (AsyncLocalStorage); duración por
caso y mediana y p95 en el resumen; JUEZ juez-v3; eval/cli.ts pasa la concurrencia y PG_POOL_MAX.
Prueba: tests/eval 285/285 (también sin .git); tsc y eslint a 0; Stryker de eval/run.ts 89,88 %; los tres scripts de
evidencia leen un informe concurrente.
