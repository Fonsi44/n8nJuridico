# T29-REVISION · La evaluación recibe la revisión de git por inyección y no mide con un árbol sucio

Complejidad: baja (una opción nueva, quitar una llamada a git y una comprobación en el CLI)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- El pre-push verifica una **copia materializada del commit, sin `.git`** (T21, T28). Ahí fallan 12 tests de
  `tests/eval/run.test.ts`: `eval/run.ts` (T24, juez v2) ejecuta `git rev-parse HEAD` para guardar la revisión en el
  informe. Reproducción rápida, comprobada por el coordinador: `GIT_DIR=/nonexistent node herramientas/pesado.mjs
  ejecutar -- pnpm test tests/eval` → 12 fallos; la suite completa sin git solo falla en ese archivo.
- La revisión en el informe es necesaria (P2-4 de T16), pero los tests no deben depender de dónde se ejecutan.

## Lo que hay que hacer

1. **Inyección**: `ejecutarEvaluacion` y `ejecutarReplicas` reciben la revisión como opción (como `ahora` y `modelo`);
   `eval/run.ts` deja de llamar a git. `eval/cli.ts` la resuelve **una vez** con git y la pasa. Los tests pasan un
   literal. No conviertas la copia en un repositorio ni la pases por variable de entorno.
2. **Árbol sucio**: `eval/cli.ts` se niega a medir (sale con un mensaje claro, sin llamar a la API) si `src/`, `eval/` o
   `tests/fixtures/` tienen cambios sin comitear: la revisión del informe no correspondería al código medido.
3. Tests en rojo primero: con `GIT_DIR=/nonexistent`, `tests/eval` pasa entero; el CLI con un árbol sucio en esas rutas
   se niega (prueba la función pura que decide, con la salida de `git status --porcelain` como entrada).

## Archivos que puedes tocar

`eval/run.ts`, `eval/cli.ts`, `tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/`
y `.pnpm-store/`.

## Tests

Órdenes (todas a 0), con su salida pegada en RESULTADO.md:
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test`
- `pnpm typecheck`, `pnpm lint`
- `pnpm verificar` (la cola ya es escribible desde tu sandbox).

Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», resume cada punto con su test. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
