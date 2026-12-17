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

# F4-PALANCASUE · Observar el plan efectivo y las llamadas de una réplica sintética

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación tras cuarto NO, 17/12 07:31:12. Coordinación facilita docs/encargos/RECIBOS/20261217_F4-PALANCASUD/codex.diff SHA256 0cef5b9bfb2ae980b44b40011987efdf4cf1cb2644d6f06c73592b14e40f1e81, RESULTADO.md y REVISION.md del recibo, tmp_codex/mesa/respuestas/20261217-073112-regla-ue.md y tmp_codex/salidas/mesa16/sondaUDL17.cjs. Solo lectura. Verifica identidad y compatibilidad. Recupera solo las dos secciones del diff UD si no están aplicadas. Conserva íntegros 1–11 y sus regresiones. El único cambio sobre UD es el punto 12 y sus pruebas. Si sigue fallando, documenta el bloqueo para rediseño.

Reparación conjunta tras D32 de QD, RD y SD el 17/12. Primer tramo de la propuesta aceptada a las 05:10:00. Coordinación facilita tmp_codex/mesa/redactor/propuesta-qrs17.md y último apartado de tmp_codex/mesa/coordinador/regla-qs17.md. No recuperes sus diffs. El defecto común es intentar reconstruir el plan y los resultados desde huellas. Este tramo solo observa. Quedan para encargos posteriores el cotejo de rutas, índice y bolsas, certificación de copia, puerta, saldo y orquestación.

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. Crea en eval/observacion-articulo.ts la factoría interna crearObservacionArticulo(entradas, contadores) con los parámetros de crearPlanesReplica. Posee una sesión real de esta última y ofrece ejecutar(nombre, clave, pool, proveedor, vista), cerrarControl() y cerrar(). Define tipos precisos. ejecutar reconstruye la pregunta y fecha desde su copia privada de EntradaPlan y llama una vez al brazo real en etapa busqueda. Usa pool doble, verificador activo, maxEvidence 8 y failedRatioThreshold 0.3 como en tests/eval/plan-congelado.test.ts con el cupo de v4. No aceptes RunQuestion, sustitutos del productor ni observaciones del llamador. El proveedor es solo un doble de planificación. La vista sintética propia suministra search y lecturas de ficha y bloques. Construye un SourceConnector BOE nuevo, sin envolver un conector cacheado ni abrir una base. Rechaza uso de getIndex o getBlock. Respeta receptores y número de llamadas.

2. Observa en el complete del proveedor de control la misma cadena entregada al transporte, sin modificarla ni retenerla al terminar. Calcula el plan efectivo según makePlan de src/pipeline/run.ts:88-101 con parsePlan, segundo intento solo si procede, defaultPlan, validarFechaDelPlan y la misma ventana e historial sin recortar contenido para la fecha. Reutiliza funciones reales. Conserva null si la fecha se rechaza. Verifica huellaPlan de guardar contra null o SHA-256 UTF-8 de JSON.stringify(efectivo). No confundas null con pendiente ni uses huellaJson para el plan. Guarda por clave el efectivo y ordinales con huellas de solicitud y respuesta, sin crudas en esta capa. Variante usa el mismo efectivo y el transporte original que reproduce las respuestas. Cero llamadas a proveedor en variante. Al cerrar válido coteja ordinales y pares por posición contra ResumenPlanes.

3. Mantén una secuencia por ejecución con instantáneas de cada search (ambos arrays antes de delegar y límite, respuesta completa en orden con duplicados al resolver), getMetadata y getFullText (id y salida), y eventos searching, candidata, fetching y evidencia en orden de emisión. Conserva versionesPrevias desde proyectarEvidencia de cada evento, sin derivarlas de seleccion. La consulta vacía emite evento sin search. No fabriques lecturas ni repitas búsquedas. En guardar toma copia de la traza antes de que cierre el par. Contrasta búsquedas con huellaJson({ source, terms }), candidatas y versiones con la traza exacta, en orden y sin sobrantes. Compara identidad, brazo, huellaEntrada y plan. Nunca clasifiques una selección ni atribuyas pérdidas.

