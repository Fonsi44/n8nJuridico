# T43-REINTENTOS

## Skills usadas

- `superpowers:using-superpowers` al seleccionar las habilidades del encargo.
- `superpowers:brainstorming` al precisar la secuencia de reserva, intento, liberación o liquidación y el contrato de diagnóstico. El diseño ya venía fijado por el encargo.
- `claude-api` al contrastar la jerarquía de excepciones con el SDK instalado de TypeScript.
- `superpowers:systematic-debugging` al reproducir el corte por conexión y comprobar que la reserva antes cubría una sola petición. También se aplicó al arranque de Postgres y a la primera pasada de TypeScript.
- `superpowers:test-driven-development` para reproducir los fallos de reintento, contabilidad y propagación antes de cambiar producción.
- `superpowers:verification-before-completion` para revisar los códigos de salida, la cobertura, las mutaciones y el diff final.
- `cierre-de-sesion` para el lint de documentación y este recibo. La integración está reservada al coordinador.

## Bloqueado

La mutación global de `pnpm verificar` quedó inconclusa dentro del límite de cinco minutos por orden. Pasaron TypeScript, lint, la suite completa con Postgres, cobertura y duplicados. Stryker instrumentó 4.345 mutantes y el último avance registró 286 evaluados. La orden terminó con código 124.

## Cambiado

- `src/llm/anthropic.ts` aplica hasta dos reintentos, calcula la espera, reserva por intento y registra la causa estructurada al terminar.
- `src/llm/provider.ts` añade el tipo de la causa técnica y el campo opcional de `LlmUnavailableError`. El cliente se sigue construyendo con `maxRetries: 0`.
- `src/pipeline/contrato.ts` añade `causaTecnica` a la abstención.
- `src/pipeline/run.ts` pasa la causa a la abstención conservando el mensaje público habitual.
- `eval/run.ts` incluye la causa disponible en la descripción que se escribe en el informe por caso.
- `tests/llm/provider.test.ts` cubre estados HTTP, tiempos, límite de intentos, negativa, gasto y logs sanitizados.
- `tests/llm/reserva.test.ts` verifica en esquemas independientes de Postgres las reservas distintas, la liquidación única, el agotamiento y la denegación del reintento por saldo concurrente.
- `tests/pipeline/run.test.ts` verifica que la causa de un fallo posterior a la planificación llega a la abstención.
- `tests/eval/run.test.ts` verifica que la causa sobrevive a la serialización del informe.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia local.

## Encontrado

- La espera base es de 250 ms y 500 ms, con hasta un 50 % de variación. Se toma el mayor valor entre la espera local y `Retry-After`, que admite segundos y fecha HTTP. Una espera superior al máximo del temporizador de Node termina con causa técnica, porque Node la convertiría en una espera de 1 ms.
- Los estados transitorios son 429, 500, 502, 503 y 529. El tiempo agotado de transporte del SDK pertenece a la familia de errores de conexión. El HTTP 408 queda fuera de la lista de estados indicada. Los demás errores HTTP terminan en la primera llamada y se registran solo por clase, estado y sitio. Las negativas con uso informado se liquidan y conservan la abstención de auditoría.
- El saldo se vuelve a comprobar mediante una reserva nueva justo antes de emitir cada petición. Si falla la liberación o la liquidación, se bloquea el almacén en el proceso y se conserva la reserva que haya quedado pendiente. Una reserva denegada por saldo mantiene la abstención de presupuesto.
- Se libera un intento que termina por excepción del SDK sin devolver información de uso, según el contrato del encargo. Los dobles verifican el libro local y no permiten comprobar si Anthropic llegó a facturar un intento cuyo transporte falló.
- El sandbox denegó memoria compartida al inicializar un Postgres nuevo. Se utilizó el Postgres 17.11 ya activo por socket Unix, con esquemas aislados para las pruebas focales y bases desechables para las verificaciones globales.
- `pjm search T43-REINTENTOS` no encontró entradas. `pjm search T20-GASTO` confirmó el antecedente del gasto liquidado. `pjm precheck` no emitió avisos.
- Se copiaron las dependencias instaladas desde el repositorio principal porque el almacén local no permitía la instalación offline. No se usaron la API de Anthropic, fuentes en vivo ni la red.

## Órdenes ejecutadas

