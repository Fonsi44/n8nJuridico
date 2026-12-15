# F0-VIGILANCIA · #0192

## Skills usadas

- `superpowers:test-driven-development`. Reproduje el defecto por `ejecutarReplicas` con vigilancia y transporte de prueba antes de modificar el ejecutor. Verifiqué el rojo y el verde del mismo conjunto de cinco pruebas.
- `superpowers:verification-before-completion`. Comprobé los códigos de salida, la suite con Postgres temporal, la verificación general, ambos diffs y el inventario íntegro de mutantes.

## Bloqueado

Ninguna comprobación pendiente.

## Cambiado

- `eval/run.ts`. Detiene el despacho ante un bloqueo, conserva el corte atribuido al esperar a todos los trabajadores y emite el motivo HTTP a nivel de réplica cuando no hay un caso responsable.
- `tests/eval/run.test.ts`. Añade el corte previo 403/429 con concurrencia 1 y 3, el corte externo en vuelo y los controles de búsqueda sana y 503 recuperable. Conserva los controles concurrentes, de validación y de Postgres.

## Encontrado

- En rojo, las cuatro combinaciones de bloqueo previo detuvieron la cola, hicieron cero ejecuciones, conservaron una sola petición HTTP previa y no esperaron reintentos. El lote devolvió código 0 y tres informes. El corte externo con la cola en marcha devolvió código 2, pero imputó el bloqueo HTTP a un caso que no originó la petición.
- Cuando la vigilancia identifica al caso que recibió el primer corte, su diagnóstico conserva identificador y mediciones. Cuando la vigilancia real indica que el bloqueo fue externo, el informe lleva solo el motivo. Se conserva la atribución previa para dobles que carecen del método de identificación.
- En verde, el bloqueo previo publica un único JSON de diagnóstico con código 2 y motivo HTTP. La prueba compara el objeto persistido con el informe público. Las dos búsquedas en vuelo del corte externo conservan sus respuestas.
- Vitest ejecutó las 104 pruebas de `tests/eval/run.test.ts`, incluidos los casos de Postgres protegidos por `DATABASE_URL` y `N8N_VERIFICAR`. La verificación general pasó 2174 pruebas en 88 archivos y omitió 4. No hubo peticiones al BOE ni al modelo.
- El worktree carecía de dependencias locales. Copié `node_modules` del árbol principal y comprobé que ambos árboles tienen el mismo manifiesto y fichero de bloqueo. Postgres se usó solo mediante el envoltorio del proyecto.
- Los últimos dos tramos de mutación se ajustaron en ocho líneas a la fuente final, que tiene 830 líneas. El instrumentador independiente usa el mismo mutador y coteja ruta, posiciones con columnas, operador y reemplazo. El denominador estricto incluye los tiempos agotados y el numerador cuenta solo `Killed`.

## Órdenes ejecutadas

La guarda de `.env.local` y `web/.env.local`, incluidos enlaces simbólicos, pasó antes de las órdenes. Las salidas quedan en `tmp_codex/salidas/`. Se usaron `TMPDIR="$PWD/tmp_codex"`, `GITHUB_ACTIONS=false`, `N8N_LIVE=0`, `pnpm_config_verify_deps_before_run=false` y `N8N_PESADO_DIR="$PWD/tmp_codex/cola"`. Lecturas, ediciones, preparación de temporales y comparación de manifiestos se hicieron por tandas. Hubo un primer parche de pruebas sin coincidencia y una búsqueda context-mode con argumento inválido, ambos corregidos antes de continuar. El primer cotejo leyó los cinco informes, pero la versión local de Python carece de Counter.total(). Repetí el cotejo con sumas equivalentes.

```text
dependencias rc=0 44s timeout -k 8 280 cp -a /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t antes de buscar invalida|externo con la cola
verde rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t antes de buscar invalida|externo con la cola
archivo rc=0 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
verificar rc=0 17s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff rc=0 0s git diff --check
indice rc=0 0s git diff --cached --check
instrumentar rc=0 1s node tmp_codex/instrumentar.mjs
memoria-breve rc=0 2s timeout -k 2 25 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm brief
memoria-busqueda rc=0 0s timeout -k 2 25 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm search "0192 vigilancia BOE"
memoria-precheck rc=0 1s timeout -k 2 25 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm precheck eval/run.ts && pjm precheck tests/eval/run.test.ts
run-1-270 rc=0 101s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-270 --timeoutMS 30000
run-271-384 rc=1 65s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:271-384 --timeoutMS 30000
run-385-511 rc=0 65s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:385-511 --timeoutMS 30000
run-512-668 rc=0 108s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:512-668 --timeoutMS 30000
run-669-830 rc=0 128s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:669-830 --timeoutMS 30000
cotejo rc=1 0s python3 tmp_codex/cotejar.py 1-270 271-384 385-511 512-668 669-830
cotejo rc=0 0s python3 tmp_codex/cotejar.py 1-270 271-384 385-511 512-668 669-830
artefactos rc=0 0s mv coverage tsconfig.tsbuildinfo tmp_codex/salidas/
diff-final rc=0 0s git diff --check
indice-final rc=0 0s git diff --cached --check
```

Stryker devolvió código 1 por el umbral local en 271-384 (84.47 %). Sus informes están completos y se incluyen en el cálculo global estricto.

```text
1-270 333 {'Killed': 207, 'CompileError': 107, 'Survived': 16, 'NoCoverage': 3}
271-384 151 {'CompileError': 48, 'Killed': 87, 'Survived': 16}
385-511 147 {'CompileError': 63, 'Killed': 74, 'Survived': 9, 'NoCoverage': 1}
512-668 258 {'CompileError': 112, 'Killed': 133, 'Survived': 12, 'Timeout': 1}
669-830 224 {'CompileError': 66, 'Killed': 136, 'Survived': 19, 'Timeout': 3}
inventario 1113 multilínea 177
observados 1113 faltan 0 sobran 0 {'Killed': 637, 'CompileError': 396, 'Survived': 72, 'NoCoverage': 4, 'Timeout': 4}
estricto 637/717 = 88.842%
```

Siguiente paso: Auditar los dos cambios y el cotejo antes de integrar.
