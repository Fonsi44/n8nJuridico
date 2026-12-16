# F0-CACHEB · #0279 · 16/12/2026

## Skills usadas

- encargo-codex para delimitar el papel del ejecutor y el de coordinación.
- superpowers:test-driven-development para reproducir los fallos en A y comprobar la corrección con las tres suites.
- superpowers:verification-before-completion para validar los oráculos, la verificación, las huellas y el inventario de mutación.

## Bloqueado

Sin bloqueos pendientes. El socket de Colima denegó el primer intento en context-mode. Resuelto por terminal ordinaria con salidas en tmp_codex/salidas y análisis por context-mode. Se conservó la cola compartida y su entorno íntegro. Solo Postgres temporal del verificador en 127.0.0.1:5433.

## Cambiado

- src/llm/anthropic.ts conserva A. En B solo cacheCreationTokens y el auxiliar privado cacheCounter fijan los dos descriptores propios antes de leer valores, excluyen Proxy antes de Array.isArray y validan en orden con cortocircuito.
- tests/llm/anthropic-cuerpo.test.ts conserva A y añade 36 casos de primera observación y los tres controles 204013-P3-2. Reutiliza el libro en memoria, las sondas de saldo y el doble beta con una fila y un éxito.
- tmp_codex/RESULTADO.md registra pruebas, límites y cotejos por tramo.

## Encontrado

Base c398b781e56ab43d089c4922ca999a5609086a4b en codex/f0-cacheb. Aplicación única de A tras comprobar sus dos rutas. El diff resultante fue idéntico al material facilitado y las huellas de ambos archivos coincidieron con el recibo de A. N integrado. provider.test.ts intacto, incluidas las expectativas de G. Sin cambios adicionales a ownItems, advisorCharges, classifyError, transporte, fases o clasificación de errores.

En A fallaron 12 de las 39 pruebas nuevas por liquidación indebida. En principal y asesor se aceptaba el cero tras borrar, reasignar o redefinir una hora propia de 1400, sustituir un getter por dato o getter, o presentar un Proxy transparente. Los otros 27 controles pasaron, incluidos crecimiento de iterations, modelo numérico y rechazo opaco en received. El filtro dejó fuera 892 pruebas en el rojo.

En B pasaron las 1146 pruebas focales. Cada contradicción retiene 2.000.725 µ€ sin liquidar ni liberar, una reserva y un envío, primero gasto/Error y después RegistroGastoBloqueado. Los controles válidos liquidan [15,15] µ€. Los accesores propios reciben el objeto original por Reflect.apply. La captura protege la identidad y los datos propios en ese instante. No congela cierres ni detecta cambios previos. Se mantienen los campos ausentes o nulos y el bloqueo de toda hora positiva sin tarifa, incluso con suma correcta. Tipos del SDK comprobados en messages y beta/messages.

Verificación general con 92 archivos, 3429 pruebas aprobadas y 4 omitidas de 3433. Se respetaron las omisiones existentes. Tipos, lint, cobertura y duplicados con rc 0. Sin Stryker global. Oráculo de 42 controles correcto. El delegado sintético conserva dos envíos, dos reservas y una liquidación en ambas modalidades. cachePropio bloquea ambas rutas en el primer uso. Las sondas de #0279 bloquean total cero, nulo o ausente con creación 1400 y también 1 h positiva. Con 1400 de 5 min conciliados, el asesor carga [15,1415] µ€ y el límite de la sonda de saldo impide el segundo envío. Sin tráfico real, credenciales ni gasto. Node 24.22.2, pnpm 12.8.1, store v11 coincidente con el principal. No hizo falta instalar.

### Huellas SHA-256

```
2ca1fd517404659527aa7bec94678af98f161ab64e2679181440e21322c2ceb4  antecedente-A/codex.diff y git diff tras aplicar A
3c845cd9af63ed99caca9b8c942b84442203ad783f7f46397349530a5f831834  A src/llm/anthropic.ts
02bb8c723f9c042e2bb7ad8d2e03b9ea0042042f933b5ff1154237a96ad8ce69  A tests/llm/anthropic-cuerpo.test.ts
b100cf24a5814f515eb88192781ba87d45dd83c7eedaf35b7ef5431657b95d68  B src/llm/anthropic.ts
9f6c52edc7fb9c559392cb5a6950a4b01c9611490345be49ae97361333cfe058  B tests/llm/anthropic-cuerpo.test.ts
cb181721c5694117d208f28aab08e58bcac1a424bca6ba30f6c528ccdd621f31  B git diff
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
2cbdfc5326033a46ac419c8bc6bb7e549d7ea9df6752133b0b906e4b3172bb6c  tmp_codex/salidas/inventario.json
04ee5c7ae237424d1edfad69c526ed5684a6cf3cafdacb1751cfe1cf79f0cbb8  tmp_codex/salidas/cotejo.txt
```

