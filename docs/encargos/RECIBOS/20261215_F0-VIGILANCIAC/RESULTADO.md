# F0-VIGILANCIAC · Acotar las consultas BOE de cada informe

## Skills usadas

- `superpowers:test-driven-development`. Reproducción del P3 en rojo, cambio mínimo y verificación en verde.
- `superpowers:verification-before-completion`. Oráculo, pruebas en Postgres temporal, verificación general, diffs e inventario de mutación.

## Bloqueado

Ninguno. La verificación general omitió 4 pruebas y el encargo se comprobó con datos simulados.

## Cambiado

- `eval/run.ts`. Captura el índice antes de validar y copia las consultas comunes de la ejecución para sumarlas a la ventana propia de cada réplica.
- `tests/eval/run.test.ts`. Cubre 403 y 429 previos en ambas etapas, reutilización tras un corte concurrente, corte durante la validación con reintento y tres ventanas de réplica con repetidos y un alta posterior.

## Encontrado

- El rojo reprodujo doce fallos exclusivamente por consultas heredadas. Fallaron las ocho combinaciones de bloqueo previo, los dos bloqueos de validación tras reintento, la reutilización del corte concurrente y el lote de tres réplicas.
- El primer verde reveló una prueba previa que precargaba una consulta como si hubiera ocurrido al validar. La fixture ahora registra la consulta al leer la norma y conserva la aserción sobre el informe. La primera verificación general detectó un acceso posiblemente indefinido en la prueba de tres réplicas. Se asignó un mock por réplica y se repitieron ambas comprobaciones.
- El oráculo pasó 27 ventanas. Pasaron 110 pruebas focales y la verificación general pasó 2180 pruebas en 88 archivos, con 4 omitidas. Las pruebas se ejecutaron con `GIT_DIR=/nonexistent`, sin llamadas externas y con Postgres efímero en `127.0.0.1:5433` mediante el envoltorio.
- Los cinco informes contienen la fuente final. El cotejo compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad por tramo y en total. El tramo 271–384 devolvió código 1 por quedar bajo su umbral local y produjo un informe completo.
- El resultado estricto global fue **637/722 (88,227 %)**. Cuatro resultados `Timeout` y cuatro `Killed` debidos al límite de tiempo de Vitest permanecieron en el denominador. Se excluyeron los 402 errores de compilación de los mutantes.
- El índice de Git ya contenía el trabajo de B al comenzar. Los cambios de C están en el árbol de trabajo. Ambos diffs pasaron la comprobación.

## Órdenes ejecutadas

La guarda de ambos `.env.local` pasó en todas las órdenes. Se usaron `GITHUB_ACTIONS=false`, `N8N_LIVE=0` y `TMPDIR="$PWD/tmp_codex"`. El gestor asignó los cupos con la cola de este worktree. Las salidas están en `tmp_codex/salidas/c-*.txt` y los cinco JSON completos y el inventario en `tmp_codex/salidas/vigilanciac/`.

```text
c-oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
c-rojo rc=1 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
c-verde rc=1 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
c-inventario rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-c.mjs
c-verde-final rc=0 23s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
c-general rc=2 76s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
c-focal-definitivo rc=0 6s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
c-general-definitivo rc=0 14s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
c-run-1-270 rc=0 118s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-270 --timeoutMS 30000
c-run-271-384 rc=1 86s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:271-384 --timeoutMS 30000
c-run-385-521 rc=0 78s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:385-521 --timeoutMS 30000
c-run-522-680 rc=0 174s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:522-680 --timeoutMS 30000
c-run-681-843 rc=0 94s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:681-843 --timeoutMS 30000
c-cotejo rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-c.py 1-270 271-384 385-521 522-680 681-843
c-artefactos rc=0 0s mv coverage tsconfig.tsbuildinfo tmp_codex/salidas/vigilanciac/
c-diff rc=0 0s git diff --check
c-indice rc=0 0s git diff --cached --check
c-estado rc=0 0s git status --short
```

Recuentos del cotejo

```text
1-270 333 {'Killed': 207, 'CompileError': 107, 'Survived': 16, 'NoCoverage': 3} Killed por tiempo agotado 0
271-384 151 {'CompileError': 48, 'Killed': 87, 'Survived': 16} Killed por tiempo agotado 4
385-521 156 {'CompileError': 67, 'Killed': 78, 'Survived': 10, 'NoCoverage': 1} Killed por tiempo agotado 0
522-680 259 {'CompileError': 113, 'Killed': 133, 'Survived': 12, 'Timeout': 1} Killed por tiempo agotado 0
681-843 225 {'CompileError': 67, 'Killed': 136, 'Survived': 19, 'Timeout': 3} Killed por tiempo agotado 0
inventario 1124 multilínea 179
observados 1124 faltan 0 sobran 0 {'Killed': 641, 'CompileError': 402, 'Survived': 73, 'NoCoverage': 4, 'Timeout': 4}
agotados sin acreditar 8
estricto 637/722 = 88.227%
```

Siguiente paso: Auditoría e integración por el coordinador.