4. ejecutar devuelve únicamente al siguiente módulo de eval una copia separada de la observación tras éxito del brazo, con clave, entrada, plan efectivo, secuencia, versionesPrevias y traza. Es material privado transitorio de trabajo, sin autoridad para certificar nada. Nunca publiques estos datos en resumen, disco, consola, errores ni recibos. Sin estado compartido entre sesiones. Aísla las entradas al crear y los argumentos antes del primer await, sin getters, símbolos, toJSON ni propiedades ocultas en datos planos. Copia las salidas de la vista antes de ceder control. Usa instantáneas distintas para el productor y el registro. Ninguna mutación exterior altera lo usado para variante o cierre.

5. Conserva las garantías de eval/plan-congelado.ts. Respeta todas las claves y fases, ambas barreras, la validez del cierre y su idempotencia. Impide duplicados, solapamiento en el mismo intento, continuación tardía tras cierre y uso tras fallo. Ante contradicción, fallo de fuente, guardar o par, traza inválida o llamada imprevista invalida, libera y rechaza con ErrorOrdenArticulo sin datos privados. El corte auténtico etapa_busqueda es normal. cerrarControl solo tras todos los controles completos. cerrar devuelve ResumenPlanes sin ampliar su contenido, libera incluso si incompleto. Mantén entradas pequeñas para pruebas, los 105 corresponden al guion posterior.

6. Corrige el enlace común de metodo en U. Resuelve la función por descriptores de datos sin disparar accesores propios ni heredados y sin aceptar proxies en la cadena o como método. Fija función y receptor antes de ceder control. Usa Reflect.apply sobre la función original y receptor original, sin consultar bind, call o apply de la función. Abarca contadores, proveedor, vista y query. Conserva instancias y métodos heredados legítimos.

7. En ejecutar de articulo fija pool.query al entrar, antes del primer await y de llamar dependencias. Al brazo pasa un adaptador privado mínimo para la forma asíncrona de query que usa buscarEnIndice. No entregues pool mutable ni lo copies por extensión. Nunca leas pool.query en control. Sin consultar índice cuando no proceda en variante. No uses un Pool real. En variante los dobles deben aportar query de datos desde el inicio. Adapta el antiguo {} as Pool de la prueba sin perder cobertura.

8. En el adaptador comprueba vigente() inmediatamente antes de delegar y al volver del await, antes de leer filas. Si ya terminó la sesión, ninguna consulta nueva. Si cerró con consulta en vuelo, descarta el resultado sin consumir rows, sin otra llamada y sin revivir la sesión. Si sigue vigente entrega una instantánea privada de la respuesta sintética plana con rows y resultados, sin accesores ni alias mutables. Respeta argumentos, receptor y llamada única. Ante error o revocación conserva fallo cerrado con ErrorOrdenArticulo y resumen inválido, sin exponer consulta ni datos. No cambies el SQL ni las firmas públicas de U.

9. En metodo (UB:69-81) valida hasta null toda la cadena de cada receptor admitido, incluso tras hallar un descriptor propio o heredado. En cada paso descarta proxies con types.isProxy antes de inspeccionar propiedades o pedir prototipo. No actives trampas. Conserva solo la primera resolución por descriptor propio de datos, sin saltar un accesor para buscar otro método ni consultar propiedades del método. No vuelvas a resolver la función al llamar. Mantén Reflect.apply, receptor, orden y comprobaciones de vigencia. No inspecciones el pool de control.

10. Sustituye la validación seguida de structuredClone del original (UB:43-65) por una copia recursiva de solo datos planos propios. Aplícala antes de que los datos ajenos lleguen a un clonador, al productor o a la sesión. Conserva restricciones de UB, orden, arrays densos y primitivos. Descarta ciclos sin recursión infinita y permite datos compartidos acíclicos. Lee length y valores mediante descriptores propios de datos comprobados con Object.hasOwn. Crea propiedades propias sin disparar setters ni mutar prototipos con __proto__. No uses conversiones, iteradores ajenos, acceso a then anidado ni clonación del original. Solo admite clonación posterior sobre copias internas reconstruidas. Rechaza proxies y objetos con marcas internas detectables mediante predicados intrínsecos seguros de node:util/types aunque su prototipo parezca plano. Incluye Map, Set, colecciones débiles, Date, errores nativos, RegExp, promesas, primitivas encapsuladas, buffers y vistas. No consultes Symbol.toStringTag, constructor o instanceof del objeto. Explica en RESULTADO los límites de detección de marcas privadas. No prometas reconocer cualquier objeto exótico. Ante fallo aplica la invalidación de U sin nuevas lecturas, getter ni publicación de datos.

