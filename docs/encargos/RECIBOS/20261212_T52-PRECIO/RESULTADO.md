# T52-PRECIO · Tarifa larga de Haiku 5.5

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables y `superpowers:brainstorming` para revisar el alcance del diseño ya fijado en el encargo.
- `superpowers:test-driven-development` para reproducir los fallos de configuración, liquidación y reserva con el cliente simulado y el Postgres del proyecto antes de modificar el producto.
- `superpowers:systematic-debugging` para diagnosticar el almacén de dependencias vacío y la espera en la cola común.
- `superpowers:requesting-code-review` y `superpowers:receiving-code-review` para reproducir y corregir el caso en que la caché corta configurada puede costar más que la tarifa larga.
- `superpowers:verification-before-completion` para comprobar los códigos de salida y revisar el diff.
- `claude-api` para consultar la referencia de migración local. La copia disponible carece del apartado de Haiku 5.5 citado en el encargo. Se aplicó el contrato de precios facilitado por el coordinador.
- `cierre-de-sesion` para el lint documental y este recibo según las reglas de cierre del encargo.

## Bloqueado

- `pnpm verificar --sin-mutantes` agotó dos veces el plazo de 285 s antes de iniciar la verificación. La cola común mostraba dos trabajos activos y CPU libre inferior al mínimo del 15 %. Las comprobaciones de producto se ejecutaron por separado.
- La mutación de ambos archivos completos quedó inconclusa dentro del límite de cinco minutos por comando. La corrida directa recorrió 53 de 290 mutantes. El intento limitado al cálculo y la configuración llegó a 57 de 70. Ninguno emitió una puntuación final con la que acreditar el 85 % exigido.

## Cambiado

- `.env.example` documenta las tres variables, los importes en EUR y los multiplicadores de caché del tramo largo.
- `src/llm/provider.ts` valida la configuración conjunta antes de construir el proveedor. El umbral debe ser un entero positivo seguro y las tarifas deben ser positivas y finitas.
- `src/llm/anthropic.ts` selecciona la tarifa con la suma de tokens nuevos, leídos y escritos en caché al liquidar. Reserva la mayor cota de coste entre los tramos posibles con la estimación de bytes UTF-8 y el margen existente.
- `tests/llm/provider.test.ts` cubre el límite inclusivo de la tarifa corta, el coste de entrada, salida y caché, la reserva por tramo y la configuración inválida.
- `tests/llm/reserva.test.ts` comprueba en un esquema aislado de Postgres el rechazo antes de llamar al proveedor, la retención del importe y la escritura de un único cargo de 0,040000 EUR al liquidar.
- `tmp_codex/RESULTADO.md` recoge el resultado de la entrega.
- `tmp_codex/salidas/` contiene las salidas completas de comprobación.

## Encontrado

- El tramo largo se activa cuando se definen las tres variables. Las tres ausentes conservan la configuración anterior. Una variable presente y vacía produce un error de configuración.
- La selección del tramo excluye los tokens de salida. `llm_spend.input_tokens` conserva su significado de entrada nueva y el importe incluye la caché. Los importes de caché larga derivan de la tarifa larga de entrada.
- La revisión reprodujo una infrarreserva con un precio corto de escritura de caché de 10 EUR/MTok. La estimación cruzó el umbral y la respuesta real quedó en el tramo corto. Con un tope de 0,10 EUR, la versión anterior del parche permitía liquidar alrededor de 0,50 EUR. La corrección limita la cota corta al umbral y reserva el mayor importe entre ambas cotas.
- Para una llamada con advisor, la reserva del ejecutor incluye la cota existente de las iteraciones posibles al elegir tramo. El advisor conserva sus precios propios.
- El evaluador comparte la factoría del proveedor. El cálculo se aplica a los consumidores de esa factoría que configuren las tres variables. El encargo no modificó el evaluador ni la configuración local.
- Las pruebas de integración usaron el contenedor existente `n8njuridico-db-1` en `127.0.0.1:5433` y esquemas de prueba con nombre aleatorio. Todas las respuestas de Anthropic fueron simuladas.

## Órdenes ejecutadas

