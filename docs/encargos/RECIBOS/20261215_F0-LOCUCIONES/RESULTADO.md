# F0-LOCUCIONES · #0206 y #0186

## Skills usadas

- `superpowers:test-driven-development` para reproducir ambas incidencias con los tests antes de editar el producto y comprobar después el verde.
- `superpowers:verification-before-completion` para verificar el oráculo, el producto con Postgres temporal, los diffs y el inventario íntegro de mutantes de la fuente final.

## Bloqueado

Ninguno. La verificación de producto y la aceptación global de mutación quedaron completas.

## Cambiado

- `src/pipeline/plan.ts` admite «de» y «del» en los marcadores temporales vigentes y conserva la ambigüedad cuando una barra monetaria carece de un período completo y el texto no aporta un indicio cuantitativo suficiente.
- `tests/pipeline/plan.test.ts` cruza locuciones, preposiciones, variantes de espacios y de caja, alternativas, monedas, barras y períodos, y conserva controles con límites de palabra, fechas independientes, artículos, magnitudes, decimales, millares y turnos separados.

## Encontrado

- En rojo, fallaron las ocho combinaciones nuevas de locución y preposición, devolviendo hoy ante un importe ambiguo. En las tres monedas, algunos importes con barra vacía admitían el propio año como fecha. El verde final tuvo 160 aprobadas de 160. El oráculo tuvo 2408 de 2408 sin discrepancias. La verificación de producto tuvo 2211 aprobadas en 88 archivos y 3 omitidas, con 100 % de cobertura de `plan.ts`.
- Las locuciones siguen requiriendo un límite de palabra y separación antes de las cifras. Las alternativas mantienen las reglas de unidad compartida de F0-CONTEXTO. El decimal, las magnitudes, los límites y las referencias de artículo conservan el indicio que ya aportaban.
- El worktree carecía de dependencias. Se cotejaron los manifiestos con el repositorio principal y se copiaron las dependencias ignoradas. El primer arranque de pnpm intentó reinstalar y el entorno denegó la red. Con las dependencias locales copiadas se omitió esa comprobación automática y se usó la cola temporal `tmp_codex/pesado` tras un EPERM en la cola por defecto. Ambas verificaciones usaron la base efímera del envoltorio de producto en `127.0.0.1:5433`. Las pruebas y la mutación se ejecutaron con `GIT_DIR=/nonexistent`.
- El lint detectó complejidad 13 en la primera solución verde. Se trasladó la clasificación de la barra a la función existente `cantidadAmbigua` y la verificación completa volvió a pasar.
- En Stryker 10.1.1, fijar `testFiles` en la configuración de Stryker hizo que los mutantes estáticos se activaran en `beforeAll`, después de cargar el módulo. La traza temporal confirmó que el modo era `runtime` y solo aparecía el identificador activo en ese gancho. La configuración final selecciona exclusivamente `tests/pipeline/plan.test.ts` en un archivo temporal de Vitest y usa `vmThreads`. Cada prueba seca ejecutó las mismas 160 pruebas. Los sondeos y los informes afectados quedaron fuera del cálculo.
- El cotejo verificó fuente idéntica y coincidencia de ruta, línea y columna inicial y final, mutador, reemplazo y multiplicidad. Incluyó 345 de 345 mutantes, con 17 multilínea. El cómputo incluyó el error de ejecución y excluyó los 42 errores de compilación. Quedaron **291 muertos de 303 puntuables (96,04 %)**.

| Tramo | Inventario | Muertos | Supervivientes | Errores de compilación | Errores de ejecución |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1–50 | 36 | 15 | 8 | 12 | 1 |
| 51–52 | 82 | 81 | 1 | 0 | 0 |
| 53–59 | 66 | 65 | 0 | 1 | 0 |
| 60–97 | 68 | 45 | 2 | 21 | 0 |
| 98–107 | 70 | 69 | 0 | 1 | 0 |
| 108–121 | 23 | 16 | 0 | 7 | 0 |

## Órdenes ejecutadas

