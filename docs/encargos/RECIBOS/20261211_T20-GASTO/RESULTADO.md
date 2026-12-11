# T20-GASTO · Reapertura 4

Base `9492097`, rama `codex/gasto`. El coste del informe de evaluación coincide con la diferencia en el registro de Postgres real, **0,000092 €** en la prueba de regresión.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables al worktree.
- `superpowers:brainstorming` para delimitar el cambio al contador de la evaluación y conservar la reserva atómica de D3.
- `superpowers:systematic-debugging` para reproducir TS2741 y seguir la llamada desde `settle` hasta `costeEur`.
- `superpowers:test-driven-development` para comprobar el informe a 0 € en rojo y repetir la prueba con el cargo liquidado.
- `superpowers:verification-before-completion` para comprobar códigos, cobertura por archivo y alcance del diff.
- `cierre-de-sesion` para validar la documentación y dejar este recibo al coordinador.

## Bloqueado

- La verificación integral quedó incompleta en Stryker. Se interrumpió con código 130 después de comprobar que aún estimaba unos 24 minutos de trabajo, por encima del límite de cinco minutos por orden. Las tres comprobaciones pedidas en la reapertura terminaron con código 0.
- `ctx_resume` no estaba disponible. Se recuperó el estado desde Git, el encargo y los recibos locales por CLI.

## Cambiado

- `eval/cli.ts` — conecta el contador de la evaluación al almacén de Postgres y acumula microeuros liquidados.
- `src/llm/budget.ts` — comunica los importes de las filas insertadas en `llm_spend` tras completar `add` o `settle`.
- `tests/eval/run.test.ts` — compara `costeEur` de un informe con el incremento de `llm_spend` en un esquema de prueba de Postgres real.
- `tmp_codex/RESULTADO.md` — recibo de la reapertura.
- `tmp_codex/salidas/` — logs, cobertura y temporales de verificación.

## Encontrado

- **P1-8 de T16** → `D3_CRUCE_5_EUROS` y `D3_DOS_INSTANCIAS` en `tests/llm/reserva.test.ts:123` y `:167` → reserva atómica en `src/llm/budget.ts:51-74`. Las dos pruebas existentes se ejecutaron con el Postgres local.
- **P1-8, choque T20/T24 en el informe** → `informa el coste liquidado de la evaluación según el registro de Postgres` en `tests/eval/run.test.ts:381` → `eval/cli.ts:36-37` y `:56`, `src/llm/budget.ts:77-88`. En rojo, Postgres había añadido 0,000092 € y el informe daba 0 €. La prueba arranca con 0,10 € históricos, liquida el consumo de un proveedor simulado y compara el coste con el saldo real antes y después.
- El contador recibe los importes redondeados que devuelve `INSERT … RETURNING`. Las reservas, liberaciones y liquidaciones repetidas sin filas nuevas aportan cero al coste. Esto evita contar un cargo ajeno observado al consultar el saldo global y conserva el bloqueo de la reserva en Postgres.
- Postgres 17 estaba disponible en `127.0.0.1:5433`. Se usó `DATABASE_URL` de `.env.example`, con un esquema aislado para la regresión. Las llamadas del proveedor y los datos del BOE fueron locales y sintéticos o extraídos de fixtures.
- `pnpm typecheck` actualizó el `tsconfig.tsbuildinfo` ignorado que ya existía. La comprobación de producto dirige su caché incremental a `tmp_codex/salidas/`.

## Órdenes ejecutadas

Las pruebas usaron `TMPDIR="$PWD/tmp_codex"` y `N8N_LIVE=0`. Las de Postgres usaron la URL de `.env.example`; la cobertura usó además `N8N_VERIFICAR=1`. Los scripts de pruebas y de producto usaron la cola común.

| Orden | Código y salida resumida |
|---|---|
| `pjm brief`, `pjm search 'reserva de gasto'`, `pjm precheck` de los tres archivos versionados | 0. Consultas de solo lectura desde el repo principal. Aviso de frecuencia de cambios en `eval/cli.ts` y `tests/eval/run.test.ts`. |
| `docker-compose … ps db` y `pg_isready -h 127.0.0.1 -p 5433` | 0. Contenedor sano y puerto disponible. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0. Lockfile al día, pnpm 12.8.1. `salidas/t20-r4-install.txt`. |
| `pnpm typecheck` al inicio | 2. TS2741: falta `reserve` en el envoltorio del CLI. `salidas/t20-r4-typecheck-base.txt`. |
| `pnpm test tests/eval/run.test.ts -t 'informa el coste liquidado'` antes del arreglo | 1 esperado. `expected +0 to be 0.000092`. `salidas/t20-r4-rojo.txt`. |
| `pnpm test tests/eval tests/llm tests/cache/migrate.test.ts tests/server/deps.test.ts` | 0. 271 pruebas aprobadas en 13 archivos. `salidas/t20-r4-area.txt`. |
| `pnpm typecheck` | 0. `$ tsc --noEmit`. `salidas/t20-r4-typecheck.txt`. |
| `pnpm lint` | 0. `$ eslint --max-warnings 0`. `salidas/t20-r4-lint.txt`. |
| `N8N_VERIFICAR=1 DATABASE_URL=… pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/t20-r4-coverage` | 0. 658 pruebas aprobadas en 37 archivos. `budget.ts` al 100 % en líneas (47/47), ramas (14/14), funciones (19/19) y sentencias (55/55). `salidas/t20-r4-cobertura.txt`. |
| `pnpm test` | 0. 658 pruebas aprobadas en 37 archivos. `salidas/t20-r4-suite.txt`. |
| `node herramientas/saber.mjs lint` | 0. 13 páginas válidas, avisos de topes 40/40 y 30/30. `salidas/t20-r4-saber.txt`. |
| `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs producto sh -c '…'` | 130. Se ejecutó la cadena de `pnpm verificar` con los temporales acotados. Typecheck, lint y cobertura completados, y `jscpd` informó `No duplicates found`. Stryker completó la prueba inicial y se interrumpió tras procesar 622 de 3489 mutantes. Avisó de una opción desconocida para la ruta del JSON y la interrupción precedió a la escritura de ese informe. `salidas/t20-r4-verificar-producto.txt`. |
| `node herramientas/pesado.mjs estado` | 0. Cola vacía tras la interrupción. `salidas/t20-r4-estado-cola-final.txt`. |
| `git diff --check`, `git diff --cached --exit-code`, `git status --short --branch` | 0. Tres archivos versionados modificados dentro de la lista permitida e índice intacto. |

Siguiente paso: auditar e integrar el diff de la reapertura junto con este recibo.
