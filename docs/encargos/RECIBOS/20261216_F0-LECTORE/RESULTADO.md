# F0-LECTORE · Recibo parcial

## Skills usadas

- superpowers:test-driven-development para escribir primero los casos de regresión y observar el fallo antes del cambio.
- superpowers:verification-before-completion para comprobar el resultado con evidencias nuevas y cotejar la mutación.

## Bloqueado

El acceso a Docker desde context-mode falló por permisos. Se utilizó la terminal autorizada con el verificador de producto, sin cambiar el gestor ni sus variables de cola. El focal anterior al cambio agotó el plazo en cola. El rojo se comprobó con la matriz independiente sobre las mismas entradas y funciones reales.

## Cambiado

- eval/referencias.ts — Tras las guardas y dentro de try, se compara por identidad el prototipo del único clon del mapa con el del clon de un objeto vacío. Se conserva la instantánea, el rechazo seguro, el límite de clases privadas y los cambios de D.
- tests/eval/referencias.test.ts — Se añadieron Module, Memory compartida y KeyObject sintético a cotejarMapas y controles ordinarios de los dos contextos, vacíos y con profesion propia C, con cero, una y dos capas acabadas en null. Se conservan las pruebas de Proxy.

## Encontrado

- En Node 24.22.2, la matriz con tsx pasó de aceptar 18/18 por nativo con 18 lecturas a rechazar 18/18 con la causa del lado correcto y cero lecturas en cada caso. Los registros vacíos locales y de vm pasaron 36/36 antes y después.
- Oráculo de D sin cambios. 32 escenarios de forma, 19 discrepancias de B, 12 instancias sin datos propios y 3 cadenas con cero trampas.
- No había node_modules. Se compararon el manifiesto y el lock con el principal y se copiaron las dependencias locales. El primer pnpm de la terminal descartó la copia por incompatibilidad del almacén e inició descargas automáticas de npm, lo que incumplió la condición de trabajo sin red. Se activó el modo sin conexión para las órdenes restantes. Sin consultas de fuentes, API de modelos, datos reales ni medición del producto.
- Inventario completo del instrumentador 10.1.1 en salidas/inventario.json. 702 mutantes, 79 multilínea, sin cruces de límites. Focal acumulado con tests/eval/referencias.test.ts y configuración del proyecto al 85 %. Se cotejan ruta, ambas posiciones, operador, reemplazo y multiplicidad.

## Órdenes ejecutadas

Las salidas de comprobación se guardan en tmp_codex/salidas/. Se usa TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0.

- 0 · Inspección con git status --short, node -v, pnpm --version, grep, sed, head, wc, find, pjm search "hechos" desde el principal y node herramientas/pesado.mjs estado. Las búsquedas de dependencias locales ausentes, de focal.json y de variables N8N_PESADO_ dieron 1. La consulta de procesos con ps fue denegada.
- 0 · test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local
- 0 · cmp de pnpm-lock.yaml y package.json y copia local mediante timeout -k 8 250 cp -R del node_modules principal.
- 1 (Docker en context-mode), 124 (cola en terminal, antes del cambio) · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
- 1 en rojo y 0 en verde · timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/matriz.ts
- 0 · timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
- 0 · git diff --check
- 0 · git diff --cached --check
- 0 · Generación de tmp_codex/focal.json con node a partir de stryker.config.json y del focal acumulado.
- 1 inicialmente por faltar mutate en la descripción del archivo, luego 0 con mutate=true · node tmp_codex/inventario.mjs
- 1 · node tmp_codex/cotejar.mjs en la prueba sin informes, como se esperaba.
- 124 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts (verde.txt)
- 124 · timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes (verificar.txt)
- 124 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts (focal2.txt)
- 124 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-82 tmp_codex/focal.json (tramo1.txt)
  - Sin informe nuevo
- 0 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts (focal3.txt)
- 0 · timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes (verificar2.txt)
- 0 · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-82 tmp_codex/focal.json (tramo1b.txt)
  - Cotejo parcial rc=1 tramo1.json { n: 126, k: 65, p: 65, t: 0 } {"total":702,"multi":79,"hallados":126,"cruces":14,"estados":{"CompileError":61,"Killed":65},"descuento":0,"muertos":65,"puntuables":65,"porcentaje":100,"diferencias":576}
- Focal 114/114 y verificación general en verde. Cotejo acumulado pendiente hasta reunir los seis informes.

Siguiente paso: Completar las comprobaciones pendientes por la cola compartida.

