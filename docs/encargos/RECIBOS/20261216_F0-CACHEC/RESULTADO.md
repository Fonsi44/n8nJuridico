# F0-CACHEC · #0279 · 16/12/2026

## Skills usadas

- superpowers:test-driven-development para reproducir la regresión de B antes de la reparación y refactorizar en verde.
- superpowers:verification-before-completion para verificar de nuevo la fuente final, los oráculos, el inventario y los informes.
- Consulté la aplicabilidad de encargo-codex. Se reserva al coordinador. Leí AGENTS.md, docs/README.md, D34, trampas-encargos, la revisión de N, el recibo y la devolución de B.

## Bloqueado

Sin bloqueo activo. Verificación terminada.

## Cambiado

- src/llm/anthropic.ts conserva B y restaura la excepción original en el cálculo principal. Solo el acceso a cache_creation y su validación quedan dentro del catch que lanza un Error local sin causa.
- tests/llm/anthropic-cuerpo.test.ts conserva B y añade 59 casos con trazas de lectura, clase, mensaje, log, saldo retenido y segundo intento en el mismo almacén.
- tmp_codex/RESULTADO.md registra las comprobaciones. La configuración focal, los registros e informes temporales quedan en tmp_codex.

## Encontrado

Partí de 1b5836f892a04cbdf08846a0e1d200369225306e. El diff de B, su resultado y su revisión coinciden byte a byte con los del principal. El parche aplica únicamente en las dos rutas autorizadas. SHA-256 tras aplicarlo, iguales al recibo de B

```
b100cf24a5814f515eb88192781ba87d45dd83c7eedaf35b7ef5431657b95d68  src/llm/anthropic.ts
9f6c52edc7fb9c559392cb5a6950a4b01c9611490345be49ae97361333cfe058  tests/llm/anthropic-cuerpo.test.ts
```

El primer acceso a Docker desde context-mode falló por permisos. Repetí desde la terminal autorizada con el mismo gestor y la cola compartida, sin redefinir N8N_PESADO_DIR, N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS. Todos los usos de Postgres se delegaron al verificador con su base temporal en 127.0.0.1:5433 y su limpieza. Se usaron las dependencias presentes, con el mismo storeDir v11 que el principal. Sin instalación, red externa, API real, credenciales de proveedor ni gasto.

- Rojo sobre B con los tests nuevos. Fallaron exactamente 10 casos de los 59, los cinco accesos históricos en normal y beta devolvían Error en vez de DatabaseError. Verde tras acotar la captura, 59/59. En ambas selecciones se filtraron 931 pruebas. Se conservan las pruebas de settle síncrono y rechazado, las dos expectativas de G en provider.test.ts y el tratamiento de iterations.
- El lint inicial detectó complejidad 11 sobre 10. Extraje validateCacheCreation y repetí las comprobaciones. Los dos descriptores se capturan antes de los accesores. El total histórico se lee y valida una sola vez fuera del aislamiento. DatabaseError conserva el diagnóstico previo y por sí solo no acredita una incidencia de Postgres.
- cache-regla da DatabaseError y luego RegistroGastoBloqueado en input, Error y luego RegistroGastoBloqueado en el desglose. En ambos casos hubo una reserva, un envío y cero liquidaciones o liberaciones. La sonda de saldo permite [15,1415] solo con el total conciliado de 1400 y cero de una hora. En ese caso el saldo impide el segundo envío. Las nueve sondas dieron resultados idénticos antes y después de extraer el validador. Pasaron 42 controles de estado y fase. El delegado hizo dos envíos, dos reservas y una liquidación en cada modo.
- Focal inicial 1205/1205. Focal final 1205/1205, sin omisiones. Verificación general final con 92 archivos, 3547 aprobadas y 4 omitidas de 3551, cobertura global de líneas 99,92 %. Sin Stryker global.

### Huellas SHA-256

