# F0-CUERPOB · #0188

## Skills usadas

- superpowers:test-driven-development para los dos contraejemplos, el rojo sobre el índice acumulado, el cambio mínimo y la repetición rojo/verde al corregir el contador.
- superpowers:verification-before-completion para la guarda, las pruebas focales, la verificación de producto, el cotejo de mutantes y ambos diffs.

## Bloqueado

Nada pendiente para la aceptación agregada. El tramo 1–47 finalizó con código 1 por su puntuación local de 4/6. Se incluye completo en el resultado global. No se modificó el umbral.

## Cambiado

- `src/llm/anthropic.ts` limita el diagnóstico al rechazo SyntaxError de json() del éxito HTTP y restaura la propiedad propia o heredada en finally.
- `tests/llm/anthropic-cuerpo.test.ts` conserva los 19 controles y añade 8 en normal y beta, con contador de peticiones y lecturas, restauración y comprobaciones de saldo en esquemas aislados.

## Encontrado

- La revisión y el dictamen D32 se leyeron desde el repo principal. Los dos rojos se confirmaron en las dos rutas, tanto con seguimiento como con Postgres. El cuerpo nulo propagaba SyntaxError y el fallo posterior de request-id quedaba oculto por LlmUnavailableError.
- El SDK conserva su APIPromise y su lectura. La envoltura invoca json con el receptor original, devuelve los datos válidos y propaga intactos los demás rechazos para que el SDK clasifique los cortes. El centinela de request-id se instala tras obtener JSON válido. Se comprueba su identidad, liberación y ausencia de registro del diagnóstico. El cuerpo nulo conserva 100 o 301 micros, sin asiento hasta la conciliación acreditada. Tras el fallo interno se puede reservar el presupuesto completo de 110 o 311 micros.
- Vitest llama a then al espiar create para guardar el resultado de la promesa. Esto adelantaba el parseo a asResponse en las pruebas con espía. Se cuenta la invocación por ruta delegando en el método real sin consumir la promesa. Se repitió el rojo con el contador definitivo.
- En la primera orden pnpm intentó descargar dependencias automáticamente. El entorno bloqueó la conexión al registro. Se restauró node_modules desde el principal tras cotejar los manifiestos y se desactivó esa comprobación en modo offline. Sin llamadas a Anthropic ni mediciones.
- Postgres efímero mediante herramientas/verificar.mjs producto y la verificación del proyecto en 127.0.0.1:5433. Sin marca, la guarda omitió las 27 pruebas del archivo con el filtro indicado. Con marca pasaron las 196 focales, incluidos los seis casos Postgres. Producto pasó 2195 pruebas en 89 archivos y omitió 3 de trabajador-aislado.test.ts.
- La ejecución íntegra dryRunOnly contó 207 mutantes y 196 pruebas. Como no escribe un JSON nuevo, tmp_codex/instrumentar-b.mjs usó el instrumentador instalado con las opciones de la configuración focal sobre la misma fuente para obtener las claves completas. tmp_codex/cotejar-b.py comparó por archivo, operador, sustitución y ambas posiciones de línea y columna en base uno, preservando multiplicidades y verificando la fuente de cada informe. Coincidieron 207 de 207, incluidos 48 multilínea. Cero faltantes y cero sobrantes. Solo se usaron tramos completos.

| Líneas | Total | Multilínea | CompileError | Muertos | Supervivientes | Sin cobertura | Timeout |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1–47 | 17 | 3 | 11 | 4 | 2 | 0 | 0 |
| 48–93 | 36 | 11 | 19 | 16 | 1 | 0 | 0 |
| 94–144 | 59 | 12 | 21 | 34 | 2 | 1 | 1 |
| 145–200 | 64 | 10 | 34 | 30 | 0 | 0 | 0 |
| 201–239 | 31 | 12 | 13 | 16 | 1 | 0 | 1 |
| Total | 207 | 48 | 98 | 100 | 6 | 1 | 2 |

**100/109 = 91,74 %** de muertos sobre puntuables. Los Timeout de las líneas 131 y 213 solo cuentan en el denominador. Supervivientes en 29, 30, 55, 108, 137 y 206. Sin cobertura en 104. Informes en tmp_codex/salidas/b-<inicio>-<fin>.json, b-integra.json y b-cotejo.txt.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/b-<etiqueta>.txt. TMPDIR en tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se usaron pnpm_config_verify_deps_before_run=false, pnpm_config_offline=true y N8N_PESADO_DIR en tmp_codex/pesado. Guarda de ausencia de .env.local y web/.env.local, incluidos enlaces, código 0 antes de cada ejecución.

- ctx_resume, mkdir -p tmp_codex/salidas, pwd, git status --short, command -v timeout, which pnpm, which node, node -v, pjm brief, pjm search F0-CUERPO y pjm precheck src/llm/anthropic.ts desde el principal — 0. Consultas locales agrupadas con ctx_execute mediante ls, wc, find, cat, grep, head, tail, awk, sed, cut, tr, du, node y python3 sobre reglas, mapa, guía Next/Vitest, skills, revisión, recibo, D32, proveedor, SDK, Vitest, Postgres, Stryker e informes — 0 salvo rutas ausentes en el worktree o dependencias incompletas (1/2) y búsquedas sin coincidencias (1, incluidos cero centinelas privados en verde2).
- cmp package.json y cmp pnpm-lock.yaml frente al principal, mv node_modules tmp_codex/deps-incompletas y timeout 120 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules — 0. Ediciones con python3, copia temporal del cambio, git show :src/llm/anthropic.ts para repetir el rojo y cp de restauración — 0.
- rojo falló por pnpm. rojo2 y rojo3 dieron 8 fallos esperados y 19 éxitos cada uno. verde dio 6 fallos y 190 éxitos por el espía de create. verde2 pasó tras corregirlo. Se detallan código, duración, etiqueta y orden.

```text
1 77s rojo timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
1 8s rojo2 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
1 10s verde timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
1 6s rojo3 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
0 14s verde2 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
0 1s guarda timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
0 32s verificar timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 33s dry timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
1 59s 1-47 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-47 tmp_codex/focal.json
0 43s 48-93 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:48-93 tmp_codex/focal.json
0 59s 94-144 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:94-144 tmp_codex/focal.json
0 43s 145-200 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:145-200 tmp_codex/focal.json
0 50s 201-239 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:201-239 tmp_codex/focal.json
```

- Copia y recuento de informes con python3 tras cada tramo — 0. node tmp_codex/instrumentar-b.mjs — 0. python3 tmp_codex/cotejar-b.py 1-47 — 1 y con 48-93 — 1 por Counter.total no disponible en el Python local. Tras usar sum, cotejo de los dos primeros tramos — 0. python3 tmp_codex/cotejar-b.py 1-47 48-93 94-144 145-200 201-239 — 0.
- git diff --stat, git diff --cached --stat, git diff --numstat, git diff --check y git diff --cached --check — 0. git status --short — 0, solo los dos archivos permitidos con índice acumulado intacto. Sin commit.

Siguiente paso: auditar la reparación junto al índice acumulado y los cinco informes completos.
