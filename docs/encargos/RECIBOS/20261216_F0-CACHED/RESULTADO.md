# F0-CACHED · #0279 · Reparación 221806

## Skills usadas

- superpowers:test-driven-development para comprobar el rojo de las tres rutas sobre C, hacer el cambio en charge y comprobar el verde.
- superpowers:verification-before-completion para revisar salidas, códigos, huellas e inventario de mutación.
- Revisé la aplicabilidad de encargo-codex. Su cabecera la reserva al coordinador y excluye al ejecutor. No lancé encargos ni integración.

## Bloqueado

Sin bloqueo pendiente.

## Cambiado

- src/llm/anthropic.ts incorpora C y devuelve a charge el total histórico con cero por defecto. Tras la suma, la selección de precios y ambos eurCost, aísla el acceso y la validación del desglose usando ese total. El catch lanza Error sin causa antes de devolver cada cargo.
- tests/llm/anthropic-cuerpo.test.ts incorpora C y añade 15 casos con tarifas independientes, traza del último precio y desglose de cada cargo, control de saldo retenido y liquidación exacta.
- tmp_codex/RESULTADO.md registra ejecución y cotejo. Los artefactos temporales quedan en tmp_codex/salidas y la configuración focal en tmp_codex/focal.json.

## Encontrado

- Base 7cc424c367bb9ae99a1a08b168be0b1349db6d98. El diff de C coincide con el SHA-256 indicado y la copia del recibo. git apply --check pasó. Aplicado solo a los dos archivos permitidos produjo 56232b1e5b1183e3b811eb23660b22a521224fba7d699ef701c1a172ce7145be y 458f9badf058093ea3a8a93140bf18519122b9ca39098a338b1a7f5d416903a5 respectivamente, iguales al cierre de C. provider.test.ts conserva la huella de C y ambas expectativas de G. Sin relanzar C.
- La fila D34 local recoge la prioridad de medición. Apliqué la ampliación descrita en el encargo y la revisión de C por cada cargo. Los fallos reproducidos proceden de dobles sintéticos. No se ha comprobado tráfico real.
- Rojo en C, 15 fallos del filtro. Las seis sumas inseguras leían el desglose y en las tres últimas tarifas este se adelantaba al precio. En principal ocultaba DatabaseError. También fallaban las seis trazas de control con cálculo válido. Verde tras el cambio, 15/15, 990 fuera del filtro. El primer intento desde context-mode falló por EPERM en la cola. Usé la terminal ordinaria con la cola heredada, sin redefinir sus variables. El primer verificador marcó complejidad 12/10 en la prueba. Moví al describe las constantes que solo dependen de la ruta y repetí focal y verificación.
- El fallo de cacheWrite se activa al responder y se desactiva al capturar el primer rechazo. En principal se conserva DatabaseError y en asesor Error. Las dos llamadas de cada fallo comprueban gasto, mensaje acotado y RegistroGastoBloqueado con una reserva, un envío y cero liquidaciones o liberaciones. El éxito liquida 2 microeuros por cargo. Se mantienen los controles de C de prefijos, errores opacos, settle, SDK sintético y fases.
- cache-calculo confirmó 0 lecturas en los seis desbordamientos y 1 en los tres controles. cache-regla confirmó DatabaseError para input y Error para el desglose, seguidos de bloqueo. regla-estado dio 42 controles. Sondas de saldo de #0279 con [15,1415] solo al conciliar el total de 1400 de cinco minutos. Los casos con cero, null, ausente o una hora positiva retienen la reserva.
- Dependencias ya instaladas. Ambos node_modules/.modules.yaml acreditan /Users/fonsi/Library/pnpm/store/v11. Sin instalación, red externa, API real, credenciales ni gasto. Postgres solo mediante el verificador con base temporal propia en Docker 127.0.0.1:5433. Sin pruebas nuevas que abran Pg.
- Focal acumulado final con GIT_DIR=/nonexistent, 3 archivos y 1220/1220 pruebas, 40,08 s en Vitest. pnpm verificar --sin-mutantes terminó con rc 0. Pasaron 92 archivos y 3562 pruebas, con 4 omitidas sin identificar en el resumen. Cobertura global de sentencias 99,7 %, ramas 98,81 %, funciones 99,64 % y líneas 99,92 %. El detector informó de 2 clones fuera del alcance, en cache/migrate con indice/cargar y salida/autorizaciones con salida/conciliacion.

