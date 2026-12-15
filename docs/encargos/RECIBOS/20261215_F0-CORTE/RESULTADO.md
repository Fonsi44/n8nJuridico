# F0-CORTE · Conciliación tras interrumpir una réplica

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables. La ficha de encargo-codex excluye al ejecutor y reserva la preparación al coordinador. Las de integración y cierre del coordinador tampoco aplican.
- superpowers:test-driven-development para ejecutar primero el cotejo incompleto en rojo y después verificar el control negativo y la conciliación positiva.
- superpowers:verification-before-completion para repetir las comprobaciones con el entorno pedido y revisar los códigos de salida, recuentos y cambios.

## Bloqueado

Ninguna comprobación pendiente. El worktree carecía de dependencias y faltaba call-bind en la caché sin conexión. Tras copiar node_modules del principal, pnpm intentó revalidar automáticamente las dependencias contra el registro npm. El entorno bloqueó la conexión (EPERM) antes de ejecutar Vitest. Repetí la copia local con package.json y pnpm-lock.yaml idénticos y desactivé la reinstalación automática con pnpm en modo offline. La cola predeterminada de pesado también dio EPERM y usé la opción N8N_PESADO_DIR dentro de tmp_codex. No se llamó a proveedores de modelos.

## Cambiado

- tests/eval/run.test.ts — 78 líneas añadidas en dos casos parametrizados con disco real, Postgres del envoltorio y una batería sintética de 100 preguntas. Se conservan las pruebas de fallo al abrir r2 y r3.

## Encontrado

El antecedente de #0156 en tmp_codex/mesa/respuestas/20261215-004244-bloque-fase0.md, línea 48, se confirma. Al interrumpir la lectura final después de terminar settle, el libro incluye la réplica interrumpida. Solo las completas dejan pendientes, con v1Aprobada y aprobadoDesarrollo a false. No queda ningún JSON definitivo ni pendiente de la réplica interrumpida.

| Corte | Llamadas con cargo / liquidaciones | Preguntas | Pendientes en micros | Rojo al omitir el último cargo | Cotejo positivo | Reserva rechazada / admitida |
| --- | --- | --- | --- | --- | --- | --- |
| r2 | 2 / 2 | 200 | 10 | 10 ≠ 55 | 10 + 45 = 55 | 39 / 38 |
| r3 | 3 / 3 | 300 | 10 y 20 | 30 ≠ 75 | 10 + 20 + 45 = 75 | 19 / 18 |

Cada réplica reserva 60 micros y liquida una vez. Los modelos r1, r2 y r3 identifican los asientos. Se comprueban todas las filas y el total en micros enteros calculados por Postgres. El mismo cotejo exige el AssertionError con los dos importes precisos al omitir el parcial y acepta la suma que lo incluye. La reserva ajena de 7 conserva su identificador y es la única antes del sondeo de saldo y tras liberar el máximo. El tope de 100 micros se aplica a las reservas reales. Se mantiene la configuración de presupuestoPrueba para la estimación sintética. El esquema se elimina en conEsquemaEval.

## Órdenes ejecutadas

Las salidas están en tmp_codex/salidas/. Los tiempos de pared se midieron en segundos enteros. Las lecturas y ediciones se agrupan por paso.

- Preparación y lectura con context-mode, mkdir -p tmp_codex/salidas, git status --short --branch, revisión de AGENTS.md, docs/README.md, skills y antecedente, búsqueda con rg, grep y sed en pruebas, ejecutor, presupuesto, migración y envoltorio. Código 0 para las lecturas disponibles. Las búsquedas iniciales de node_modules y web/node_modules locales dieron 1 por ausencia. Se consultó la guía local de Vitest de Next tras copiar las dependencias.
- Desde /Users/fonsi/Documents/n8nJuridico, pjm brief, pjm search "F0-CORTE" y pjm precheck tests/eval/run.test.ts dieron 0. Comparaciones cmp de package.json y pnpm-lock.yaml con el principal, ambas 0.
- Guarda de .env.local y web/.env.local, incluidos enlaces, código 0 antes de cada prueba. Ediciones con apply_patch, ambas correctas. git status --short, git diff --stat, git diff --cached --stat y git diff --numstat dieron 0, solo el archivo permitido modificado y nada en el índice.

Entorno común con TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se exportaron pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true. Desde rojo3 se añadió N8N_PESADO_DIR="$TMPDIR/pesado".

```text
Salida | Código | Duración | Orden
instalar | 1 | 1 s | timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts
dependencias | 0 | 22 s | timeout -k 8 280 cp -a /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo | 1 | 74 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
copia | 0 | 23 s | timeout -k 8 280 cp -a /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo2 | 1 | 1 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
rojo3 | 1 | 4 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
verde | 0 | 3 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
guarda | 0 | 1 s | timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
archivo | 0 | 6 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
verificar | 0 | 16 s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff | 0 | 0 s | git diff --check
cached | 0 | 0 s | git diff --cached --check
```

- rojo y rojo2 se detuvieron antes de Vitest por los problemas de entorno indicados. rojo3 dio los dos fallos de igualdad previstos, 95 omitidos por filtro, 631 ms en Vitest.
- verde pasó los dos cortes, 95 omitidos por filtro, 501 ms.
- guarda omitió las 97 pruebas, incluidas las dos seleccionadas, 164 ms. Sin marca del envoltorio no se usó la URL ficticia.
- archivo pasó las 97 pruebas con Postgres efímero y GIT_DIR=/nonexistent, 4,22 s en Vitest.
- verificar pasó TypeScript, ESLint, cobertura y jscpd. Vitest pasó 2165 pruebas en 88 archivos, 3 omitidas de 2168, 8,11 s. Cobertura de líneas del 99,91 %. jscpd informó de dos duplicaciones y salió con 0. Sin mutantes.
- Ambas comprobaciones de diff terminaron sin incidencias. Sin commit.

Siguiente paso: auditar la prueba y registrar el cierre de la comprobación pendiente de #0156.
