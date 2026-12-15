# F0-CUERPOF · Reserva por envío y diagnóstico de gasto (#0222 y #0223)

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos sobre E y contrastar el cambio mínimo con los controles previos.
- superpowers:verification-before-completion para revisar los resultados del SDK, guarda, Postgres, suite general, inventario de mutación y diffs.

## Bloqueado

Ninguna comprobación pendiente. El primer intento de pnpm trató de reinstalar dependencias y el registro rechazó la conexión. Verifiqué que package.json y pnpm-lock.yaml coincidían con el principal y recuperé node_modules desde allí como en E. El gestor pesado dio EPERM al crear el ticket desde context-mode. Por CLI funcionó la misma cola con su configuración intacta. Las salidas se redirigieron a tmp_codex/salidas/f y se analizaron con context-mode. Un intento de la guarda agotó 280 segundos en cola. La repetición terminó con código 0.

## Cambiado

- src/llm/anthropic.ts aplica maxRetries 0 por petición normal y beta, conserva la APIPromise con asResponse y limita la clase de gasto a Error, DatabaseError de pg y RegistroGastoBloqueado.
- tests/llm/anthropic-cuerpo.test.ts conserva los controles de E, reenvía las opciones del SDK y añade 28 pruebas sin Pg y 12 con Pg para envíos, saldo, liquidación, bloqueo y privacidad.

## Encontrado

- En E el ensayo de transporte con tsx falló 24/24 y pasó 24/24 con la primera corrección. Vitest sobre el proveedor del índice de E falló primero en los 24 casos y luego en los 28 de la selección final. Se observaron dos envíos por reserva, éxito sin saldo, CentinelaPrivado en causa y acceso al constructor. Se repuso la fuente de F sin modificar el índice.
- Al pasar siempre un segundo argumento fallaron dos controles de contrato de provider.test.ts (565 aprobados de 567). La versión final pasa las opciones al cliente que expone maxRetries y a los recursos Messages normal y beta del SDK, incluso inyectados por separado. Mantiene un argumento para adaptadores simples. Un adaptador opaco que esconda tanto los recursos como maxRetries y reintente por su cuenta queda fuera de lo que el proveedor puede controlar. Los clientes delegados probados exponen maxRetries y reenvían las opciones.
- Cliente real con maxRetries 2, fetch simulado, ambas rutas, conexión/429/500 y saldo de uno/dos importes. La conexión retiene 100 o 301 micros. Con un solo importe se deniega el segundo intento. Con dos se liquida el segundo por 2 micros una sola vez. El HTTP explícito libera antes de reservar otra vez, incluso con un solo importe. Se contrastaron orden, saldo disponible, filas retenidas y asientos.
- Error privado, name y constructor hostiles en reserva, liberación, cálculo de iteration.type beta y liquidación. Cero lecturas de accesores, causa y stderr cerrados. Reserva fallida permite volver a intentar. Las otras tres fases retienen el saldo y bloquean. Pasaron los controles previos con DatabaseError auténtico, timeout, agotamiento, fallo de lectura y errores posteriores a asResponse.
- Oráculos finales con GIT_DIR=/nonexistent, 12 envíos, 48 cuerpos, 48 observaciones y 12 fronteras. Guarda sin marca y URL inaccesible, 373 aprobadas y 29 omitidas. Focal con el envoltorio de Postgres temporal en 127.0.0.1:5433 y GIT_DIR=/nonexistent, 571/571. Verificación general, 89 archivos, 2569 aprobadas, 4 omitidas. Cobertura de anthropic.ts, 108/108 sentencias, 22/22 funciones y 74/74 ramas. Los dos clones detectados son ajenos al cambio. Ambos diffs limpios.
- Sin API real, sin gasto, sin cambios de rama, índice ni commit. Solo los dos archivos permitidos tienen cambios de producto o pruebas.

### Mutación

Focal acumulado tmp_codex/focal.json. El instrumentador de la fuente íntegra con los mismos ajustes y la ejecución dryRunOnly concuerdan en 199 mutantes. Cotejo por ruta, posición inicial y final (línea y columna), operador, reemplazo y multiplicidad. Cada tramo contiene exactamente los que comienzan en su intervalo. Los cuatro informes coinciden en fuente y configuración. Faltan 0, sobran 0, incluidos los 43 multilínea.

