# F0-CUERPON · #0271

## Skills usadas

- superpowers:test-driven-development para reproducir P2 y P3 sobre M con el cliente inyectado y validar la corrección mínima.
- superpowers:verification-before-completion para contrastar oráculos, pruebas, verificación, parches e inventario de mutación.

## Bloqueado

Ninguno. Comprobaciones completadas y huellas finales verificadas.

## Cambiado

- src/llm/anthropic.ts rechaza Proxy por identidad antes de Array.isArray en ownItems y separa el cálculo de cargos de la llamada y espera de settle.
- tests/llm/anthropic-cuerpo.test.ts añade 14 casos de contenedores, origen de errores y controles de liquidación y permite indicar la primera clase en comprobarBloqueo.
- tmp_codex/RESULTADO.md recoge evidencias y límites. Temporales de verificación bajo tmp_codex/.

## Encontrado

- La huella SHA-256 de git diff --cached coincide con codex.diff de M. Se conserva el índice y se mantienen las expectativas heredadas en provider.test.ts. Los dos node_modules/.modules.yaml indican el almacén principal v11. Sin instalación, red externa, API real, credenciales ni gasto. Solo Postgres efímero del verificador, cola y variables heredadas intactas.
- El socket de Docker denegó acceso desde context-mode en la primera ejecución. Se usó la terminal ordinaria autorizada para las órdenes con Postgres y context-mode para analizar los ficheros de salidas/. No se cambió de cola.
- Rojo en M con 7 fallos y 7 aciertos. iterations con longitud −1 y 0 hizo 5 get en cada caso. Los dos Proxy transparentes y content con longitud cero también activaron trampas. El getter type produjo DatabaseError en lugar de Error y se consultó el prototipo del error opaco. Los revocados ya fallaban cerrados. Verde con 14/14 tras el cambio. El filtro dejó fuera 1.001 casos en ambos pasos.
- En la lectura fallida, gasto/Error seguido de RegistroGastoBloqueado, 2.000.725 µ€ retenidos, una reserva y envío, cero settle y release. En settle, una tentativa y la misma retención, DatabaseError síncrono y asíncrono y Error ordinario. Se comprueba el registro exacto. Los controles sin éxitos y con una fila liquidan 15 + 15 µ€. Las pruebas nuevas usan memoria.
- Alcance limitado a los dos arrays del desglose del asesor desde su primera observación. El SDK usa response.json() en internal/parse.ts:68. Se mantienen los discriminantes del SDK, los controles de posiciones y lecturas indexadas de M, y el getter de iterations fuera del bloqueo tras cargo base válido. No se detectan falsedades previas ni cambios anteriores a observar cada contenedor. Sin cambios en transporte, extracción de texto, reserva o liberación.
- Oráculos de I correctos, 42 controles de fase y estado y dos envíos, dos reservas y una liquidación en cada vía. Focal con 3 suites y 1.015/1.015. Verificación sin mutantes con tipos, lint, 92 suites, 3.298 aprobadas y 4 omitidas sin desglose individual en la salida, 2 clones ajenos a estos archivos (0,11 %). N8N_LIVE=0. Ambos diff --check limpios.

### Mutación

Configuración focal de M con las tres suites y umbral del 85 %. Inventario independiente de @stryker-mutator/instrumenter 10.1.1 con mutate=true. 357 mutantes, 70 multilínea. Cortes tras blockSpend y tokenCount en líneas en blanco, sin partir funciones ni dejar huecos. Recuento previsto 50 + 128 + 179.

Cada cotejo compara bytes de la fuente, ruta, inicio y fin (línea y columna, convertidas a base uno), operador, reemplazo y multiplicidad con Counter. Informes y cotejos en salidas/informe-*.json y salidas/cotejo*.txt.

