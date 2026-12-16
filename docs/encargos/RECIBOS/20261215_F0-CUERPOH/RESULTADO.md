# F0-CUERPOH · #0241 y #0242

## Skills usadas
- superpowers:test-driven-development para reproducir los dos defectos en G y comprobar el arreglo.
- superpowers:verification-before-completion para verificar focal, suite, oráculos y mutación sobre fuente completa.

## Bloqueado
Ningún bloqueo pendiente. La suite general omitió 4 pruebas. El focal ejecutó las 716 sin omisiones.

## Cambiado
- src/llm/anthropic.ts — la promesa simple pasa a recibida al resolverse. El proveedor captura y valida una sola lectura de status por rechazo HTTP, compartida por saldo, reintento y diagnóstico.
- tests/llm/anthropic-cuerpo.test.ts — ambos contraejemplos, 42 cruces por ruta y comprobaciones de reserva, denegación, conciliación y liquidación en Postgres temporal bajo doble guarda. Se conserva el índice de G, incluido provider.test.ts.

## Encontrado
- Rojo sobre G con Postgres del verificador, 90 fallos nuevos y 626 verdes. El getter beta producía reservar → pedir → liberar. El SDK con estado textual liberaba y exponía CENTINELA-ESTADO. La matriz detectó relecturas y accesos tras recepción.
- Primer intento tras el arreglo, 715 verdes y un fallo del doble simple de Pg que seguía lanzando tras conciliar. Se corrigió para devolver éxito en ese segundo envío. TypeScript y ESLint iniciales detectaron tipos privados distintos y exceso de complejidad. Se usó un tipo estructural y se separaron responsabilidades.
- El rechazo simple mantiene la liberación previa salvo conexión. Tras recepción se propaga el error interno por identidad sin leer status. La conexión mantiene su reserva y su política de reintentos independiente. El estado inválido queda en null y el registro lo representa como [omitido].
- Oráculos de estado 42, cuerpo 48, observación 48, frontera 12 y envíos 12. Sonda delegada normal y beta con dos reservas y una liquidación. Cargadores nativos de G, 20 combinaciones CJS/ESM. Transportes sintéticos, sin solicitudes externas ni gasto.
- Inventario de la fuente definitiva con el instrumentador de Stryker, 239 mutantes. Cotejo por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluyendo multilínea.
- Focal final con GIT_DIR=/nonexistent y Pg temporal del verificador, 716/716.
- Sonda adicional de estado textual con ambos cargadores nativos y ambas rutas, 4/4 sin filtración.
- Verificación general con Pg temporal y sin mutantes, código 0.       Tests  2714 passed | 4 skipped (2718)
- 1–88 salió 1 al alcanzar 8/10 (80 %) de forma aislada. El umbral del encargo se calcula sobre el total puntuable. El tramo 89–170 incluye dos Killed por timeout de Vitest que se descuentan y un Timeout de Stryker. Los tres se mantienen en el denominador.
- Saldo definitivo de Stryker, 101/111 = 90,99 % frente al mínimo del 85 %. Coinciden los 239 mutantes, incluidos 48 multilínea. Los cuatro informes acreditan la misma fuente, configuración del mutador y 716 pruebas iniciales por tramo. Sin huecos ni duplicados adicionales.
- Se excluyeron los 128 CompileError. De 104 Killed se restaron 3 cuyo único fallo era el timeout de Vitest en las líneas 159, 163 y 239. Permanecen en el denominador con los 2 Timeout de Stryker (154 y 239) y 5 supervivientes. No se usa la puntuación bruta.
- Ambos git diff --check finales limpios. La verificación general detectó dos duplicaciones ajenas a estos archivos y terminó correctamente. Sin commit ni cambios en el índice.

## Mutación por tramo

Cada fila indica intervalo, total, multilínea, estados brutos y diferencias con el inventario.

~~~
Íntegra 239 multilínea 48
1-88 42 9 {'CompileError': 32, 'Survived': 2, 'Killed': 8} faltan 0 sobran 0
89-170 99 16 {'CompileError': 44, 'Killed': 52, 'Timeout': 1, 'Survived': 2} faltan 0 sobran 0
Descuento por timeout {'end': {'column': 80, 'line': 159}, 'start': {'column': 7, 'line': 159}} ConditionalExpression
Descuento por timeout {'end': {'column': 68, 'line': 163}, 'start': {'column': 31, 'line': 163}} ArrowFunction
171-226 64 10 {'CompileError': 34, 'Killed': 30} faltan 0 sobran 0
227-268 34 13 {'CompileError': 18, 'Killed': 14, 'Timeout': 1, 'Survived': 1} faltan 0 sobran 0
Descuento por timeout {'end': {'column': 40, 'line': 239}, 'start': {'column': 31, 'line': 239}} UpdateOperator
Saldo 101 / 111 90.99 %
Faltan 0 sobran 0 multilínea 48
~~~

## Órdenes ejecutadas
Guardas de .env.local y web/.env.local, lectura de reglas, guía de Vitest, diagnóstico e inspección de fuentes e informes con context-mode, código 0. TMPDIR en tmp_codex, GITHUB_ACTIONS=false, N8N_LIVE=0, pnpm offline como en G. Salidas en tmp_codex/salidas/h. Cada fila indica etiqueta, código de salida, duración y orden.
~~~
estado 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
rojo 1 41s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
lint 1 1s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
tipos 2 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec tsc --noEmit --incremental false
lint2 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
tipos2 0 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec tsc --noEmit --incremental false
sonda 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
nativos 0 4s timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/g-native.cjs
cuerpo 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observador 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
frontera 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
envios 0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-envios.cjs
diff 0 0s timeout -k 8 280 git diff --check
cached 0 0s timeout -k 8 280 git diff --cached --check
inventario 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-h.mjs
verde 1 77s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
tipos3 0 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec tsc --noEmit --incremental false
verde2 0 84s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
nativosH 0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/h-native.cjs
verificar 0 51s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-88 1 206s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-88 tmp_codex/focal.json
cotejo-1-88 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-h.py 1-88
89-170 0 203s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:89-170 tmp_codex/focal.json
cotejo-89-170 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-h.py 1-88 89-170
171-226 0 103s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:171-226 tmp_codex/focal.json
cotejo-171-226 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-h.py 1-88 89-170 171-226
227-268 0 116s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:227-268 tmp_codex/focal.json
cotejo-227-268 0 0s timeout -k 8 280 python3 tmp_codex/cotejar-h.py 1-88 89-170 171-226 227-268
final-diff 0 0s timeout -k 8 280 git diff --check
final-cached 0 0s timeout -k 8 280 git diff --cached --check
~~~

Siguiente paso: Coordinación puede auditar #0241 y #0242 sobre el índice acumulado de G y los dos cambios de H.