| Tramo | Total | Multilínea | No compilan | Muertos | Vivos | Tiempo agotado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–90 | 44 | 11 | 26 | 16 | 2 | 0 |
| 91–148 | 58 | 10 | 20 | 35 | 2 | 1 |
| 149–204 | 64 | 10 | 34 | 30 | 0 | 0 |
| 205–244 | 33 | 12 | 15 | 16 | 1 | 1 |
| Total | 199 | 43 | 95 | 97 | 5 | 2 |

97 / (199 − 95) = 93,27 %. Los dos tiempos agotados (líneas 134 y 217) solo cuentan en el denominador. Supervivientes en líneas 35, 36, 105, 140 y 210.

## Órdenes ejecutadas

Entorno común con TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se usó pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true para conservar las dependencias locales. Sin definir ni cambiar variables de la cola.

- Código 0 para ctx_resume, pwd, git status --short, git diff --stat, git diff --numstat, git diff --cached --numstat, mkdir -p tmp_codex/salidas/f, comprobación de ausencia de .env.local y web/.env.local incluidos enlaces, which pnpm timeout, node -v y pnpm -v.
- Código 0 para lecturas y resúmenes con context-mode (ls, wc, grep, head, tail, sed, find, nl, cat, awk, node y python3) de AGENTS.md, docs/README.md, guía local Vitest, skills, reglas, dictamen y resultado E, oráculos, fuentes, pruebas, SDK, pg, herramientas, focal, informes, logs y cobertura. Una llamada de orquestación no llegó a lanzar shell por auxiliar aún sin cargar. Se repitió correctamente.
- Código 0 para cmp package.json y cmp pnpm-lock.yaml con el principal, df -h ., mv node_modules tmp_codex/deps-incompletas-f y timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules . tras la reinstalación fallida.
- Código 0 para las ediciones con python3, preparación con sed y cat de tmp_codex/f.sh, repro-f.cjs, instrumentar-f.mjs y cotejar-f.py, copias temporales del proveedor con cp y git show :src/llm/anthropic.ts para repetir el rojo, restauración de F con cp, copias de los cuatro informes y escritura del recibo.
- Código 0 para timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- true y node herramientas/pesado.mjs estado por CLI. Código 0 para git diff --check y git diff --cached --check, repetidos tras el cotejo.

Registro de órdenes con etiqueta, código de salida, duración y orden. El patrón de -t es un único argumento entre comillas. Los primeros tramos con EPERM corresponden a la versión inicial de 232 líneas y no aportan informes. La medición final empieza en la línea 1 de la versión de 244 líneas.

```text
rojo 1 77s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'reserva por envío|diagnóstico cerrado'
rojo2 1 0s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'reserva por envío|diagnóstico cerrado'
rojo3 1 2s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/repro-f.cjs
verde 0 3s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/repro-f.cjs
tipos 0 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck
eslint 1 2s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint --max-warnings 0 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
eslint2 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint --max-warnings 0 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
envios 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-envios.cjs
cuerpo 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observador 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
frontera 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
guarda 1 0s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts
focal 1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar 1 0s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-78 1 0s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-78 tmp_codex/focal.json
79-136 1 0s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:79-136 tmp_codex/focal.json
137-192 1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:137-192 tmp_codex/focal.json
193-232 1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:193-232 tmp_codex/focal.json
rojo4 1 12s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'reserva por envío|diagnóstico cerrado'
guarda2 124 280s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts
focal2 1 51s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
tipos2 0 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck
eslint3 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint --max-warnings 0 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
tipos3 0 2s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck
eslint4 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint --max-warnings 0 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
tipos4 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck
rojo5 1 123s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'reserva por envío|diagnóstico cerrado'
envios2 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-envios.cjs
cuerpo2 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observador2 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
frontera2 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
guarda3 0 152s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts
focal3 0 107s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar2 0 31s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-90 0 91s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-90 tmp_codex/focal.json
91-148 0 111s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:91-148 tmp_codex/focal.json
149-204 0 80s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:149-204 tmp_codex/focal.json
205-244 0 140s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:205-244 tmp_codex/focal.json
dry 0 51s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
inventario 0 1s timeout -k 8 280 node tmp_codex/instrumentar-f.mjs
cotejo 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-f.py 1-90 91-148 149-204 205-244
```

Siguiente paso: auditar F sobre el índice de E y registrar el cierre de #0222 y #0223.
