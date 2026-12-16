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

# F0-CACHEB · Fijar ambos contadores propios antes de leer el desglose de caché

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación 210954 de 16/12, P3 D32 en A. Coordinación facilita docs/encargos/RECIBOS/20261216_F0-CACHE/codex.diff del principal (SHA256 2ca1fd517404659527aa7bec94678af98f161ab64e2679181440e21322c2ceb4), RESULTADO y revisión de A o tmp_codex/salidas/mesa16/F0-CACHE.d32.md, cachePropio.cjs de ese directorio y material anterior. Material en tmp_codex/antecedente-A. Aplica el parche de A una vez. Comprueba huella y compatibilidad y conserva acumulado de A en las dos rutas de código y pruebas autorizadas. Incluye pruebas 204013-P3-2. Sin relanzar A.

D34, garantía de gasto P2 #0279 en 738a4dc4, pedido 204129 y aclaración 20:43:33. Lee docs/DECISIONES.md, docs/conocimiento/paginas/trampas-encargos.md, docs/encargos/RECIBOS/20261216_F0-CUERPON/REVISION.md y RESULTADO.md y docs/evidencia/auditorias-claude/20261216-ccac262-sonnet.md:21. N ya está integrado. Coordinación facilita los dos oráculos de I y las sondas sintéticas de la comprobación previa.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Limita la reparación de producción a cacheCreationTokens y auxiliares privados en src/llm/anthropic.ts:214-226 de A. Regla general de primera observación. En cache_creation presente rechaza funciones, arrays y Proxy incluso revocado, antes de activar trampas, mediante types.isProxy. Obtén ambos descriptores propios de ephemeral_5m_input_tokens y ephemeral_1h_input_tokens antes de ejecutar accesores. Si falta uno rechaza antes de leer valores. Usa solo esos descriptores. Para dato toma el value propio capturado. Para accesor exige getter propio invocable y llámalo una sola vez con el objeto original como this mediante Reflect.apply. Evita herencia en el descriptor, coerciones, lecturas dinámicas posteriores y métodos sobreescritos. Mantén orden 5 min, después 1 h, con validación y cortocircuito. Nunca aceptes un sustituto por borrado, reasignación o redefinición. No pretendas congelar el estado interno de una función ni detectar cambios anteriores a la captura. No modifiques el dato del llamante.

2. Conserva íntegra la regla de A. Lecturas únicas, enteros seguros no negativos, suma segura igual al total, creación positiva de 1 h siempre bloqueada por falta de tarifa acreditada, incluso si cuadra. Sin alterar compatibilidad null y ausentes, umbrales, cálculo, orden, identidad de errores, reintentos, then, transporte ni fases. Solo usos liquidados, principal ordinario y beta y cada advisor_message. Conserva el bloqueo del almacén, reserva retenida sin settle ni release ni reenvío. Lee los tipos de SDK de A en node_modules/@anthropic-ai/sdk/src/resources/messages/messages.ts:2955-2974,6650-6659 y beta/messages/messages.ts:370-379,2999-3009,8415-8424 bajo resources. El caso nuevo requiere un doble con accesores.

3. Las tres condiciones adicionales del bloque 204013 son solo de pruebas. No cambies ownItems, advisorCharges ni classifyError. No introduzcas cargos nuevos ni cambios de clasificación de errores de la base.

## Comprobación previa

Repetí en A con node --require tsx/cjs por entrada estándar la sonda cachePropio.cjs del principal y dos variantes. Entrada 10, salida 1, precios 1/5/1/1, un éxito y una fila. Total creación 0. El getter de cinco minutos devuelve 0 y borra la hora propia de 1400 dejando visible un cero heredado. Tanto en principal como en asesor A permite dos reservas y dos envíos, liquida [15,15] µ€ una vez sin release y falla en el segundo intento. Con reasignación a cero propio o redefinición por getter que devuelve cero liquida [15,15] en ambos envíos. En los tres la primera llamada debe bloquear y la segunda fallar antes de reservar. Sin evidencia de tráfico real.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts. Reproduce los tres rojos en base y asesor, controla saldo, diagnóstico, reservas y llamadas. Cubre reemplazo de un getter original por dato o getter, sustituto sin invocar, getter original con receptor estricto y contador de lecturas, setter sin getter, primer contador inválido sin leer el segundo, primitivos, función con ambos campos propios, Proxy transparente y revocado sin trampas. Positivos de datos y getters propios, 1 h cero. Conserva las pruebas reales del SDK con fetch sintético y la matriz de A.

Solo tests 204013-P3-2 sobre 738a4dc4. Para :255 haz crecer iterations al leer type de la fila manteniendo sus índices originales y añadiendo una fila válida, y exige bloqueo por cambio de longitud. Para :284 usa modelo numérico no cero en advisor_message y exige bloqueo. Para :169 un cuerpo rechazado con Proxy cuya trampa getPrototypeOf lanza después de asResponse resuelto, fase received. Exige identidad del rechazo original, una reserva y envío, cero release y settle y sin reintento. Sin ampliar producción para estos controles.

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

Crea la copia temporal de configuración de pruebas con la orden de docs/encargos/RECIBOS/20261216_F0-CUERPON/RESULTADO.md:70, sin modificar la configuración del repositorio. Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta los cortes de N después de blockSpend y tokenCount a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Contradicciones bloqueadas y controles intactos. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.