### Mutación focal

Instrumenter 10.1.1 con mutate=true sobre la fuente íntegra. 399 mutantes. Cortes después de blockSpend y tokenCount y antes de ownItems para respetar los 280 s. Se compara cada informe con los bytes de fuente y el multiconjunto de ruta, inicio, fin, operador y reemplazo. El neto excluye CompileError, cuenta Timeout en el denominador y descuenta del numerador los Killed debidos solo al tiempo de Vitest.

Cada tramo cotejado coincide con la fuente y el inventario, incluidos los mutantes multilínea. En cada ejecución pasaron las 1146 pruebas iniciales.

| Tramo | Total | Multilínea | CompileError | Killed | Descuento Vitest | Neto | Otros | SHA-256 del informe |
|---|---:|---:|---:|---:|---:|---|---|---|
| 1-103 | 50 | 13 | 36 | 12 | 0 | 12/14 (85.71 %) | Survived L37,38 | e1d13566a067b1fc2709abbc7f3eeb920de3158fdeb30edb20f00f6ff4e25851 |
| 104-213 | 128 | 25 | 60 | 63 | 1 | 62/68 (91.18 %) | Survived L116,114,162,170,196 | 319791805f2143bcea8d6714d1be4b16a0d18b01e5ac7ece97b3aa79e77d89a1 |
| 214-271 | 72 | 6 | 36 | 34 | 0 | 34/36 (94.44 %) | Survived L217,232 | 88ded246ae61f9d9f3cb3c25ae1df824f498e36555e78d119c439d5c72dca53d |
| 272-293 | 43 | 4 | 16 | 27 | 0 | 27/27 (100.00 %) |  | a42932e6cdb12c6a9585c6c169d9bbffabd4120130b300fd5510d02d2f02b800 |
| 294-348 | 59 | 11 | 24 | 34 | 0 | 34/35 (97.14 %) | Survived L300 | 3c22ebd9f82c041962fd719a96ed0ddd89c83428fcc147ff24730c866a5cef9f |
| 349-393 | 47 | 13 | 25 | 20 | 0 | 20/22 (90.91 %) | Survived L362 · Timeout L369 | 60f3ce1fd89cd466559de9ee272167b2745566c2d2c86ca365f3a1250d4a3f74 |

En 104-213 se descuenta el Killed 108 de la línea 197, con un único fallo por timeout de Vitest a 5000 ms. Los Killed 94, 96 y 100 indican motivo vacío con duraciones de 851 a 1040 ms y prueba 361. No señalan timeout. Los cinco mutantes puntuables de la línea 169 figuran como Killed.

En 214-271 sobrevive pasar un argumento adicional al getter en L217. Los dobles comprueban receptor, orden y número de llamadas, y no observan arguments.length. El código usa una lista vacía. La resta de L232 equivale a la suma con hora cero, único valor permitido.

El intento completo 272-393 agotó 280 s con 137/149 procesados y un solo proceso de pruebas asignado. Se descarta íntegro y se corta antes de getText en L349. Se mantienen los tres archivos de pruebas, el gestor de cola y sus variables sin cambios. No se reutiliza el informe anterior para este tramo.

También se descarta 272-348 por rc 124 con 93/102 procesados a 280 s. La cola asignó un comprobador y un proceso de pruebas. Se subdivide antes de advisorCharges en L294 sin partir funciones ni mutantes.

**Neto de src/llm/anthropic.ts de 189/202 (93,56 %).** Coinciden los 399 mutantes, incluidos 72 multilínea, sin omisiones ni duplicaciones añadidas. Se excluyeron 197 CompileError. El denominador incluye 190 Killed, 11 Survived y un Timeout de Stryker (34 de 349-393 en L369 por límite de ejecuciones). Se descontó del numerador un Killed por tiempo. Incluso excluyendo también del numerador los tres de motivo vacío, quedarían 186/202 (92,08 %).

Los dos cortes por tiempo se resolvieron con seis tramos completos y contiguos en total. Se conservaron los informes en tmp_codex/salidas/<tramo>.json y el cotejo acumulado en cotejo-349-393.txt. El cotejador convierte las líneas y columnas de base cero del instrumentador a base uno del informe en ambos extremos. Huellas finales de código, pruebas, diff, configuración e inventario sin cambios. Ambas comprobaciones de diff limpias. Sin commit.

