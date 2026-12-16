# F4-METADATOS · c1f93bee

## Skills usadas

- superpowers:using-superpowers para seleccionar las aplicables. superpowers:test-driven-development para los rojos y verdes de evaluación, hoja y proveedor. superpowers:verification-before-completion para contrastar archivos, sondas, pruebas y mutación. Cierre del ejecutor según AGENTS.md y la indicación para Codex en cierre-de-sesion. Las dos skills de coordinación excluyen al ejecutor.

## Bloqueado

En context-mode, Docker denegó el acceso a docker.sock. La terminal ordinaria autorizada pudo usar el verificador con su base efímera y la cola compartida intacta. Sin instalación, red, credenciales, mediciones ni proveedor real.

## Cambiado

- src/llm/observacion.ts abre y cierra una celda por llamada y valida la única entrega por identidad.
- tests/llm/observacion.test.ts prueba las dos operaciones, límites, trampas, conflictos, tardíos y solapamiento inverso.
- src/llm/anthropic.ts conserva outTok antes de settle y deposita tras obtener el texto usando la parada ya leída.
- tests/llm/anthropic-cuerpo.test.ts prueba lecturas únicas, mutación a 900, rechazo, errores y datos no atribuibles.
- eval/run.ts cierra en finally, guarda el primer fallo por intento y publica las filas con los contadores durante la proyección.
- tests/eval/run.test.ts concilia JSON desde unknown, verifica orden, reintento, ambigüedad, réplicas, privacidad, histórico y EIO literal.
- tmp_codex/RESULTADO.md registra estas comprobaciones.

## Encontrado

El rojo de la sonda devolvió dos listas ausentes pese a contar un json_ilegible por archivo. El rojo de evaluación cayó en la comprobación de la lista. Tras la ausencia inicial del módulo se comprobó el rojo funcional con interfaz vacía (8 fallos de 24 por ausencia de datos) y el del proveedor (3 de 3). La hoja pasó 24/24 y la focal final 1409/1409 en 5 archivos.

La sonda verde obtiene una fila disponible por archivo, max_tokens con 37 y end_turn con 19. Ambos recorridos coinciden exactamente con el rojo, incluida la asimilación de la promesa.

    system,system,system,identidad,system,reserva,get,envio,micro,then,usage,tokens,settle,stop,system

Los cinco oráculos de gasto salieron con rc 0. Se mantiene la reserva ante uso inválido y no se toma el cargo mutado. No se infieren causas de fallos históricos. Un segundo depósito invalida incluso valores idénticos. Un intento con más de una verificación, sin fallo atribuible o con motivo indeterminado publica solo motivo y estado indeterminado. Para motivos conocidos sin pareja fiable el estado es no_disponible. Las pruebas filtran las parejas propias literales por archivo y cotejan longitud, orden esperado, claves y los tres totales, también al proyectar pendientes y definitivos. El histórico se compara tras validar y retirar los dos campos de diagnóstico.

## Órdenes ejecutadas

Todas las shells con COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR dentro de tmp_codex. Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Salidas en tmp_codex/salidas con el nombre de cada ejecución.

- ctx_resume, git status -sb, git rev-parse HEAD, mkdir -p tmp_codex/salidas, inspección de AGENTS.md, mapa, trampas, tres revisiones, skills, fuentes, pruebas, SDK, herramientas y recibos mediante grep, head, sed, wc, find y Python, rc 0. pjm search F4-METADATOS desde el principal sin coincidencias. Una consulta inicial con sintaxis Bash en sh dio rc 2, corregida con Bash. Búsquedas sin coincidencias rc 1.
- Ediciones por Python y heredoc rc 0. git diff --check y git diff --cached --check rc 0.
- node --input-type=module por stdin con Instrumenter 10.1.1 local, primer intento sin ignorers rc 1, corregido con ignorers y excludedMutations vacíos rc 0. Inventario íntegro antes de acotar. Python por stdin para cortes y cobertura rc 0.

