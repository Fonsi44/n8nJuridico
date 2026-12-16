# F0-CUERPOK · #0271

## Skills usadas

- encargo-codex para contrastar alcance y reglas del ejecutor. La preparación e integración corresponden a coordinación.
- superpowers:test-driven-development para reproducir los fallos de J antes de modificar el producto y repetir las pruebas tras la corrección.
- superpowers:verification-before-completion para contrastar salidas, códigos y cobertura de mutación.

## Bloqueado

Pendientes 218–297 y 298–354, 177 mutantes.

## Cambiado

- src/llm/anthropic.ts — recorrido compartido de índices propios en content e iterations, longitud inicial fija y una lectura por posición durante la liquidación. Se mantienen los discriminantes del SDK, el orden del cargo base y la extracción de texto de J.
- tests/llm/anthropic-cuerpo.test.ts — sondas con cliente inyectado en memoria y Pg, éxito opaco, controles, índices heredados, arrays acortados, lecturas fallidas, consumo idéntico y getters de iterador prohibidos.
- tmp_codex/RESULTADO.md — recibo de pruebas y mutación. Auxiliares reproducibles en tmp_codex.

## Encontrado

- HEAD 9fbfed3465f1d3a542d3440383512f27bc67b2eb. El índice ya contenía el parche de J. SHA-256 de git diff --cached f21fa2b896b1296b025df55fa7a9a53c0e2e5301238bad03cae69bfcd201c93f. Sin cambios en provider.test.ts ni reserva.test.ts respecto de ccac2620. Los oráculos de I dieron 42 controles y, en normal y beta, dos envíos, dos reservas y una liquidación.
- El primer intento vía context-mode falló por permisos en docker.sock. Repetí desde la terminal autorizada, con el verificador de producto y la cola compartida sin alterar variables, permisos ni gestor. Solo Postgres efímero. Dependencias presentes con el mismo storeDir v11 del principal, sin instalar, copiar cachés, red externa ni proveedor real.
- Rojo en J, 10 fallos y 969 aprobadas. En ambos almacenes la fila duplicada liquidó 45 µ€ y el éxito oculto 15 µ€ (también opaco), con 0 esperados. El montaje falla en la primera comprobación de saldo en rojo. Con acortamientos, selección de 12 fallos, 13 aprobadas y 741 excluidas por filtro.
- Verde en K, tres suites y 981/981 sin omisiones. Se retienen 2 000 725 µ€ de un límite de 10 € y quedan 0 liquidados. El reintento queda bloqueado con una sola reserva y un envío en total, sin settle ni release. El control ordinario liquida dos veces [15, 15] y las dos filas iguales [15, 15, 15] sin consultar Symbol.iterator. getText sigue leyendo el contenido después de liquidar.
- Verificación general rc 0. Typecheck y lint correctos, 92 archivos, 3234 pruebas aprobadas y 4 omitidas de 3238. Cobertura global de líneas 99,92 %, ramas 98,75 %. Duplicación aceptada con dos clones. Ambos controles de espacios limpios.
- Inventario completo con @stryker-mutator/instrumenter 10.1.1 y mutate=true. 342 mutantes, 67 multilínea, sin cruces de los cortes 102 y 217. Configuración de J con las tres suites acumuladas. Cotejo por multiconjunto de ruta, línea y columna de inicio y fin, operador y reemplazo, comprobando la fuente exacta. Los errores de compilación quedan fuera del denominador. Timeout, NoCoverage y Survived permanecen en él, al igual que los Killed por mero timeout de Vitest, descontados del numerador.

El primer 1–102 agotó 280 s con rc 124 antes de la salida de Stryker. Sin informe. El gestor indicó titulares compartidos y espera en cola. El segundo 1–102 (rc 124) llegó a instrumentar 45 mutantes y superó 981 pruebas iniciales en 59 s. Sin informe al vencer el plazo. Segunda consulta de node herramientas/pesado.mjs estado (rc 0), dos titulares.

1–102 (rc 1 por el 80 % aislado), 45 coincidencias, 11 multilínea, 35 CompileError, 8 Killed y 2 Survived. Cero diferencias. SHA-256 93c55b1da1199504ed4c6547c08b00b67a713032a69ca84f3e5e17a791177157.

103–217 (rc 0), 120 coincidencias, 26 multilínea, 59 CompileError, 57 Killed y 4 Survived. Cero diferencias. Cuatro Killed solo por timeout de Vitest en 127, 129, 137 y 210. Neto acumulado 61/71. SHA-256 eddb1d005368d8e408b0311af491cc29af331312a6ccae31052856c6da16ddc6.

