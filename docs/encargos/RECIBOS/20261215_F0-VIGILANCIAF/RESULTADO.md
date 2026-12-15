# F0-VIGILANCIAF

## Skills usadas

- superpowers:test-driven-development y writing-good-tests para reproducir los dos contraejemplos antes de modificar el ejecutor, pasar a verde y refactorizar.
- superpowers:verification-before-completion para contrastar las salidas finales, códigos de retorno e inventario de mutación.
- cierre-de-sesion consultada para el cierre de Codex mediante este RESULTADO. Las otras dos skills del repo corresponden al coordinador.

## Bloqueado

Sin comprobaciones pendientes. context-mode devolvió EPERM al acceder a la cola en el primer intento de rojo. Se usó la terminal ordinaria autorizada para las órdenes pesadas y context-mode para analizar los ficheros. El tramo 319–439 devolvió 1 por su umbral individual (82,57 % bruto). El acumulado estricto exigido supera el 85 %.

## Cambiado

- eval/run.ts — Cada intento afectado guarda en privado el motivo del primer bloqueo. El diagnóstico consulta el último intento aunque se pierda la causa. Un WeakMap vincula los errores transitorios con su dueño.
- tests/eval/run.test.ts — 32 combinaciones de dos casos con barreras y una prueba comparativa del 503 propio con inspección y manipulación de la excepción. Se conservan las 135 pruebas de E.

## Encontrado

- #0230. En rojo fallaron las 24 combinaciones afectadas. El centinela de B llegaba a erroresPipeline y al JSON. Los ocho controles independientes conservaron su diagnóstico. En verde, tanto en búsqueda como en respuesta habitual, solo A tiene atribución del corte. La llamada de B posterior al corte no llega al transporte y la que ya estaba en vuelo figura en el historial. Si el segundo estado difiere, se conserva para el informe el motivo del primer bloqueo, siguiendo el oráculo F. La excepción HTTP del transporte sigue indicando el estado recibido.
- #0231. En rojo, el JSON del 503 incluía el intento, el id y ambos historiales. La alteración reducía de uno a cero los reintentos. En verde, la inspección solo encuentra message y stack. Añadir intento desde fuera deja idénticos los estados, el reintento, la respuesta y los dos historiales respecto del control.
- Rojo real con 25 fallos y 143 pases. Primer verde con 168 pases. La primera verificación general detectó complejidad 13 en evaluarCaso. Se extrajo motivoDelIntento y se repitieron la verificación general y el focal.
- Oráculo de mesa con 27 ventanas, 280 intercalados, 48 combinaciones de identidad y corte y 12 escenarios de privacidad. Focal final con 168 pases. General con 2238 pases en 88 archivos y 4 omisiones. Pasaron TypeScript, lint, cobertura, duplicados y ambos controles de espacios.
- Se mantuvo el índice acumulado de E sin modificar. Solo dos archivos versionados con cambios. Sin commit, red externa, API de pago ni medición. Envoltorio de Postgres efímero, sin cambiar la cola. Temporales bajo tmp_codex y registros f-*.txt en tmp_codex/salidas.
- Stryker focal con umbral 85 y sin incremental. Se adaptaron los auxiliares temporales de E al directorio salidas/vigilanciaf. El cotejo verifica fuente, ruta, inicio y fin con columnas, operador, reemplazo y multiplicidad por tramo y globalmente. Se excluyen del denominador solo los 458 CompileError. Se descuentan del numerador cuatro Killed con un único fallo por timeout de Vitest. Esos cuatro y los cuatro Timeout de Stryker (219 en 578–746 y 197, 198, 200 en 747–910) permanecen en el denominador.

```text
1-318 378 {'Killed': 217, 'CompileError': 141, 'Survived': 17, 'NoCoverage': 3} Killed por tiempo agotado 0
319-439 164 {'CompileError': 55, 'Killed': 90, 'Survived': 19} Killed por tiempo agotado 4
  Descuentos por id local: 64, 66, 101, 103
440-577 162 {'CompileError': 73, 'Killed': 78, 'Survived': 10, 'NoCoverage': 1} Killed por tiempo agotado 0
578-746 268 {'CompileError': 124, 'Killed': 128, 'Survived': 13, 'NoCoverage': 2, 'Timeout': 1} Killed por tiempo agotado 0
747-910 222 {'CompileError': 65, 'Killed': 135, 'Survived': 19, 'Timeout': 3} Killed por tiempo agotado 0
inventario 1194 multilínea 185
observados 1194 faltan 0 sobran 0 {'Killed': 648, 'CompileError': 458, 'Survived': 78, 'NoCoverage': 6, 'Timeout': 4}
agotados sin acreditar 8
estricto 644/736 = 87.500%
```

## Órdenes ejecutadas

Consulta local con context-mode, lectura de reglas, guías, resultado y D32 de E, oráculo, código, pruebas y auxiliares, inspecciones con grep, sed, awk y Python, preparación de temporales y cambios con apply_patch completados (0). Consulta de solo lectura desde el repositorio principal con pjm search "vigilancia" (0). Cada comprobación pasó por la guarda de ausencia de .env.local y web/.env.local (0), con TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0.

```text
f-oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
f-rojo rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
f-rojo-cli rc=1 12s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
f-verde rc=0 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
f-general rc=1 6s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
f-general2 rc=0 17s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
f-inventario rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-f.mjs
f-focal rc=0 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
f-run-1-318 rc=0 136s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-318 --timeoutMS 30000
f-run-319-439 rc=1 70s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:319-439 --timeoutMS 30000
f-run-440-577 rc=0 81s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:440-577 --timeoutMS 30000
f-run-578-746 rc=0 189s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:578-746 --timeoutMS 30000
f-run-747-910 rc=0 250s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:747-910 --timeoutMS 30000
f-cotejo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-f.py 1-318 319-439 440-577 578-746 747-910
f-diff rc=0 0s git diff --check
f-indice rc=0 0s git diff --cached --check
f-estado rc=0 0s git status --short
```

Siguiente paso: Auditar F sobre el índice acumulado de E y registrar el cierre de #0230 y #0231 si procede.