```
c395a7eb4a65e17bba3e4a6740cad024a5477dbe2d10cf34ddadfcb85ea08db0  tmp_codex/antecedente-B/F0-CACHEB.d32.md
f4715fcfd16f1e1e1b04611cc048211468a1252c628ea5a1bb34f103bbc4d663  tmp_codex/antecedente-B/RESULTADO.md
6ad8dab74942a1686b83f29f46bd4be9cb8032645599c550e330b6276fc3e7ef  tmp_codex/antecedente-B/REVISION.md
eac48c6ab239bde9f94719116e4508b266ddd19d1f7efbba74fd939837501542  tmp_codex/antecedente-B/cachePropio.cjs
cb181721c5694117d208f28aab08e58bcac1a424bca6ba30f6c528ccdd621f31  tmp_codex/antecedente-B/codex.diff
8d33c01c2126fec333296d45e78e6171904480999665dc7f6855113e592083d4  tmp_codex/antecedente-B/sonda204013.cjs
a70e0b1a8eab09023f19e64a61f50b149a41865c95d25c33b362d529279b7a5d  tmp_codex/antecedente-B/sondaCache.cjs
7e50ea903ffc727296e64001b6a648b6f79cb841dd55619e58546b866d47baef  tmp_codex/antecedente-B/sondaj.cjs
e35ce063d8780f596148e58935e588449d39599c6e9247c065e3da7af0650065  tmp_codex/mesa/coordinador/cache-regla.cjs
208d40e7a81e574265b3dbc8934996946efa9fc802219585fd44e0828e82a4b7  tmp_codex/mesa/coordinador/cache-regla.sh
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
a3326d1a37ad7e9ef7fc6f4a3a2767a8d6359ae1f3f5b9bdff217c337ceaa041  tmp_codex/mesa/redactor/cache-0279.cjs
37f5e5ef31b8f50a20a514bcb1b0c75eec5d7f6a394672b00cb7f0a2a21de180  tmp_codex/mesa/redactor/cache-saldo-0279.cjs
56232b1e5b1183e3b811eb23660b22a521224fba7d699ef701c1a172ce7145be  src/llm/anthropic.ts
458f9badf058093ea3a8a93140bf18519122b9ca39098a338b1a7f5d416903a5  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
323c708717bc57612f0db7ea7a778ebc1577b37758b53cae1ab4f96c17120cbf  tmp_codex/salidas/inventario.json
1f7fbea2a6303391bb9054595340afb425a6bfd3fa196b2d06af41c4943c0ed2  git diff
```

### Mutación de src/llm/anthropic.ts

Focal de N con las tres suites. Instrumenter 10.1.1 íntegro, mutate=true, 404 mutantes, 75 multilínea. Los seis cortes respetan las funciones, incluidos blockSpend y tokenCount. Ningún mutante cruza un corte. Se conserva el informe de cada tramo en tmp_codex/salidas.

Se comparan los bytes de la fuente y el multiconjunto de ruta, posiciones inicial y final, operador y reemplazo. Se suma uno a líneas y columnas del inventario en ambos extremos. Se excluyen del denominador solo los CompileError. Los Timeout y las muertes debidas solo al tiempo de Vitest permanecen en el denominador.

| Tramo | Total | Multilínea | CompileError | Killed | Descuento Vitest | Timeout | Survived | Neto | SHA-256 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Tramo 1-103 | 50 | 13 | 36 | 12 | 0 | 0 | 2 | 12/14 | d33ffbf950aaa163216f06cee73ff9203624d14673b558a0dd13e524ca384dd5 |
| Tramo 104-213 | 128 | 25 | 60 | 64 | 3 | 0 | 4 | 61/68 | f8e818e4d4b69ceec02fd37500352bd9f068d3cad4846ab7221dbfbce8428464 |
| Tramo 214-279 | 77 | 9 | 36 | 39 | 0 | 0 | 2 | 39/41 | ecbd3cd1f3f3f877a1fedadda00df6a74d55b5bca7177425f0007e58e7932472 |
| Tramo 280-301 | 43 | 4 | 16 | 27 | 0 | 0 | 0 | 27/27 | f2c1a8492b76e8443c4c6b8c56c9b91c8f6e19e72c368713d4e846463ea6d52c |
| Tramo 302-355 | 59 | 11 | 24 | 34 | 0 | 0 | 1 | 34/35 | 9440106e7dfbfb234a446c2f3204e7acd6cf71825365983c34a61823616aca9e |
| Tramo 356-400 | 47 | 13 | 25 | 20 | 0 | 1 | 1 | 20/22 | 32a1cca8c40386840e9e38327155dfdaf9f3dd6b906fda4a8c676c66f9facff1 |

