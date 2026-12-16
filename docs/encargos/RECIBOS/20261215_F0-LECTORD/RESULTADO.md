# F0-LECTORD

## Skills usadas
- superpowers:using-superpowers para seleccionar las aplicables.
- superpowers:test-driven-development para reproducir los siete fallos antes de cambiar el lector.
- superpowers:verification-before-completion para cotejar pruebas, diferencias e inventario.

## Bloqueado
Ninguno. Los seis tramos terminaron y se cotejaron íntegramente.

## Cambiado
- eval/referencias.ts — #0240 descarta Proxy antes de mirar el registro y cada prototipo. #0239 exige clonabilidad tras validar los descriptores y conserva su instantánea para cotejar.
- tests/eval/referencias.test.ts — matriz común para referencia, regla y ambas por las dos vías, cuatro nativos con 0–2 capas, tres tipos de Proxy con contador, controles vacíos heredados y nulos en dos contextos. #0246 elimina el buscador simulado.

## Encontrado
- Rojo con 104 aprobadas y siete fallos. Los cuatro nativos pasaban como vacíos y se activaban trampas heredadas. Verde con 111 aprobadas. El rechazo usa el motivo fijo y no lee la copia.
- El rechazo antes de ascender impide que un Proxy fabrique ciclos o cadenas infinitas. Una clase arbitraria clonable sin prototipo identificable puede conservar estado privado invisible para estas operaciones.
- El primer arranque en context-mode intentó resolver dependencias y recibió EPERM al acceder al registro. La instalación offline carecía de un paquete. Recuperé node_modules localmente desde el principal con lock idéntico. Usé el envoltorio existente comprobar.sh en terminal, que desactiva la comprobación automática de dependencias, preserva la cola y comprueba la ausencia de .env.local. Sin descargas logradas ni API externa.
- General verde con 89 archivos, 2356 aprobadas y cuatro omitidas. Inventario de 699 mutantes, 78 multilínea. Los cortes no separan mutantes.

- Mutación final de 461/489 (94,27 %). De 699 mutantes, 210 CompileError excluidos, 28 supervivientes, cero Timeout de Stryker y cero Killed por timeout de Vitest. Coincidencia exacta con multiplicidad por ruta, posición inicial y final, operador y reemplazo, incluida la fuente íntegra y los 78 multilínea. Los supervivientes en 344–392 afectan a tipo, nulidad y valor de descriptor. Ninguno elimina las comprobaciones de Proxy.
- La general informó cuatro omitidas sin identificarlas en el resumen. No atribuyo la diferencia con C a una causa concreta.

## Órdenes ejecutadas
Consultas y edición locales con estado 0 salvo las incidencias indicadas. TMPDIR en tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Salidas en tmp_codex/salidas/d-*.txt.
- git status --short, lectura de reglas, guía Vitest, oráculo, dictamen, fuentes y auxiliares con grep, sed, head, tail, wc y cat (0). pjm search "F0-LECTOR" desde principal (sin coincidencias). ls de node_modules/next y .bin/vitest tras la resolución fallida (1).
- Control de ausencia de .env.local raíz y web (0).
- timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs (0, 32 formas, 19 discrepancias B, 12 instancias y 3 cadenas sin trampas).
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts (1 EPERM, 1 rojo esperado, 0 verde).
- timeout -k 8 280 pnpm install --offline --frozen-lockfile --store-dir /Users/fonsi/Library/pnpm/store --package-import-method copy (1).
- cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml (0).
- timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/ (0).
- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes (0).
- git diff --check y git diff --cached --check (0 ambos).
- Preparación de auxiliares D con Python desde C y node tmp_codex/d-inventario.mjs (0).
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-82 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 1 (0). Tramo 1 con 75/75 muertos netos, 14 multilínea, 0 descuentos Vitest. {'CompileError': 51, 'Killed': 75}.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:83-162 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 2 (0). Tramo 2 con 72/79 muertos netos, 17 multilínea, 0 descuentos Vitest. {'CompileError': 44, 'Killed': 72, 'Survived': 7}.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:163-191 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 3 (0). Tramo 3 con 71/75 muertos netos, 7 multilínea, 0 descuentos Vitest. {'CompileError': 7, 'Killed': 71, 'Survived': 4}.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:192-244 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 4 (0). Tramo 4 con 69/76 muertos netos, 11 multilínea, 0 descuentos Vitest. {'CompileError': 20, 'Killed': 69, 'Survived': 7}.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:245-300 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 5 (0). Tramo 5 con 87/90 muertos netos, 12 multilínea, 0 descuentos Vitest. {'CompileError': 27, 'Killed': 87, 'Survived': 3}.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:301-392 tmp_codex/focal.json (0). node tmp_codex/d-cotejar.mjs 6 (0). Tramo 6 con 87/94 muertos netos, 17 multilínea, 0 descuentos Vitest. {'CompileError': 61, 'Killed': 87, 'Survived': 7}.
- bash tmp_codex/d-ejecutar.sh N INICIO-FIN para N de 1 a 6 en los rangos anteriores (0 cada uno). Copias de informes con cp a tmp_codex/d-tramoN.json (0 las seis). Registro de tiempos en tmp_codex/salidas/ordenes.txt.
- node tmp_codex/d-cotejar.mjs (0, resumen en tmp_codex/salidas/d-final.txt). Recuento independiente de estados, supervivientes y búsquedas timeout/timed out con Python (0). git diff --check, git diff --cached --check y git status --short finales (0 cada uno, solo los dos archivos permitidos con el índice previo intacto).

Siguiente paso: coordinación puede auditar el acumulado de LECTOR y tramitar #0239, #0240 y la parte de #0246 de esta tarjeta.
