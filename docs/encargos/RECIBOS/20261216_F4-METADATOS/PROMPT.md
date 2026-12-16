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

# F4-METADATOS · Parada y tokens de cada fallo terminal

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Pedido 225531, #0009 sobre c1f93bee. Lee docs/conocimiento/paginas/trampas-encargos.md y REVISION.md de docs/encargos/RECIBOS/20261216_F4-DIAGNOSTICOD, 20261216_F4-DIAGPRUEBAS y 20261216_F0-CACHED. Coordinación facilita redactor/metadatos-rojo.cjs y oráculos de gasto de CACHED en tmp_codex. Estimación 760 líneas de diff contando altas, aprovecha los dobles existentes.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Publicar una lista hermana de diagnosticoVerificador llamada fallosVerificador. Cada fila lleva motivo y estado. Solo para disponible incluye stop_reason y output_tokens. Para no_disponible o indeterminado omite ambos. Una lista vacía si no hay fallos. Mantener intactos los tres contadores, la causa publicada, la configuración, el juez y la decisión de parada.

Módulo hoja que importa solo node:async_hooks. Nada de src hacia eval ni importaciones del proveedor desde la hoja. Exportar únicamente la apertura de observación usada en eval y el depósito usado en anthropic. Inferir los tipos locales o usar tipos privados. La prueba de hoja debe ejercer ambos de verdad. knip.json incluye src y tests, no enumera eval como project. Comprobar pnpm sin-usar por separado contra la base y el resultado, porque pnpm verificar no incluye knip. Sin ignorados, dependencias nuevas, cambios de configuración ni exportaciones de apoyo a pruebas.

En eval/run.ts:149-165 conservar las lecturas históricas de system y la validación de entrada. Abrir una celda por llamada al llegar al await de llm.complete, sin consultar ningún campo para decidir abrirla. Pasar la identidad de petición y una función síncrona que devuelve directamente llm.complete(peticion) con su receptor. La celda permite ejecutar mediante AsyncLocalStorage.run y cerrar sincrónicamente en finally alrededor del await existente, incluso si hay excepción. Soltar la referencia, ignorar escrituras tardías y devolver solo una instantánea de escalares. No envolver la promesa en otra función async, inspeccionar then ni encadenar handlers. Pasar la instantánea a comprobarSalida sin cambiar su retorno. Solo su comprobación histórica posterior de system decide si corresponde al verificador.

En CACHED:324-351 guardar primary.outTok antes de ceder charges a settle. Devolver el número tras éxito por el await ya existente en :390. En getText reutilizar la única lectura de stop_reason, conservar refusal y calcular el texto como antes. Depositar la pareja justo antes del retorno satisfactorio, usando la identidad original args, sin ejecutar callbacks ajenos. Ninguna lectura adicional de respuesta, uso o cargo mutable. Sin depósito ante fallo o rechazo. Contexto ausente, identidad distinta, conflicto o valor desconocido nunca producen atribución por inferencia. Solo coincidencia única, entero seguro no negativo y motivo literal cerrado del SDK local messages.ts:5734-5741 o null documentado. Refusal sigue lanzando. No convertir objetos a cadena. No capturar texto, mensajes, identificadores, excepciones ni datos del asesor.

Guardar junto al primer fallo del intento su instantánea solo si el motivo es json_ilegible o esquema_invalido. Conservar la condición de una verificación en :613 y la selección del último intento. Nunca asociar metadatos a indeterminado, incluso con un depósito válido. Motivo conocido sin datos fiables conserva su motivo y estado no_disponible. No acumular por proveedor, por caso ni por orden temporal.

Añadir cada fila donde hoy se incrementa el contador en :693, en el mismo recorrido y orden de causas propias ya proyectadas. No releer causa, getters ni toJSON. Construir una vez ambas salidas por réplica en :840 y reutilizarlas en pendiente y definitivo. Por archivo, filtrar independientemente respuestas por pareja propia literal publicada, contrastar orden y número de filas y agrupar por motivo para igualar exactamente los tres contadores. Solo stop_reason literal end_turn, max_tokens, stop_sequence, tool_use, pause_turn, model_context_window_exceeded o null. Refusal sigue lanzando. No cambiar clasificación, huella, límites, prompts, reintentos, envíos ni gasto. Sin mediciones.

## Comprobación previa

Repetí node --import tsx tmp_codex/mesa/redactor/metadatos-rojo.cjs en c1f93bee. rc 1, dos filas ausentes pese a registrar un json_ilegible por archivo con el mismo texto sintético. Se esperan max_tokens con 37 y end_turn con 19 aunque settle muta a 900. Ambas trazas system,system,system,identidad,system,reserva,get,envio,micro,then,usage,tokens,settle,stop,system. cache-calculo, cache-regla, cachePropio, cache-0279 y cache-saldo-0279 rc 0.

## Archivos que puedes tocar

- src/llm/observacion.ts
- tests/llm/observacion.test.ts
- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. NUEVO-PORQUE en ambas altas. Repite las sondas con rc 0, oráculos de gasto y comparación exacta de trazas incluido then. Tipar como unknown los JSON.parse de esta comprobación y estrechar antes de acceder. En la prueba transitoria de proyección exigir code literal EIO en lugar de fallo.code. Conservar las pruebas de fallo transitorio de DIAGPRUEBAS. Ampliar comprobarDiagnostico en tests/eval/run.test.ts:1260 y oráculo de :1503. En normalizarInforme:1419 retirar el nuevo campo solo tras validarlo para comparar el resto con el histórico.

Mínimos para la primera entrega, sin proveedor real. Dobles con system que detecta lecturas adicionales, then de :1704, getters únicos, settle que muta el cargo, rechazo y fallo de liquidación, null y cero, valor ajeno con trampa, doble depósito, clon, cierre tardío y dos llamadas solapadas en orden inverso. En evaluación, reintento descartado con datos distintos, dos verificaciones ambiguas, fallo sintético sin verificación, indeterminado con observación, caso válido, réplicas independientes y ausencia de marcas privadas en JSON y consola. Conservar oráculos de gasto y de archivos.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm sin-usar
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/observacion.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/llm/anthropic.ts:1-103"
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:1-245"
git diff --check
git diff --cached --check
```

Antes de mutar escribe RESULTADO provisional y actualiza cada tramo. Repite las órdenes de rango sin huecos hasta última línea real, ajustando cortes por el diff. Previsión según recibos, observacion entera o tramos de 40 líneas, anthropic 1-103, 104-213, 214-274, 275-296, 297-350, 351-fin, run 1-245, 246-442, 443-632, 633-fin. Subdivide si hace falta. Acredita huellas e inventario completo por posición, operador, reemplazo y multiplicidad. Excluye CompileError y descuenta del numerador muertes solo por timeout incluso Vitest. No cambies controles ni dependencias.

## Aceptación

Focal y verificación verdes, sin nuevas incidencias en sin-usar respecto de base, mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura, conciliación y trazas. Sin inferencias sobre fallos históricos. No pares a preguntar.
