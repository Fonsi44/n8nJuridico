# F0-CUERPOL · P2 #0271

## Skills usadas

- superpowers:test-driven-development para reproducir los tres fallos en K, añadir controles y comprobar el verde.
- superpowers:verification-before-completion para contrastar oráculos, pruebas, verificación, parches e inventario con resultados de esta fuente.
- Revisé el ámbito de las tres skills locales. La coordinación prepara e integra el encargo. Como ejecutor cierro con este recibo según cierre-de-sesion.

## Bloqueado

Ninguno. La mutación neta supera el 85 % por fuente. El primer tramo aislado dio rc 1 con el 80 %.

## Cambiado

- src/llm/anthropic.ts separa la lectura del uso y la liquidación del bloque de reintentos, fija ambos tamaños y coteja los índices propios antes, durante y después del cálculo.
- tests/llm/anthropic-cuerpo.test.ts añade diez casos de recepción, transporte e integridad y exige cero inspecciones del prototipo del error del getter ya recibido.
- tmp_codex/RESULTADO.md registra avance, huellas y comprobaciones.

## Encontrado

- La huella del diff ya preparado en el índice coincidía con K. Preservé el índice y las expectativas acumuladas de G en provider.test.ts. No hubo instalación. Ambos node_modules/.modules.yaml indican el almacén principal v11. Sin red externa, API real, credenciales de proveedor, gasto ni commits. D32 se apoya en los contraejemplos aportados y en los oráculos locales. D34 limita este trabajo a la garantía de gasto del chat.
- El primer intento con context-mode no pudo acceder a docker.sock. Repetí desde la terminal autorizada con las salidas en tmp_codex/salidas/ y su análisis en context-mode. Conservé la cola compartida, sus variables y el verificador con verif_* efímera en 127.0.0.1:5433. Sin cambios de gestor ni permisos.
- Rojo en K, 3 fallos y 981 excluidas por filtro. La sonda local con dos llamadas por caso reprodujo los cruces con dos reservas y dos envíos, liquidando [15,15] dos veces al acortar contenido y [15,15,15] seguido de [15,15] al acortar filas. El getter de conexión causó tres envíos y reservas con dos liquidaciones y ningún rechazo. Cero liberaciones.
- Rojo ampliado en K, 7 fallos, 4 aprobadas y 978 excluidas. La inspección del prototipo tras recibir evidenciaba que el getter aún entraba en la clasificación del transporte. En la primera corrección pasaron 989 de 989. Después reproduje dos huecos rellenados por un getter, con 45 µ€ liquidados indebidamente y 989 casos excluidos por filtro.
- Verde final, tres suites y 991 de 991 sin omisiones. Los dos cruces y la ausencia con éxito dan gasto/Error y luego RegistroGastoBloqueado con una reserva de 2 000 725 µ€, un envío y cero liquidaciones y liberaciones. La conexión del getter se propaga por identidad, deja la reserva retenida e independiente y la segunda llamada liquida [15,15]. En total dos envíos y dos reservas. La conexión de transporte sí reintenta. El control estable liquida dos veces [15,15]. Se mantiene el caso de dos filas iguales con éxito claro y opaco sin iteradores.
- El getter iterations solo se ejecuta tras un cargo principal válido. La comprobación de estructura exige igualdad de longitud inicial y final y presencia de todas las posiciones propias. No relee los valores al cotejar. No congela los datos. No detecta cambios transitorios restaurados entre comprobaciones. Se conserva getText después de liquidar.
- Oráculos de I en K y en L, 42 controles de fase y estado y, en normal y beta, dos envíos, dos reservas y una liquidación. Ambos controles de espacios pasaron.
- pnpm verificar --sin-mutantes pasó en 52 s con typecheck y lint correctos, 92 archivos, 3267 aprobadas y 4 omitidas de 3271. Cobertura global de líneas 99,92 % y ramas 98,75 %. Duplicación aceptada con dos clones.
- Las nueve huellas se revalidaron al cierre. SHA-256 de git diff HEAD, f7b625f7576c2e4f00999151ac043b8fbf3da20ed3b6119549515c0ca04af1e6. El índice sigue en la huella de K. Solo hay cambios en los dos archivos permitidos de código y pruebas.
- Consulté únicamente el catálogo administrativo del Docker local al terminar. Cero verif_* creadas en los últimos 20 minutos, intervalo que cubre todas las pruebas. Las 31 temporales inactivas restantes eran anteriores a esta ejecución (última a las 16:35:21 UTC frente a las 18:06:51 UTC). No las modifiqué.

### Mutación focal

Inventario íntegro con @stryker-mutator/instrumenter 10.1.1 en modo mutate=true. Hay 351 mutantes, 67 multilínea, sin cruces de los cortes tras 91 y 206. Tramos completos correspondientes a K, 1–91, 92–206 y 207–364. Focal acumulado con las tres suites y umbral del 85 %. Se comparan multiconjuntos por ruta, posición inicial y final, operador y reemplazo, y los bytes de la fuente. Los CompileError quedan fuera de la puntuación. Los Timeout, Survived, NoCoverage y Killed solo por timeout de Vitest permanecen en el denominador.

