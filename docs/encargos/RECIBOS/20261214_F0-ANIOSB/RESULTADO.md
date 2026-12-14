# F0-ANIOSB · #0172

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos sobre el índice, implementar, refactorizar y comprobar las regresiones.
- superpowers:verification-before-completion para verificar el producto y cotejar los informes de mutación.
- cierre-de-sesion en su modalidad Codex mediante este recibo. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Nada pendiente de ejecución. Los códigos 1 de Stryker que figuran abajo corresponden a informes completos. El inventario con --testFiles y el primer tramo aislado quedaron bajo el umbral. El conjunto de plan.ts superó el 85 %.

## Cambiado

- src/pipeline/plan.ts — Agrupa alternativas con unidad, reconoce tarifas y separa límites cuantitativos de años y referencias a artículos, incluida la conjunción «u».
- tests/pipeline/plan.test.ts — Añade 21 pruebas, incluidas tres propiedades fast-check de 100 ejecuciones cada una con semilla 20261214 y controles de turnos, artículos, barras y precisión de mes y día.

## Encontrado

- HEAD 4629979. Los dos archivos ya estaban en el índice. git diff --quiet confirmó al inicio que no había ediciones adicionales. Se conservan las 78 pruebas previas. Comparación con git show del índice confirmó intactos el código anterior a temporal y el que comienza en validarFechaDelPlan. Sin cambios en parsePlan, reintentos o F4-FECHAS. Sin commit ni cambios en el índice.
- Rojo sobre el índice en rojoB (17 fallos y 80 aciertos) y rojoB2 (18 fallos y 80 aciertos). La propuesta 2018-01-01 se aceptaba para «SMI 2018 o 2019 euros». Las tarifas mensuales y «multa de hasta 3000 euros» devolvían null sin fecha. Las propiedades redujeron los fallos a alternativas, tarifas con decimal y límites con «hasta».
- Primer verde de 98/98. verificarB detectó complejidad 12 sobre 10. Otro rojo en rojoB3 (1 fallo de 98) mostró que el período de la segunda cifra ocultaba la ambigüedad de la primera. Se separó la decisión en cantidadAmbigua. Verde de 98/98 y verificación de 2056 aprobadas, 3 omitidas. El control adicional de precisión dejó 99/99.
- Criterio conservador por turno. Con unidad final, «de», «del», «hasta», «al menos», «como máximo» y «como mínimo» permiten interpretar las dos alternativas como cantidades. Sin indicio cuantitativo ni prefijo inequívoco se pide precisión incluso con decimal o tarifa en la segunda cifra. «Hasta 2015» conserva su lectura temporal. Una tarifa individual exige moneda y período completo para consumir la barra. Se mantiene la coma con una o dos cifras decimales.
- Verificación final con GIT_DIR=/nonexistent y Postgres temporal del envoltorio de producto en 127.0.0.1:5433. Typecheck y lint correctos. 87 archivos aprobados, 2057 pruebas aprobadas y 3 omitidas en trabajador-aislado.test.ts. Cobertura de plan.ts del 100 % en las cuatro métricas. Dos duplicados globales (0,11 %). Ambas comprobaciones git limpias.
- Mutación focal. completaB con --testFiles se utiliza únicamente como inventario (23,64 % con el filtro descrito en el recibo anterior). Se reutilizó focal.json y se adaptaron solo sufijos y número de tramos del cotejador en tmp_codex/cotejarB.cjs. La separación entre líneas 57 y 58 preserva las funciones completas. Cada informe utilizado terminó con JsonReporter y MutationTestExecutor. No hubo ejecuciones parciales.
- Coinciden la fuente y el multiconjunto de 294/294 mutantes por ruta, posición inicial y final, operador y reemplazo, incluidos 17 multilínea. Resultado 247 / (294 − 36) = 95,74 %. Se mantiene en el denominador un error de ejecución del mutante ObjectLiteral del esquema en líneas 31–37. Ningún tiempo agotado. Ocho supervivientes en 1–50 y dos en las expresiones regulares de las líneas 51 y 54.

| Informe | Líneas | Total | Muertos | Supervivientes | Error compilación | Error ejecución | Tiempo agotado |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| parteB1 | 1–50 | 36 | 15 | 8 | 12 | 1 | 0 |
| parteB2 | 51 | 62 | 61 | 1 | 0 | 0 | 0 |
| parteB3 | 52–57 | 49 | 47 | 1 | 1 | 0 | 0 |
| parteB4 | 58–90 | 54 | 39 | 0 | 15 | 0 | 0 |
| parteB5 | 91–100 | 70 | 69 | 0 | 1 | 0 | 0 |
| parteB6 | 101–114 | 23 | 16 | 0 | 7 | 0 | 0 |

## Órdenes ejecutadas

- rc 0 en ctx_resume, mkdir -p tmp_codex/salidas, pwd, git status --short, git rev-parse --short HEAD, git diff --quiet, git show, git diff --stat y --numstat y las comprobaciones iniciales de ausencia de .env.local y web/.env.local, incluidos enlaces.
- rc 0 en las consultas locales agrupadas con ctx_execute (awk, grep, sed, find, head, tail, wc, ls, which, node -v y Python) para las reglas, docs/README.md, guía Vitest de Next, skills, recibo anterior, configuración de Postgres y Stryker, fuentes, pruebas e informes. Sin páginas de conocimiento citadas.
- rc 0 en las ediciones con Python, adaptación temporal de cotejarB.cjs mediante sed, primeras comprobaciones git diff --check y git diff --cached --check y escritura del recibo. Operaciones auxiliares sin cronometraje individual.
- Entorno exportado con rc 0. TMPDIR=$PWD/tmp_codex, GITHUB_ACTIONS=false, N8N_LIVE=0, pnpm_config_offline=true, pnpm_config_verify_deps_before_run=false y N8N_PESADO_DIR=$PWD/tmp_codex/pesado. Salidas en tmp_codex/salidas/<nombre>.txt e informes copiados desde reports/mutation/mutation.json a tmp_codex/salidas/<nombre>.json.

```text
rojoB rc=1 4s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
rojoB2 rc=1 10s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verdeB rc=0 12s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verificarB rc=1 6s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
rojoB3 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verdeB2 rc=0 16s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verificarB2 rc=0 68s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
completaB rc=1 70s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000
cp informe completaB rc=0
verdeB3 rc=0 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
parteB1 rc=1 26s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
cp informe parteB1 rc=0
parteB2 rc=0 234s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-51 tmp_codex/focal.json
cp informe parteB2 rc=0
parteB3 rc=0 57s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-57 tmp_codex/focal.json
cp informe parteB3 rc=0
parteB4 rc=0 111s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:58-90 tmp_codex/focal.json
cp informe parteB4 rc=0
parteB5 rc=0 112s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:91-100 tmp_codex/focal.json
cp informe parteB5 rc=0
parteB6 rc=0 18s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:101-114 tmp_codex/focal.json
cp informe parteB6 rc=0
cotejoB rc=0 1s timeout -k 8 280 node tmp_codex/cotejarB.cjs
verificarB3 rc=0 12s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diffB rc=0 0s timeout -k 8 280 git diff --check
cachedB rc=0 0s timeout -k 8 280 git diff --cached --check
```

Siguiente paso: auditar el cambio sobre el índice y el cotejo de #0172 antes de integrar.
