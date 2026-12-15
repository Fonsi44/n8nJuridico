# F0-CUERPOE · #0217 y #0188 con saneamiento de #0193

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos sobre el índice D antes de cambiar el proveedor y verificar el paso a verde.
- superpowers:verification-before-completion para comprobar la guarda, Postgres, los oráculos, el focal, la suite general, la mutación y los dos diffs.

## Bloqueado

Nada pendiente para el umbral agregado del archivo. El tramo 1-77 devolvió 1 por 9/11 muertos (81,82 %). Se incluye íntegro. Los tres tiempos agotados permanecen en el denominador y ninguno se acredita como muerte.

## Cambiado

- `src/llm/anthropic.ts` elimina el observador de json, marca cada intento al resolver asResponse, espera la APIPromise original y conserva la reserva después de la frontera.
- `tests/llm/anthropic-cuerpo.test.ts` contrasta el SDK real con transporte sintético en normal y beta, comprueba los contraejemplos de D32 y amplía la verificación contable en Postgres.

## Encontrado

- En D, rojo3 tuvo 92 fallos y 270 aciertos. Se reprodujeron la liberación tras request-id e iteraciones, el reintento con éxito indebido ante APIError 500 posterior, la intercepción del setter heredado, la lectura adicional de ok y la sustitución del SyntaxError por el fallo de status.
- Conforme al dictamen 033816, los fallos internos tras recibir respuesta se propagan intactos sin generar diagnóstico del proveedor ni atribuirlos a JSON. Esto incluye SyntaxError y APIError posterior. Las promesas ordinarias sin asResponse conservan el contrato anterior. Se mantiene la clase fija para diagnósticos del SDK, incluido timeout, sin nombre privado, mensaje, cuerpo ni cabeceras. Los errores contables y las salidas tras liquidar conservan su tratamiento.
- asResponse desactiva el reenvío del SDK al cortarse la lectura. Con maxRetries 2 el segundo envío va precedido de otra reserva. Solo APIConnectionError y sus subclases siguen esa vía tras la frontera. El rechazo HTTP explícito anterior conserva liberación y política de reintento. Los oráculos antes y después pasaron 48/48, 48/48 y 12/12. Se comprobaron receptor, metadatos, accesos, descriptores y ausencia de escrituras del proveedor.
- Focal final 531/531. La guarda con URL inválida y sin N8N_VERIFICAR omitió las 362 pruebas entre filtro y guarda. Con la base efímera del verificador en 127.0.0.1:5433 y N8N_VERIFICAR=1 pasaron 17/17 seleccionadas, con 345 omitidas por filtro. Sin llamadas externas al modelo, gasto ni datos reales.
- Tras request-id, APIError e iteraciones beta se mantiene la fila original de 100 micros en normal o 301 en beta, sin asiento ni nueva llamada, con 10 micros disponibles. Se deniega otro intento. La conciliación externa simulada confirma 10 micros y el éxito posterior liquida 2 una vez, total 12. Tres cortes dejan tres reservas distintas y libro vacío hasta conciliar 30 micros. Sin saldo se deniega una cuarta llamada.
- Verificación general con 89 archivos, 2530 pruebas aprobadas y 3 omitidas. Cobertura de anthropic.ts del 100 % de líneas y 97,1 % de ramas. Ambos diffs sin errores de formato. Índice D intacto y sin commit.
- pnpm intentó reinstalar dependencias y falló el acceso al registro. Tras cotejar los manifiestos se repuso node_modules desde el principal y se usó pnpm offline. La cola compartida devolvió EPERM. Se mantuvo el gestor normal con cola en tmp_codex/pesado, como en D, sin definir titular ni procesos. La primera versión verde excedió la complejidad 10 de complete. Se trasladó la decisión a handleFailedReservation y se repitieron lint, tipos y focal.

### Mutación de src/llm/anthropic.ts

