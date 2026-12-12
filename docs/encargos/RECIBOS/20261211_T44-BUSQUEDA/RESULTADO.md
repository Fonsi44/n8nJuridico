# T44-BUSQUEDA · Reapertura

## Skills usadas

- `superpowers:using-superpowers` para cargar las instrucciones aplicables.
- `superpowers:brainstorming` para contrastar el alcance con el diseño ya fijado en la reapertura.
- `superpowers:systematic-debugging` para aislar las dos regresiones y diagnosticar el arranque de la verificación.
- `superpowers:test-driven-development` para fijar las cuatro secuencias esperadas y ejecutar el rojo antes de editar el producto.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura, las mutaciones y el diff.
- `cierre-de-sesion` para documentar el estado y la evidencia en este recibo según las reglas del encargo.

## Bloqueado

- La mutación global está en ejecución. La evaluación en vivo corresponde al coordinador.

## Cambiado

- `src/pipeline/prompts.ts` trae del índice inicial las instrucciones al planificador para identificar la norma y buscar el tema en el articulado.
- `src/pipeline/run.ts` incorpora la reapertura en `relajaciones`. Con título, prueba solo título antes de trasladar palabras. Con solo texto, quita una frase cuando hay al menos dos.
- `tests/pipeline/prompts.test.ts` trae del índice inicial la prueba del contrato del planificador.
- `tests/pipeline/run.test.ts` verifica tres frases con títulos de una y dos palabras, el caso solo texto y el orden exacto con seis pasos. La prueba inicial del Estatuto sigue registrando las consultas y el límite de tres candidatas ante el conector de fixtures.
- `tmp_codex/RESULTADO.md` recoge alcance, decisiones y verificación.
- `tmp_codex/salidas/` conserva salidas, datos temporales de integración y auxiliares locales de verificación.
- `node_modules/` se restauró desde el almacén original mediante instalación offline con el lockfile congelado. El primer intento de ejecutar pnpm en la copia de prueba también dejó descargas en `.pnpm-store/`.

## Encontrado

- El bucle anterior quitaba dos frases incluso con tres o más. El retorno anticipado con título vacío impedía quitar la última frase en búsquedas por texto. El rojo de esta reapertura reprodujo ambas diferencias con las aserciones de secuencia.
- Las salidas preexistentes `salidas/tdd-rojo-offline.txt` y `salidas/tdd-verde.txt` registran la primera tanda. El rojo incluye el fallo de las consultas emitidas al conector de fixtures para el Estatuto y el verde registra 163 pruebas. La reapertura tiene su propio rojo y verde.
- Con dos o más frases se prueba una vez sin la última. Con título y al menos una frase se prueba después sin frases. Con una sola frase y sin título se conserva el único intento. El traslado reserva hasta tres pasos y el título conserva una palabra como mínimo. La llamada al conector sigue evitando consultas vacías y `NORMS_PER_SEARCH` sigue en `3`.
- `initdb` nativo falló en `shmget` con `Operation not permitted`. Para probar las integraciones se arrancó el PostgreSQL 17 disponible localmente mediante Docker con `--pull never --network none`, ficheros de datos en `tmp_codex/salidas/` y un enlace de sockets Unix. La puerta focal supone el mismo alcance de tests, cobertura y duplicados que la global y limita las mutaciones a `src/pipeline/run.ts:74-89`.
- Al comprobar la independencia de Git, `pnpm exec` intentó instalar dependencias automáticamente pese a `npm_config_offline=true` y descargó paquetes del registro. Esto incumplió la restricción de red. Se restauró la instalación con `--offline --frozen-lockfile` desde el almacén original y se repitió la prueba con el binario de Vitest instalado. Se usaron fixtures y dobles de prueba para BOE y Anthropic.
- El primer arranque focal de Stryker coincidió con esa instalación automática y falló en el análisis inicial con `Vitest failed to find the current suite`. La focal repetida tras restaurar las dependencias pasó.
- Los cambios ya preparados al iniciar el encargo siguieron en el índice. La reapertura aplica su diff en el árbol de trabajo. `git diff --check HEAD` y `git diff --cached --check` devolvieron 0.

## Órdenes ejecutadas