~~~text
base rc=1 1s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm sin-usar
rojo rc=1 1s | timeout -k 8 280 node --import tsx tmp_codex/mesa/redactor/metadatos-rojo.cjs
rojo-eval rc=1 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'solo concilia'
rojo-eval-cli rc=1 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'solo concilia'
rojo-hoja rc=1 2s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts
rojo-hoja-datos rc=1 2s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts
verde-hoja rc=0 2s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts
rojo-proveedor rc=1 2s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'observa el cargo'
verde rc=0 0s | timeout -k 8 280 node --import tsx tmp_codex/mesa/redactor/metadatos-rojo.cjs
cache-calculo rc=0 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/cache-calculo.cjs
cache-regla rc=0 0s | timeout -k 8 280 sh tmp_codex/mesa/coordinador/cache-regla.sh
cachePropio rc=0 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/cachePropio.cjs
cache-0279 rc=0 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/redactor/cache-0279.cjs
cache-saldo-0279 rc=0 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/redactor/cache-saldo-0279.cjs
knip rc=1 1s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm sin-usar
focal1 rc=0 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/eval/run.test.ts
general1 rc=0 53s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
focal rc=0 41s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/eval/run.test.ts
knip-final rc=1 1s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm sin-usar
general rc=0 46s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
o rc=0 117s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/observacion.ts
a1-104 rc=0 154s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-104
a105-214 rc=0 168s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:105-214
a215-275 rc=0 155s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:215-275
a276-297 rc=0 91s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:276-297
a298-353 rc=0 97s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:298-353
a354-401 rc=0 140s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:354-401
r1-263 rc=0 107s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:1-263
r264-460 rc=0 115s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:264-460
r461-650 rc=0 136s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:461-650
~~~

### Verificación

General final rc 0. Typecheck, lint, cobertura y duplicados pasan. Vitest 3598 pruebas verdes y 4 omitidas de 3602 en 93 archivos. Cobertura global de líneas 4290/4293 (99,93 %), sentencias 5140/5155 (99,70 %), ramas 2942/2977 (98,82 %), funciones 1146/1150 (99,65 %). Knip rc 1 tanto en base como al terminar. cmp de base.txt y knip-final.txt rc 0, sin incidencias nuevas.

### Mutación

Se exige coincidencia byte a byte de fuente y multiconjunto de inicio y fin con columnas, operador y reemplazo. Se conservan duplicados. Se excluye CompileError del denominador y solo se cuentan en el numerador Killed con evidencia ajena al tiempo agotado.

#### src/llm/observacion.ts

SHA-256 de fuente 6c8c77768c18409d8eeb6093405f00abefcbf6bf93e509f871b52b2db3d105ed. Inventario o-inventario.json con 62 mutantes, SHA-256 e84a442928174fac349045aa24b77494b25f8b42f26f07a2c22563f96278315d.

- o. 62 total, 27 CompileError, 35 Killed, 0 de ellos descontados, 0 Timeout, 0 vivos, 0 sin cobertura. Neto 35/35 = 100.00 %. SHA-256 8670e0303360483909589d5e1b9f650e1eb14cedb9b6c0e2926877367ede137e.

Conciliados 62/62 por posición, operador, reemplazo y multiplicidad. 62 total, 27 CompileError, 35 Killed, 0 de ellos descontados, 0 Timeout, 0 vivos, 0 sin cobertura. Neto 35/35 = 100.00 %.

#### src/llm/anthropic.ts

SHA-256 de fuente 7f6858a9dee2e22a50b427483a6f704a4bfa297082acea94c499ff8ac758f57b. Inventario a-inventario.json con 404 mutantes, SHA-256 f1462e53ac059cf4a5f65ee3c8a97f28e69379cde8388d491fdc7ee8b8e190bd.