- Detalle 1-103 — Survived 1@L38, Survived 0@L37.
- Detalle 104-213 — tiempo Vitest 10@L114, tiempo Vitest 13@L116, Survived 50@L162, Survived 63@L170, sin motivo 94@L193, sin motivo 96@L193, sin motivo 100@L193, tiempo Vitest 108@L197, Survived 11@L114, Survived 105@L196.
- Detalle 214-279 — Survived 13@L217, Survived 40@L230.
- Detalle 302-355 — Survived 3@L308.
- Detalle 356-400 — Timeout 34@L376, Survived 25@L369.

Acumulado de 404/404 mutantes cotejados, 75 multilínea, 197 CompileError, 196 Killed, 10 Survived y 1 Timeout de Stryker. Descuento por tiempo de Vitest de 3. Neto 193/207 (93,24 %). Si también se excluyeran del numerador los 3 sin motivo expreso, quedaría 190/207 (91,79 %).
Coincidencia íntegra de fuente y multiconjunto. Se supera el umbral del 85 % por fuente.

Los tres descuentos tienen un único fallo de Vitest por tiempo de 5000 ms cada uno. Los otros tres Killed sin motivo indican la prueba 420 y duraciones de 928 a 1003 ms. El Timeout de Stryker se debió al límite de ejecuciones (235901/235900). Entre los supervivientes están el argumento añadido a Reflect.apply (L217) y la resta en lugar de la suma (L230). La hora positiva siempre se rechaza, de modo que para las entradas admitidas sumar o restar cero da el mismo resultado. Ambos permanecen en el denominador.

El verificador terminó sin avisos de error al borrar las bases temporales. Las cuatro omisiones generales no se identifican individualmente en la salida resumida del verificador. La suite focal se ejecutó completa. Las huellas del diff, fuente, pruebas, configuración e inventario se mantuvieron durante los seis tramos. Ambos controles de diff terminaron limpios. Solo hay cambios de Git en las dos rutas autorizadas. Sin commit.

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". P designa el principal. Antes de ejecutar se comprobó la ausencia de .env.local y web/.env.local, incluidos enlaces. Las salidas se guardaron en tmp_codex/salidas por nombre de ejecución. Duraciones en segundos enteros.

