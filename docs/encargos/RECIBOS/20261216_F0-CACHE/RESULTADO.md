# F0-CACHE · #0279

## Skills usadas

- superpowers:test-driven-development para reproducir la contradicción, ajustar controles y comprobar el verde.
- superpowers:verification-before-completion para revisar salidas, códigos, huellas e inventario.
- Consultada encargo-codex. Su ámbito se limita al coordinador que prepara el encargo.

## Bloqueado

El primer intento desde context-mode no pudo acceder al socket de Colima. Resuelto con terminal ordinaria, cola compartida intacta y análisis de salidas mediante context-mode.

## Cambiado

- src/llm/anthropic.ts valida el total y los dos componentes de cada consumo liquidable antes del cargo y evita inspeccionar errores del proveedor como fallos de base de datos.
- tests/llm/anthropic-cuerpo.test.ts cubre el saldo con SDK y fetch simulado, las tres rutas, segunda fila, lecturas únicas y fallidas, controles de precio y redondeo, campos nulos cruzados y filas excluidas.
- tmp_codex/RESULTADO.md registra la ejecución y las evidencias locales.

## Encontrado

- Base 258ec511. D34, revisión de N y observación Sonnet I contrastadas. Almacén v11 coincidente con el principal. Sin instalar, usar red externa, API real, secretos ni gasto. Solo Postgres temporal del verificador. Sin cambios en provider.test.ts ni en el índice.
- SDK instalado, messages/messages.ts 2955–2974 y 6650–6659, beta/messages/messages.ts 370–379, 2999–3009 y 8415–8474. Los dos usos principales admiten total nulo y el asesor declara número. Los tres admiten detalle nulo. Con detalle se exigen dos números propios. La compatibilidad con ausencias, igualdad de la suma segura y rechazo de 1 h son decisiones locales. La petición usa 5 min por defecto y solo hay una tarifa. No se infiere precio de 1 h ni se compara con la cabecera, que excluye compaction.
- Antes, con total cero, nulo o ausente, la sonda de saldo enviaba dos veces y cobraba [15,15] µ€ cada vez. Tras el cambio, con esas contradicciones o 1 h hay una reserva, un envío, cero liquidaciones y cero liberaciones. Se retienen 2.004.462 µ€, con gasto/Error y luego RegistroGastoBloqueado. El control de 5 min liquida [15,1415] µ€, la segunda reserva se deniega por presupuesto. Sonda simple y beta también bloquean. Solo se ha reproducido con datos sintéticos.
- Primer rojo 72 fallos. Se ajustó la tarifa de prueba del umbral porque 30e-6 + 12e-6 redondea al alza a 43 µ€. Rojo ajustado antes de cambiar producción con 80 fallos esperados, 146 aciertos y 666 fuera del filtro. El primer verde dejó tres fallos del saldo de prueba por usar 714 µ€ del modelo fake. Con el nombre del modelo de la prueba corresponden 726 µ€. Focal acumulado final 1.107/1.107 en tres suites.
- Oráculos I, 42 controles de fase y estado y dos envíos, dos reservas y una liquidación en cada vía. Verificación general correcta, 92 suites, 3.390 aprobadas y 4 omitidas, tipos, lint, cobertura y duplicados con rc 0. No se forzaron las omitidas.
- Los errores de lectura de uso se cierran como Error sin inspeccionar el objeto lanzado. settle conserva DatabaseError. iterations sigue fuera de la captura tras validar la base. No se puede detectar un total falso coherente con sus componentes ni comprobar la duración si falta el detalle.

### Mutación

Inventario independiente de @stryker-mutator/instrumenter 10.1.1 con mutate=true, 383 mutantes. Cortes tras blockSpend y tokenCount y corte adicional antes de ownItems para respetar los 280 s. Se compara cada rango con la fuente, ruta, inicio y fin, operador, reemplazo y multiplicidad. Se excluyen CompileError. Los Timeout y las muertes debidas solo al tiempo de Vitest cuentan en el denominador.

- 1–103, 1.107 pruebas iniciales, 50/50 coincidentes con 13 multilínea. 36 CompileError, 12 Killed y 2 Survived en 37 y 38. Neto 12/14 (85,71 %). SHA-256 825d4135bf7f05c947b383f4c77dfe07d72e72377a40c620b864bfc9f4fa6ec6.
- 104–213, 1.107 pruebas iniciales, 128/128 coincidentes con 25 multilínea. 60 CompileError, 64 Killed y 4 Survived en 114, 162, 170 y 196. Descontados del numerador los Killed 10, 13 y 108 (114, 116 y 197), cada uno por un único timeout de Vitest a 5 s. Neto 61/68 (89,71 %). SHA-256 ea5191ba2c08a76bfca888cb7fdabff1edcdb099ec5940d44adb27ee942129fb.
- 214–263, 1.107 pruebas iniciales, 56/56 coincidentes con 10 multilínea. 22 CompileError, 32 Killed y 2 Survived. En 218 quitar typeof deja pasar una función con ambos campos propios, caso no probado que JSON no representa. El código la rechaza. En 224 la resta equivale a la suma para cualquier hora admisible (cero). Neto 32/34 (94,12 %). SHA-256 535c53a142a3f2375f1bd6130f61470e0164a4772c4d3ed400ec76e8d99dfaae.
- 264–385, 1.107 pruebas iniciales, 149/149 coincidentes con 28 multilínea. 65 CompileError, 79 Killed, 4 Survived en 269, 292, 298 y 354 y 1 Timeout de Stryker por límite de ejecuciones (138 en 361). Neto 79/84 (94,05 %). SHA-256 e3476c2b14e341911d2670bad2c29f9e172e67787c8636c0e2d35e57edcba804.
**Resultado neto de src/llm/anthropic.ts, 184/200 (92,00 %).** Coinciden 383/383, incluidos 76 multilínea y los bytes de fuente en los cuatro informes. Sin huecos, duplicados añadidos ni omisiones. De los 383, se excluyen 183 errores de compilación. Se mantienen los 187 Killed, 12 Survived y 1 Timeout en el denominador. Del numerador se restan tres Killed solo por timeout de Vitest. Las diez huellas verificadas coinciden. El cotejo reproducible queda en tmp_codex/salidas/cotejo.txt y su salida en global.txt. Las posiciones del instrumentador pasan de base cero a base uno en línea y columna de ambos extremos.