| Orden | Código y salida resumida |
| --- | --- |
| `pnpm test tests/pipeline -t relajaciones` | 1 antes del cambio. `Tests 4 failed / 1 passed / 160 skipped`. Fallaron las cuatro aserciones de las secuencias. `salidas/reapertura-rojo.txt`. |
| `pnpm test tests/pipeline` | 0. `Test Files 6 passed (6)` y `Tests 165 passed (165)`. `salidas/reapertura-verde.txt`. |
| `git rev-parse --show-toplevel` en la copia, con `GIT_CEILING_DIRECTORIES` | 128, `fatal: not a git repository`. `salidas/reapertura-sin-git-directo.txt`. |
| `pnpm exec vitest run tests/pipeline` en la copia | 1 durante la instalación implícita. `workspace hoist directory is not a real directory`. `salidas/reapertura-sin-git.txt`. |
| `./node_modules/.bin/vitest run tests/pipeline` en la misma copia | 0. `Test Files 6 passed (6)` y `Tests 165 passed (165)`. `salidas/reapertura-sin-git-directo.txt`. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/reapertura-typecheck.tsbuildinfo` | 0. `tsc --noEmit`. `salidas/reapertura-typecheck.txt`. |
| `pnpm lint` | 0. `eslint --max-warnings 0`. `salidas/reapertura-lint.txt`. |
| `node herramientas/saber.mjs lint` | 0. `ok: 17 páginas`, con avisos de topes para CLAUDE y DECISIONES. `salidas/reapertura-saber.txt`. |
| `pnpm duplicados` | 0. `Found 0 clones.` `salidas/reapertura-duplicados.txt`. |
| `pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir "$PWD/.pnpm-store"` | 1. `ERR_PNPM_NO_OFFLINE_TARBALL` para `openai@7.72.0`. `salidas/reapertura-deps-offline.txt`. |
| `pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir "$PWD/node_modules/.pnpm-store"` | 0. `Done in 741ms using pnpm v12.8.1`. `salidas/reapertura-deps-offline-original.txt`. |
| `pjm brief`, `pjm search 'relajaciones busqueda BOE'`, `pjm precheck src/pipeline/run.ts`, `pjm precheck tests/pipeline/run.test.ts`, desde el repo principal | 0 cada una. La búsqueda no devolvió coincidencias. Los prechecks avisaron de alta rotación. `salidas/reapertura-pjm-*.txt`. |
| `initdb` local, `docker run --pull never --network none` y `psql` por socket | 1 para `initdb` nativo, 0 para el contenedor final y 0 para `SELECT 1`. `salidas/reapertura-initdb.txt`, `salidas/reapertura-pg-arranque.txt` y `salidas/reapertura-pg-sonda2.txt`. |
| `pnpm verificar` sin Postgres | 1. `Falta DATABASE_URL para la verificación con Postgres`. `salidas/reapertura-verificar.txt`. |
| `pnpm test:cobertura --coverage.reportsDirectory tmp_codex/salidas/reapertura-cobertura` sin Postgres | 1. 834 pruebas pasaron y 17 quedaron omitidas. `src/llm/budget.ts` no alcanzó el umbral por archivo. `salidas/reapertura-cobertura.txt`. |
| `pnpm mutar --mutate src/pipeline/run.ts:74-89` sin Postgres | 0. 100,00 % según Stryker, con 28 mutantes eliminados, 2 por tiempo y 5 errores de compilación. `salidas/reapertura-mutar.txt`. |
| `pnpm verificar --mutate src/pipeline/run.ts:74-89` con Postgres por socket | 0. `Test Files 42 passed (42)`, `Tests 851 passed (851)`, 98,11 % de ramas, 0 clones y 100,00 % de mutaciones focales según Stryker, con 28 eliminadas, 2 por tiempo y 5 errores de compilación. `salidas/reapertura-verificar-focal.txt` y `salidas/reapertura-verificar-focal.rc.txt`. |
| `timeout -k 5s 175s pnpm verificar` con mutaciones globales y Postgres por socket | 124. Typecheck, lint, cobertura y duplicados pasaron. Último progreso registrado: `903/4654 tested`. `salidas/reapertura-verificar-global.txt` y `salidas/reapertura-verificar-global.rc.txt`. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm verificar --incremental --incrementalFile tmp_codex/salidas/reapertura-stryker-incremental.json`, tanda 1 | 124 por el límite de cuatro minutos. Último progreso `1637/4654 tested`. Stryker guardó el informe parcial al recibir SIGTERM. `salidas/reapertura-verificar-lote-1.txt`. |
| Misma orden, tanda 2 | 124. Stryker reutilizó 1.422 resultados. Último progreso `780/3232 tested` con guardado parcial. `salidas/reapertura-verificar-lote-2.txt`. |
| Misma orden, tanda 3 | 124. Stryker reutilizó 1.945 resultados. Último progreso `662/2709 tested` con guardado parcial. `salidas/reapertura-verificar-lote-3.txt`. |
| Misma orden, tanda 4 | 124. Stryker reutilizó 2.360 resultados. Último progreso `634/2294 tested` con guardado parcial. `salidas/reapertura-verificar-lote-4.txt`. |
| Misma orden, tanda 5 | 124. Stryker reutilizó 2.717 resultados. Último progreso `568/1937 tested` con guardado parcial. `salidas/reapertura-verificar-lote-5.txt`. |
| Sondas `psql` antes de la tanda 6 | 2 en los arranques fallidos. El socket del servidor tardó en aparecer y PostgreSQL informó que seguía en recuperación. Con un directorio de datos nuevo, `initdb --no-sync` y `fsync=off` en la instancia desechable, la sonda devolvió 0. |
| `pnpm verificar --incremental`, tanda 6 con `--max-min 3.5` | El lanzador devolvió 127 al editarse mientras aún se ejecutaba, lo que truncó la salida de esta tanda. El informe incremental avanzó de 3.292 a 3.795 resultados. |
