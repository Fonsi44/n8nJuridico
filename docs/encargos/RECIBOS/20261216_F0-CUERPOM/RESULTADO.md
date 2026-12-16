# F0-CUERPOM · P2 #0271

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos en L antes de cambiar el proveedor y contrastar el verde con los mismos casos.
- superpowers:verification-before-completion para comprobar oráculos, pruebas con Postgres temporal, verificación sin mutantes, parches e inventario Stryker.
- cierre-de-sesion del repositorio en su apartado para Codex. El cierre se entrega en RESULTADO.md. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Ninguno. Verificación, focal y mutación neta superan los controles solicitados.

## Cambiado

- src/llm/anthropic.ts envuelve el dato y la configuración del asesor al cumplirse la promesa original y comprueba la estructura inicial de iterations antes de acceder a content.
- tests/llm/anthropic-cuerpo.test.ts conserva el acumulado y añade diez controles de cumplimiento, cuerpo SDK, orden de lectura, integridad, errores del asesor y saldos.
- tmp_codex/RESULTADO.md registra tramos, evidencias y límites.

## Encontrado

El índice inicial y final coincide con el SHA-256 de L. Se conserva sin modificar, incluidas las expectativas de G en el árbol de provider.test.ts. Los metadatos de pnpm aquí y en el principal indican el mismo almacén v11. No hubo instalación, red externa, API real, credenciales de proveedor, gasto ni commits. Para D32 se usaron las sondas aportadas y clientes locales. D34 acota el cambio a la garantía de gasto.

- Rojo en L con seis fallos, tres controles aprobados y 991 casos fuera del filtro. Las cuatro combinaciones de promesa simple o con asResponse y asesor activo o inactivo repitieron then y envío. Acortar iterations desde content liquidaba pese a perder una fila. Rellenar allí un hueco previo también permitía liquidar. El borrado sin recorte, el control estable y la conexión durante el cuerpo ya pasaban.
- El primer verde focal dio 1.000 de 1.000. El primer typecheck señaló que faltaba el discriminante advisor en la rama simple. Se conservó su tipo en la envoltura de ambas ramas. Se añadió además un control de advisor_tool_result_error sin filas.
- Verde final de las tres suites con 1.001 de 1.001, sin omisiones. Una consulta de then por Promise.resolve en el primer dato, dos reservas y dos envíos por pareja, sin liberaciones. Dos liquidaciones de [15,15] µ€ con asesor o de [15] sin él. Dos filas estables producen [15,15,15] dos veces. El fallo de cuerpo del SDK conserva la reserva y reintenta con otra. El getter iterations con base válida propaga la excepción original fuera del reintento y del bloqueo. El cargo inválido se bloquea antes del getter.
- El desglose defectuoso deja 2.000.725 µ€ retenidos, una reserva y un envío, cero liquidaciones y liberaciones. Primero gasto/Error y luego RegistroGastoBloqueado. Se comprueba cada dominio desde su primera observación, antes y después del recorrido, sin releer valores para comprobar presencia. No se detectan alteraciones anteriores ni transitorias restauradas entre controles. Se mantiene la lectura posterior para extraer texto.
- Oráculos de I con 42 controles de estado y fase y dos envíos, dos reservas y una liquidación en cada vía. Verificación general con tipos y lint correctos, 92 suites, 3.284 pruebas aprobadas y 4 omitidas sin desglose individual en la salida. N8N_LIVE=0 excluye las pruebas en vivo. Cobertura global de sentencias del 99,7 %. Dos duplicados ajenos al encargo en cache/indice y salida. Ambos controles de espacios pasaron.
- Docker denegó acceso al socket desde context-mode en el rojo. Se usó la terminal autorizada con el verificador, Postgres temporal y la cola compartida sin alterar variables, permisos ni gestor. La primera llamada al instrumentador detectó que console carece de isDebugEnabled. Se proporcionó ese método al logger en la segunda.

### Mutación focal

Focal idéntico al de L, tres suites y corte del 85 %. En los tres tramos la ejecución inicial incluyó 1.001 pruebas. Inventario de @stryker-mutator/instrumenter 10.1.1 con mutate=true, 352 mutantes, 68 multilínea. Cortes en líneas en blanco tras blockSpend y tokenCount para incluir las funciones completas. Se convierten las coordenadas del inventario de base cero a uno y se cotejan ruta, inicio, fin, operador, reemplazo y multiplicidad, además del contenido de la fuente. Se excluyen CompileError del denominador. Timeout de Stryker y muertes debidas solo al tiempo de Vitest permanecen en el denominador, fuera del numerador.