11. En planificador de eval/observacion-articulo.ts:132-136 inmediatamente después de vigente() al volver de await complete(peticion) exige typeof raw === 'string' && raw.isWellFormed() en cada intento. Hazlo antes de sha, registrar ordinal, analizar, leer propiedades o permitir otro intento. Rechaza con ErrorOrdenArticulo y cierre inválido sin conversión, acceso a contenido del dato ajeno ni mensaje privado. No delegues la validación en plan-congelado.ts:109-111, donde ya llega tarde. Una cadena bien formada que no sea JSON sigue la ruta normal de segundo intento y fallback. Mantén el contrato asíncrono y la misma cantidad de llamadas válidas.

12. En abrir → contador de eval/observacion-articulo.ts:241–244, en la función compartida por control y artículo, conserva vigente() antes de contar y tras await contar(peticion). Inmediatamente después de la segunda comprobación, antes de return tokens, exige Number.isSafeInteger(tokens) y tokens >= 0 en ese orden y con cortocircuito. Igual que eval/run.ts:206, si falla lanza RangeError('Recuento de tokens inválido') sin inspeccionar propiedades ni convertir el valor. Elimina el comentario que delega en contarEntrada. Conserva el catch de contarEntrada y su causa contador_tokens y la traducción exterior a ErrorOrdenArticulo. Mantén el contrato de Promise y las cuotas. Devolver desde async ya puede consultar then, así que ningún intermediario asíncrono puede devolver el valor inválido. El alcance empieza cuando el contador entrega el valor. No alteres lo que ocurre dentro del contador externo.

## Comprobación previa

Repetí sondaUDL17.cjs con node -r tsx/cjs y typescript.transpileModule en memoria sobre la sección de fuente de UD. Rc 0 informativo. Con 'duración '.repeat(60000) obtuve control 1 true y articulo 1 true, una lectura indebida y cierre válido en cada caso. Con una repetición, ambos 0 true. Ensayo en memoria con la guarda del punto 12 sobre texto largo, ErrorOrdenArticulo y 0 false en cada brazo. Reproduce el rojo de UD antes de cambiarlo.

Repetí sondaUC17.cjs con node -r tsx/cjs y typescript.transpileModule en memoria, seleccionando la sección exacta de eval/observacion-articulo.ts del diff UC. Rc 0 informativo, salida ErrorOrdenArticulo 1 false. Un Uint8Array([1]) con getter trim se leyó una vez antes de invalidar. Esperado ErrorOrdenArticulo 0 false.

Repetí sondaUBP17.cjs sobre la fuente recuperada del diff UB en memoria con node -r tsx/cjs y typescript.transpileModule. Rc 0 informativo. Con n=-2 pool con query propia y proxy en el prototipo registró inicial y cierre válido. Con n=-1 Map disfrazado en extra de la respuesta ejecutó el getter una vez antes de invalidar. Haz rojas ambas expectativas sobre UB antes de cambiar código.

En principal ejecuté ambas sondas con node -r tsx/cjs y typescript.transpileModule en memoria sobre el diff de U. Rc 0 de las sondas informativas, con tres fallos observados. sondaUP17.cjs n=-2 inicial y válido, n=-1 sustituido y válido, n=2 a 5 inicial con cerrado=true pese al resumen inválido. sondaU17.cjs fin normal, real 0, falso 1, leido 1. Los valores n son posiciones de microtarea de la sonda, no límites del contrato.

En 1acd4271 ejecuté node -r tsx/cjs en memoria con crearPlanesReplica, evidencia('E1') y el patrón de tests/eval/plan-congelado.test.ts:18-61. Dos controles independientes con pregunta duración, maxEvidence 8, contador 95001, una norma con un bloque de texto La duración, plan civil con keyTerms ['duración'], textoPhrases [] y tituloWords ['ley civil'] frente a ['ley','civil']. Se observaron arrays distintos con límite 3 y huellaPlan diferente. En ambos fin busqueda, una selección y busquedas[0] idéntica 27e285f069489f4f06615a9a6cdcb035b38bd86552f4c87f555810f848312ad2. Ninguna traza entregó el plan. La sonda salió 1 al constatar esa ambigüedad. No cambies la traza existente. Haz rojo el nuevo contrato que distingue ambas estructuras.

