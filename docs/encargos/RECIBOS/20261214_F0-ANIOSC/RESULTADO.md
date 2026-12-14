# F0-ANIOSC · #0172

## Skills usadas

- superpowers:test-driven-development para reproducir los errores del índice B con el oráculo, añadir regresiones y propiedades en rojo y comprobar el cambio mínimo en verde.
- superpowers:verification-before-completion para verificar el árbol actual, los informes completos y el cotejo de mutantes.

## Bloqueado

Nada pendiente. La primera ejecución de pnpm intentó reinstalar dependencias y falló al descargar paquetes. Tras comprobar con cmp que package.json y pnpm-lock.yaml eran idénticos a los del repo principal, restauré node_modules mediante copia local en este worktree y usé pnpm sin red. La cola predeterminada de pesado dio EPERM en el segundo intento. Usé tmp_codex/pesado como en B. Ninguno de estos dos intentos cuenta como rojo.

## Cambiado

- src/pipeline/plan.ts admite cualquier número de dígitos en el segundo importe con unidad compartida y antepone el marcador de año o ejercicio al contexto cuantitativo genérico.
- tests/pipeline/plan.test.ts incorpora las regresiones, controles de importes largos y artículos y una propiedad fast-check con los contextos del oráculo, propuestas coincidentes y distintas y fecha independiente opcional.

## Encontrado

- En el índice B el oráculo dio 736 discrepancias de 2016. Con las regresiones desglosadas fallaron 9 de 111 pruebas. Las dos consultas del SMI admitían 2018-01-01. La multa sin fecha admitía el primer importe como año y con «en 2015» devolvía null para 2015-07-12. Contraejemplo reducido de fast-check con 1001 o 1 euros.
- Se conserva el límite de cuatro cifras para el primer miembro y se exige la unidad para consumir el grupo. El marcador temporal específico se aplica a alternativas, sin cambiar la interpretación de tarifas individuales. Se mantienen los límites entre mensajes, el tratamiento de fechas completas, parsePlan y sus reintentos. Hoy sigue fijado en 2026-12-14 para el clasificador.
- Verde con GIT_DIR=/nonexistent. Oráculo 2016 de 2016, focal 111 de 111. Verificación general con Postgres Docker efímero en 127.0.0.1:5433, 87 archivos, 2069 pruebas superadas y 3 omitidas. Cobertura de plan.ts del 100 % en las cuatro métricas. Ambos git diff --check pasaron. Índice B conservado, sin commit.
- Stryker solo sobre plan.ts. Los seis tramos terminaron con JsonReporter y MutationTestExecutor. El cotejador de B, adaptado solo en los sufijos de los informes, comprobó fuente y multiconjuntos por ruta, posición inicial y final, mutador y sustitución. Son 307 de 307 mutantes, incluidos 17 multilínea. Sin ejecuciones parciales.
- Resultado agregado **95,57 %** (259 muertos de 271, 11 supervivientes, 1 error de ejecución incluido en el denominador, 36 errores de compilación excluidos, 0 tiempos agotados). El error corresponde al mutante ObjectLiteral de las líneas 31–37 que impide generar el esquema JSON. El tramo 1 aislado quedó bajo el umbral. La ejecución completa con --testFiles dio 24,72 % y se usó únicamente como inventario, igual que en B. Ambos informes completos devolvieron 1 por el umbral individual.

| Líneas | Total | Muertos | Supervivientes | Compilación | Ejecución | Segundos |
|---|---:|---:|---:|---:|---:|---:|
| 1–50 | 36 | 15 | 8 | 12 | 1 | 77 |
| 51 | 62 | 61 | 1 | 0 | 0 | 74 |
| 52–58 | 59 | 56 | 2 | 1 | 0 | 23 |
| 59–91 | 57 | 42 | 0 | 15 | 0 | 24 |
| 92–101 | 70 | 69 | 0 | 1 | 0 | 30 |
| 102–115 | 23 | 16 | 0 | 7 | 0 | 18 |

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/<nombre>.txt e informes copiados desde reports/mutation/mutation.json a tmp_codex/salidas/<nombre>.json. Duraciones de las órdenes cronometradas en segundos enteros.

- rc 0 en la comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, antes de ejecutar las pruebas.
- rc 0 en las consultas de contexto, git status --short, git diff --stat, git diff --numstat, lectura filtrada con Python, grep, sed y rg de reglas, skills, guía Vitest de Next, fuentes, oráculo, recibo B e informes. Consultas de memoria desde el principal con pjm brief, pjm search "#0172" y pjm precheck para ambos archivos. Sin cronometraje individual de las consultas auxiliares.
- Diagnóstico de entorno con which timeout pnpm, node -v, ls, df, docker ps y cmp de manifiesto y lockfile (rc 0). Sin tsx global y sin vitest local tras el intento de instalación (rc 1 de which tsx y de ls del binario ausente). El oráculo usa tsx local.
- rc 0 en apply_patch de las pruebas, ajuste de las regresiones por propuesta, edición de plan.ts con Python, adaptación de cotejarB.cjs con sed y escritura del recibo.
- export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 (rc 0). Desde la restauración, pnpm_config_offline=true y pnpm_config_verify_deps_before_run=false. Desde rojoC3 también N8N_PESADO_DIR="$PWD/tmp_codex/pesado".

```text
oraculoRojoC rc=1 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
rojoC rc=1 81s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
dependenciasC rc=0 17s timeout -k 8 280 cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojoC2 rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
rojoC3 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
rojoC4 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verdeC rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculoC rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
verificarC rc=0 74s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
parteC1 rc=1 77s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
cp informe parteC1 rc=0
parteC2 rc=0 74s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-51 tmp_codex/focal.json
cp informe parteC2 rc=0
parteC3 rc=0 23s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-58 tmp_codex/focal.json
cp informe parteC3 rc=0
parteC4 rc=0 24s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:59-91 tmp_codex/focal.json
cp informe parteC4 rc=0
parteC5 rc=0 30s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:92-101 tmp_codex/focal.json
cp informe parteC5 rc=0
parteC6 rc=0 18s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:102-115 tmp_codex/focal.json
cp informe parteC6 rc=0
completaC rc=1 70s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000
cp informe completaC rc=0
cotejoC rc=0 0s timeout -k 8 280 node tmp_codex/cotejarC.cjs
diffC rc=0 0s timeout -k 8 280 git diff --check
cachedC rc=0 0s timeout -k 8 280 git diff --cached --check
```

Siguiente paso: auditar el acumulado de B y C junto con el cotejo antes de integrar.
