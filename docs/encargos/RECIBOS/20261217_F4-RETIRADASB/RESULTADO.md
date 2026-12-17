# F4-RETIRADASB · Resultado

## Skills usadas
- superpowers:test-driven-development para reproducir el fallo antes de modificar las fuentes.
- superpowers:verification-before-completion para comprobar las pruebas y la mutación por fuente.
- cierre-de-sesion en su modalidad Codex, con registro local para coordinación.

## Bloqueado
Nada pendiente dentro de este encargo. Se usó el Postgres efímero del verificador. No se añadieron aperturas de base de datos.

## Cambiado
- src/pipeline/retiradas.ts conserva los contadores cerrados y encapsula la captura y la revocación en cada instancia de la factoría.
- src/pipeline/run.ts posee el canal real y exporta solo su apertura y el tipo de diagnóstico. Conserva la toma al inicio y el paso por parámetros del acumulado.
- tests/pipeline/retiradas.test.ts comprueba la superficie JS, la atribución negativa, el aislamiento y las tomas retenidas después de invalidar.
- tests/pipeline/run.test.ts usa la apertura real, conserva las comparaciones públicas y añade redacción suspendida con reapertura.
- tmp_codex/RESULTADO.md recoge los controles y sus límites.

## Encontrado
La base ad524f07 ya traía preparados los cuatro archivos del recibo. SHA256 de git diff --cached --binary y de codex.diff del principal idénticos, 61027727716a9f85ce2cf9517e841fe685009a361030df217fc1723a5df644ce. git apply --reverse --check rc 0. No se reaplicó ni se cambió el índice. La revisión de F4-METAPRUEBAS se encuentra en 20261217, no existe la ruta 20261216 indicada. Se consultó la del 17 y la sonda de mesa16.
El colector previo permitía toma y lectura externas y seguía recorriendo frases tras el cierre. La apertura original conserva la responsabilidad de liberar la identidad tras colisión. La toma ya entregada queda revocada de inmediato. Solo se guardan etiquetas y cifras con clave débil. F4-UNION sigue pendiente. No se deducen causas, cortes ni sitios.
Dependencias preexistentes y mismo storeDir v11 que el principal. Sin instalación, red, ensayos ni proveedor real. Se mantienen gestor y variables de la cola compartida.

## Órdenes ejecutadas
Todas las shells con COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0, TMPDIR del worktree en tmp_codex y control de ausencia de .env.local y web/.env.local (incluidos enlaces), rc 0. Salidas en tmp_codex/salidas.
- Inspección local por context-mode, git status, git log, sha256sum, git diff, consulta pjm search "retiradas" desde el principal, versiones y lecturas con grep, sed, cat, wc y ls, rc 0 salvo la ruta de METAPRUEBAS ausente (wc rc 1). Ediciones con python3 y cat rc 0.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts rojo rc 1 en 27 s, 28 fallos por apertura y factoría ausentes y exportaciones incorrectas. Misma orden verde rc 0 en 2 s, 172 pruebas.
- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes rc 0 en 50 s. 94 ficheros, 3627 pasadas y 4 omitidas, tipos, lint, cobertura y duplicación dentro de los límites.
- git diff --check y git diff --cached --check preliminares rc 0.

### Inventario y mutaciones
timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module con Instrumenter 10.1.1 local, mutate=true, sin exclusiones. Primer heredoc mal redirigido rc 1, corregido rc 0 en 1 s. Inventario independiente de 65 y 465 mutantes, bytes iguales a las fuentes de 99 y 416 líneas. Cada tramo usa timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate con el argumento indicado y copia del JSON mediante cp (rc 0). Cotejo Python con Counter por posiciones inicial y final en base uno, operador, reemplazo y multiplicidad. El neto excluye del numerador los Timeout y Killed por agotamiento de Vitest. Ambos permanecen en el denominador junto a Killed efectivos, Survived y NoCoverage.
- src/pipeline/retiradas.ts 1–99, retiradas rc 0 en 60 s. 65/65, 41 CompileError, 23 Killed, 1 Survived, 0 agotados. Neto 23/24 (95,83 %). Sobrevivió anular la guarda contra el cierre viejo (línea 89). Se añade control antes de la toma siguiente.
- Se amplió la prueba de reuso con python3 (rc 0). Misma focal verde2 rc 0 en 3 s, 172 pasadas. src/pipeline/retiradas.ts 1–99, retiradas2 rc 0 en 63 s. Cotejo rc 0, 65/65, 41 CompileError y 24 Killed sin agotados. Neto definitivo 24/24 (100 %).
- src/pipeline/run.ts:1-200, run1 rc 0 en 111 s. Cotejo rc 0, 191 mutantes, 57 CompileError, 113 Killed, 12 Timeout, 9 Survived. Neto parcial 113/134 (84,33 %). El umbral es por fuente. Falta el bloque 190:64–201:2. Se empieza en 190 y se conserva la primera medición de las posiciones solapadas.
- src/pipeline/run.ts:190-293, run2 rc 0 en 79 s. Cotejo rc 0, 123 mutantes, 57 CompileError, 65 Killed, 1 Survived, sin agotados. Solape exacto de 21 apariciones (11 CompileError, 9 Killed y 1 Survived). Aporta 56/56 netas nuevas. Acumulado 293/465, neto 169/190 (88,95 %).
- src/pipeline/run.ts:294-416, run3 rc 0 en 93 s. Cotejo rc 0, 172 mutantes, 92 CompileError, 77 Killed, 3 Survived, sin agotados. Neto 77/80 (96,25 %).
- run.ts completa, 465/465 sin huecos ni extras después del solape. 195 CompileError, 246 Killed, 12 Survived y 12 Timeout. Neto 246/270 (91,11 %). En ninguno de los JSON se detectaron Killed por agotamiento de Vitest en statusReason.

- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes (verificar2) rc 0 en 50 s tras la última aserción. Tipos, lint, cobertura y duplicación dentro de los límites, 94 archivos, 3627 pruebas superadas y 4 omitidas.
- Inspección final de los motivos de muerte con python3 rc 0. Todos los Killed tenían motivo. Los supervivientes únicos de run.ts corresponden a las líneas 138, 160, 161, 177, 197, 328, 333 y 359. Las cifras de mutación describen las fuentes locales y no miden respuestas ni explican las abstenciones históricas.
- git diff --check rc 0, git diff --cached --check rc 0, git diff HEAD --check rc 0. git status --short y git diff --cached --binary | sha256sum rc 0. Índice original intacto. Edición final de este recibo con python3 rc 0. Sin commit ni cambios de rama.

Siguiente paso: auditar el acumulado con git diff HEAD para incluir tanto el recibo ya preparado en el índice como la reparación sin preparar.
