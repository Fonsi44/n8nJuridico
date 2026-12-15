# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
