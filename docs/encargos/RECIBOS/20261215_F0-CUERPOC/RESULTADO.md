# F0-CUERPOC · #0188 y #0193

## Skills usadas

- superpowers:test-driven-development para reproducir los tres fallos sobre el índice B antes de editar el proveedor y comprobar la corrección. Segundo ciclo para un transporte que lanza al instalar el observador.
- superpowers:verification-before-completion para contrastar la guarda, las pruebas con Postgres, la verificación sin mutantes, el inventario, los informes completos y ambos diffs.

## Bloqueado

Nada pendiente para la aceptación agregada. El tramo 1–48 terminó con código 1 por su puntuación local de 4/6. Se incluyó íntegro. El último tramo tuvo dos mutantes con tiempo agotado, incluidos en el denominador y excluidos de los muertos.

## Cambiado

- `src/llm/anthropic.ts` conserva la promesa del SDK, observa localmente el rechazo sin sustituirlo, restaura json, distingue el fallo no observable y selecciona clases de diagnóstico fijas por tipo SDK.
- `tests/llm/anthropic-cuerpo.test.ts` contrasta normal y beta con el SDK directo, vigila el acceso al nombre y la privacidad, y amplía la prueba protegida de Postgres.

## Encontrado

- Rojo sobre B en ambas rutas. La instalación sobre un éxito no extensible producía TypeError, el SyntaxError con ECONNRESET se sustituía antes de que el SDK pudiera clasificarlo y el nombre privado llegaba a la causa. En rojo2 hubo 108 fallos y 37 éxitos. La matriz comprueba también el rechazo que conserva la promesa original después del intento.
- El oráculo pasó 48/48. La matriz de producto cubrió 88 combinaciones, incluidas las del oráculo, más propiedad sellada, solo lectura configurable, accesor y proxy que impide definir json. En la variante sin propiedad propia se contrasta el consumo con bodyUsed y el resultado del SDK. No se toca el prototipo para interceptar esa lectura. Las demás variantes comprueban una lectura y su receptor por identidad.
- Un fallo de instalación deja leer al SDK. Si en ese caso escapa SyntaxError tras éxito HTTP se retiene la reserva y se propaga el mismo objeto sin causa de cuerpo. Un fallo posterior a json observado libera. Si el SDK convierte el corte en conexión se reserva de nuevo antes de reintentar. Se conserva el estado HTTP y se usa APIError como clase genérica. Se vigilan name y constructor personalizado, la causa y stderr.
- Postgres temporal del verificador local en 127.0.0.1:5433 con N8N_VERIFICAR=1. Pasaron los 12 casos de Postgres de este archivo. El éxito cerrado liquidó 2 micros una vez. Los tres cortes conservaron tres reservas distintas de 100 micros cada una en normal o 301 en beta, sin asiento. La acreditación simulada las concilió por identidad con 10 micros cada una. La lectura no observable dejó una reserva intacta sin asiento, luego 10 micros acreditados y 2 de éxito posterior. Se comprobó el saldo. La guarda con URL inservible y sin N8N_VERIFICAR omitió las 167 pruebas del archivo entre filtro y guarda.
- Verde final focal de 336/336 en 3 archivos. Verificación general con 2335 aprobadas, 3 omitidas y 89 archivos aprobados. Cobertura de anthropic.ts del 100 % de líneas y 95,5 % de ramas. Sin llamadas al modelo, gasto ni medición.
- La primera ejecución de pnpm intentó reponer dependencias y el entorno bloqueó la conexión al registro. Se compararon los manifiestos con el principal y se repuso la instalación local desde allí como en B. Las siguientes ejecuciones usaron modo offline. En rojo3 el proxy de prueba falló por el receptor de los campos privados de Response. Corregido el doble, rojo4 reprodujo los diez fallos de instalación previstos.

### Mutación focal