Se cotejó el inventario íntegro de Instrumenter.instrument() y el dry run con los cuatro informes completos. Se verificaron los ajustes de mutator, la ruta absoluta normalizada frente a la del informe, el texto de la fuente y el multiconjunto de inicio y fin con línea y columna, operador y reemplazo. Coincidieron 189 de 189, incluidos 41 multilínea. De 99 puntuables murieron 90 (90,91 %). Los tiempos agotados corresponden a bloques 121-134 y 204-228 y al operador de actualización en 204.

```
Íntegra 189 multilínea 41
1-77 35 9 {'CompileError': 24, 'Killed': 9, 'Survived': 2} faltan 0 sobran 0
78-135 57 10 {'CompileError': 18, 'Killed': 35, 'NoCoverage': 1, 'Survived': 2, 'Timeout': 1} faltan 0 sobran 0
136-191 64 10 {'CompileError': 34, 'Killed': 30} faltan 0 sobran 0
192-231 33 12 {'CompileError': 14, 'Killed': 16, 'Timeout': 2, 'Survived': 1} faltan 0 sobran 0
Faltan 0 sobran 0 multilínea 41
{'CompileError': 90, 'Killed': 90, 'Survived': 5, 'NoCoverage': 1, 'Timeout': 3} 90 99 90.91
```

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/e/`. Entorno TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se usaron pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true. Desde rojo3 se usó N8N_PESADO_DIR="$TMPDIR/pesado".

- Código 0 para ctx_resume, pwd, git status --short, git diff --stat, mkdir -p tmp_codex/salidas/e, comprobación de ausencia de .env.local y web/.env.local incluidos enlaces, localización de herramientas, versiones de node y pnpm, lecturas con context-mode de reglas, skills, guía Vitest de Next, antecedentes, oráculos, SDK, fuentes, scripts e informes.
- Código 0 para cmp package.json y cmp pnpm-lock.yaml frente al principal, mv node_modules tmp_codex/deps-incompletas-e, ediciones python3, preparación del auxiliar e.sh, copias de informes, adaptación con sed de instrumentar-d.mjs y cotejar-d.py, revisión de ajustes de mutación y escritura del recibo.
- Código 1 para la inspección de dependencias tras rojo con ls de node_modules/.bin/vitest y .pnpm-store y grep de node_modules/.modules.yaml ausentes. Código 2 en una consulta de diff con sustitución de proceso incompatible con sh. Se repitió la revisión con órdenes compatibles.
- Registro de ejecución con etiqueta, código, tiempo y orden. El argumento de -t es la frase completa entre comillas.

```
cuerpo 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observador 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
frontera 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
rojo 1 75s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
deps 0 24s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules
rojo2 1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
rojo3 1 29s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts
lint 0 7s timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
ts 0 5s timeout -k 8 280 node_modules/.bin/tsc --noEmit --incremental false
verde 0 18s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
lint2 1 1s timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
lint3 0 1s timeout -k 8 280 node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
ts2 0 3s timeout -k 8 280 node_modules/.bin/tsc --noEmit --incremental false
guarda 0 1s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
focal 0 26s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
1-77 1 117s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-77 tmp_codex/focal.json
78-135 0 121s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:78-135 tmp_codex/focal.json
136-191 0 69s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:136-191 tmp_codex/focal.json
192-231 0 72s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:192-231 tmp_codex/focal.json
dry 0 49s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
inventario 0 1s timeout -k 8 280 node tmp_codex/instrumentar-e.mjs
cotejo 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-e.py 1-77 78-135 136-191 192-231
verificar 0 24s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
pg 0 6s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
cuerpoE 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observadorE 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
fronteraE 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
diff 0 0s timeout -k 8 280 git diff --check
indice 0 0s timeout -k 8 280 git diff --cached --check
cotejoFinal 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-e.py 1-77 78-135 136-191 192-231
```

Siguiente paso: auditar el diff de E sobre el índice de D y registrar el cierre de #0217 y #0188 conservando #0193.