- 1–91, rc 1 en 156 s por el 80 % aislado. Informe completo con 42 coincidencias (9 multilínea), 32 CompileError, 8 Killed y 2 Survived en 36 y 37. Sin descuentos ni diferencias. SHA-256 854f625385a3c2c153e600fb7f1fa17af8e3641609b55417926c9584a519ed66.
- 92–206, rc 0 en 150 s. 120 coincidencias (26 multilínea), 59 CompileError, 56 Killed y 5 Survived. Cero diferencias. Descuento los dos Killed cuyo único fallo fue «Test timed out in 5000ms» en 116 y 199. Acumulado neto 62/71. SHA-256 68aeadd3b57b1adf59af7a1b0ee63ca9ea8f81e28285774e87b33f95ac9efde1.
- 207–364, rc 0 en 173 s. 189 coincidencias (32 multilínea), 82 CompileError, 101 Killed, 5 Survived y 1 Timeout en 340. Sin diferencias ni descuentos adicionales. SHA-256 054d005758a077b8518e463b2a631e1c7052433c3d94c9fb56c3fbad02f8f6c6.
- Total por fuente 351/351 y 67 multilínea, sin discrepancias. Hay 173 CompileError, 165 Killed, 12 Survived y 1 Timeout. Neto (165 − 2) / 178 = 91,57 %. En 195 tres Killed identifican la prueba de prototipo ilegible tras acreditar APIError 400 sin statusReason. Incluso descontándolos también, 160/178 = 89,89 %.
- Los supervivientes se localizan en 36, 37, 116, 118, 164, 172, 198, 256, 268, 269, 284 y 333. El control de provider.test.ts combina advisor_tool_result_error con una fila facturable. Por sí solo no distingue si se contó como éxito. Se mantuvo la rama explícita que devuelve false. El detalle por mutante queda en los informes y cotejos de tmp_codex/salidas/.

### SHA-256

```text
c3de3c31e1a969ec53fd5897ca543e69b9d09d75c2415ed54e355b6c29983dc0  src/llm/anthropic.ts
af3405b5d366492e473cadb57f42a6eb5f30ac57baa4a1a60a75a574b4ab386e  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
f3faaaa854ca0b41bdb250c4856ae1ec34bce868926eaeea2d15287e21310bb7  tmp_codex/antecedente-k/codex.diff
c1dc4e66402ca215e8f149158fe4eb9e57c5b3cfb445219dcb54986dc29d19ca  tmp_codex/salidas/inventario.json
```

## Órdenes ejecutadas

En cada shell, export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y export TMPDIR="$PWD/tmp_codex". Antes de las pruebas, test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3, rc 0. Consultas locales con pwd, ls, git status --short, git diff --cached, shasum, wc, sed, grep, head, tail, nl, node -v, pnpm -v y python3 de lectura, rc 0 salvo sondeos sin coincidencias (rc 1 para printenv | grep '^N8N_PESADO_' y ruta alternativa de Next). Leídos AGENTS, mapa, decisiones, trampas, antecedente, guía Vitest local, tipos SDK y skills. Ediciones con apply_patch correctas. Salidas y órdenes extensas en tmp_codex/salidas/ordenes.txt y ficheros del mismo directorio.

```text
Paso | rc | tiempo | orden
oracle1K | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
oracle2K | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
rojo | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'frontera de recepción|integridad del desglose'
rojoTerminal | 1 | 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'frontera de recepción|integridad del desglose'
observacionK | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs (entrada completa en ordenes.txt)
rojoAmpliado | 1 | 3s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'frontera de recepción|integridad del desglose|controles de transporte|prototipo ilegible desde'
verdeInicial | 0 | 42s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojoHuecos | 1 | 4s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'un getter rellena'
oracle1 | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
oracle2 | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
observacionL | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs (entrada completa en ordenes.txt)
config | 0 | 0s | node -e 'const fs=require("node:fs");const c=require("./stryker.config.json");c.testFiles=["tests/llm/anthropic-cuerpo.test.ts","tests/llm/provider.test.ts","tests/llm/reserva.test.ts"];fs.writeFileSync("tmp_codex/focal.json",JSON.stringify(c))'
inventario | 0 | 0s | node --input-type=module -e ' (entrada completa en ordenes.txt)
verde | 0 | 41s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
espacios | 0 | 0s | git diff --check
indice | 0 | 0s | git diff --cached --check
huellas | 0 | 0s | shasum -a 256 src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tmp_codex/focal.json tmp_codex/mesa/coordinador/*.cjs tmp_codex/antecedente-k/codex.diff tmp_codex/salidas/inventario.json
verificar | 0 | 52s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-91 | 1 | 156s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-91 tmp_codex/focal.json
copia1-91 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/informe-1-91.json
cotejo1-91 | 0 | 0s | python3 - 1-91 (entrada completa en ordenes.txt)
92-206 | 0 | 150s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:92-206 tmp_codex/focal.json
copia92-206 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/informe-92-206.json
cotejo92-206 | 0 | 0s | python3 - 1-91 92-206 (entrada completa en ordenes.txt)
207-364 | 0 | 173s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:207-364 tmp_codex/focal.json
copia207-364 | 0 | 0s | cp reports/mutation/mutation.json tmp_codex/salidas/informe-207-364.json
cotejo207-364 | 0 | 0s | python3 - 1-91 92-206 207-364 (entrada completa en ordenes.txt)
limpieza | 0 | 0s | timeout -k 8 30 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres' (entrada completa en ordenes.txt)
espaciosFin | 0 | 0s | git diff --check
indiceFin | 0 | 0s | git diff --cached --check
huellasFin | 0 | 0s | shasum -a 256 -c tmp_codex/salidas/huellas.txt
parches | 0 | 0s | git diff --cached | shasum -a 256; git diff HEAD | shasum -a 256; git status --short
edadBases | 0 | 0s | timeout -k 8 30 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres' (entrada completa en ordenes.txt)
```

Siguiente paso: Auditoría del acumulado de L por coordinación antes de integrar.