- `pjm brief`, `pjm search 'tarifa larga Haiku presupuesto caché'` y `pjm precheck` desde el repo principal para los cinco archivos del parche → 0. La búsqueda no devolvió coincidencias. Las comprobaciones de archivos terminaron con «no warnings».
- `pnpm install --offline --frozen-lockfile --store-dir "$PWD/tmp_codex/pnpm-store"` → 1, `ERR_PNPM_NO_OFFLINE_TARBALL` en el almacén nuevo. `pnpm install --frozen-lockfile --store-dir "$PWD/tmp_codex/pnpm-store"` → 0 con pnpm 12.8.1.
- `docker ps` y `pg_isready -h 127.0.0.1 -p 5433 -U chat -d chat` → 0. Salida de Postgres `127.0.0.1:5433 - accepting connections`.
- Rojo. `pnpm exec vitest run tests/llm --maxWorkers=1 -t 'tramo|liquida el prompt|configurar solo|valida ANTHROPIC_PRICE_LONG|tarifa larga de Haiku'` → 1, 17 fallos y 4 casos correctos en la selección. Los fallos incluyeron `expected 0.006750000000000001 to be close to 0.03375`, aceptación de configuración incompleta y resolución de la llamada donde Postgres debía denegar la reserva. [Salida](salidas/llm-rojo-focal.txt)
- Rojo de la revisión. `pnpm exec vitest run tests/llm/provider.test.ts --maxWorkers=1 -t 'protege el presupuesto'` → 1. La llamada se completó pese a que la tarifa corta de caché podía sobrepasar el tope. [Salida](salidas/llm-rojo-cache.txt)
- `pnpm test tests/llm` → 124. Se agotó el plazo de 285 s en cola. [Salida](salidas/llm-rojo.txt)
- Verde. `GIT_DIR=/nonexistent pnpm exec vitest run tests/llm --maxWorkers=2` → 0. `Test Files 3 passed (3)`, `Tests 114 passed (114)`, con `DATABASE_URL` del Postgres del proyecto. [Salida](salidas/llm-sin-git.txt)
- Cobertura focal. `GIT_DIR=/nonexistent pnpm exec vitest run tests/llm --maxWorkers=1 --coverage --coverage.include=src/llm/anthropic.ts --coverage.include=src/llm/provider.ts --coverage.reportsDirectory=tmp_codex/salidas/cobertura-llm --coverage.reporter=text` → 0. `114 passed`, 100 % de líneas y 97,95 % de ramas entre los dos archivos. [Salida](salidas/cobertura-llm.txt)
- Cobertura de producto. `GIT_DIR=/nonexistent N8N_VERIFICAR=1 N8N_LIVE=0 pnpm exec vitest run --maxWorkers=1 --coverage --coverage.reportsDirectory=tmp_codex/salidas/cobertura-producto --coverage.reporter=text` → 0. `42 passed (42)` archivos y `865 passed (865)` pruebas con Postgres real y los umbrales por archivo del repositorio. Cobertura global de 99,93 % de líneas y 98,12 % de ramas. [Salida](salidas/cobertura-producto.txt)
- `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` → 0. `tsc --noEmit` terminó sin diagnósticos. [Salida](salidas/typecheck.txt)
- `pnpm lint` → 0. `eslint --max-warnings 0` terminó sin diagnósticos. [Salida](salidas/lint.txt)
- `pnpm duplicados` → 0. `Found 0 clones` y `0.00%` de duplicación. [Salida](salidas/duplicados.txt)
- Primer `pnpm verificar --sin-mutantes` → 124. Se agotó el plazo de 285 s en cola. [Salida](salidas/verificar.txt)
- Segundo `pnpm verificar --sin-mutantes` → 124. Se agotó el plazo de 285 s en cola. [Salida](salidas/verificar-reintento.txt)
- `node herramientas/pesado.mjs estado` → 0 en las cuatro consultas y en la comprobación final. El último estado registró 0,28 % de CPU libre, 31,00 % de memoria libre y dos trabajos activos. [Salida](salidas/cola-final.txt)
- `pnpm mutar --mutate src/llm/anthropic.ts,src/llm/provider.ts --tempDirName tmp_codex/salidas/stryker-tmp --cleanTempDir always --reporters clear-text,progress` → 124. Se agotó el plazo de 285 s en cola. [Salida](salidas/stryker.txt)
- `pnpm exec stryker run --mutate src/llm/anthropic.ts,src/llm/provider.ts --testFiles 'tests/llm/*.test.ts' --concurrency 1 --tempDirName tmp_codex/salidas/stryker-tmp --cleanTempDir always --reporters clear-text,progress` → 124 tras 250 s. Stryker local instrumentó solo los dos archivos, con 290 mutantes. Pasó el arranque de Vitest y alcanzó 53 mutantes probados, con 3 supervivientes en ese punto. La ejecución parcial carece de puntuación final. [Salida](salidas/stryker-focal.txt)
- `pnpm exec stryker run --mutate 'src/llm/anthropic.ts:99-144,src/llm/anthropic.ts:164-166,src/llm/provider.ts:66-77,src/llm/provider.ts:96-100' --testFiles tests/llm/provider.test.ts --concurrency 1 --tempDirName tmp_codex/salidas/stryker-tarifa-tmp --cleanTempDir always --reporters clear-text,progress` → 124 tras 250 s. Pasó el arranque de Vitest y alcanzó 57 de 70 mutantes probados, con 1 superviviente en ese punto. [Salida](salidas/stryker-tarifa.txt)
- Limpieza de los dos sandboxes temporales de Stryker con `rm -r` y `rmdir` → 0.
- `node herramientas/saber.mjs lint` → 0. `ok: 17 páginas`. Avisó de los topes de `CLAUDE.md` y `docs/DECISIONES.md`. [Salida](salidas/saber-lint.txt)
- `git diff --check` → 0.

Siguiente paso: Ejecutar la puerta integrada y la mutación completa con capacidad en la cola y activar el tramo largo definiendo juntas las tres variables.