- a1-104. 50 total, 36 CompileError, 13 Killed, 0 de ellos descontados, 0 Timeout, 1 vivos, 0 sin cobertura. Neto 13/14 = 92.86 %. SHA-256 fc9048c7abecadbc6ed6fd1ea0296011c4a16327a3cf5fd480c90916b49c9aa4.
- a105-214. 128 total, 60 CompileError, 64 Killed, 3 de ellos descontados, 0 Timeout, 4 vivos, 0 sin cobertura. Neto 61/68 = 89.71 %. SHA-256 8d4eb499eaa73b4d04f1803c8daff548e4a57f6dde23348c91f1df101ddbada8.
- a215-275. 76 total, 35 CompileError, 39 Killed, 0 de ellos descontados, 0 Timeout, 2 vivos, 0 sin cobertura. Neto 39/41 = 95.12 %. SHA-256 713e18a80835cdff79656b812cc97a81327c3478456e464315644c96f20ddff7.
- a276-297. 43 total, 16 CompileError, 27 Killed, 0 de ellos descontados, 0 Timeout, 0 vivos, 0 sin cobertura. Neto 27/27 = 100.00 %. SHA-256 997854549b1dde867f7d6bd2baf3d8cc66ca075b1a7e78214192f0913a5bbb7d.
- a298-353. 59 total, 27 CompileError, 31 Killed, 0 de ellos descontados, 0 Timeout, 1 vivos, 0 sin cobertura. Neto 31/32 = 96.88 %. SHA-256 f5c324edbf6977c3dbdef90e098e8c63f6ace5f20f3e1e084603785ee16c3afe.
- a354-401. 48 total, 25 CompileError, 21 Killed, 0 de ellos descontados, 1 Timeout, 1 vivos, 0 sin cobertura. Neto 21/23 = 91.30 %. SHA-256 c15521ec24b3c151d1655fca537b1b4a07e63cb06827ea9b542d159ac9bb5266.

Conciliados 404/404 por posición, operador, reemplazo y multiplicidad. 404 total, 199 CompileError, 195 Killed, 3 de ellos descontados, 1 Timeout, 9 vivos, 0 sin cobertura. Neto 192/205 = 93.66 %.

#### eval/run.ts

SHA-256 de fuente 17ae1aba685036b022cea9d6108635a90f5ae6b0b84648f5d35823fd7fd6c62a. Inventario r-inventario.json con 1185 mutantes, SHA-256 5e58265835907910795d371cc80dc4ace00051f34863bd26d126e88891d77ad8.

- r1-263. 276 total, 95 CompileError, 170 Killed, 0 de ellos descontados, 0 Timeout, 9 vivos, 2 sin cobertura. Neto 170/181 = 93.92 %. SHA-256 b0acbf102879e24333f12349d41d4da1ecc925072211c52cb307aa81f0a0db47.
- r264-460. 280 total, 103 CompileError, 151 Killed, 5 de ellos descontados, 9 Timeout, 15 vivos, 2 sin cobertura. Neto 146/177 = 82.49 %. SHA-256 af89d5f10b33469edf359934e339bfbb589d30b2e10ac8327d60b4d7347a0ae1.
- r461-650. 277 total, 116 CompileError, 143 Killed, 0 de ellos descontados, 13 Timeout, 5 vivos, 0 sin cobertura. Neto 143/161 = 88.82 %. SHA-256 e2c0aac2a89d403b9278afad070d37d34c479133459fbe42f3ac602bac183463.

Conciliados 833/1185 por posición, operador, reemplazo y multiplicidad. 833 total, 314 CompileError, 464 Killed, 5 de ellos descontados, 22 Timeout, 29 vivos, 4 sin cobertura. Neto 459/519 = 88.44 %.

### SHA-256 de pruebas y de la comparación de Knip

- tests/llm/observacion.test.ts 11ef9e0324a7d9376a0784e447113589f9ade49a205d7cd1b5d5908c6568acbb
- tests/llm/anthropic-cuerpo.test.ts 1a7aa76eaa98dd72ab6932f1a37ff043e9539059b766eb9ef1aa289f89b0505e
- tests/eval/run.test.ts dd393fada3e64db738006c5aefa42a66a531415b1603c5f7421478293ec2396e
- tmp_codex/salidas/base.txt db3bf558be4276aaa50cbecbfcc3843a3aa185c730b762e4b991dba0fbb5149d
- tmp_codex/salidas/knip-final.txt db3bf558be4276aaa50cbecbfcc3843a3aa185c730b762e4b991dba0fbb5149d

Siguiente paso: completar la mutación por tramos y cotejar los multiconjuntos.