Inventario directo del instrumentador con fuente íntegra y configuración focal del informe (sin ignoradores, sin exclusiones y plugins de mutador nulos). Se conservaron los ficheros de B y se adaptó solo la ruta de salidas de sus dos scripts. El dry run confirmó 240 mutantes y 336 pruebas. El cotejador comprobó fuente, ruta, ambas posiciones, operador, reemplazo y multiplicidad. Coincidieron 240 de 240, incluidos 53 multilínea. Cero faltantes y cero sobrantes.

| Líneas | Total | Multilínea | CompileError | Muertos | Supervivientes | Sin cobertura | Timeout |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1–48 | 17 | 3 | 11 | 4 | 2 | 0 | 0 |
| 49–126 | 64 | 16 | 31 | 29 | 4 | 0 | 0 |
| 127–189 | 64 | 12 | 24 | 37 | 2 | 1 | 0 |
| 190–245 | 64 | 10 | 34 | 30 | 0 | 0 | 0 |
| 246–284 | 31 | 12 | 13 | 15 | 1 | 0 | 2 |
| Total | 240 | 53 | 113 | 115 | 9 | 1 | 2 |

Resultado conservador de 115/127 = 90,55 %. Los dos tiempos agotados corresponden a BlockStatement y UpdateOperator de la línea 258.

## Órdenes ejecutadas

Salidas y tiempos en `tmp_codex/salidas/c/`. Entorno TMPDIR en tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se usaron pnpm_config_verify_deps_before_run=false, pnpm_config_offline=true y N8N_PESADO_DIR en tmp_codex/pesado.

- Código 0 para ctx_resume, pwd, git status --short, which timeout pnpm node, node -v, comprobación de ausencia de .env.local y web/.env.local incluidos enlaces, mkdir -p tmp_codex/salidas/c y consultas pjm brief, pjm search F0-CUERPO y pjm precheck src/llm/anthropic.ts desde el principal.
- Lecturas y resúmenes locales con ctx_execute mediante ls, wc, grep, rg, sed, head, tail, find, xargs, cat, nl, cut, sort, uniq, date, du, node, python3 y git diff --stat, código 0 salvo búsquedas sin coincidencia y ls de la guía en la ruta antigua o vitest ausente durante la reinstalación (1/2). La guía se encontró en app/guides/testing/vitest.md.
- cmp package.json y cmp pnpm-lock.yaml frente al principal, mv node_modules tmp_codex/deps-incompletas-c y timeout 120 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules, código 0. Ediciones python3, adaptación de rutas con sed, node tmp_codex/instrumentar-c.mjs y copias de los cinco informes completos, código 0.
- lint y lint2 detectaron complejidad en los tests y ts detectó la unión de sobrecargas de create. Corregidos en lint3 y ts2/ts3. git diff --check y git diff --cached --check dieron 0.

Código, duración, etiqueta y orden por ejecución cronometrada.

```text
0 0s oraculo timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
1 90s rojo timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
1 10s rojo2 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
0 15s verde timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
1 1s lint timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
2 3s ts timeout -k 8 280 node_modules/.bin/tsc --noEmit --incremental false
1 4s rojo3 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'bloqueada|accesor|diagnóstico fijo'
1 2s rojo4 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t bloqueada
1 1s lint2 timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
0 2s ts2 timeout -k 8 280 node_modules/.bin/tsc --noEmit --incremental false
0 20s verde2 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
0 1s lint3 timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
0 5s ts3 timeout -k 8 280 node_modules/.bin/tsc --noEmit --incremental false
1 86s 1-48 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-48 tmp_codex/focal.json
0 86s 49-126 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:49-126 tmp_codex/focal.json
0 104s 127-189 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:127-189 tmp_codex/focal.json
0 67s 190-245 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:190-245 tmp_codex/focal.json
0 65s 246-284 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:246-284 tmp_codex/focal.json
0 35s dry timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
0 0s cotejo timeout -k 8 280 python3 tmp_codex/cotejar-c.py 1-48 49-126 127-189 190-245 246-284
0 1s guarda timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
0 19s verificar timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
```

Siguiente paso: auditar el acumulado de F0-CUERPOC y decidir el cierre de #0188 y #0193.
