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

# F4-RETIRADASD · Contar frases retiradas en abstenciones sin cambiar la respuesta pública

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulativa tras tercer NO, 17/12 04:28:35. Coordinación facilita desde el principal docs/encargos/RECIBOS/20261217_F4-RETIRADASC/codex.diff SHA256 d786f48a0761e1b19b1781bf0644af35c2f14e3e2e2a8da2fc15bba588e15639, RESULTADO.md del recibo, tmp_codex/salidas/mesa16/F4-RETIRADASC.d32.md, sondaRetC17.cjs y tmp_codex/mesa/coordinador/regla-retiradas17.md ampliada. Verifica identidad y compatibilidad y recupera solo los cuatro archivos de código y pruebas permitidos del diff. Conserva todo el acumulado y sus regresiones con la interfaz de C.

#0009, petición 17/12 02:33:58 y división 02:34:52. Primera parte independiente de SITIOS. El informe de evaluación se conectará en F4-UNION. Lee src/core/audit.ts, src/pipeline/contrato.ts y run.ts, docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md, docs/evidencia/2026-12-16-medicion-diagnostica.md (tercera terna), docs/DECISIONES.md (D3, D32, D33) y REVISION.md de docs/encargos/RECIBOS/20261216_F4-METAPRUEBAS. A las 02:35:22 la otra mesa contó 49 abstenciones etiquetadas auditoria sin los motivos de retirada. No infieras cortes ni atribuyas el rechazo a un modelo o sitio.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Conserva src/pipeline/retiradas.ts con NUEVO-PORQUE. Canal interno optativo exclusivamente para evaluación. Exporta únicamente desde src/pipeline/run.ts la apertura abrirRetiradas(emit: EmitirEventoPipeline) que devuelve { cerrar(final?: FinalAnswer): DiagnosticoRetiradas | undefined }. Usa un WeakMap privado con la identidad del emisor único por intento, sin invocarlo, envolverlo ni leer propiedades. En runQuestion toma una sola vez al inicio el colector interno de ese emisor, si lo hay, y pásalo por parámetros internos. Fuera de una apertura explícita no captures ni recorras nada adicional. Sin propiedades en respuestas o funciones, sin eventos, callbacks externos, estado global de última llamada, registros ni cambios públicos. Elimina la asociación al cerrar, incluso sin respuesta. Un cierre repetido, tardío o ajeno nunca recupera datos ni afecta otro ciclo. Si compiten dos aperturas o ejecuciones sobre la misma identidad viva, invalida la atribución. No reactives colectores viejos.
2. Vincula dentro del colector el resumen con la identidad exacta de la abstención producida en runQuestion. Solo el primer cierre con esa misma respuesta puede devolverlo. Exporta el tipo DiagnosticoRetiradas, objeto exacto { origen, frases, retiradas, motivos }. origen es 'auditoria', 'implicacion' o 'rechazo'. motivos es un objeto de contadores enteros inicializados en cero con claves fijas sin_marcador, ref_inexistente, no_vigente, sin_cita, cita_no_literal, cita_corta, cifra_sin_respaldo e implicacion. Para rechazo anterior a auditDraft los tres campos de cifras y motivos son null, nunca ceros inventados. Conserva solo números y etiquetas cerradas, sin guardar respuesta en claro en la celda (usa identidad débil), frases, motivos libres, citas, errores, identificadores ni borrador.
3. En auditarRespuesta tras auditDraft cuenta audit.sentences.length y cada removed por reason de la unión cerrada SentenceVerdict, sin retener textos ni releer el borrador. Una auditoría vacía da cero frases y cero retiradas. Si se abstiene aquí usa origen auditoria. Si se abstiene tras comprobarImplicacion válida usa origen implicacion. Añade a motivos.implicacion exactamente aprobadas.length - conservadas.size sin volver a contar las retiradas deterministas. retiradas suma los ocho motivos. No cuentes aprobadas omitidas al abstenerse ni uses failedRatio para reconstruir recuentos.
4. Si el catch devuelve auditoria por LlmRefusalError, marca rechazo, sin deducirlo del mensaje. Si auditDraft ya terminó conserva sus recuentos, sin inventar rechazos de frases por implicación. Ningún otro resultado deja diagnóstico. Preserva el mismo error o retorno, orden de eventos y microtareas, llamadas, umbrales, juez, respuesta pública y contratos. Sin tocar eval, observación del proveedor, gasto ni ejecutar ensayos.

5. En retiradas.ts exporta la factoría crearCanalRetiradas y tipos. Cada invocación crea su propio WeakMap y devuelve apertura y toma privadas de esa instancia. En run.ts instancia una sola vez a nivel de módulo y conserva allí la toma sin exportarla. Del canal real solo expón abrirRetiradas y el cierre de cada apertura. Ningún acceso externo a colectores reales, su prototipo compartido, vinculación, lectura, escritura o registro. Usa cierres léxicos para encapsular el estado. No basta ocultar en TypeScript ni marcar private. Un canal de prueba con el mismo emisor jamás interviene en el real. La toma interna solo entrega métodos de captura, nunca leer. Solo cerrar puede recuperar el resumen, una única vez.
6. Cierre incluso prematuro, sin final, con clon o con identidad ajena y toda colisión de aperturas o tomas revocan también las referencias ya entregadas. Antes de recorrer frases, mirar propiedades, contar, vincular o almacenar comprueba vigencia de la captura. Tras invalidación no queda resumen accesible. Al cerrar un ciclo viejo no elimines otro, aunque reutilice el emisor. La finalización tardía de la primera ejecución nunca captura para la segunda.

