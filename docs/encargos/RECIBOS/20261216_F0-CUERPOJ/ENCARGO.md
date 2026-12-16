# F0-CUERPOJ · Validar el consumo beta antes de leer iterations y proteger el diagnóstico

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Sobre ccac2620. Prioridad P2 #0271 del revisor (15:50:10). P3 de docs/encargos/RECIBOS/20261216_F0-CUERPOI/REVISION.md:14 y hallazgos 1 a 3 de la auditoría de proveedor 144636 sobre f568c14. Conserva #0123, #0193, #0241, #0242 y #0267. Sin red, proveedor real ni gasto. Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo si hace falta instalar, `pnpm install --offline --frozen-lockfile` con almacén local compatible. Sin caché suficiente, registra el bloqueo (#0061).

## Lo que hay que hacer

1. src/llm/anthropic.ts:86-87,224-232,266-280. En beta valida y calcula el cargo principal con charge antes de leer iterations. Lee una sola vez usage, cada contador y cada caché. Si la base es inválida aplica la ruta de gasto existente, retén la reserva, bloquea el SpendStore y no leas iterations. Con base válida conserva la lectura única del getter de iterations fuera del tratamiento de errores de liquidación. Si lanza el Error centinela, propaga el mismo objeto tras recepción, conserva la reserva sin bloquear y permite otra llamada con saldo. Distingue la lectura de la propiedad de recorrer sus elementos, cuyos fallos siguen siendo de gasto. Conserva el asentamiento único de todos los cargos y la ruta normal.
2. En classifyError y retryRequest protege las comprobaciones instanceof de CJS y ESM, incluida la selección final de sdkClasses. Si el prototipo impide clasificar al principio, retén sin reintentar. En received propaga el objeto original. En pending y simple produce LlmUnavailableError con causa fija {sitio:'conexion',clase:'Error',estadoHttp:null}. Si ya se acreditó APIError y solo falla la selección final de subclase, conserva saldo y estado ya decididos y usa la clase fija APIError. Ninguna excepción de inspección debe escapar ni aparecer en registros. Evita capturar el relanzamiento deliberado del original.
3. Documenta junto a readResponse y retryRequest las decisiones actuales. El rechazo simple sin conexión fallida libera por contrato del cliente inyectado. Un delegado async pierde asResponse y no garantiza distinguir un 2xx ilegible. Producción debe devolver la APIPromise original. En pending un fallo síncrono sin estado acreditado retiene incluso si fue anterior al envío. Fija ambas decisiones con pruebas sin ampliar las liberaciones.

4. #0271. Antes de liquidar exige que cada resultado de asesor exitoso tenga respaldo de consumo. Según node_modules/@anthropic-ai/sdk/resources/beta/messages/messages.d.ts:167-230,286-290,4239,4700 cuenta en content los advisor_tool_result con content.type advisor_result o advisor_redacted_result. No inspecciones ni registres texto o cifrado. Exige al menos tantas filas advisor_message válidas como éxitos, sin reutilizar filas. Liquida todas las filas de asesor válidas aunque no veas éxitos (provider.test.ts:335-355). Conserva null o ausencia de iterations cuando no hay éxitos. Si viene informado exige array y discriminantes del SDK, sin sumar message al cargo principal otra vez. Si falta respaldo o el desglose es ilegible, fallo de gasto, bloqueo, reserva retenida y cero settle. Mantén el contrato específico del getter del paso 1.

## Comprobación previa

Repetida sobre ccac2620 con node --require tsx/cjs y clientes sintéticos. Reproduce en las pruebas permitidas sin depender de ficheros de la mesa principal.

- #0271 reproducido con SDK y fetch sintético, createMemorySpendStore, budget 2.000745, claude-haiku-5-5 y asesor claude-sonnet-5-5 maxUses 1. Ambos precios input 1, output 5, cacheRead y cacheWrite 1. Dos complete con system y mensaje user «x», maxTokens 1, advisor true. Respuesta con input_tokens 10, output_tokens 1 y advisor_tool_result de id a con advisor_result, texto x y stop_reason end_turn. Reserva observada 2.000725 €. Con iterations igual a cadena x, [{}], null o [] hubo dos envíos y solo 15 µ€ por envío. Con una fila advisor_message del asesor de 10 y 1 tokens hubo un envío y dos cargos de 15 µ€. Exige un solo envío en los cinco casos, distinguiendo bloqueo de saldo insuficiente.
- Sonda de coordinación sondai.cjs. En dos complete con advisor:true y saldo holgado, messages.create beta devuelve {content:[],usage:{input_tokens:valor,output_tokens:1,get iterations(){throw fallo}}}. Tanto -1 como 1 dieron dos envíos, dos reservas retenidas, cero settle y release y el centinela en ambas llamadas. Rojo para -1, que debe enviar una sola vez, fallar por gasto y después RegistroGastoBloqueado. Para 1 conserva ambas identidades y dos envíos.
- Con original = new Proxy({}, {getPrototypeOf(){throw trampa}}), rechaza create simple o asResponse con original, o lánzalo desde iterations con base válida. En las tres fases observé trampa en vez del resultado del paso 2, un envío y cero settle y release. Controles observados con error síncrono ordinario y delegado async que espera una promesa con asResponse y rechazo SyntaxError, respectivamente cero y una liberaciones.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Repite #0271 en memoria y Pg temporal. Añade resultado opaco, dos éxitos y una sola fila, y control sin éxito con iterations nulo. Usa comprobarBloqueo y lecturaUnica de la suite. Cubre también caché negativa, contador válido cero, asesor válido y fallo al leer type. Cuenta lecturas de iterations y llamadas a reserva, envío, settle y release. Contrasta los dos signos con saldo suficiente en memoria y Postgres temporal. Comprueba los saldos reales antes y después, incluido el segundo intento. En el delegado async usa el SDK con fetch sintético y 2xx ilegible frente al retorno directo. Prueba Proxy desde el principio y prototipo que falla solo al seleccionar subclase, con diagnóstico exacto, sin secretos ni segundo acceso al estado. Conserva los casos CJS y ESM.

Conserva las pruebas acumuladas, incluyendo las dos expectativas de G en `provider.test.ts`. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–89, 90–179 y 180–284 de I a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Los tres rojos corregidos y contratos de saldo fijados. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
