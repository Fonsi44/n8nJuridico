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

# F0-CACHEC · Aislar el fallo del nuevo desglose sin reclasificar el consumo anterior

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación 214846 de 16/12 para #0279, P3 D32 sobre B. Coordinación facilita docs/encargos/RECIBOS/20261216_F0-CACHEB/codex.diff del principal (SHA256 cb181721c5694117d208f28aab08e58bcac1a424bca6ba30f6c528ccdd621f31), RESULTADO y revisión de B o tmp_codex/salidas/mesa16/F0-CACHEB.d32.md, cachePropio.cjs, oráculos I, sondas de saldo y tmp_codex/mesa/coordinador/cache-regla.sh y cache-regla.cjs juntos. Comprueba identidad y compatibilidad. Conserva acumulado de B en las dos rutas de código y pruebas autorizadas. Sin relanzar B. Lee docs/DECISIONES.md (D34), docs/conocimiento/paginas/trampas-encargos.md y docs/encargos/RECIBOS/20261216_F0-CUERPON/REVISION.md.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Regla general D34 acordada antes de C. Mantén todos los efectos observables previos para cada campo histórico del consumo, incluso si lanza. La frontera de aislamiento nueva empieza justo al acceder a usage.cache_creation y termina al concluir su validación. El total cache_creation_input_tokens queda fuera de ella.

1. En src/llm/anthropic.ts:220-240,328-345 de B restaura el tratamiento histórico del principal en settleResponse. Ante fallo en response.usage, input_tokens, output_tokens, cache_read_input_tokens, cache_creation_input_tokens o cálculo histórico conserva el error original para blockSpend(spend, error), como en 738a4dc4. Así pg.DatabaseError conserva gasto/DatabaseError. Es compatibilidad del diagnóstico, no prueba de incidencia de base de datos. Conserva el orden y cortocircuito sin acceder a nuevos campos tras un fallo previo.

2. En cacheCreationTokens lee y valida el total una sola vez antes del límite nuevo. Aísla solo el acceso al desglose cache_creation, sus descriptores, los dos valores y su conciliación. Ante fallo dentro de este límite sustituye el error ajeno por Error local sin causa, sin inspeccionarlo, registrarlo ni exponer datos. No hagas depender el diagnóstico de nombres ni propiedades. Preserva en B los dos descriptores capturados antes de accesores, receptor, orden y lecturas únicas, rechazo de Proxy y funciones, suma segura, cero histórico y bloqueo de 1 h positiva aun cuando cuadre. Mantén SDK y tarifa sin cambios.

3. Mantén asesor y almacén. En advisorCharges cualquier fallo de datos sigue en gasto/Error sin examen del error. El getter de iterations después de base válida conserva la frontera de N. Los fallos auténticos de settle conservan su clase. No cambies reserve, release, transporte, promesas, reenvíos ni otras fases. Para errores que bloquean retén la reserva sin liberación y sin liquidación parcial. Segundo intento con el mismo almacén da RegistroGastoBloqueado antes de reservar.

## Comprobación previa

Repetí sin red sh tmp_codex/mesa/coordinador/cache-regla.sh del principal usando como directorios de ejecución el principal y B. Dos llamadas por caso, con cliente inyectado. En el principal el getter input_tokens que lanza pg.DatabaseError registra DatabaseError y luego RegistroGastoBloqueado. El nuevo desglose aún se ignora y se liquida [15] dos veces. En B ambos getters, input_tokens y ephemeral_5m_input_tokens, producen Error y luego RegistroGastoBloqueado, una reserva y envío por caso, cero settle y release. Falla la aserción conjunta de clases del oráculo. Se exige DatabaseError para el primero y Error para el segundo. No hay evidencia en tráfico real.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts. Matriz de fallos por acceso en principal normal y beta. Inyecta el mismo pg.DatabaseError en usage, input_tokens, output_tokens, cache_read_input_tokens y cache_creation_input_tokens, con DatabaseError esperado, y en cache_creation, ephemeral_5m_input_tokens y ephemeral_1h_input_tokens con Error esperado. Contrasta Error normal, error opaco con trampa de prototipo sin activación en zona nueva, y fila advisor_message con Error tanto en campos previos como nuevos. Contadores de lectura para el prefijo observado, sin leer lo posterior ni repetir valores. Verifica mensajes acotados, saldo, bloqueo y número de envíos. Doble de almacén con settle síncrono que lanza o promesa rechazando DatabaseError, exactamente un intento de liquidación y sin release. Mantén controles anteriores de SDK con fetch sintético, cachePropio, saldo #0279, mutantes y fases. Ejecuta también sh tmp_codex/mesa/coordinador/cache-regla.sh desde el worktree con las variables de arriba y ruta facilitada por coordinación, exige rc 0.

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