## Archivos que puedes tocar

- eval/observacion-articulo.ts
- tests/eval/observacion-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD de UE sobre UD. Usa el caso de la sonda larga con búsqueda sintética y un contador normal, no async, solo en el brazo atacado. Crea x = {}, p = Promise.resolve(x), luego define sobre x el getter then que suma una lectura y devuelve una función que resuelve con 1, y devuelve p. Sesiones nuevas para control y articulo. Para atacar articulo termina control válido y cerrarControl() antes. Exige una llamada efectiva al contador atacado, cero lecturas, ErrorOrdenArticulo y cerrar().valido falso. Con texto corto afirma cero llamadas y cierre válido. Con largo y entero válido comprueba cierre válido y llamada efectiva. Cubre también cero, negativo, fracción, entero inseguro y objeto con conversión espía sin invocarla. Conserva las garantías de vigencia al resolver tarde. Comprueba contador_tokens en la frontera disponible o documenta su ruta interna exacta sin exportar nada para pruebas.

TDD de UD sobre UC. Reproduce el getter trim con espía que lanza en la primera llamada y en la segunda tras texto bien formado ilegible. Exige cero lecturas, número exacto de llamadas, cero búsquedas e índice, rechazo opaco y cierre inválido. Prueba en ambas posiciones sustituto UTF-16 aislado, cadena encapsulada y valor ajeno con conversión observable. Para el sustituto comprueba que no llega al analizador ni al registro, sin ganchos en producción. Positivos con par de sustitutos válido, primer texto ilegible seguido de JSON válido y dos ilegibles con fallback. Prueba vigencia al resolver y ausencia de conversiones en contadores inválidos. Sin sustituir el transporte real ni relajar pruebas anteriores.

TDD de UC. Prueba los dos P2 con buscarEnIndice real y query sintética. Espera ErrorOrdenArticulo, cierre inválido y cero trampas o getters. Extiende la cadena con proxy tras método heredado, proveedor, vista y contadores. Control positivo con métodos heredados y primer descriptor que prevalece. Repite el Map disfrazado en entrada, retorno de vista y respuesta de query. Incluye Set con getter interior, Date, Error y restantes marcas, accesor then anidado, ciclo, alias acíclico y propiedad propia __proto__ sin contaminación. No uses la propia herramienta de aserción para serializar el objeto peligroso. Conserva positivos reales del arnés y todas las regresiones U y UB.

TDD. Demuestra los tres rojos sobre U recuperada. Para la nueva cobertura recorre buscarEnIndice real, por ejemplo con vi.importActual y delegación al original en la prueba aislada, restaurando el doble previo después. Solo pool sintético con query que devuelve { rows: [{ resultados: [] }] }. Verifica [texto, fecha, 50] y this, sustitución desde search, método heredado, accesor rechazado sin lectura y bind propio que lanza o devuelve un sustituto sin ser leído. Prueba cierre antes de query mediante el barrido de microtareas de la sonda y exige cero llamadas iniciadas tras cerrar. Prueba también cierre con query pendiente y espía sobre rows no leído, fallo del método y control sin acceso a query. Incluye variante válida, plan sin términos, sesión nueva limpia y control con bind interceptado cuyo complete original lanza. Debe llamar al original una vez, cero al sustituto y rechazar. No añadas temporizadores ni ganchos de prueba en la fuente.

TDD. Reproduce el par de controles anterior y completa al menos un par control y articulo con crearPlanesReplica, crearBrazoArticulo y runQuestion reales, solo dobles de proveedor, contador, vista e índice como en la prueba de referencia. Afirma valores concretos, orden y número de llamadas, plan directo, segundo válido, ambos fallidos, rechazo de fecha, historial largo, búsquedas sin resultados, duplicados, corte y versiones. Cubre cambio de posición con pregunta idéntica, fallo de vista, modificación posterior de objetos, cierre con promesa pendiente, sesión distinta y cierre repetido. Comprueba que ni errores ni resumen contienen señuelos. No añadas puertas de inyección en la fuente para simular productores.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