218–354 (rc 124), último progreso 152/177. No se cuenta el resultado incompleto. El informe en disco seguía siendo el de 103–217 por SHA-256. Para respetar los 280 s se repite desde 218 en dos tramos completos, sin cruce de mutantes tras 297 según inventario (node -e, rc 0).

### Huellas SHA-256

```
13b9c036ec3520e5b93fb324b6a9a23f1a6e26ebe92014e00fded79f2f8e0ed6  src/llm/anthropic.ts
800e12b10f0a29616472cdf709109f622a2c80673739468440417eebb13e2e8c  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
a87737df91e5286819a237a90a9c751f0ca588491d23401b87b0c2bdd408a71f  tmp_codex/salidas/inventario.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
b8e40aa9f399edc52bb9ddf5be43f571fbd8ffaf7fad50dd9b7ead91c4d825f8  git diff
f3faaaa854ca0b41bdb250c4856ae1ec34bce868926eaeea2d15287e21310bb7  git diff HEAD
```

## Órdenes ejecutadas

Desde la primera shell se exportaron COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Se comprobó en cada una la ausencia de .env.local y web/.env.local, incluidos enlaces (rc 0). Tiempos de pared en segundos, incluida la espera de la cola.

Inspecciones con context-mode, rc 0 salvo indicación. pwd, git status -sb, git log -1 --oneline, git rev-parse HEAD, ls, wc, which timeout, node -v, pnpm -v, mkdir -p tmp_codex/salidas, lectura con awk, sed, grep, rg, find, head, tail y cat de AGENTS.md, docs/README.md, skills, guía Vitest de Next, fuentes, pruebas, SDK, recibos I/J, configuración y logs. El sondeo inicial env | grep ^N8N_PESADO dio 1, sin coincidencias. git diff --stat y --cached --stat, git diff ccac2620 --stat, git diff --check y git diff --cached --check dieron 0. Huellas con shasum -a 256, rc 0. Ediciones con apply_patch completadas.

```text
Nombre | rc | tiempo | orden
regla | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
sonda | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
rojo | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojoTerminal | 1 | 44s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojoLongitud | 1 | 5s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'posiciones propias|desglose inválido|dos peticiones con una fila'
config | 0 | 0s | node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/anthropic-cuerpo.test.ts", "tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
inventario | 0 | 0s | node --input-type=module -e '
import fs from "node:fs";
import path from "node:path";
const dir=fs.globSync("node_modules/.pnpm/@stryker-mutator+instrumenter*/node_modules/@stryker-mutator/instrumenter/dist/src/index.js")[0];
const {Instrumenter}=await import(path.resolve(dir));
const name="src/llm/anthropic.ts";
const {mutants}=await new Instrumenter({debug(){},info(){},isDebugEnabled(){return false}}).instrument([{name,content:fs.readFileSync(name,"utf8"),mutate:true}],{excludedMutations:[],ignorers:[]});
fs.writeFileSync("tmp_codex/salidas/inventario.json", JSON.stringify(mutants));
console.log(dir, mutants.length,mutants.filter(m=>m.location.start.line!==m.location.end.line).length,mutants[0]);
for(const end of [102,217,261,288,303,310,354])console.log(end,mutants.filter(m=>m.location.start.line<end).length,mutants.filter(m=>m.location.start.line<end&&m.location.end.line>=end).length)
'
verde | 0 | 97s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar | 0 | 96s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-102 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-102 tmp_codex/focal.json
cola | 0 | 1s | node herramientas/pesado.mjs estado
1-102b | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-102 tmp_codex/focal.json
1-102c | 1 | 162s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-102 tmp_codex/focal.json
copia1-102c | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/informe-1-102.json
cotejo1-102c | 0 | 0s | python3 - 1-102 (Counter contra inventario.json, salida en tmp_codex/salidas/cotejo1-102c.txt)
103-217 | 0 | 210s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:103-217 tmp_codex/focal.json
copia103-217 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/informe-103-217.json
cotejo103-217 | 0 | 0s | python3 - 1-102 103-217 (Counter contra inventario.json, salida en tmp_codex/salidas/cotejo103-217.txt)
218-354 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:218-354 tmp_codex/focal.json
```

Siguiente paso: Ejecutar 218–297.