### Mutación de src/llm/anthropic.ts

Configuración de N sin cambios en el repositorio. Instrumenter 10.1.1 íntegro, 403 mutantes con 74 multilínea. Los cortes van de 1 a 395 sin huecos y sin mutantes que los crucen. Se cotejan bytes de la fuente y multiconjuntos por ruta, línea y columna en ambos extremos, operador y reemplazo. El inventario empieza en cero, el informe en uno. El denominador excluye solo CompileError. Timeout de Stryker permanece en el denominador, al igual que los Killed debidos exclusivamente al tiempo de Vitest.

| Tramo | Total | Multilínea | CompileError | Killed | Descuento Vitest | Sin motivo | Timeout | Vivos | Sin cobertura | SHA-256 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1-103 | 50 | 13 | 36 | 12 | 0 | 0 | 0 | 2 | 0 | 3e421b8bf0b209696c5d68769080ddc76460a8cd0348c9258b8134b216d3fbde |
| 104-213 | 128 | 25 | 60 | 64 | 3 | 3 | 0 | 4 | 0 | 9a126a0587433c1294192a2c9d47ebd4b4ebb1beac71cb2e2c1b86224342b463 |
| 214-274 | 76 | 8 | 35 | 39 | 0 | 0 | 0 | 2 | 0 | 434092b776f2dac2a9e0d0dcca9330c3d24ccb98d48e3924ea8108a4a4fb3eb7 |
| 275-296 | 43 | 4 | 16 | 27 | 0 | 0 | 0 | 0 | 0 | 21bc51c86468a7f16e21ac0cb69e0966ef48eae8b2040bd988e07e482d164ff3 |
| 297-350 | 59 | 11 | 24 | 34 | 0 | 0 | 0 | 1 | 0 | a123d5bceee6ca18e8ab09cd453f43bc4faa4b1d22b2bd2365950764ff499b49 |
| 351-395 | 47 | 13 | 25 | 20 | 0 | 0 | 1 | 1 | 0 | 647601c4e06d9172102bde0a4b05f1fa3402c250fd22809d199893b840d85652 |

Cotejados 403/403 mutantes, 74 multilínea. Neto 193/207 (93.24 %). Descontando además los sin motivo explícito, 190/207 (91.79 %).
Los seis tramos terminaron con rc 0. De 403 mutantes, 196 fueron CompileError, 196 Killed, 10 Survived y 1 Timeout de Stryker (351-395, id 34, línea 371). Desconté los ids 10, 13 y 108 del tramo 104-213, cada uno con un único fallo de Vitest por 5000 ms. Los ids 94, 96 y 100 del mismo tramo figuran como Killed por la prueba 435, sin motivo explícito, con duraciones de 909 a 1052 ms. El resultado supera el 85 % incluso si se descuentan también los tres. Sobreviven mutantes en las líneas 37, 38, 114, 162, 170, 196, 217, 230, 303 y 364. Ninguno en charge. La huella del diff y las de la fuente, las pruebas, el inventario y los auxiliares coinciden antes y después de los seis tramos. El verificador no informó de errores de limpieza. git diff --check y git diff --cached --check dieron rc 0. Sin commit.

### Huellas SHA-256

La última entrada corresponde a git diff.

