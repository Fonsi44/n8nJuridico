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

# F0-CUERPON · Validar los contenedores del desglose y distinguir errores de lectura de fallos al liquidar

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulada P2 y P3 #0271 por D32 y D34, garantía de gasto tras NO de M. Lee docs/DECISIONES.md, docs/conocimiento/paginas/trampas-encargos.md y tmp_codex/antecedente-M/REVISION.md:10-13 y RESULTADO.md del mismo recibo. Coordinación aporta el acumulado tmp_codex/antecedente-M/codex.diff, SHA-256 ec241ac0437c0de627a9fc06bb9e86b2cfc70db5b26d2590dbb6760cccdf092c, y los dos oráculos de I. Conserva el acumulado. Los contraejemplos requieren cliente inyectado. Sin reproducir llamadas reales.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Regla general para src/llm/anthropic.ts:249-259,270-294 de M. El SDK procesa datos con response.json() en node_modules/@anthropic-ai/sdk/src/internal/parse.ts:68. Un JSON ordinario produce arrays sin Proxy. En el desglose del asesor solo admite contenedores content e iterations de array sin Proxy. Antes de comprobar estructura, longitud, posiciones o valores rechaza por identidad de Proxy mediante types.isProxy de node:util, incluidos revocados, sin activar trampas. No intentes adivinar longitudes falsas ni enumerar propiedades. Conserva los arrays ordinarios con getters e iteradores propios de M, sus lecturas por índice y los cotejos antes y después. Sin extender la restricción a promesas, transporte, Response, errores ni objetos anidados. No prometas detectar datos falsos antes de su entrega o cambios anteriores a la primera observación.
2. En líneas 94-106,297-315 separa el cálculo y validación del desglose de la invocación y espera de reservation.settle. El origen decide la clasificación. Ante fallo de lectura o cómputo del desglose bloquea con gasto/Error sin inspeccionar el error ajeno, aunque sea instancia de pg.DatabaseError. Conserva gasto/DatabaseError para DatabaseError auténtico del almacén en settle, también si lanza sincrónicamente. Mantén reserva retenida, diagnósticos acotados y bloqueo de segunda llamada sin envío. No cambies reserve ni release, la validación del cargo base ni la frontera especial del getter de usage.iterations que lanza con base válida. Conserva primera observación del dato, transporte y oráculos de M.
3. Mantén los discriminantes de node_modules/@anthropic-ai/sdk/resources/beta/messages/messages.d.ts:167-230,286-304,4239. Cuenta advisor_result y advisor_redacted_result en advisor_tool_result, sin leer texto ni cifrado. advisor_tool_result_error no acredita éxito. Liquida cada advisor_message válido una vez. message, compaction y fallback_message no respaldan éxitos. Conserva errores por tipos desconocidos, modelo o contadores inválidos, null o ausencia sin éxitos y la comprobación de filas suficientes. Mantén lectura única de discriminantes y uso durante la liquidación.
4. En fallo de desglose conserva gasto/Error, reserva retenida, cero settle y release y segundo intento RegistroGastoBloqueado sin reservar o enviar. Preserva validación del cargo base antes del getter iterations. Con base válida y getter que lanza conserva el mismo error tras recepción y reserva sin bloqueo. Mantén diagnósticos acotados, saldos y controles de M. No cambies la extracción de texto ni el transporte.

## Comprobación previa

Repetida sin red la sonda D32 tmp_codex/salidas/mesa16/sondaM2.cjs del principal en M mediante node --require tsx/cjs por entrada estándar. Rc 0 de observación. Dos complete consecutivos con asesor en la misma instancia. Cliente local, principal y una fila advisor_message válida, cada uno con 10 tokens de entrada y 1 de salida a precios 1 y 5, sin caché.

- P2. Sin éxitos, iterations es un Proxy de [fila] cuyo get devuelve siempre -1 para length y delega lo demás. Repetir con cero. En ambos casos M reserva y envía dos veces y liquida [15] dos veces. El control sin Proxy liquida [15,15] en cada llamada. Debe bloquear antes de leer length en ambos negativos.
- P3. Un éxito y una fila ordinaria cuyo getter type lanza una instancia de pg.DatabaseError. M registra gasto/DatabaseError, seguido de RegistroGastoBloqueado. Una reserva y envío, cero liquidaciones y liberaciones. El primer diagnóstico debe ser gasto/Error.
- Control de viabilidad local. types.isProxy dio true para Proxy.revocable de array antes y después de revocar, sin ejecutar get, y false para JSON.parse de array vacío.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts. Reproduce ambos rojos. Para iterations cubre longitudes -1 y 0 estables, Proxy transparente y revocado. Para content oculta con longitud cero un éxito sin fila y usa también un Proxy transparente sobre una respuesta que sería válida. Contadores de trampas a cero, incluidos get, has, ownKeys y getOwnPropertyDescriptor. En lectura fallida exige gasto/Error, cero settle y release, reserva retenida y segundo rechazo RegistroGastoBloqueado sin segunda reserva ni envío. Contrasta el mismo DatabaseError lanzado por type y por settle real del doble (lanzamiento directo y promesa rechazada, una liquidación intentada, cero release y sin segundo envío). Distingue un Error normal del almacén. Nada del texto del error en registros. Positivos con arrays ordinarios de JSON, sin éxitos y con una fila, y con getters legítimos. Mantén intactos los cruces, ocultaciones, reasimilación, lectura de cuerpo y controles de transporte de M.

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

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–102, 103–217 y 218–362 de M a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Dos rojos corregidos y controles intactos. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.