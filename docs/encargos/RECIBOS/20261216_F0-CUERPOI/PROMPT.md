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

# F0-CUERPOI · Validar el uso antes de liquidar y proteger el reintento HTTP

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Prioridad P2 #0267 (pjm evt_cab4db09366a4bf0abbe). Conserva la lectura única de #0123. Seguimiento de los dos P3 de docs/encargos/RECIBOS/20261215_F0-CUERPOH/REVISION.md:12 tras integrar H en f568c14. Conserva #0193, #0241 y #0242. Solo cliente inyectado sintético, sin red ni gasto.

## Lo que hay que hacer

1. Primero #0267. En src/llm/anthropic.ts:175-185,209-217,258-263 valida los cuatro contadores que entran en charge antes de sumar, seleccionar tarifa o multiplicar. Toma una sola lectura por campo y reutiliza sus primitivos. input_tokens y output_tokens obligatorios. Solo cache_read_input_tokens y cache_creation_input_tokens admiten ausencia, undefined o null como cero. Exige Number.isSafeInteger y valor ≥ 0, sin coerción. Rechaza también suma de entrada y cachés fuera de entero seguro. Aplica la misma regla al uso principal normal y beta y a cada advisor_message, sin duplicar la lectura de usage en beta (request:70-86). No sumes dos veces las iteraciones del ejecutor. Ante cualquier fila inválida falla dentro del manejo de liquidación existente, sin settle parcial, release, reintento ni retorno del contenido. Conserva la reserva y el bloqueo del almacén, diagnóstico fijo de gasto sin datos del cuerpo.
2. En tests/llm/anthropic-cuerpo.test.ts reproduce primero la sonda de saldo de abajo. Con -15 exige un único envío total, reserva retenida de 714 µ€, 6 µ€ libres (sondea 7 rechazados y 6 aceptados directamente en el libro), cero liquidaciones y siguiente llamada bloqueada. Usa libro nuevo por escenario. Cruza cada contador con -1, fracción, NaN, infinitos, entero inseguro, cadena, booleano y objeto con valueOf vigilado sin invocación. Usa cliente sintético directo para valores que JSON altera. Comprueba obligatorios ausentes y nulos, suma insegura, getters mutables de lectura única y fila inválida tras otra válida en beta. Positivos con cero, cachés omitidas o nulas, ambas positivas, umbral largo exacto y superado por caché, asesor y control de 15 µ€. Comprueba cargos y modelos exactos, sin exposición en error ni stderr.
3. En tests/llm/anthropic-cuerpo.test.ts:316-318,359-398 separa con una marca explícita la fila que lanza de la que devuelve undefined normalmente. Mantén las tres fases y la segunda lectura señuelo 503. En ambas filas exige una lectura en rechazo simple o en asResponse, cero tras recepción. Sin reintento. Solo libera en rechazo simple. En rechazo sin recepción exige estadoHttp null y el diagnóstico fijo de H. Tras recepción conserva la identidad del error.
4. En la misma suite genera un APIError 429 real del SDK con headers que lanza un Error centinela. Repite con headers.get que lanza. En rechazo simple y de asResponse, con temporizadores simulados y Math.random fijo a cero, compara contra cabecera ausente. Tres secuencias reservar, pedir, liberar, sin liquidación. Esperas 250 y 500 ms, dos lecturas de cabeceras en total, una de status por intento. Exige LlmUnavailableError «El modelo no responde», causa conexion, RateLimitError y 429, único evento saneado como en H. Inspecciona también campos ocultos y stderr sin centinela. Control positivo con retry-after de 2 segundos y otro que supere MAX_TIMER_DELAY. Restaura reloj y espías en finally.
5. En src/llm/anthropic.ts:106-112 limita la captura a obtener retry-after. Si falla el getter o get, toma la misma cadena vacía que cuando falta. Conserva el cálculo numérico y de fecha, el límite de temporizador, el azar y las decisiones de retryRequest:153-169. No vuelvas a leer status ni captures fallos del saldo, del temporizador o del cuerpo.

## Comprobación previa

Reproduje #0267 por tsx en f568c14 con createMemorySpendStore, SDK real y fetch sintético que devuelve Response.json({content:[],usage:{input_tokens:10,output_tokens:1,cache_read_input_tokens:cache}}). Modelo 'fake', system 'x'.repeat(13), messages [{role:'user',content:'x'}], maxTokens 1, precios input/output/cacheRead/cacheWrite 1/5/1/1, budget 0.000720. Dos llamadas al mismo proveedor. Con cache -15 observé dos reservas de 714 µ€, dos liquidaciones a cero y dos envíos. Con 0 vi una liquidación de 15 µ€, segundo intento de reserva denegado y un solo envío. Sin tráfico ni gasto.

En f568c14 ejecuté createAnthropicProvider por tsx con asResponse rechazado y un APIError generado con 429. Con getter headers que lanza «centinela» salió ese Error sin causa tras un pedido, una reserva, una liberación y una lectura de status. Con getter status que devuelve undefined vi un pedido, una reserva, cero liberaciones, una lectura y «El modelo no responde» con estadoHttp null. Este último es control verde. Los intentos y esperas salen de anthropic.ts:36-37,106-112,159-165.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts

## Tests

Conserva las pruebas acumuladas, incluyendo las dos expectativas de G en `provider.test.ts`. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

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

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–88, 89–170, 171–226 y 227–268 de H a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

#0267 cerrado con reserva íntegra ante consumo inválido y coste exacto en los controles. Rojo del 429 reproducido y corregido. Ambas variantes de status distinguidas con saldo y diagnóstico intactos. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. Registra huellas, rc, tiempos, omisiones y pendientes en RESULTADO.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en tmp_codex/RESULTADO.md.