```text
nombre | rc | tiempo | orden
inicio | 0 | <1s | git status -sb && git rev-parse HEAD
entorno | 0 | <1s | test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local
memoria | 0 | <1s | (cd "$P" && pjm precheck src/llm/anthropic.ts)
dependencias | 0 | <1s | grep storeDir node_modules/.modules.yaml "$P/node_modules/.modules.yaml"
identidad | 0 | 0s | shasum -a 256 tmp_codex/antecedente-B/* tmp_codex/mesa/*/*
compat | 0 | 0s | git apply --check tmp_codex/antecedente-B/codex.diff
baseB | 0 | 0s | git apply tmp_codex/antecedente-B/codex.diff
rojo | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t "diagnóstico del consumo"
rojo-terminal | 1 | 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t "diagnóstico del consumo"
verde | 0 | 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t "diagnóstico del consumo"
regla | 0 | 0s | timeout -k 8 280 sh tmp_codex/mesa/coordinador/cache-regla.sh
estado | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
huellas | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tmp_codex/focal.json
inventario | 0 | 0s | timeout -k 8 280 node --input-type=module -e 'import fs from "node:fs"; import { Instrumenter } from "./node_modules/.pnpm/@stryker-mutator+instrumenter@10.1.1/node_modules/@stryker-mutator/instrumenter/dist/src/index.js"; const name="src/llm/anthropic.ts",content=fs.readFileSync(name,"utf8"); const {mutants}=await new Instrumenter({debug(){},info(){},warn:console.warn,isDebugEnabled(){return false}}).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[],plugins:[]}); fs.writeFileSync("tmp_codex/salidas/inventario.json",JSON.stringify(mutants)); console.log(mutants.length,JSON.stringify(mutants[0]).slice(0,320));'
cachePropio | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/cachePropio.cjs
sonda204013 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sonda204013.cjs
sondaCache | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sondaCache.cjs
sondaj | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sondaj.cjs
cache-0279 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
cache-saldo-0279 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
focal | 0 | 41s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
general | 1 | 8s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
inventario-final | 0 | 0s | timeout -k 8 280 node --input-type=module -e 'import fs from "node:fs"; import { Instrumenter } from "./node_modules/.pnpm/@stryker-mutator+instrumenter@10.1.1/node_modules/@stryker-mutator/instrumenter/dist/src/index.js"; const name="src/llm/anthropic.ts",content=fs.readFileSync(name,"utf8"); const {mutants}=await new Instrumenter({debug(){},info(){},warn:console.warn,isDebugEnabled(){return false}}).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[],plugins:[]}); fs.writeFileSync("tmp_codex/salidas/inventario.json",JSON.stringify(mutants)); console.log(mutants.length,JSON.stringify(mutants[0]).slice(0,320));'
huellas-final | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tmp_codex/focal.json tmp_codex/salidas/inventario.json
diff | 0 | 1s | git diff --check
indice | 0 | 0s | git diff --cached --check
regla-final | 0 | 1s | timeout -k 8 280 sh tmp_codex/mesa/coordinador/cache-regla.sh
estado-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado-final | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
cachePropio-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/cachePropio.cjs
sonda204013-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sonda204013.cjs
sondaCache-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sondaCache.cjs
sondaj-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/antecedente-B/sondaj.cjs
cache-0279-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
cache-saldo-0279-final | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
cotejo-sondas | 0 | 0s | for i in regla delegado estado cachePropio sonda204013 sondaCache sondaj cache-0279 cache-saldo-0279; do cmp tmp_codex/salidas/$i.txt tmp_codex/salidas/$i-final.txt || exit 1; done
comparacion | 0 | 0s | for i in codex.diff RESULTADO.md REVISION.md; do cmp "tmp_codex/antecedente-B/$i" "$P/$B/$i" || exit 1; done
diff-sha | 0 | 1s | git diff | shasum -a 256
general-final | 0 | 48s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
focal-final | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
cotejador | 0 | <1s | cat >tmp_codex/salidas/cotejo.txt mediante heredoc
1-103 | 0 | 124s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-103 tmp_codex/focal.json
copia-1-103 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/1-103.json
cotejo-1-103 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103
104-213 | 0 | 151s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:104-213 tmp_codex/focal.json
copia-104-213 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/104-213.json
cotejo-104-213 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213
214-279 | 0 | 138s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:214-279 tmp_codex/focal.json
copia-214-279 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/214-279.json
cotejo-214-279 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-279
280-301 | 0 | 84s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:280-301 tmp_codex/focal.json
copia-280-301 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/280-301.json
cotejo-280-301 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-279 280-301
302-355 | 0 | 90s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:302-355 tmp_codex/focal.json
copia-302-355 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/302-355.json
cotejo-302-355 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-279 280-301 302-355
356-400 | 0 | 132s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:356-400 tmp_codex/focal.json
copia-356-400 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/356-400.json
cotejo-356-400 | 0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-279 280-301 302-355 356-400
diff-final | 0 | 0s | git diff --check
indice-final | 0 | 0s | git diff --cached --check
integridad | 0 | 1s | shasum -a 256 -c tmp_codex/salidas/huellas-final.txt && git diff | shasum -a 256 | cmp - tmp_codex/salidas/diff-sha.txt
limpieza | 0 | 0s | ! grep -E "No se pudo borrar verif_|Error administrando Postgres temporal" tmp_codex/salidas/{focal*,general*,rojo-terminal,verde,[1-9]*-[1-9]*}.txt
estado-git | 0 | 0s | git status --short
```

Siguiente paso: Coordinación puede auditar el diff acumulado y los informes de C.