Sin bloqueos pendientes. No se hicieron commits ni cambios de rama.

### Huellas SHA-256

```
3c845cd9af63ed99caca9b8c942b84442203ad783f7f46397349530a5f831834  src/llm/anthropic.ts
02bb8c723f9c042e2bb7ad8d2e03b9ea0042042f933b5ff1154237a96ad8ce69  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
a3326d1a37ad7e9ef7fc6f4a3a2767a8d6359ae1f3f5b9bdff217c337ceaa041  tmp_codex/mesa/redactor/cache-0279.cjs
37f5e5ef31b8f50a20a514bcb1b0c75eec5d7f6a394672b00cb7f0a2a21de180  tmp_codex/mesa/redactor/cache-saldo-0279.cjs
c1fc09eb8ad705b53d7d02fbca7f547e22bb90daca1c09967b2e0229ccf1ea2f  tmp_codex/salidas/inventario.json
```

## Órdenes ejecutadas

Cada shell con COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR en tmp_codex. Salidas en tmp_codex/salidas/<nombre>.txt. Tiempos de pared aproximados, incluida la cola.

```
preparación | rc=0 | <1s | mkdir -p tmp_codex/salidas, test de ausencia de .env.local y web/.env.local incluidos enlaces, git status --short, git rev-parse HEAD, node -v, pnpm -v
lecturas | rc=0 | <2s/tanda | awk, sed, grep, head, tail, wc, ls y node para reglas, skills, docs, SDK, fuentes, pruebas, versiones, almacén e informes
ediciones | rc=0 | <1s/parche | apply_patch de pruebas, fuente y ajuste de reserva
config | rc=0 | <1s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | rc=0 | 1s | timeout -k 8 280 node --input-type=module -e '
import fs from "node:fs";
import { Instrumenter } from "./node_modules/.pnpm/@stryker-mutator+instrumenter@10.1.1/node_modules/@stryker-mutator/instrumenter/dist/src/index.js";
const name="src/llm/anthropic.ts",content=fs.readFileSync(name,"utf8");
const {mutants}=await new Instrumenter({debug(){},info(){},warn:console.warn,isDebugEnabled(){return false}}).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[],plugins:[]});
fs.writeFileSync("tmp_codex/salidas/inventario.json",JSON.stringify(mutants));
console.log(mutants.length,JSON.stringify(mutants[0]).slice(0,320));
'
cache-saldo-0279-pre | rc=0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
cache-0279-pre | rc=0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
rojo | rc=1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojo-terminal | rc=1 | 57s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojo-ajustado | rc=1 | 53s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t "uso inválido|una lectura por contador|saldo de #0279|lectura de la creación|umbral de 15|dos creaciones"
verde | rc=1 | 51s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
estado | rc=0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado | rc=0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
cache-saldo-0279-post | rc=0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-saldo-0279.cjs
cache-0279-post | rc=0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/redactor/cache-0279.cjs
focal | rc=0 | 83s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
diff | rc=0 | 0s | git diff --check
cached | rc=0 | 0s | git diff --cached --check
huellas | rc=0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tmp_codex/focal.json tmp_codex/mesa/*/*.cjs tmp_codex/salidas/inventario.json
verificar | rc=0 | 70s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-103 | rc=0 | 217s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-103 tmp_codex/focal.json
cotejo-1-103 | rc=0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/1-103.json && python3 tmp_codex/salidas/cotejo.txt 1-103
104-213 | rc=0 | 151s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:104-213 tmp_codex/focal.json
cotejo-104-213 | rc=0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/104-213.json && python3 tmp_codex/salidas/cotejo.txt 104-213
214-263 | rc=0 | 122s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:214-263 tmp_codex/focal.json
cotejo-214-263 | rc=0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/214-263.json && python3 tmp_codex/salidas/cotejo.txt 214-263
264-385 | rc=0 | 150s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:264-385 tmp_codex/focal.json
cotejo-264-385 | rc=0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/264-385.json && python3 tmp_codex/salidas/cotejo.txt 264-385
global | rc=0 | 0s | python3 tmp_codex/salidas/cotejo.txt 1-103 104-213 214-263 264-385
validar | rc=0 | 0s | shasum -a 256 -c tmp_codex/salidas/huellas.txt
diffFinal | rc=0 | 0s | git diff --check
cachedFinal | rc=0 | 0s | git diff --cached --check
estadoFinal | rc=0 | 1s | git status --short

```

Siguiente paso: auditoría de coordinación de F0-CACHE.