## Órdenes ejecutadas

Cada shell empezó con el entorno offline y la guarda de ausencia de archivos de secretos. Tiempos de pared aproximados en segundos. Salidas de verificación en tmp_codex/salidas/<etiqueta>.txt.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3

# etiqueta | rc | tiempo | orden
preparación | 0 | <1s | mkdir -p tmp_codex/salidas
consulta | 0 | <1s | (cd /Users/fonsi/Documents/n8nJuridico && pjm search "cache_creation")
base | 0 | <1s | git status -sb && git rev-parse HEAD
huella | 0 | <1s | shasum -a 256 tmp_codex/antecedente-A/codex.diff
rutas | 0 | <1s | git apply --stat tmp_codex/antecedente-A/codex.diff
compatibilidad | 0 | <1s | git apply --check tmp_codex/antecedente-A/codex.diff
aplicación | 0 | <1s | git apply tmp_codex/antecedente-A/codex.diff && git apply --reverse --check tmp_codex/antecedente-A/codex.diff
huellas A y B | 0 | <1s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
parche acumulado | 0 | <1s | git diff | shasum -a 256
lecturas | 0 | <2s/tanda | consultas locales con ctx_execute, sed, grep, wc y head sobre instrucciones, decisiones, recibos, código, guías, tipos y resultados
sondeos sin coincidencias | 1 | <1s | env filtrado por ^N8N_PESADO_ en context-mode y grep de 204013 en el encargo de A
ediciones | 0 | <1s/parche | apply_patch de pruebas antes del rojo y de producción después
cotejador | 0 | <1s | creación de tmp_codex/salidas/cotejo.txt por heredoc
recibos | 0 | <1s/escritura | generación de tmp_codex/RESULTADO.md antes de mutar y actualización por tramo
rojo | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'primera observación|204013-P3-2'
rojo-cli | 1 | 22s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'primera observación|204013-P3-2'
focal | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
estado | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
propio | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs < tmp_codex/antecedente-A/cachePropio.cjs
saldo | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
cache | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
verificar | 0 | 50s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | 0 | 1s | timeout -k 8 280 node --input-type=module -e 'import fs from "node:fs"; import { Instrumenter } from "./node_modules/.pnpm/@stryker-mutator+instrumenter@10.1.1/node_modules/@stryker-mutator/instrumenter/dist/src/index.js"; const name="src/llm/anthropic.ts",content=fs.readFileSync(name,"utf8"); const {mutants}=await new Instrumenter({debug(){},info(){},warn:console.warn,isDebugEnabled(){return false}}).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[],plugins:[]}); fs.writeFileSync("tmp_codex/salidas/inventario.json",JSON.stringify(mutants)); console.log(mutants.length,JSON.stringify(mutants[0]).slice(0,320));'
diff | 0 | 0s | git diff --check
indice | 0 | 0s | git diff --cached --check
1-103 | 0 | 124s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-103 tmp_codex/focal.json
cotejo-1-103 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/1-103.json && python3 tmp_codex/salidas/cotejo.txt 1-103)
104-213 | 0 | 181s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:104-213 tmp_codex/focal.json
cotejo-104-213 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/104-213.json && python3 tmp_codex/salidas/cotejo.txt 1-103 104-213)
214-271 | 0 | 190s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:214-271 tmp_codex/focal.json
cotejo-214-271 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/214-271.json && python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-271)
272-393 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:272-393 tmp_codex/focal.json
272-348 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:272-348 tmp_codex/focal.json
272-293 | 0 | 82s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:272-293 tmp_codex/focal.json
cotejo-272-293 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/272-293.json && python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-271 272-293)
294-348 | 0 | 83s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:294-348 tmp_codex/focal.json
cotejo-294-348 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/294-348.json && python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-271 272-293 294-348)
349-393 | 0 | 125s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:349-393 tmp_codex/focal.json
cotejo-349-393 | 0 | 0s | (cp reports/mutation/mutation.json tmp_codex/salidas/349-393.json && python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-271 272-293 294-348 349-393)
diff-final | 0 | 1s | git diff --check
indice-final | 0 | 0s | git diff --cached --check
estado-final | 0 | 0s | git status --short
sha-final | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tmp_codex/focal.json tmp_codex/salidas/inventario.json tmp_codex/salidas/cotejo.txt
diff-sha | 0 | 0s | (git diff | shasum -a 256)
```

Siguiente paso: Coordinación puede auditar el diff acumulado de A y B y los informes focales.
