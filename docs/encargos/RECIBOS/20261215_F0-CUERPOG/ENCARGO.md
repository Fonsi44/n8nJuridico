# F0-CUERPOG · Mantener la reserva al delegar peticiones y combinar cargas del SDK
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-CUERPOF.resultado.md y F0-CUERPOF.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-CUERPOF. Cierra la ampliación de #0222 y los hallazgos #0232 y #0233 de F0-CUERPOF.d32.md. Conserva #0223 y las garantías anteriores. Lee el RESULTADO de F, la extensión G de regla-cuerpo.md y sonda-delegado.cjs. Coordinación corrige la medición antecedente a 96/104 tras descontar un Killed por timeout de Vitest en la línea 141.

## Lo que hay que hacer

1. Elimina la heurística que decide si se envían opciones. Pasa siempre `{ maxRetries: 0 }` como segundo argumento tanto en `messages.create` como en `beta.messages.create`. Documenta que los adaptadores que delegan al SDK deben reenviar opciones y conservar la APIPromise. Mantén los dobles existentes de promesa simple. En `provider.test.ts` cambia solo las dos expectativas de las líneas 273 y 348 de F para exigir ese segundo argumento, con el mismo cuerpo y exactamente una llamada.
2. Reconoce `asResponse()` por capacidad y conserva la promesa original y el receptor. La frontera sigue siendo su resolución antes de leer el cuerpo. Reconoce las identidades reales de conexión y HTTP tanto al cargar el SDK con CJS como con ESM, sin clasificar por nombres ni cadenas. Ante una conexión conserva la reserva y usa la política de reintento con reserva nueva. Un rechazo HTTP explícito anterior a la frontera conserva liberación y política de reintentos. Un fallo posterior a la frontera o un fallo incierto del SDK no acredita coste cero. Conserva errores internos diferenciados, causa y stderr seguros y liquidación única.
3. Normaliza la excepción síncrona y el rechazo de `reserve` por la misma ruta, envolviendo `await spend.reserve(...)` en `try/catch`. Si comprobar el tipo de error contable falla por un prototipo hostil en cualquier frontera de gasto, emite la clase fija `Error` en la causa y stderr sin propagar el fallo de la comprobación. Conserva `DatabaseError` auténtico y las transiciones de bloqueo de F. Cubre `reserve` síncrona, rechazo y errores contables con `getPrototypeOf` que lanza un centinela. Afirma resultado, bloqueo donde corresponda y ausencia de centinelas.
4. En TDD usa SDK real con transporte sintético y `maxRetries: 2` a través de un `create` enlazado y de un delegado que reenvía opciones sin exponer `maxRetries`, en normal y beta. Reproduce el reenvío de F. En HTTP 429/500 seguido de éxito exige dos reservas, liberación del primer intento y liquidación única. Para conexión seguida de éxito exige conservar la primera reserva y, con saldo para una sola, denegar el segundo envío. Prueba también proveedor CJS y cliente ESM, y las dos identidades nativas de la frontera y de los errores. En ambas rutas, un 200 con JSON inválido conserva la reserva, la conexión retiene y HTTP libera y reintenta según su política. Comprueba en Node con los cargadores nativos si Vitest unifica sus identidades. Conserva controles que distinguen errores internos, HTTP y conexión sin confiar en nombres.

## Comprobación previa

Sonda de delegado ejecutada con tsx sobre F. Ambas rutas dan dos envíos, una reserva y una liquidación. Comprobado en Node que APIPromise, APIError y APIConnectionError tienen identidades distintas entre CJS y ESM. D32 reproduce además liberación tras un 200 inválido, escape de error síncrono de reserva y escape al fallar la inspección de prototipo. Reproduce los cuatro hallazgos antes del cambio.

## Archivos que puedes tocar

- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`
- `tests/llm/provider.test.ts`

## Tests

Conserva las pruebas y cuatro oráculos de F. Postgres efímero con el envoltorio y guarda de `N8N_VERIFICAR=1` y `DATABASE_URL` en cada nueva prueba Pg. Prueba retención y saldo para un solo envío con cliente delegado y conexión. Comprueba la guarda con una URL de prueba inaccesible sin la marca. Mantén gestor, permisos y variables de la cola intactos, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, usa terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO. Una orden cada vez, hasta cinco minutos.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa el focal acumulado y tramos completos desde el inicio. Ajusta 1–90, 91–148, 149–204 y 205–244 de F a la fuente final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

Los cuatro hallazgos dan rojo en F y verde en G. Toda llamada delegada recibe la opción y toda nueva petición exige reserva propia. Los dos cargadores conservan la política y los fallos contables dan diagnósticos seguros. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo los tres archivos y alcance indicados. Sin red, coste ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
