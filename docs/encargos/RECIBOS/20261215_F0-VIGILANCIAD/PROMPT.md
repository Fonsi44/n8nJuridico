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

# F0-VIGILANCIAD · Atribuir consultas concurrentes al recorrido que las hizo
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAC.resultado.md y F0-VIGILANCIAC.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-VIGILANCIAC. Repara el P3 de medición de F0-VIGILANCIAC.d32.md y conserva #0192. Aplica la ampliación de regla-vigilancia.md y su oráculo. Lee el RESULTADO de C facilitado por coordinación.

## Lo que hay que hacer

1. Para `vigilarBoe`, determina la pertenencia de cada intento por contexto asíncrono propio de ejecución y etapa, incluida la réplica cuando proceda. El reloj, id de caso y posición en el array no identifican un recorrido. Cada informe conserva las consultas de la validación común de su ejecución y las de su propia réplica, en orden y con multiplicidad. Las consultas de otras ejecuciones y de llamadas externas quedan en el historial de origen. Conserva una copia de lo atribuido para que no cambie con altas posteriores. Si un doble antiguo solo expone el array, conserva las ventanas de C.
2. Mantén el bloqueo terminal global 403/429 aunque la consulta causante sea externa o pertenezca a otra ejecución. Solo el recorrido dueño puede indicar el id de caso, tiempo del intento y atribución local que le correspondan. Una vigilancia ya bloqueada sigue cortando sin validar ni atribuir actividad previa. Conserva consultas e intentos propios fallidos y de validación común. Mantén el comportamiento sin vigilancia y los cortes intencionales.
3. En TDD añade al escenario de D32 la aserción `expect(informe.consultasBoe).toEqual([])`: hay dos casos en vuelo sin consulta propia y un 403 externo que sigue cortando. Prueba también 429, ambos estados desde un caso propio, dos ejecuciones compartiendo vigilancia con ids y reloj iguales, consultas externas exitosas intercaladas y consultas propias concurrentes exitosas. Controla el intercalado con promesas o barreras, sin depender de esperas temporales. Verifica los intentos de validación común y su réplica, ausencia de atribución en el otro recorrido, historial de origen íntegro, argumentos de dobles de array y ausencia de metadatos internos nuevos en los informes.

## Comprobación previa

D32 reprodujo la consulta externa heredada por el informe de C con el corte presente. En mesa, `node tmp_codex/mesa/coordinador/regla-vigilancia.cjs` pasó 27 ventanas y 280 intercalados sintéticos. Contrasta las propiedades sobre la ruta real de informes y la vigilancia real con transporte inventado.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Postgres efímero a través del envoltorio. Usa el gestor de turnos normal, sin definir N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Parte de los cinco tramos del recibo de C, con configuración acumulada y límites ajustados a la fuente final y al tiempo. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Obtén el inventario íntegro del instrumentador con la misma configuración focal. Coteja todos los informes completos por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos los mutantes multilínea.

## Aceptación

El rojo de C pasa a verde. El historial global conserva las consultas y el bloqueo, cada informe contiene solo sus intentos y la atribución local corresponde al recorrido causante. Controles de concurrencia, búsqueda, dobles y ventanas anteriores en verde. Mutación ≥ 85 % de muertos sobre puntuables. Los tiempos agotados no acreditan muertes. Registra órdenes, tiempos, recuentos y skills usadas en RESULTADO. Sin red, coste ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