```text
7dfa770be8301a9909ba7d384f6a4ac8cc67c6916bee1603aaf514e85be2ea57  src/llm/anthropic.ts
eb049328aacce70f501f94c7d70050eb69205dba8316da47ee8b8f9f45859d47  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
8ed3641cb90cee5cf05009a8b635fc6666bceca7e1d67afbeecf02af2576d61b  tmp_codex/salidas/inventario.json
3db86e1195ccdcce448b5e30614f90045d3381d714c9f129f279a35195d2e4f7  tmp_codex/salidas/cotejo.txt
1f7fbea2a6303391bb9054595340afb425a6bfd3fa196b2d06af41c4943c0ed2  tmp_codex/antecedente-C/codex.diff
898d076e9fa4b0018cb0d92b3c8675d495dc7e4b9c82fc3a436d632f1f457883  tmp_codex/antecedente-C/REVISION.md
6e405f6046ea890a1204baa2b8ca193bbe75e93b62b03a3b6fc269109915c115  tmp_codex/antecedente-C/RESULTADO.md
eac48c6ab239bde9f94719116e4508b266ddd19d1f7efbba74fd939837501542  tmp_codex/antecedente-C/cachePropio.cjs
8d33c01c2126fec333296d45e78e6171904480999665dc7f6855113e592083d4  tmp_codex/antecedente-C/sonda204013.cjs
a70e0b1a8eab09023f19e64a61f50b149a41865c95d25c33b362d529279b7a5d  tmp_codex/antecedente-C/sondaCache.cjs
7e50ea903ffc727296e64001b6a648b6f79cb841dd55619e58546b866d47baef  tmp_codex/antecedente-C/sondaj.cjs
a5eb6c9fed5029fa27dbce3a78eda77549ce9ff597a416157178cada2cbab356  tmp_codex/mesa/coordinador/cache-calculo.cjs
e35ce063d8780f596148e58935e588449d39599c6e9247c065e3da7af0650065  tmp_codex/mesa/coordinador/cache-regla.cjs
208d40e7a81e574265b3dbc8934996946efa9fc802219585fd44e0828e82a4b7  tmp_codex/mesa/coordinador/cache-regla.sh
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
a3326d1a37ad7e9ef7fc6f4a3a2767a8d6359ae1f3f5b9bdff217c337ceaa041  tmp_codex/mesa/redactor/cache-0279.cjs
37f5e5ef31b8f50a20a514bcb1b0c75eec5d7f6a394672b00cb7f0a2a21de180  tmp_codex/mesa/redactor/cache-saldo-0279.cjs
41768602a8db15ff9f5bc469e91258391cea23dfeffcfb5b945b3e99a7f623bb  -
```

## Órdenes ejecutadas

En cada shell, export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y export TMPDIR="$PWD/tmp_codex". Salidas resumidas con context-mode. Tiempos de las órdenes en segundos de reloj, resolución de un segundo. Las consultas y ediciones breves se agrupan por paso.