- 1–103 coincide en los 50, incluidos 13 multilínea. 36 CompileError, 12 Killed y 2 Survived en 37 y 38. Neto 12/14 (85,71 %). SHA-256 41c35836861950c0b61d9fad2215dacf80159d363accd72691505b48fcdd0e13.
- 104–213 coincide en los 128, incluidos 25 multilínea. 60 CompileError, 64 Killed y 4 Survived en 114, 162, 170 y 196. Se descuentan solo del numerador los Killed 10, 13 y 108 (114, 116 y 197), con una única prueba fallida por timeout de Vitest a 5 s. Los Killed 94, 96 y 100 en 193 carecen de motivo en el informe y apuntan al test 230 (prototipo ilegible tras acreditar APIError 400). Neto 61/68 y acumulado 73/82. SHA-256 208db44956addb26e2551287daf759dab05da8ac6d993ec0eb291e66a9e8f9fe.
- 214–371 coincide en los 179, incluidos 32 multilínea. 79 CompileError, 95 Killed, 4 Survived en 255, 278, 284 y 340, y 1 Timeout de Stryker en 347 por límite de ejecuciones. Neto 95/100. SHA-256 350c161ab61d184d00c9cb6b79800c4fd1247e302aec13ac02211f3f91f832e5.
- Los tres tramos ejecutaron inicialmente 1.015 pruebas cada uno. Cotejo global exacto de 357/357 incluidos los 70 multilínea. Cero faltantes, sobrantes o discrepancias de bytes. Balance de anthropic.ts con 175 CompileError excluidos, 171 Killed brutos, 10 Survived y 1 Timeout de Stryker. Neto (171 − 3) / (357 − 175) = 168/182 = 92,31 %. Se mantienen en el denominador los tres agotamientos de Vitest y el Timeout de Stryker. Descontando además los tres sin motivo documentado quedaría 165/182 = 90,66 %. Ambos superan el 85 %.

### SHA-256

```
bfe7a78fbe09fe047f05edb496ea91ae509f73e97f6a8b756179da86c3c7d101  src/llm/anthropic.ts
e82e82942cae7d87ddc784935e6d75a210ff40508f180c970150b1830628e43c  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
ec241ac0437c0de627a9fc06bb9e86b2cfc70db5b26d2590dbb6760cccdf092c  tmp_codex/antecedente-M/codex.diff
eaa93c28e31a2e3a90ebaa8071ac4152aad0715f645f55a1d4002664b973221f  tmp_codex/salidas/inventario.json
```

## Órdenes ejecutadas

En cada shell, export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y export TMPDIR="$PWD/tmp_codex". Antes de pruebas se comprueba la ausencia de ficheros y enlaces .env.local en raíz y web. Salidas completas por nombre en tmp_codex/salidas/*.txt. Tiempos de reloj en segundos enteros.

```text
Paso | rc | tiempo | orden
preparación | 0 | <1s | pwd, git status --short, ls tmp_codex, test de .env.local, mkdir -p tmp_codex/salidas
lecturas | 0 | <1s por tanda | wc, awk, sed y grep de AGENTS.md, docs/README.md, DECISIONES.md, trampas-encargos.md, REVISION y RESULTADO de M, skills, fuentes, pruebas, SDK, scripts, almacenes y tipos de Stryker
memoria | 0 | <1s | cd /Users/fonsi/Documents/n8nJuridico && pjm precheck src/llm/anthropic.ts
base | 0 | <1s | git diff --cached | shasum -a 256, git diff --cached --stat, shasum -a 256 tmp_codex/antecedente-M/codex.diff src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
ediciones | 0 | <1s cada una | apply_patch de pruebas antes del rojo y de fuente tras el rojo
inspección | 0 | <1s por tanda | git diff --stat, git diff --numstat, grep y tail de salidas, node para contar inventario por rango
rojoCtx | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'contenedores y origen'
rojo | 1 | 6s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'contenedores y origen'
verde | 0 | 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'contenedores y origen'
estado | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
delegado | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
focal | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | 0 | 1s | timeout -k 8 280 node --input-type=module -e '[véase salidas/ordenes.txt]'
verificar | 0 | 51s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff | 0 | 0s | git diff --check
cached | 0 | 0s | git diff --cached --check
huellas | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tmp_codex/focal.json tmp_codex/mesa/coordinador/*.cjs tmp_codex/antecedente-M/codex.diff tmp_codex/salidas/inventario.json
1-103 | 0 | 126s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-103 tmp_codex/focal.json
cotejo1-103 | 0 | 0s | timeout -k 8 280 python3 -c '[véase salidas/ordenes.txt]' 1-103
104-213 | 0 | 158s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:104-213 tmp_codex/focal.json
cotejo104-213 | 0 | 0s | timeout -k 8 280 python3 -c '[véase salidas/ordenes.txt]' 104-213
214-371 | 0 | 263s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:214-371 tmp_codex/focal.json
cotejo214-371 | 0 | 1s | timeout -k 8 280 python3 -c '[véase salidas/ordenes.txt]' 214-371
diffFinal | 0 | 0s | git diff --check
cachedFinal | 0 | 0s | git diff --cached --check
huellasFinal | 0 | 0s | shasum -a 256 -c tmp_codex/salidas/huellas.txt
indiceFinal | 0 | 0s | git diff --cached | shasum -a 256
neto | 0 | 0s | python3 -c '[véase salidas/ordenes.txt]'
```

Siguiente paso: Auditoría del coordinador sobre el acumulado de M más el cambio de N, sin commit.