7. En retiradas.ts:47-60 la revocación del ciclo concreto es definitiva incluso si sucede dentro de un acceso. Recorre el array por índice, sin invocar iteradores ajenos. Lee una vez length y una vez cada índice, kind y solo si corresponde reason. Comprueba que sigue vivo el mismo ciclo antes de cada acceso observable y tras cada lectura antes de usarla o publicar el recuento. Si hay cierre, reapertura o colisión durante cualquiera de ellas abandona de inmediato sin más lecturas, escrituras, vinculación ni restauración del recuento revocado. Preserva el nuevo ciclo y no almacenes objetos externos. Mantén el camino ordinario y el aislamiento de B sin protocolos nuevos.
8. En cerrar de retiradas.ts:88-94 devuelve únicamente el diagnóstico para la identidad exacta vinculada o undefined. No propagues valores falsos mediante cortocircuito lógico. También ante primitivas JS, null y ausencia de final, el primer cierre propio debe revocar y retirar la asociación, sin inspeccionar el final ni tocar un ciclo posterior.

9. En retiradas.ts:55-69 valida length tras su única lectura y la comprobación de ciclo vivo. Exige número primitivo entero de 0 a 4294967295 antes de comparar, iterar o guardar, sin coerción. Rechaza longitudes ajenas al contrato sin leer índices. Revisa toda conversión observable de datos externos, en particular reason antes de usarlo de clave y cantidad antes de almacenar o sumar en implicacion. Limita reason a las siete cadenas deterministas propias y cantidad a entero seguro no negativo, sin convertir ni retener objetos ni invocar métodos externos. Mantén revocación definitiva y evita publicar recuentos parciales o contaminados. Sin protocolos nuevos ni cambios de ruta ordinaria.

## Comprobación previa

Repetí en memoria con typescript.transpileModule la fuente del diff C y sondaRetC17.cjs. En factoría aislada el Proxy del array entrega por length un objeto cuyo valueOf cierra y devuelve 1. Hubo una conversión y un acceso posterior en vez de cero y cero. Con un Proxy de [] que devuelve por length un objeto con campo privado sintético y valueOf que devuelve 0, tras vincular y cerrar con la misma identidad, frases era ese objeto por referencia. No se observó en auditDraft ordinario.

## Archivos que puedes tocar

- src/pipeline/run.ts
- src/pipeline/retiradas.ts
- tests/pipeline/run.test.ts
- tests/pipeline/retiradas.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Prueba los dos contraejemplos y exige cero conversiones, cero accesos a índices tras longitud inválida y ninguna retención. Incluye fracción, negativo, NaN, infinito, cadena, 2 ** 32, Symbol y objetos con Symbol.toPrimitive como longitud, motivo o cantidad. Usa espías y confirma nueva apertura ordinaria, cero válido y todos los motivos reales. No recorras arrays gigantes.

En la factoría aislada repite la sonda. Cruza length, índice, kind y reason con cierre, cierre y reapertura, colisión de aperturas y segunda toma. Registra el orden exacto, incluye segunda frase y un iterador que falle si se invoca. Exige cero accesos posteriores, sin resumen recuperado, y un ciclo válido posterior sobre el mismo emisor. Prueba los cuatro falsos y NaN desde JS o conversión local en test con diagnóstico ya vinculado, cierre repetido con la identidad correcta y reapertura válida. Mantén controles ordinarios y contrato público.

Comprueba las exportaciones efectivas de ambos módulos y la forma de la apertura real en JavaScript. Reproduce una respuesta previa real, abre después y prueba que ni el cierre ni una factoría ajena con el mismo emisor pueden atribuirle datos del canal real. Prueba también el positivo con runQuestion y su cierre auténtico sin interferencia de otra instancia. En canales aislados conserva la cobertura de nueve frases y ocho motivos. Retén una toma y usa getters espía después de cierre y de cada colisión, exige cero lecturas y sin escritura o vinculación tardía. Incluye ejecución suspendida, cierre anticipado, reapertura del mismo emisor y finalización tardía. En tests/pipeline/retiradas.test.ts verifica objetos exactos, los motivos cerrados, identidad errónea y clon, cierres sin final y repetidos, colisión, reuso tras cierre, entregas tardías y aislamiento intercalado. En tests/pipeline/run.test.ts compara runQuestion real con y sin captura, mismos eventos, claves propias, descriptores públicos, JSON y llamadas. Prueba los tres casos de la comprobación, repetición de motivo, éxito, error técnico, rechazo en plan y en implicación y salida de implicación inválida. En el caso de cuatro líneas existente cerca de :495 exige con umbral 0.49 cuatro frases, dos retiradas (una sin_marcador, otra implicacion), con 0.5 ninguna captura. Verifica ausencia de marcas sintéticas en los diagnósticos. No sustituyas estas pruebas de integración por dobles del canal.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/retiradas.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/pipeline/run.ts:1-200"
git diff --check
git diff --cached --check
```


Antes de mutar escribe RESULTADO provisional y actualiza cada tramo. Repite el rango sobre src/pipeline/run.ts sin huecos hasta última línea real, ajustando límites tras el diff. Subdivide si hace falta. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los agotados de Vitest contabilizados como Killed, manteniéndolos en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura de tramos y límites de interpretación. No hagas commit. No pares a preguntar.