```text
Paso | rc | duración | orden
preparación | 0 | <1s | git status --short --branch, git rev-parse HEAD, mkdir -p tmp_codex/salidas, comprobación de ausencia de .env.local
lecturas | 0 | <1s | grep, sed, wc y consultas de AGENTS.md, docs/README.md, D34, trampas-encargos, revisión y resultado N, skill TDD, guía Vitest, C y sus sondas, package.json, stryker.config.json y fuentes
almacén | 0 | <1s | node -v, pnpm -v, pnpm store path y consulta de storeDir en ambos proyectos
identidad | 0 | <1s | sha256sum tmp_codex/antecedente-C/codex.diff docs/encargos/RECIBOS/20261216_F0-CACHEC/codex.diff
compatibilidad | 0 | <1s | git apply --stat tmp_codex/antecedente-C/codex.diff, git apply --check tmp_codex/antecedente-C/codex.diff
acumulado | 0 | <1s | git apply --include=src/llm/anthropic.ts --include=tests/llm/anthropic-cuerpo.test.ts tmp_codex/antecedente-C/codex.diff
control C | 0 | <1s | sha256sum src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts
ediciones | 0 | <1s cada una | apply_patch para pruebas, charge y simplificación de pruebas
rojo | 1 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'orden del cálculo'
rojo-terminal | 1 | 3s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'orden del cálculo'
verde | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'orden del cálculo'
entorno | 0 | 0s | test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
estado | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
calculo | 0 | 1s | timeout -k 8 280 node --import tsx tmp_codex/mesa/coordinador/cache-calculo.cjs
regla | 0 | 0s | sh tmp_codex/mesa/coordinador/cache-regla.sh
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | 0 | 0s | timeout -k 8 280 node --input-type=module -e 'import fs from "node:fs"; import { Instrumenter } from "./node_modules/.pnpm/@stryker-mutator+instrumenter@10.1.1/node_modules/@stryker-mutator/instrumenter/dist/src/index.js"; const name="src/llm/anthropic.ts",content=fs.readFileSync(name,"utf8"); const {mutants}=await new Instrumenter({debug(){},info(){},warn:console.warn,isDebugEnabled(){return false}}).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[],plugins:[]}); fs.writeFileSync("tmp_codex/salidas/inventario.json",JSON.stringify(mutants)); console.log(mutants.length,JSON.stringify(mutants[0]).slice(0,320));'
cachePropio | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-C/cachePropio.cjs
sonda204013 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-C/sonda204013.cjs
sondaCache | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-C/sondaCache.cjs
sondaj | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-C/sondaj.cjs
cache-0279 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
cache-saldo-0279 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
focal | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
ver | 1 | 8s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff | 0 | 0s | git diff --check
indice | 0 | 0s | git diff --cached --check
huellas | 0 | 1s | sha256sum src/llm/anthropic.ts tests/llm/{anthropic-cuerpo,provider,reserva}.test.ts tmp_codex/focal.json tmp_codex/salidas/inventario.json tmp_codex/antecedente-C/{codex.diff,REVISION.md,RESULTADO.md,*.cjs} tmp_codex/mesa/*/* && git diff | sha256sum
focal-final | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
huellas-final | 0 | 0s | sha256sum src/llm/anthropic.ts tests/llm/{anthropic-cuerpo,provider,reserva}.test.ts tmp_codex/focal.json tmp_codex/salidas/{inventario.json,cotejo.txt} tmp_codex/antecedente-C/{codex.diff,REVISION.md,RESULTADO.md,*.cjs} tmp_codex/mesa/*/* && git diff | sha256sum
ver-final | 0 | 133s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-103 | 0 | 128s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-103 tmp_codex/focal.json
copia-1-103 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/1-103.json
cotejo-1-103 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103
104-213 | 0 | 159s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:104-213 tmp_codex/focal.json
copia-104-213 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/104-213.json
cotejo-104-213 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213
214-274 | 0 | 132s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:214-274 tmp_codex/focal.json
copia-214-274 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/214-274.json
cotejo-214-274 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-274
275-296 | 0 | 86s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:275-296 tmp_codex/focal.json
copia-275-296 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/275-296.json
cotejo-275-296 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-274 275-296
297-350 | 0 | 89s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:297-350 tmp_codex/focal.json
copia-297-350 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/297-350.json
cotejo-297-350 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-274 275-296 297-350
351-395 | 0 | 129s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:351-395 tmp_codex/focal.json
copia-351-395 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/351-395.json
cotejo-351-395 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-274 275-296 297-350 351-395
diff-final | 0 | 1s | git diff --check
indice-final | 0 | 0s | git diff --cached --check
estado-final | 0 | 0s | git status --short
integridad | 0 | 1s | sha256sum src/llm/anthropic.ts tests/llm/{anthropic-cuerpo,provider,reserva}.test.ts tmp_codex/focal.json tmp_codex/salidas/{inventario.json,cotejo.txt} tmp_codex/antecedente-C/{codex.diff,REVISION.md,RESULTADO.md,*.cjs} tmp_codex/mesa/*/* && git diff | sha256sum
comparar | 0 | 0s | cmp tmp_codex/salidas/huellas-final.txt tmp_codex/salidas/integridad.txt
```

Siguiente paso: Coordinación puede auditar el diff y los informes antes de integrar.