- Lectura de AGENTS.md, docs/README.md, antecedentes del coordinador, skills de TDD y verificación y guía de Vitest de la versión instalada de Next. Código 0 en las lecturas. `git merge-base --is-ancestor 1bbaf99 HEAD`, código 0. Comprobación de ausencia de los dos `.env.local`, código 0.
- `cmp` de `package.json` y `pnpm-lock.yaml` con el repositorio principal y `timeout -k 8 280 cp -cR` de las dependencias locales. Código 0. La segunda copia tras el intento de reinstalación duró 16 s.
- Consulta de memoria con `pjm search "#0186"` desde el repositorio principal. Código 0.
- Las órdenes con código de salida, duración y argumentos completos figuran a continuación. El código 1 del tramo final 1–50 corresponde al umbral individual de Stryker. El informe de ese tramo quedó completo y cotejado.

```text
rojo rc=1 77s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts 
preparar rc=0 16s timeout -k 8 280 cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules 
rojo_puro rc=1 2s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run tests/pipeline/plan.test.ts 
verde_puro rc=0 4s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run tests/pipeline/plan.test.ts 
oraculo rc=0 2s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs 
verde rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts 
verde_producto rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts 
verificar rc=1 14s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes 
oraculo_final rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs 
focal_config rc=0 1s node -e const\ fs\ =\ require\(\"node:fs\"\)\;\ const\ c\ =\ JSON.parse\(fs.readFileSync\(\"stryker.config.json\"\,\ \"utf8\"\)\)\;\ c.testFiles\ =\ \[\"tests/pipeline/plan.test.ts\"\]\;\ c.tempDirName\ =\ \"tmp_codex/stryker-tmp\"\;\ c.jsonReporter\ =\ \{fileName:\ \"tmp_codex/salidas/mutacion.json\"\}\;\ fs.writeFileSync\(\"tmp_codex/focal.json\"\,\ JSON.stringify\(c\)\)\; 
inventario rc=0 3s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario.mjs 
verde_final rc=0 45s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts 
verificar_final rc=0 44s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes 
diff rc=0 1s git diff --check 
cached rc=0 0s git diff --cached --check 
mutar-1-50 rc=1 84s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json 
mutar-51-52 rc=1 78s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-52 tmp_codex/focal.json 
focal_forks rc=0 0s node -e const\ fs=require\(\"node:fs\"\)\;const\ p=\"tmp_codex/focal.json\"\;const\ c=JSON.parse\(fs.readFileSync\(p\)\)\;c.vitest=\{pool:\"forks\"\}\;fs.writeFileSync\(p\,JSON.stringify\(c\)\)\; 
mutar-52-52 rc=1 70s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-52 tmp_codex/focal.json 
focal_diagnostico rc=0 0s node -e const\ fs=require\(\"node:fs\"\)\;const\ p=\"tmp_codex/focal.json\"\;const\ c=JSON.parse\(fs.readFileSync\(p\)\)\;c.vitest=\{configFile:require\(\"node:path\"\).resolve\(\"tmp_codex/vitest.focal.mts\"\)\,pool:\"vmThreads\"\,related:false\}\;fs.writeFileSync\(p\,JSON.stringify\(c\)\)\; 
mutar-52-52 rc=1 21s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-52 tmp_codex/focal.json 
focal_estaticos rc=0 0s node -e const\ fs=require\(\"node:fs\"\)\;const\ p=\"tmp_codex/focal.json\"\;const\ c=JSON.parse\(fs.readFileSync\(p\)\)\;delete\ c.testFiles\;fs.writeFileSync\(p\,JSON.stringify\(c\)\)\; 
inventario_final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario.mjs 
mutar-51-52 rc=0 35s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-52 tmp_codex/focal.json 
mutar-1-50 rc=1 24s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json 
mutar-53-59 rc=0 32s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:53-59 tmp_codex/focal.json 
mutar-60-97 rc=0 33s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:60-97 tmp_codex/focal.json 
mutar-98-107 rc=0 39s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:98-107 tmp_codex/focal.json 
mutar-108-121 rc=0 23s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:108-121 tmp_codex/focal.json 
cotejo_final rc=0 0s timeout -k 8 280 python3 tmp_codex/cotejar.py 
estado rc=0 0s git status --short 
```

Las salidas de prueba, el inventario de `Instrumenter.instrument()` y los informes JSON de los seis tramos se guardaron en `tmp_codex/salidas/`.

Siguiente paso: auditar e integrar el encargo para cerrar #0206 y #0186.
