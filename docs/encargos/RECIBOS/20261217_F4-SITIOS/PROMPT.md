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

# F4-SITIOS · Paradas, tokens y bytes visibles por sitio y réplica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0009, decisión de 17/12 02:28:58. En serie después de F4-PERCENTILES y antes de F4-VERIFICADORD. Lee su base en eval/run.ts, src/llm/observacion.ts, src/llm/anthropic.ts:355-362, docs/evidencia/2026-12-16-medicion-diagnostica.md (tercera terna), docs/conocimiento/paginas/metodo-evaluacion.md, plataforma-claude.md y trampas-encargos.md del mismo directorio, docs/DECISIONES.md (D3, D32, D33) y REVISION.md de docs/encargos/RECIBOS/20261216_F4-METAPRUEBAS. Queremos distinguir una cadena vacía de una salida visible larga cuando se agota el tope. Ni la longitud ni los tokens totales miden por separado el razonamiento.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En eval/run.ts amplía la recogida privada de F4-PERCENTILES en el intento activo. Cuenta una vez cada string devuelto por el proveedor antes de validar, incluidos vacíos, inválidos, intentos repetidos por fuente, fallos posteriores y concurrentes en vuelo. Excluye llamadas bloqueadas, rechazadas sin salida, fuera del intento o tardías. Mismos cierres y drenaje que F4-PERCENTILES. Sin conservar texto ni leer el contenido del proveedor de nuevo.
2. Añade solo salidasPorSitio en raíz de cada informe por réplica, memoria y archivos incluidos pendientes, parciales y código 2. Siempre cuatro claves fijas planificador, verificador, redactor, auditoria para PLANNER_SYSTEM, VERIFIER_SYSTEM, WRITER_SYSTEM, IMPLICACION_SYSTEM respectivamente. Usa comparaciones exactas con valores de system ya leídos. Respeta la rama existente del verificador, sin consultar de nuevo getters. Nunca indexar el informe con entradas externas. No contar la comprobación local de implicación como segunda llamada.
3. Por sitio { tokens, bytesVisibles, paradas, maxTokensSinTexto, bytesVisiblesMaxTokens }. Para tokens sobre output_tokens de la celda cerrada y bytesVisibles sobre Buffer.byteLength(salida, 'utf8') sin trim usa el mismo esquema y cálculo de tokensSalidaVerificador, rango superior sin interpolar y cinco null sin muestras. Conserva tokensSalidaVerificador idéntico y sin duplicar la recogida. Si falta instantánea cuenta tokens.noDisponibles y paradas.noDisponible pero mide los bytes. Cadena vacía son cero bytes disponibles.
4. paradas tiene contadores enteros inicializados a cero para end_turn, max_tokens, stop_sequence, tool_use, pause_turn, model_context_window_exceeded, nula (null explícito de instantánea válida) y noDisponible. Solo usa la lista cerrada de la celda. La suma coincide con bytesVisibles.disponibles y con tokens.disponibles + tokens.noDisponibles. Sin histogramas abiertos, muestras, identificadores, errores nuevos ni texto en informes o registros.
5. Por sitio, bytesVisiblesMaxTokens resume con idéntico esquema de bytesVisibles solo las cadenas con instantánea y stop_reason === 'max_tokens', incluidos los ceros. disponibles coincide con paradas.max_tokens y noDisponibles es 0. maxTokensSinTexto cuenta en ese mismo subconjunto las de cero bytes, sin recortar espacios. Calcula la intersección al recibir la salida, sin reconstruirla desde las distribuciones marginales ni persistir pares. No infieras la causa de un corte.
6. Intactos fallo y diagnóstico del verificador, proyección única, promesas y orden de microtareas, lecturas de system, usage, stop_reason y then, proveedor, topes, juez, gasto, reintentos, concurrencia, huellas, selección y publicación. Sin evaluaciones reales.

7. P3 de D32 de F4-PERCENTILES. Normaliza todo cero numérico de las muestras a +0 solo en la copia local usada para calcular los estadísticos, tanto en resumirTokensVerificador como en los resúmenes por sitio. Conserva null sin muestra, recuentos y valores distintos de cero. No modifiques la muestra original, la celda, la proyección ni los datos del fallo, incluido su output_tokens.

## Comprobación previa

Reproduje en memoria con la función resumirTokensVerificador del diff de PERCENTILES y { muestras: [-0], noDisponibles: 0 } discrepancia por Object.is frente a JSON en maximo, p50, p90, p95 y p99.

En 2df3033c, antes de integrar PERCENTILES, ejecuté node --import tsx tmp_codex/mesa/redactor/sitios-rojo.cjs con dos dobles separados. Rc 1, salidasPorSitio?.verificador?.tokens undefined en ambos archivos. Una fila de fallo en cada uno. Deben dar 37 con max_tokens y 19 con end_turn, 24 bytes visibles cada uno. Reproduce el rojo en la base integrada sin depender de la sonda de mesa.

## Archivos que puedes tocar

- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

Con un doble que entregue una única salida ilegible del verificador con output_tokens -0 y max_tokens, exige mediante Object.is los cinco estadísticos +0 en memoria y tras leer el informe, en el resumen previo y en tokens del sitio. Comprueba que cuenta como disponible y que el valor original del fallo en memoria sigue siendo -0. Mantén controles sin muestras y con valores positivos.

TDD en tests/eval/run.test.ts. Fija objetos exactos en memoria y disco. Mezcla los cuatro sitios con valores distintos, dos planes, auditoría inválida, parada nula, todas las paradas válidas y ausencia de datos. Incluye cadena vacía por max_tokens, espacio y emoji (5 bytes juntos), JSON inválido y válido, repetidos y 101 longitudes en orden inverso para verificar todos los rangos. Compara dos lotes con las mismas marginales de bytes y paradas. En A, max_tokens con cadena vacía y end_turn con 24 bytes. En B intercambia las cadenas. Exige maxTokensSinTexto 1 y 0 y los cinco estadísticos condicionales 0 y 24 respectivamente. Incluye varios cortes con percentiles distintos, un espacio con max_tokens, vacío sin celda y sitio sin cortes. Prueba búsqueda sola, rechazo sin cadena, intentos repetidos, entrega tardía, dos réplicas y concurrencia intercalada. Busca marcas sintéticas en la serialización para exigir ausencia de texto nuevo. Conserva la traza de accesos y microtareas, los cargos y todas las aserciones acumuladas.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:1-245"
git diff --check
git diff --cached --check
```


Antes de mutar escribe RESULTADO provisional y actualiza cada tramo. Repite el rango sobre eval/run.ts sin huecos hasta última línea real, ajustando límites tras el diff. Subdivide si hace falta. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los agotados de Vitest contabilizados como Killed, manteniéndolos en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura de tramos y límites de interpretación. No hagas commit. No pares a preguntar.
