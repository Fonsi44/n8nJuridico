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

# F4-PERCENTILES · Distribución de tokens de salida del verificador por réplica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0009, petición 02:25:11 del 17/12. Lee docs/evidencia/2026-12-16-medicion-diagnostica.md (tercera terna e4846168, json_ilegible con max_tokens y 1000), docs/conocimiento/paginas/metodo-evaluacion.md, plataforma-claude.md y trampas-encargos.md del mismo directorio, docs/DECISIONES.md (D3, D32, D33) y REVISION.md de docs/encargos/RECIBOS/20261216_F4-METAPRUEBAS. Queremos saber dónde queda el máximo frente al resto de salidas, también las válidas. output_tokens incluye razonamiento cuando lo hay. No deduzcas longitud del JSON ni causa individual de una distribución. F4-VERIFICADORD es independiente.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Solo eval/run.ts y tests/eval/run.test.ts. En comprobarSalida:183-190 usa la rama que ya reconoce VERIFIER_SYSTEM y la instantánea ya cerrada de src/llm/observacion.ts. Por cada salida que llega a esa rama dentro del intento activo, válida o inválida, registra una vez datos.output_tokens si hay instantánea, incluido cero, o suma una no disponible si falta. Sin estimar ni imputar ceros. No cuentes otras etapas, rechazos previos sin salida, transporte rechazado ni llamadas fuera de evaluación. No filtres por stop_reason, veredicto, tipo de caso ni atribución de primerFallo.
2. En evaluarCasos:659-683 crea un acumulador privado por réplica, pásalo explícitamente a evaluarCaso y enlaza cada intento mediante intentoBoe:52-58,614. Incluye también salidas ya comprobadas en intentos que se repiten por fuente, fallan después o no publican detalle. No descartes las concurrentes en vuelo por un corte ajeno. Cierra la recogida de cada intento al salir de la operación incluso por excepción y no aceptes entregas tardías. Sin estado global nuevo ni cambios de contexto asíncrono. Calcula el resumen una vez tras el drenaje sobre una copia ordenada numéricamente. No mezcles réplicas ni evaluaciones paralelas.
3. Añade solo la propiedad raíz tokensSalidaVerificador al informe de cada réplica en eval/run.ts:861-868, en memoria, pendiente cuando exista y definitivo, incluso con código 2 o etapa busqueda. Objeto exacto { disponibles, noDisponibles, maximo, p50, p90, p95, p99 }. Los dos primeros son recuentos. Para cada p usa rango superior sin interpolar sobre las n disponibles, índice desde cero Math.ceil(n * p / 100) - 1, siguiendo el criterio de duracionP95Ms. Máximo del mismo conjunto. Sin disponibles deja los cinco estadísticos en null. No publiques muestras, texto, ids, peticiones, errores ni trazas adicionales. Mantén intactos fallosVerificador, diagnosticoVerificador y la proyección única de causas.
4. No toques modelo, prompt, proveedor, celda, gasto, juez, código de salida, sellos, reintentos, concurrencia ni selección. No releas system, usage, stop_reason, then ni la respuesta. Sin duplicar análisis, envolver promesas, mutar cargos ni alterar el orden de microtareas. Sin ejecutar evaluaciones reales.

## Comprobación previa

En 7ade87ec ejecuté node --import tsx tmp_codex/mesa/redactor/percentiles-rojo.cjs en la mesa con dos dobles separados. Rc 1. Conserva una fila de fallo en cada archivo y falta tokensSalidaVerificador en ambos. El primero debe dar disponibles 1, noDisponibles 0 y los cinco estadísticos 37 para max_tokens, el segundo 19 para end_turn. settle modifica outTok a 900 después de cobrar. Traza en ambos system,system,system,identidad,system,reserva,get,envio,micro,then,usage,tokens,settle,stop,system. Reproduce el comportamiento en la suite sin depender del archivo de mesa.

## Archivos que puedes tocar

- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. En tests/eval/run.test.ts:1450-1523 exige en crear.mock.calls ambos mensajes Pregunta 0 y Pregunta 1 en orden (#0287), las filas previas y { disponibles: 2, noDisponibles: 0, maximo: 37, p50: 19, p90: 37, p95: 37, p99: 37 } en ambos archivos y memoria. Mantén el proveedor y limitador reales con dobles de cliente y almacén. Prueba mezcla de válidas, ilegibles y esquema inválido, cero, duplicados, sin observación, llamada no verificadora, dos verificaciones en el intento sin alterar la atribución, reintento de fuente, rechazo y fallo posterior. Prueba sin muestras y solo no disponibles. Con 100 válidas en orden inverso de 99 a 0 exige 49, 89, 94, 98 y máximo 99. Añade 101 disponibles para distinguir techo de suelo en cada rango. Aísla réplicas, concurrencia intercalada, entregas tardías y lote incompleto. Mantén pruebas anteriores de microtareas, proyección única y privacidad.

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
