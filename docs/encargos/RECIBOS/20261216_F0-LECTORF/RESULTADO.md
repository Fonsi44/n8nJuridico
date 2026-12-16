# F0-LECTORF · 16/12/2026

## Skills usadas

- superpowers:test-driven-development para plantear y ejecutar la hipótesis de prototipo nulo antes de tocar la fuente.
- superpowers:verification-before-completion para revisar salidas, códigos, inventario de mutación y diferencias.

## Bloqueado

Ningún bloqueo pendiente. Verificación general correcta. 92 archivos, 3177 pruebas aprobadas, 4 omitidas por la suite, cobertura global de líneas 99,92 %, dos duplicaciones (0,11 %). El primer intento del tramo 2 agotó 280 s en cola sin iniciar Stryker (rc 124). Los sufijos b y siguientes identifican reintentos de la misma orden.

## Cambiado

- eval/referencias.ts — tres líneas de comentario junto a z.preprocess sobre el registro intermedio, __proto__ y la salida ordinaria independiente de ambas API.
- tests/eval/referencias.test.ts — contraste separado de la admisión, fábricas frescas, cuatro nativos con profesion C y controles de identidad, claves propias y herencia.

## Encontrado

- Los seis informes contienen exactamente la fuente final y ejecutaron las 118 pruebas acumuladas. No se omitió ningún mutante. De 702, quedaron fuera de puntuación 220 por error de compilación. Sobre los 482 restantes hubo 450 eliminados y 32 supervivientes. Ningún Timeout de Stryker ni fallo por timeout de Vitest en los Killed. Puntuación neta del 93,36 % frente al mínimo del 85 %. En referencias.ts la cobertura de líneas fue del 100 % y la de ramas del 99,29 % (línea 132).

- HEAD 9fbfed34 desciende de 5a4957fe. Las dos rutas coincidían con esa base al inicio. Sin cambios funcionales, instalación, red externa, credenciales ni datos reales. Node 24.22.2 y pnpm 12.8.1. El almacén inicial del worktree difería. Fijado pnpm_config_store_dir=/Users/fonsi/Library/pnpm/store, pnpm store path devuelve /Users/fonsi/Library/pnpm/store/v11, igual a storeDir del principal y del worktree.
- Oráculo de coordinación correcto. 32 escenarios, 19 discrepancias esperadas de B, 12 instancias vacías y 3 cadenas sin trampas. El rojo focal falló en toBeNull, 10 fallos y 108 éxitos. Vitest inspeccionaba el constructor heredado con not.toBe, corregido con Object.is tras otro fallo. Verde 118/118. El primer typecheck señaló dos posibles undefined al indexar el lote. Se comprobó expresamente la presencia del resultado y el focal volvió a pasar 118/118.
- URLSearchParams, WebAssembly.Module, WebAssembly.Memory y KeyObject con datos propios producen 72 rechazos (4 × 3 capas × 3 lados × 2 API) sin leer la copia. Error seguro de regla solo para regla aislada. El lado ordinario lleva exactamente { profesion: 'C' }. Controles local y vm con ese dato en 36 retornos, además de los vacíos. Object.prototype por identidad, objeto distinto de ambos originales, Object.hasOwn y valor. Se mantienen los casos constructor, hasOwnProperty y rechazo de __proto__.
- Focal acumulado tests/eval/referencias.test.ts en tmp_codex/focal.json a partir de stryker.config.json, umbral 85 %. Inventario de @stryker-mutator/instrumenter 10.1.1 en tmp_codex/salidas/inventario.json, 702 mutantes, 79 multilínea, sin cruces. Se sumó 3 al final de cada tramo por el comentario. Comparación de multiconjuntos por ruta, línea y columna de inicio y fin (ambas de base 0 a 1), operador y reemplazo. Se excluyen únicamente los CompileError del denominador, según la revisión de LECTORE. Los Timeout siguen en el denominador. Se revisaron los avisos de timeout de Vitest en statusReason para excluir del numerador los falsos Killed.

Tramo | Inventario | Informe | Multilínea | Estados | Avisos | Faltan | Sobran
--- | --- | --- | --- | --- | --- | --- | ---
1-85 | 126 | 126 | 14 | {"CompileError":61,"Killed":65} | 0 | 0 | 0
86-165 | 123 | 123 | 17 | {"CompileError":44,"Killed":72,"Survived":7} | 0 | 0 | 0
166-194 | 82 | 82 | 7 | {"Killed":71,"Survived":4,"CompileError":7} | 0 | 0 | 0
195-247 | 96 | 96 | 11 | {"CompileError":20,"Killed":69,"Survived":7} | 0 | 0 | 0
248-303 | 117 | 117 | 12 | {"CompileError":27,"Killed":87,"Survived":3} | 0 | 0 | 0
304-398 | 158 | 158 | 18 | {"CompileError":61,"Killed":86,"Survived":11} | 0 | 0 | 0

Acumulado 702/702, 79 multilínea, 0 ausentes y 0 sobrantes en tramos cotejados. {"CompileError":220,"Killed":450,"Survived":32}. Killed con aviso de timeout 0. Neto 450/482 (93.36 %).

## Órdenes ejecutadas

En cada shell, export pnpm_config_offline=true npm_config_offline=true COREPACK_ENABLE_NETWORK=0 GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Pruebas mediante el gestor compartido y el verificador de producto con Postgres efímero. Salidas en tmp_codex/salidas/<etiqueta>.txt. Tiempos de pared en segundos, incluida la cola.

- rc 0 · test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local. Inspecciones con pwd, git status, git rev-parse, git merge-base --is-ancestor 5a4957fe HEAD, git diff --stat, ls, find, wc, grep, rg, sed, awk, head, tail, node -v, pnpm -v, pnpm store path y node herramientas/pesado.mjs estado. Sin coincidencias al buscar storeDir al principio de línea (formato JSON), focal.json inicial y variables N8N_PESADO_ en la sesión. No se alteró la cola.
- rc 0 · mkdir -p tmp_codex/salidas, ediciones con python3, generación de focal.json con node -e e inventario con node --input-type=module (Instrumenter.instrument con mutate=true, ignorers y excludedMutations vacíos). Cotejo con node por tramo (rc 0 en los seis), validación final de fuentes, motivos de fallo y tamaño de los seis focales con node y assert (rc 0) y copia con cp del JSON de Stryker a tmp_codex/salidas/tramoN.json.
- rc 0 · git diff --check y git diff --cached --check.
- rojo, rojo2, verde, verde2 y focalFinal · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
- oraculo · timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
- verificar y verificar2 · timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
- tramo1 a tramo6 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json con los límites de la tabla, en orden.
- El primer rojo en context-mode no llegó a Vitest por denegación del socket de Docker. Desde rojo2 se usó la terminal autorizada con los mismos permisos y context-mode para leer las salidas.

~~~text
rojo rc=1 0 s
rojo2 rc=1 4 s
oraculo rc=0 0 s
verde rc=1 3 s
verde2 rc=0 3 s
verificar rc=2 9 s
focalFinal rc=0 61 s
verificar2 rc=0 138 s
tramo1 rc=0 129 s
tramo2 rc=124 280 s
tramo2b rc=0 253 s
tramo3 rc=0 130 s
tramo4 rc=0 63 s
tramo5 rc=0 129 s
tramo6 rc=0 104 s
~~~

Siguiente paso: El coordinador puede auditar los dos archivos y el recibo. Sin commit ni cambios en el índice.
