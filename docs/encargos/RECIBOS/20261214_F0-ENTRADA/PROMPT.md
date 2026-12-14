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

# F0-ENTRADA · Conectar el contador de tokens a la ruta del chat
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Contador de Fase 0. Figura en la decisión de projectmem evt_c403aeb0c83341c69add, sin número de incidencia propio. Lee node_modules/next/dist/docs/app/getting-started/route-handlers.md. El límite y la excepción del planificador están en src/server/limite-entrada.ts:9,95-136. El contador opcional ya pasa por src/server/deps.ts:65-75.

## Lo que hay que hacer

1. En src/llm/provider.ts reutilizar crearCliente con tipo concreto del SDK y maxRetries 0. Exportar crearContadorEntrada(apiKey: string | undefined) que devuelva una función (modelo: string, peticion: Parameters<LlmProvider['complete']>[0]) => Promise<number>. Usar client.messages.countTokens con la transformación exacta de eval/cli.ts:50-61 (modelo recibido, sistema con caché, mensajes, effort y esquema), devolver input_tokens. No importar eval desde producción.
2. En app/api/chat/route.ts dentro del try de inicialización diferida pasar contarEntrada al crearChatHandler junto a fetch. Mantener 400, 503 saneado, handler compartido, runtime y dynamic. Ningún efecto de red durante importación. Respetar el control anterior a reserva, sin alterar la cota ni la selección general/redactor.
3. En tests/llm/provider.test.ts comprobar la petición que produce el SDK con transporte local interceptado, sin red ni credenciales. Cubrir esquema presente y ausente, esfuerzo, modelos y fallo sin reintento. En tests/server/chat-route.test.ts recorrer POST y comprobar la conexión efectiva al limitador. Control de 95_000 bytes estimados sin conteo y 95_001 con conteo. Recuento de 95_000 tokens permite completar, 95_001 bloquea igual que fallo o recuento inválido, sin gasto. Probar reutilización e inicialización fallida. No modificar tests/server/chat.test.ts.

Para el POST usar el esquema efímero de Postgres del envoltorio y crear el handler de producción. Interceptar únicamente el transporte hacia el modelo. Comprobar que la entrada aceptada llega a liquidar su cargo y que el rechazo no altera las filas de llm_spend ni de llm_spend_reservations.

Conservar el planificador exento. Medir el efecto sobre gasto justo en la llamada limitada, separando cargos anteriores del planificador. Ninguna petición externa.

## Comprobación previa

Confirmé con Node en app/api/chat/route.ts:14 la llamada crearChatHandler(process.env, { fetch }). En src/server/limite-entrada.ts:112, contar ausente conduce a no_disponible. Comprobación estática. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `app/api/chat/route.ts`
- `src/llm/provider.ts`
- `tests/server/chat-route.test.ts`
- `tests/llm/provider.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat-route.test.ts tests/llm/provider.test.ts tests/server/deps.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate app/api/chat/route.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/provider.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

En el trayecto real de POST las entradas grandes cuentan antes de completar. Probar ambos modelos y ausencia de datos sensibles en el fallo. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
