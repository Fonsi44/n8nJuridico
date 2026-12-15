# F0-CUERPO · #0188

## Skills usadas

- superpowers:test-driven-development para reproducir el fallo del SDK en rojo antes del cambio, pasar a verde y refactorizar.
- superpowers:verification-before-completion para comprobar guardas, pruebas, cobertura, mutación íntegra y diferencias.
- cierre-de-sesion en su modalidad Codex para dejar el recibo al coordinador.

## Bloqueado

Nada. Sin commits ni operaciones de integración.

## Cambiado

- `src/llm/anthropic.ts` comparte la lectura de la APIPromise entre normal y beta, conserva la reserva ante JSON ilegible y distingue los fallos que permiten liberar o reintentar.
- `tests/llm/anthropic-cuerpo.test.ts` añade 19 casos con SDK 1.19.0, fetch local, dobles, control de privacidad y conciliación en esquemas aislados de Postgres.

## Encontrado

- En rojo, el SDK propagaba SyntaxError con parte del cuerpo de un éxito HTTP. La rama genérica liberaba su reserva. El nuevo diagnóstico solo contiene sitio conexion, clase fija UnreadableResponseBody y el estado observado. Se exige APIPromise, respuesta ok, cuerpo consumido y SyntaxError al esperar el parseo de ese intento. La lectura de cabeceras queda fuera de la captura. No se repite la petición ni se valida el payload en general.
- Las pruebas distinguen 200 y 201, corte con APIConnectionError, rechazo 500, éxito válido, error del doble ordinario, error antes del consumo y fallo al consultar iteraciones después del parseo. Sin centinelas privados en la salida focal final. El corte exige nueva reserva y saldo. Los HTTP explícitos liberan. Se conserva #0187.
- Para aislar la aritmética se fijó la entrada a coste cero y la salida a un micro por token. Se comprobaron 100 y 301 micros retenidos con topes de 110 y 311, respectivamente. Se cotejaron id, fecha UTC de seis decimales e importe antes y después de la denegación, con libro vacío. Tras acreditar 10 micros se denegó reservar un micro de más y se admitió exactamente otra llamada. Dos asientos de 10 y 2 micros, total 12, sin reservas finales.
- Solo Postgres efímero del envoltorio en 127.0.0.1:5433. Sin API externa, claves reales ni medición. El worktree carecía de dependencias. Se copió node_modules del principal tras cotejar manifiesto y lockfile.
- La primera verificación detectó complejidad 11/10 en complete. Se agrupó el tratamiento de la reserva fallida en handleFailedReservation. La primera mutación motivó controles adicionales sobre el consumo del cuerpo, la ruta invocada y la denegación del reintento.
- Resultado final íntegro en reports/mutation/mutation.json. De 197 mutantes, 95 CompileError excluidos, 102 puntuables, 94 muertos, 5 supervivientes, 1 sin cobertura y 2 Timeout (80 y 185). **94/102 = 92,16 %** sin contar los tiempos agotados como muertos. Stryker informa 94,12 % al incluirlos. Sin tramos ni ejecuciones parciales.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/<nombre>.txt. Tiempos de pared en segundos. Cada comprobación se ejecutó por separado con guarda de ausencia de .env.local y web/.env.local, incluidos enlaces (0). Entorno `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_verify_deps_before_run=false N8N_PESADO_DIR="$PWD/tmp_codex/pesado"`.

- ctx_resume, mkdir -p tmp_codex/salidas, pwd, git status --short, which timeout pnpm docker, node -v, pnpm --version, docker ps filtrado por 5433 y pjm precheck src/llm/anthropic.ts desde el principal — 0. Consultas locales agrupadas con ctx_execute (head, tail, sed, grep, rg, find, wc, ls, cat, node) sobre reglas, mapa, skills, recibo previo, guía Next/Vitest, proveedor, SDK, almacén, pruebas y configuración — 0 por tanda, salvo búsquedas sin coincidencias (1) y dependencias ausentes (ls 2, require.resolve 1). Consultas de menos de 2 s por tanda.
- cmp de package.json y pnpm-lock.yaml con el principal — 0 ambos. `timeout 100 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules` — deps 0, 21 s.
- Creación del test con cat y ediciones con apply_patch — 0, menos de 1 s cada una.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts` — rojo 1, 6 s. 6 fallos esperados por SyntaxError en vez de LlmUnavailableError, 9 pasaron.
- `timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'` — guard 0, 1 s, 15 omitidas. guardfinal 0, 4 s, 19 omitidas, incluidos ambos casos Postgres sin marca.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts` — green 0, 11 s, 184 aprobadas. greenfinal 0, 11 s, 188 aprobadas en 3 archivos.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` — verificar 1, 7 s por complejidad. verificar2 0, 52 s, 2183 aprobadas y 3 omitidas. fullfinal 0, 18 s, 2187 aprobadas y 3 omitidas en 89 archivos. Tipos, lint y duplicados correctos (0,11 %). anthropic.ts con 100 % de líneas y 97,22 % de ramas.
- `node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/anthropic-cuerpo.test.ts", "tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'` — config y configfinal 0, menos de 1 s cada una.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts tmp_codex/focal.json` — mut 0, 123 s, 92/102 muertos (90,20 %). mutfinal 0, 170 s, 188 pruebas iniciales, 94/102 muertos (92,16 %).
- node sobre los dos informes JSON — 0. grep -c de centinelas en greenfinal — 1, cero coincidencias. git diff --check — 0. git diff --cached --check — 0. git status --short — 0, solo los dos archivos permitidos. Menos de 2 s por tanda.

Siguiente paso: auditar el cambio y el recibo de #0188 antes de integrar.