Las salidas largas están en `tmp_codex/salidas/`. Se fijó `TMPDIR="$PWD/tmp_codex"`. El verificador usó su modo de Postgres suministrado por el entorno, mediante `GITHUB_ACTIONS=true` y una URL local por socket Unix. La precarga `verificar-temporales.mjs` dirigió los artefactos de cobertura y TypeScript a `tmp_codex/salidas/`.

- `git status --short`, lecturas de `AGENTS.md`, `docs/README.md`, SDK y configuración, y `git diff --check`. Código 0 en las comprobaciones.
- `pjm brief`, `pjm search T43-REINTENTOS`, `pjm search T20-GASTO` y `pjm precheck src/llm/anthropic.ts` desde el repo principal. Código 0.
- `pnpm install --offline --frozen-lockfile --store-dir .pnpm-store`. Código 1, faltaba el tarball de `@types/deep-eql`. `cp -cR ../n8nJuridico/node_modules .` terminó con código 0.
- `initdb -D "$TMPDIR/pg43" -A trust --no-locale -E UTF8`. Código 1, `shmget … Operation not permitted`. `pg_isready`, `psql -X -h /tmp -d postgres -Atc 'SELECT version()'` y comprobación con el cliente `pg` del proyecto. Código 0.
- La primera pasada roja sin Postgres terminó con código 1. Se corrigió la construcción de errores HTTP de los dobles para que usara cabeceras reales del tipo `Headers`, como exige el SDK. Registro `rojo.txt`.
- `pnpm exec vitest run --maxWorkers=2 tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts` antes de cambiar producción. Código 1, `28 failed | 189 passed (217)`. El intento de conexión no se repetía, la causa faltaba y el informe no la conservaba. Registro `rojo-pg.txt`.
- `pnpm test tests/llm tests/pipeline tests/eval/run.test.ts`. Código 0, primero `291 passed` y después `294 passed (10 files)`, con Postgres real. Registro final `areas-final.txt`.
- `pnpm typecheck --incremental false`. Código 2 en la primera pasada por un import ausente y comprobaciones de índices estrictas. Tras corregirlos, `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo`. Código 0.
- `pnpm lint`. Código 0.
- `node herramientas/saber.mjs lint`. Código 0, `ok: 17 páginas`. Avisos de tope existentes en `CLAUDE.md` y `docs/DECISIONES.md`.
- `pnpm mutar --mutate src/llm/anthropic.ts --testFiles tests/llm/provider.test.ts,tests/llm/reserva.test.ts` en la primera pasada. Código 1, `83.75 %`. Se añadieron pruebas de retención al fallar la liberación, variación de la espera y límite del temporizador. Registro `stryker-focal.txt`.
- `pnpm verificar --tempDirName tmp_codex/salidas/stryker-global --reporters clear-text,progress` con límite de 268 s. Código 124 en Stryker global. Las fases anteriores pasaron con `815 passed (40 files)` y `Found 0 clones`. Registro `verificar.txt`.
- `createdb -h /tmp <base temporal>` y `dropdb -h /tmp <base temporal>` para la verificación global. Código 0.
- Primera pasada de `pnpm verificar --mutate src/llm/anthropic.ts --testFiles tests/llm/provider.test.ts,tests/llm/reserva.test.ts` con límite de 267 s. Código 124. Pasaron 818 tests, todos los umbrales de cobertura y duplicados. Stryker ejecutó la pasada inicial en un sandbox sin `.git` y alcanzó 136 de 156 mutantes mientras corría la mutación global en paralelo. Registro `verificar-focal.txt`. La creación y el borrado de la base temporal terminaron con código 0.
- Repetición de `pnpm verificar --mutate src/llm/anthropic.ts --testFiles tests/llm/provider.test.ts,tests/llm/reserva.test.ts --tempDirName tmp_codex/salidas/stryker-verify-final --reporters clear-text,progress` con límite de 267 s. Código 0. `818 passed (40 files)`, cobertura de `anthropic.ts` de 100 % en líneas y 96,22 % en ramas, `Found 0 clones`. Stryker focal dio **91,25 %** frente al umbral de 85 % (70 eliminados, 3 por espera agotada, 6 supervivientes, 1 sin cobertura y 76 errores excluidos del cálculo por el corredor). Registro `verificar-final.txt`. Creación y borrado de la base temporal, código 0.

Siguiente paso: El coordinador puede auditar el diff y completar la pasada de mutación global en una ejecución con un presupuesto de tiempo adecuado.
