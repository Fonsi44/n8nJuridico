# F0-ANIOSD · #0172

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir los fallos sobre C antes de modificar el clasificador.
- superpowers:verification-before-completion para comprobar pruebas, cobertura, informes completos y multiplicidad.
- cierre-de-sesion en la parte de Codex, entrega de este recibo sin commit.

## Bloqueado

Nada pendiente. Los dos primeros intentos de pnpm intentaron reinstalar paquetes y fallaron por falta de acceso al registro. En ambos intentos faltaba tsx para el oráculo. Tras contrastar los manifiestos con el repositorio principal, restauré las dependencias locales con la configuración sin red de C. Excluí estos intentos del rojo.

## Cambiado

- src/pipeline/plan.ts exige una magnitud que rija de/del o un límite positivo y consume el segundo importe sin agrupar o con grupos completos de tres cifras.
- tests/pipeline/plan.test.ts añade las regresiones con hoy fijo en 2026-12-14, una propiedad con semilla fija y controles de agrupación inválida y fechas completas.

## Encontrado

- En C, rojoD3 dio 4 fallos y 116 aciertos. Con los controles adicionales, rojoD4 dio 4 fallos y 121 aciertos. La locución «a partir de» devolvía hoy y el millar con punto dejaba pasar 2018 o descartaba 2015. La propiedad falló con «de» aislado. El oráculo dio 0 discrepancias en las primeras 2016 y 272 en el total de 2408.
- En D, 125/125 focales y 2408/2408 del oráculo. La exigencia de indicio positivo hace redundante la excepción año/ejercicio de/del. Se conserva la lectura ambigua de ambos. El patrón agrupado admite entre una y tres cifras iniciales y exige tres por grupo con cualquiera de los cinco separadores. Se mantienen los grupos de captura, las fechas completas, los artículos, el historial y parsePlan.
- Verificación con Postgres temporal del envoltorio producto en 127.0.0.1:5433 y GIT_DIR=/nonexistent. Pasaron tipos, lint, cobertura y control de duplicados. 87 archivos, 2083 pruebas aprobadas y 3 omitidas. Cobertura de plan.ts del 100 % en las cuatro métricas. Ambos diff --check limpios. El índice de C se conserva.
- Mutación de plan.ts del **96,24 %** (256/266). Nueve supervivientes, un error de ejecución de ObjectLiteral en líneas 31–37 incluido en el denominador, 36 errores de compilación excluidos y cero tiempos agotados. El superviviente del tramo 2 altera el espacio anterior a la barra del período. Los otros ocho son del primer tramo.
- Los seis tramos terminaron con JsonReporter y MutationTestExecutor. El cotejador de C con sufijos D confirmó la misma fuente y el mismo multiconjunto de 302 mutantes, incluidos 17 multilínea, por ruta, posición inicial y final, mutador y sustitución. Sin informes parciales. El tramo 1 devolvió 1 por su umbral individual y la ejecución completa con --testFiles devolvió 1 (24,06 %). Esta última se usó solo como inventario, según C.

| Líneas | Total | Muertos | Supervivientes | Error de compilación | Error de ejecución |
|---|---:|---:|---:|---:|---:|
| 1–50 | 36 | 15 | 8 | 12 | 1 |
| 51 | 68 | 67 | 1 | 0 | 0 |
| 52–58 | 51 | 50 | 0 | 1 | 0 |
| 59–91 | 54 | 39 | 0 | 15 | 0 |
| 92–101 | 70 | 69 | 0 | 1 | 0 |
| 102–115 | 23 | 16 | 0 | 7 | 0 |

## Órdenes ejecutadas

Salidas en tmp_codex/salidas con el nombre de cada ejecución. Duraciones en segundos enteros.

- rc 0 en ctx_resume y consultas locales con ctx_execute (pwd, git status --short, ls, head, grep, wc, find, nl, sed, cat, tail, which timeout, which pnpm, date, node -v, git diff --stat y lectura con node de los informes). Diagnóstico tras el fallo de pnpm con grep de .npmrc ausente y ls node_modules/tsx ausente, rc 1. Consultas de documentación, skills, recibo C y regla local incluidas.
- rc 0 en export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 y test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local.
- rc 0 en cmp package.json /Users/fonsi/Documents/n8nJuridico/package.json y cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml. Desde dependenciasD2, export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false N8N_PESADO_DIR="$PWD/tmp_codex/pesado" con rc 0.
- rc 0 en las dos ediciones de pruebas y la edición de producto con python3, adaptación de cotejarC.cjs mediante sed y escritura del recibo con cat. Consultas y ediciones breves, sin cronometraje individual.

```text
rojoD rc=1 74s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculoRojoD rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
dependenciasD rc=0 8s timeout -k 8 280 cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojoD2 rc=1 74s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculoRojoD2 rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
dependenciasD2 rc=0 10s timeout -k 8 280 cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojoD3 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculoRojoD3 rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
rojoD4 rc=1 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verdeD rc=0 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculoD rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
verificarD rc=0 15s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
parteD1 rc=1 20s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
copiaparteD1 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD1.json
parteD2 rc=0 25s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-51 tmp_codex/focal.json
copiaparteD2 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD2.json
parteD3 rc=0 23s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-58 tmp_codex/focal.json
copiaparteD3 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD3.json
parteD4 rc=0 23s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:59-91 tmp_codex/focal.json
copiaparteD4 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD4.json
parteD5 rc=0 26s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:92-101 tmp_codex/focal.json
copiaparteD5 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD5.json
parteD6 rc=0 19s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:102-115 tmp_codex/focal.json
copiaparteD6 rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/parteD6.json
completaD rc=1 69s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000
copiacompletaD rc=0 0s timeout -k 8 280 cp reports/mutation/mutation.json tmp_codex/salidas/completaD.json
cotejoD rc=0 0s timeout -k 8 280 node tmp_codex/cotejarD.cjs
diffD rc=0 0s timeout -k 8 280 git diff --check
cachedD rc=0 0s timeout -k 8 280 git diff --cached --check
```

Siguiente paso: auditar el acumulado de A a D y el cotejo antes de integrar.
