# F0-VIGILANCIAG · #0236

## Skills usadas

- superpowers:test-driven-development para reproducir el caso D32, comprobar el rojo, corregir y repetir tras simplificar el doble de fábrica.
- superpowers:verification-before-completion para verificar el focal acumulado, la suite, el inventario de mutación y los dos diffs.
- cierre-de-sesion consultada para el cierre de Codex mediante RESULTADO. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Sin comprobaciones pendientes. El tramo 325–445 devolvió 1 por su puntuación bruta individual de 82,57 %. Se conservó entero en el acumulado estricto de 644/737 (87,38 %).

context-mode devolvió EPERM al abrir la cola en el primer focal. Las órdenes pesadas se ejecutaron por terminal ordinaria con el gestor y su entorno intactos. Se analizaron las salidas con context-mode. El primer tramo agotó los 280 s. En el quinto falló la prueba inicial de Stryker y el reloj de pared registró 913 s pese a timeout -k 8 280 (salto de 07:19:08 a 07:34:10 en el registro, causa sin verificar). Ambos tramos se repitieron completos con los mismos límites en 138 s y 154 s. Los intentos fallidos quedaron en g-run-*-previo.txt.

## Cambiado

- eval/run.ts — Un contexto privado por caso comparte la denegación entre fábrica e intentos. El intento activo sigue determinando los transitorios y la atribución del corte.
- tests/eval/run.test.ts — 24 combinaciones con barreras, vigilancia real y transporte sintético para ambos órdenes 403/429, ambas rutas y errores con y sin cause.

## Encontrado

- En rojo fallaron las 24 nuevas y pasaron las 168 previas. En búsqueda con A=429 y B=403 sin cause se observó el motivo CENTINELA-B en el error de B y la fuga al JSON.
- El contexto se crea al extraer cada caso de la cola, sin reutilizarlo por id. Una tarea tardía puede sanear únicamente su caso de origen dentro de la misma medición y vigilancia. El diagnóstico usa el código del primer bloqueo según el oráculo, aunque la excepción HTTP entregada a B mantiene el segundo código. Se conserva el WeakMap de F y la función se construye una vez por caso.
- B espera en el primer intento o, tras un 503 propio y una espera de 1000 ms simulada, en el segundo. También se cubre la consulta que arranca en el primer intento y finaliza en el segundo. Solo A recibe atribución y tiempos del corte. Se comprobaron historial, consultas, estado transitorio, diagnóstico e informe serializado. Siguen verdes los controles independientes, de reflexión y de vigilancia cruzada de F y las ventanas de E.
- Oráculo final con 27 ventanas, 280 intercalados, 48 combinaciones de identidad y corte, 12 escenarios concurrentes y 16 de fábrica y espera. Focal final con 192/192. General con 2262 pases, 4 omisiones y 88 archivos verdes. Pasaron TypeScript, lint, cobertura, control de duplicados y ambos controles de espacios.
- Se mantuvo el índice acumulado de F. Solo los dos archivos permitidos tienen cambios versionables. Sin commit, red externa, gasto ni medición real. Postgres efímero mediante el verificador. No se añadieron pruebas que abran Pg.
- El cotejo contrastó fuente y ruta, inicio y fin con columnas, operador, reemplazo y multiplicidad. Se excluyeron los CompileError. Los cuatro Killed por único fallo de tiempo de Vitest y los cuatro Timeout de Stryker cuentan solo en el denominador.

```text
1-324 379 {'Killed': 217, 'CompileError': 141, 'Survived': 18, 'NoCoverage': 3} Killed por tiempo agotado 0
325-445 165 {'CompileError': 56, 'Killed': 90, 'Survived': 19} Killed por tiempo agotado 4
  Descuentos por id local: 64, 66, 102, 104
446-583 162 {'CompileError': 73, 'Killed': 78, 'Survived': 10, 'NoCoverage': 1} Killed por tiempo agotado 0
584-750 268 {'CompileError': 124, 'Killed': 128, 'Survived': 13, 'NoCoverage': 2, 'Timeout': 1} Killed por tiempo agotado 0
751-914 222 {'CompileError': 65, 'Killed': 135, 'Survived': 19, 'Timeout': 3} Killed por tiempo agotado 0
inventario 1196 multilínea 186
observados 1196 faltan 0 sobran 0 {'Killed': 648, 'CompileError': 459, 'Survived': 79, 'NoCoverage': 6, 'Timeout': 4}
agotados sin acreditar 8
estricto 644/737 = 87.381%
```

## Órdenes ejecutadas

Se usaron tmp_codex/paso-g y tmp_codex/mutar-g para registrar cada comprobación. Salidas en tmp_codex/salidas/g-*.txt e inventario e informes en tmp_codex/salidas/vigilanciag/. El prefijo indica el nombre del registro, el código de salida y la duración.

```text
rc=0 export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
rc=0 test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
rc=0 (cd /Users/fonsi/Documents/n8nJuridico && pjm search "0236" | head -4) (sin coincidencias)
rc=0 node herramientas/pesado.mjs estado (consulta de la cola)
g-oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
g-rojo rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
g-rojo2 rc=1 21s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
g-verde rc=0 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
g-general rc=0 24s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
g-oraculo-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
g-inventario rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-g.mjs
g-focal rc=0 9s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
g-general-final rc=0 72s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
g-run-1-324 rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-324 --timeoutMS 30000
g-run-325-445 rc=1 140s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:325-445 --timeoutMS 30000
g-run-446-583 rc=0 74s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:446-583 --timeoutMS 30000
g-run-584-750 rc=0 130s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:584-750 --timeoutMS 30000
g-run-751-914 rc=1 913s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:751-914 --timeoutMS 30000
g-run-1-324 rc=0 138s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-324 --timeoutMS 30000
g-run-751-914 rc=0 154s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:751-914 --timeoutMS 30000
g-cotejo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-g.py 1-324 325-445 446-583 584-750 751-914
g-diff rc=0 0s git diff --check
g-indice rc=0 0s git diff --cached --check
g-estado rc=0 0s git status --short
```

Siguiente paso: auditar #0236 sobre el índice acumulado y los cambios de G, y registrar el resultado en projectmem.
