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

# F0-CUERPOB · Delimitar el fallo al decodificar el JSON del SDK
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
## Antecedentes
#0188, reparación de F0-CUERPO sobre su índice acumulado en el mismo worktree. Dos hallazgos de /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fase0/F0-CUERPO.d32.md. Lee docs/encargos/RECIBOS/20261215_F0-CUERPO/REVISION.md y conserva los controles acumulados de su RESULTADO.md.
## Lo que hay que hacer
1. Clasifica el diagnóstico nuevo únicamente cuando `response.json()` del éxito HTTP rechaza por JSON ilegible. Un 200 JSON creado con `new Response(null, ...)` lanza `SyntaxError` aunque `bodyUsed` siga falso, y debe retener reserva, sin liquidarla ni crear cargo. Un JSON válido seguido de `SyntaxError` al consultar `request-id` debe conservar el tratamiento interno previo, incluido liberar y propagar el error original en esa ruta. Quita la inferencia por `bodyUsed`.
2. Conserva la lectura de la misma `APIPromise` por el SDK, sus metadatos, gestión del cuerpo y clasificación de cortes reales. Observa solo la llamada a `json()` de esa respuesta, preserva su receptor y resultado, y retira cualquier instrumentación local con éxito o fallo. Evita leer el cuerpo una segunda vez, mutar prototipos, capturar todo el parseo del SDK o añadir rutas externas. `APIConnectionError` debe conservar su clasificación, reserva y reintentos actuales. Mantén HTTP explícito, causas seguras, privacidad y tratamiento de dobles ordinarios.
3. Reproduce ambos rojos con SDK real, fetch simulado y llamadas normal y beta. Para el segundo, dispara el centinela al leer `request-id` solo después de que `json()` haya devuelto datos válidos. Comprueba error original, liberación y ausencia de un diagnóstico de cuerpo. Para el vacío, comprueba reserva exacta y libro sin asiento, causa segura y un solo intento. En ambos controles cuenta llamadas y lecturas para acreditar que el SDK continúa leyendo una sola vez. Conserva los controles de JSON inválido con cuerpo, éxito válido, 500, corte de conexión y fallos internos previos y posteriores a la lectura.
4. Amplía los casos «cuerpo ilegible con reserva en Postgres» del acumulado con el cuerpo nulo en ambas rutas. Con guarda `DATABASE_URL` y `N8N_VERIFICAR === '1'`, verifica retención, ausencia de asiento, denegación por saldo y conciliación acreditada, con identidad y micros exactos. Para el fallo de request-id, comprueba liberación, libro vacío y disponibilidad íntegra en ambos clientes. Mantén los casos anteriores y el aislamiento de esquema.
## Comprobación previa
D32 ejecutó ambos contraejemplos con el SDK 1.19.0. El primer fallo procede de la lectura real y el segundo de la adición de identificadores tras parsear. El acumulado obtuvo 94/102 mutantes muertos en el informe íntegro. No hagas red, llamadas pagadas ni medición.
## Archivos que puedes tocar
- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`
## Tests
Una orden cada vez, hasta cinco minutos. Reutiliza la configuración focal del acumulado con anthropic-cuerpo.test.ts, provider.test.ts y reserva.test.ts.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```
La repetición íntegra de coordinación llegó a 86/197 a los 280 s. Instrumenta la fuente íntegra con la orden anterior y empieza la puntuación por tramos completos con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Usa límites de la fuente final y conserva un informe por tramo. Como punto de partida, separa declaraciones y armado, frontera de lectura y petición, causas y reintentos, estimación y cálculo de cargos, y proveedor. Cubre todas las líneas y coteja el multiconjunto de claves de los tramos contra la instrumentación íntegra, incluidos los mutantes multilínea. Excluye ejecuciones parciales.
## Aceptación
Se distinguen ambos fallos en normal y beta con SDK real y una sola lectura, preservando la contabilidad y el tratamiento del error interno. Guarda comprobada con Postgres efímero. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con códigos y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
