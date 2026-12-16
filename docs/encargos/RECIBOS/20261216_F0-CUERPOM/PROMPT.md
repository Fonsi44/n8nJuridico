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

# F0-CUERPOM · Conservar el primer dato recibido y el dominio observado de cada desglose

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulada P2 #0271 por D32 y D34, garantía de gasto tras NO de L. Lee docs/DECISIONES.md, docs/conocimiento/paginas/trampas-encargos.md y tmp_codex/antecedente-l/RESULTADO.md. Coordinación aporta el acumulado tmp_codex/antecedente-l/codex.diff, SHA-256 f7b625f7576c2e4f00999151ac043b8fbf3da20ed3b6119549515c0ca04af1e6, y los dos oráculos de I. Conserva el acumulado. Los contraejemplos requieren cliente inyectado. Sin reproducir llamadas reales.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En src/llm/anthropic.ts:18-29,55-89,171-199,345-360 de L distingue transporte, lectura del cuerpo y primer dato entregado. El contrato de create es Promise<Result>. Lee node_modules/@anthropic-ai/sdk/src/core/api-promise.ts:62-73,105-110,164-170. Conserva maxRetries cero y asResponse antes de consumir la APIPromise original. Mantén las fases y controles de conexión al leer el cuerpo real. Al primer cumplimiento con el dato, envuélvelo en un objeto propio sin comportamiento de promesa, dentro del callback de cumplimiento y antes de cruzar otra frontera asíncrona. Evita devolver el dato desnudo o volver a asimilarlo, también en la vía simple y sin asesor. No inspecciones then del dato ni modifiques cliente, promesa o respuesta. No desactives reintentos reales para arreglar la sonda. Ningún acceso al dato ya recibido puede causar un reenvío.

2. En líneas 252-318 valida el principal primero. Con base válida conserva la excepción original de un getter de iterations que lanza, sea cual sea la clase, fuera del bloqueo de desglose. En cuanto obtengas iterations fija su estructura, longitud y presencia propia de posiciones antes de pedir content. Fija el dominio de content al obtenerlo. Conserva el orden de acceso. Antes y después de recorrer, coteja ambos dominios, sin volver a leer valores para comprobar presencia. Bloquea por hueco, posición heredada o cambio observable de longitud, incluso si sigue habiendo cargos suficientes. Sin clonar, congelar, instrumentar o mutar entradas ni usar iteradores. No exijas detectar cambios previos a observar cada contenedor ni cambios transitorios indetectables.
3. Mantén los discriminantes de node_modules/@anthropic-ai/sdk/resources/beta/messages/messages.d.ts:167-230,286-304,4239. Cuenta advisor_result y advisor_redacted_result en advisor_tool_result, sin leer texto ni cifrado. advisor_tool_result_error no acredita éxito. Liquida cada advisor_message válido una vez. message, compaction y fallback_message no respaldan éxitos. Conserva errores por tipos desconocidos, modelo o contadores inválidos, null o ausencia sin éxitos y la comprobación de filas suficientes. Mantén lectura única de discriminantes y uso durante la liquidación.
4. En fallo de desglose conserva gasto/Error, reserva retenida, cero settle y release y segundo intento RegistroGastoBloqueado sin reservar o enviar. Preserva validación del cargo base antes del getter iterations. Con base válida y getter que lanza conserva el mismo error tras recepción y reserva sin bloqueo. Mantén diagnósticos acotados, saldos y controles de L. No cambies la extracción de texto ni el transporte.

## Comprobación previa

Repetida la sonda D32 tmp_codex/salidas/mesa16/sondaL2.cjs del principal en L sin red con node --require tsx/cjs por entrada estándar (rc 0 de observación). Reproduce localmente con dos complete sobre el mismo proveedor inyectado con asesor, un éxito advisor_result, consumo principal y de cada advisor_message de 10 tokens de entrada y 1 de salida a precios 1 y 5 (15 microeuros cada uno), sin caché. Los fallos requieren datos con getters, no se atribuyen al JSON ordinario del SDK.

- Dato. Una fila. En el primer envío create devuelve Promise.resolve(respuesta) con getter propio then que devuelve undefined salvo en la segunda lectura, donde lanza una instancia real de APIConnectionError. En L la línea 70 vuelve a asimilar el dato. Hay tres reservas y envíos, dos liquidaciones [15,15], ninguna liberación ni rechazo. También reproducido añadiendo al doble asResponse asíncrono que resuelve un objeto vacío. Deben ser dos reservas y dos envíos, dos liquidaciones, ningún fallo, una sola lectura de then en el primer dato por Promise.resolve.
- Contenedor. Dos filas propias y un éxito. El getter response.content reduce iterations.length a uno y devuelve el array de contenido. En L las líneas 311-313 pasan el primer array a advisorCharges demasiado tarde. Liquida dos veces [15,15] en dos envíos. Debe bloquear en la primera lectura y no liquidar nada.
- Control sin recorte. Dos reservas, dos envíos y dos liquidaciones [15,15,15], sin liberar ni rechazar.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts. Separa transporte, cumplimiento y liquidación. Prueba los dos rojos anteriores y el control estable. Observa lecturas y orden además de saldos. Cruza promesa simple y doble con asResponse, con asesor y sin él para la reasimilación. Contrasta el mismo APIConnectionError durante lectura real del cuerpo con SDK local y transporte simulado, respetando los controles de conexión de L. Mantén oráculos, errores tras recepción e identidad del fallo del getter iterations. Para el recorte exige gasto/Error, cero settle y release, reserva retenida y segundo rechazo RegistroGastoBloqueado sin reservar o enviar otra vez. Añade eliminación de índice inicial sin acortar al obtener content. Conserva cruces simétricos observables de K y L al leer posiciones de cada array que alteran el otro ya observado. No inviertas getters para fabricar una simetría anterior a la primera observación. Mantén controles de opacos, iteradores, posiciones propias repetidas, huecos, texto, oráculos y saldos.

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

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–102, 103–217 y 218–364 de L a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Dos rojos corregidos y controles intactos. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.