- 1–102 con 50 coincidencias, 13 multilínea y cero discrepancias. Hubo 36 CompileError, 12 Killed y 2 Survived en 36 y 37. Neto 12/14 (85,71 %). SHA-256 073f43cab3117abe81de0118abd3694fd75c8c4da55a121d273d6b43c8d6cbf9.
- 103–212 con 128 coincidencias, 25 multilínea y cero discrepancias. Hubo 60 CompileError, 64 Killed y 4 Survived en 113, 161, 169 y 195. Descuento tres Killed solo por timeout de Vitest en 113, 115 y 196. Tres Killed en 192 no detallan statusReason. Neto 61/68 y acumulado 73/82. SHA-256 51a8b46349902c3945698e38ed691cb9fb7b3d7b17da8964b825cadf030e45a8.
- 213–362 con 174 coincidencias, 30 multilínea y cero discrepancias. Hubo 76 CompileError, 93 Killed, 4 Survived en 253, 276, 282 y 331 y 1 Timeout de Stryker en 338. Neto 93/98. SHA-256 613b1c2da9c3520c983957eceb850d88cffe04b77d6c21efffb88a630d92c99d.
- El cotejo íntegro coincide en 352/352, incluidos 68 multilínea, sin diferencias de contenido, claves ni multiplicidades. 172 CompileError, 169 Killed, 10 Survived y 1 Timeout. Neto por fuente de (169 − 3) / (352 − 172) = 166/180 = 92,22 %. El informe atribuye los tres Killed sin motivo de la línea 192 a la prueba de prototipo ilegible tras acreditar APIError 400. Incluso descontándolos también, 163/180 = 90,56 %. Informes separados en tmp_codex/salidas/informe-*.json.

### SHA-256

```
949b1d713e8a5f4a31160ff24b8b46fa692702aec1ae2264decff9c9a79935ec  src/llm/anthropic.ts
9f4a1a099fc8f889aa8d5daf79c338c176de754972a86b32bc66d3209101f093  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
f7b625f7576c2e4f00999151ac043b8fbf3da20ed3b6119549515c0ca04af1e6  tmp_codex/antecedente-l/codex.diff
cc17d678aa3077719f39dc09f0265c12f0a307d70157b2ca6a6e269c5070a3b3  tmp_codex/salidas/inventario.json
```

## Órdenes ejecutadas

Cada shell comenzó con COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR en tmp_codex. Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Consultas locales de documentación, código y configuración mediante context-mode. Una consulta con sustitución de proceso de Bash falló en sh (rc 2) y se repitió con tubería (rc 0). Los detalles de las órdenes con entrada multilínea quedan en tmp_codex/salidas/ordenes.txt.

```
Nombre | rc | tiempo | orden
rojoCtx | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'primer cumplimiento|dominio al obtener|conexión durante el cuerpo'
rojo | 1 | 4s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'primer cumplimiento|dominio al obtener|conexión durante el cuerpo'
verdeInicial | 0 | 41s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificarInicial | 2 | 5s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
oracle1 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
oracle2 | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | 1 | 0s | timeout -k 8 280 node --input-type=module <<'JS'
inventarioFinal | 0 | 0s | timeout -k 8 280 node --input-type=module <<'JS'
test | 0 | 41s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
diff | 0 | 0s | git diff --check
indice | 0 | 0s | git diff --cached --check
huellas | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tmp_codex/focal.json tmp_codex/mesa/coordinador/*.cjs tmp_codex/antecedente-l/codex.diff tmp_codex/salidas/inventario.json
verificar | 0 | 49s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-102 | 0 | 123s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-102 tmp_codex/focal.json
cotejo1-102 | 0 | 0s | timeout -k 8 280 python3 - 1-102 <<'PY'
103-212 | 0 | 144s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:103-212 tmp_codex/focal.json
cotejo103-212 | 0 | 0s | timeout -k 8 280 python3 - 103-212 <<'PY'
213-362 | 0 | 162s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:213-362 tmp_codex/focal.json
cotejo213-362 | 0 | 0s | timeout -k 8 280 python3 - 213-362 <<'PY'
diffFinal | 0 | 0s | git diff --check
indiceFinal | 0 | 0s | git diff --cached --check
huellasFinal | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tmp_codex/focal.json tmp_codex/mesa/coordinador/*.cjs tmp_codex/antecedente-l/codex.diff tmp_codex/salidas/inventario.json
integridad | 0 | 0s | shasum -a 256 -c tmp_codex/salidas/huellas.txt && git diff --cached | shasum -a 256 && git status --short
```

Siguiente paso: El coordinador puede auditar CUERPOM sobre el acumulado de L.
