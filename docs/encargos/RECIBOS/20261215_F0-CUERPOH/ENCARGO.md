# F0-CUERPOH · Acreditar recepción y usar una sola lectura del estado HTTP

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-CUERPOG.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de CUERPOG. Cierra **#0241 y #0242 P2 por saldo**. Lee `F0-CUERPOG.d32.md` y la extensión H de `regla-cuerpo.md` con `regla-estado.cjs`. G salió 143 y quedó sin RESULTADO. Coordinación repitió 626 focales y 2627 generales con una omitida. D32 cotejó 81/88 muertos en el parcial tras descontar un timeout de Vitest. Falta cotejar la fuente definitiva completa.

## Lo que hay que hacer

1. Una promesa simple resuelta acredita recepción. Registra la transición antes de examinar su resultado, incluida `usage.iterations` en beta. Un fallo desde la recepción hasta la liquidación conserva la reserva, con tratamiento interno o de conexión según el contrato de G. Conserva el contrato para el rechazo de la propia promesa simple, la frontera real `asResponse` del SDK, #0193 y la liquidación única de una respuesta válida.
2. En un rechazo del SDK anterior a recepción, la vía HTTP exige un entero entre 400 y 599. Lee `status` a lo sumo una vez dentro del proveedor, captura cualquier excepción de acceso y evita toda coerción. Usa la instantánea para decidir liberación, reintento y diagnóstico. Una lectura inválida o fallida conserva la reserva y da `estadoHttp: null`, sin propagar el valor ni el error de acceso a causa o stderr. Conserva la política propia de conexión y su reserva nueva por intento, los HTTP explícitos válidos y los errores internos diferenciados. Conserva las garantías de G en SDK CJS y ESM, normal y beta.
3. En TDD reproduce el getter de `usage.iterations` tras una promesa simple resuelta y el SDK real que entrega un error con estado de texto. Traslada las 42 combinaciones de fase y estado a la frontera del proveedor. Prueba separadamente un getter que lanza y uno que cambia a un estado reintentable en la segunda consulta. Afirma contador, saldo, intentos, diagnóstico fijo y ausencia de centinelas en causa y stderr, incluida coerción hostil. Prueba los límites 400 y 599, un 429 o 500 seguido de éxito, conexión y rechazo de promesa simple. Con Postgres real afirma reserva retenida en ambos rojos, segundo envío denegado cuando falte saldo y liberación solo al acreditar HTTP válido. Conserva oráculos y pruebas de G, incluidos los cargadores nativos.

## Comprobación previa

Reproduje ambos defectos sobre G con tsx. Una promesa simple beta con getter de iteraciones que lanza dio `reservar → pedir → liberar → Error`. Un transporte sintético del SDK CJS con una respuesta 400 cuyo estado se redefine a `CENTINELA-ESTADO` liberó la reserva y copió el valor a causa y stderr. Ejecuté `regla-estado.cjs`, 42 controles verdes de referencia. Lleva ambos rojos al focal.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts

## Tests

Conserva las pruebas acumuladas, incluyendo las dos expectativas de G en `provider.test.ts`. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–86, 87–162, 163–218 y 219–260 de G a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Ambos rojos quedan verdes. La recepción acredita retención y una única lectura validada gobierna saldo, reintento y diagnóstico HTTP. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con evidencia parcial si se agota la sesión. Cambios en los dos archivos permitidos. Cero red, gasto y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
