# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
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

# F4-PALANCAS · Conservar la versión previa al verificador y proponer las reglas de ensayo

Complejidad: alta (contrato del pipeline, evaluación reproducible y separación de ensayos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:14-31,97-108`, `docs/empresa/plan-de-empresa.md:339-357`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:228-237` y `docs/DECISIONES.md` (D3, D5, D7, D9, D12, D20, D27 y D30-D33). `herramientas/tarjetas.json:105` sitúa F4-PALANCAS tras F1 y T57B. Primera entrega aprobada por coordinación para las tres comparaciones, anterior al sellado y a toda medición. No da por cerrada la tarjeta completa.
- Leídos `docs/conocimiento/paginas/trampas-encargos.md`, `recuperacion.md:31-50` y `metodo-evaluacion.md:10-31` de esa carpeta. `rg -ni 'palanca|búsqueda híbrida|instrumento|T57B' docs/`, `pjm search "F4-PALANCAS"`, `pjm search "palanca"` y `pjm precheck` de las tres fuentes. Véanse `.projectmem/plan.md:74-87`, `docs/encargos/RECIBOS/20261212_T54-INSTRUMENTO/ENCARGO.md:19-30,55-68` y `docs/evidencia/2026-12-12-bloques.py:1-11`. Las trazas de T54 permiten distinguir un rechazo de un fallo de recuperación, pero la pareja norma y bloque es idéntica en dos redacciones distintas. La respuesta final solo conserva las evidencias citadas (`eval/run.ts:432-451`). El diagnóstico de salida inválida #0009 corresponde a F4-VERIFICADOR.
- `src/pipeline/contrato.ts:14-25` separa el instrumento del progreso. `src/pipeline/run.ts:45-46,133-143,157-178,248-256` emite `fetching` antes de resolver la vigencia y `evidencia` al incorporar una versión con texto. `eval/run.ts:25-26,519-568,618` conserva por intento candidatas y bloques, con veredicto aparte. `src/server/chat.ts:87-89` descarta los eventos internos.
- `eval/cli.ts:65-73` y `src/server/deps.ts:58-60` montan el conector local. `eval/run.ts:615-637` rotula `boe-vivo` cuando hay vigilante. Ese rótulo histórico se conserva (`eval/PRERREGISTRO.md:286-293`) y no identifica el corpus local. `src/cache/cached-connector.ts:10-15` y `src/sources/boe/local.ts:15-21,70-75` pueden leer la ficha y los bloques en dos instantáneas. Registra esta limitación sin cambiar el conector, la configuración, el sello ni el prerregistro.
- PENDIENTE DEL COORDINADOR: preparar en el archivo compartido `eval/PRERREGISTRO.md` la regla de cada ensayo antes de ejecutarlo, con versiones de modelos y API verificadas, infraestructura de vectores, batería y umbrales. `docker-compose.yml:3` declara Postgres 17, sin acreditar pgvector. PENDIENTE DEL PROPIETARIO: autorizar gasto, cuentas y uso de proveedores o salida de datos de cada ensayo que lo requiera. Nada de ello se ejecuta en este encargo.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por dos casos del mismo bloque con distinta fecha y rechazo del verificador. Acredita primero que falta la versión en el informe. Usa el pipeline real y respuestas deterministas solo para probar su contrato, sin ejecutar una batería ni evaluar modelos.
2. En `src/pipeline/contrato.ts` añade el tipo exportado `VersionPrevia` con `normaId: string`, `blockId: string`, `idNorma: string`, `fechaVigencia: IsoDate`, `fechaPublicacion: IsoDate`, `fechaReferencia: IsoDate`, `marcaFicha: string` y `huellaPasaje: string`, todos obligatorios (`src/domain/types.ts:2,29-76`). Usa `({ type: 'evidencia' } & VersionPrevia)` dentro de `EventoInstrumento`. Mantén `candidata`, `ProgressEvent` y `FinalAnswer` intactos.
3. En `collectEvidence` de `src/pipeline/run.ts` completa el evento donde ya se emite, una vez por cada `evidence.push` y en ese orden, antes del verificador. Usa `norma.id`, `block.blockId`, `vigencia.version.idNorma` (disposición que da esa redacción), las dos fechas de esa misma versión, `plan.refDate` y `norma.fechaActualizacion`, respectivamente. Documenta `marcaFicha` como la fecha de actualización de la ficha observada. Por sí sola no acredita una lectura atómica, la versión del índice ni la identidad del corpus. Para `huellaPasaje` usa `createHash('sha256').update(vigencia.version.text, 'utf8').digest('hex')` de `node:crypto` sobre el texto exacto, sin recortar ni normalizar. Es el identificador comprobable del pasaje en la copia, distinto de la huella de un trozo con encabezado. No adjuntes texto, preguntas, objetos completos, instrucciones ni datos privados. No alteres búsqueda, vigencia, orden, topes, intentos, auditoría ni llamadas a modelos.
4. En `TrazaBusqueda` de `eval/run.ts` añade `versionesPrevias: VersionPrevia[]`. Inicializa a `[]` dentro de cada intento junto a `bloquesPrevios`. Solo al recibir `evidencia` añade una copia explícita de los ocho campos al array, sin extender el evento. Mantén `bloquesPrevios` como cadenas `normaId#blockId`, incluso su orden y repeticiones. Conserva solo el intento cuyo detalle se publica. No reconstruyas desde `fetching`, citas, veredicto o fecha del reloj. En todo detalle publicado incluye ambos arrays vacíos si no hubo selección. Respeta las ramas que omiten el detalle. Conserva el veredicto independiente, el modo parcial de búsqueda, el juez y la forma de los demás campos. No toques informes históricos, SSE, registros generales ni persistencia del chat.
5. Deja en `tmp_codex/RESULTADO.md` tres propuestas de prerregistro independientes, sin sellarlas. Para cada una escribe control, única variable, datos y huellas necesarios, invariantes, regla de descarte, requisito de adopción y pendientes. No ejecutes ensayos.
   - Híbrida. Control léxico T66 (`src/sources/boe/local.ts:23-60`), variante con fusión de resultados léxicos y vectores T57. Exige cotejar manifiesto, modelo, dimensión, identificadores y huellas de trozos contra la copia antes del uso. `src/indice/embeber.ts:9-10,280-289,345-358` documenta el formato. No presupongas correspondencia por posición, cobertura de la copia actual ni disponibilidad de vectores de consulta. Deja función de fusión, sus parámetros y procedencia de la consulta pendientes de sellado.
   - Artículo. Mismas candidatas y mismos límites. Compara selección actual de `src/pipeline/select.ts` con orden por artículo que entrega el índice a fecha (`src/indice/proveedor.ts:7-36`). El índice localiza. El literal sale del bloque de la copia resuelto a fecha. Exige el mapa real de identificadores, sin construir el bloque concatenando una letra y un número.
   - Redactor. Haiku frente a Sonnet 5.5 solo en `llmRedactor` de T58 (`eval/cli.ts:44-78`, `src/pipeline/run.ts:236-238` y `docs/encargos/RECIBOS/20261212_T58-REDACTOR/REVISION.md:5-20`). Misma planificación, recuperación, evidencia, verificación, auditoría y demás parámetros del control. Mide respuesta completa cuando se autorice.
6. Para cada ensayo exige una copia local congelada e identificada por huella y cotejada con el índice de cada brazo. Invalida el ensayo si no se acredita la correspondencia. Exige un patrón de oro independiente a fecha con identificadores de bloque y versión y SHA-256 del texto íntegro del bloque resuelto a esa fecha, calculado independientemente de la traza del brazo. El digest del fragmento de `eval/schema.ts:16-21` no permite cotejar el bloque entero. Deja estos requisitos escritos para el sellado, sin generar oro ni ejecutar mediciones.
7. Especifica para los tres la comparación emparejada en desarrollo, con copia, casos, fecha, juez y configuración identificados, cachés separadas por brazo o desactivadas, denominadores fijados de antemano y ausentes como fallos. Para recuperación distingue presencia de norma esperada entre las cinco primeras, proporción de artículos necesarios recuperados con versión correcta y proporción de preguntas con conjunto completo. Deduplica por identidad esperada y coteja versión y pasaje frente al oro independiente a fecha, no contra el propio resultado. Un rechazo posterior del verificador no borra el acierto de búsqueda. El cribado de búsqueda solo permite descartar. Para adoptar exige mejora de respuesta, precisión junto con cobertura, abstenciones indebidas, vigencia falsa, fallos técnicos, latencia y coste en la peor de tres réplicas (`docs/conocimiento/paginas/recuperacion.md:31-43` y plan 5). Marca sin decidir los umbrales que falten. No reutilices el corte de 61/80 de la repetición única de T66 (`docs/empresa/plan-de-empresa.md:342-347`). No abras, regeneres ni consumas la reserva ciega.

## Comprobación previa

En `50a1d6f`, `node herramientas/codex.mjs carriles` dio 2210 rutas y 0 sin asignación única. `rg -n 'híbrida|F4-PALANCAS|búsqueda por artículo|vectores de T57|Sonnet 5.5 frente' eval/PRERREGISTRO.md` dio rc 1, sin coincidencias. El prerregistro es compartido. Sonda ejecutada con rc 0 y fallo de observabilidad reproducido en ambas fechas. Lee la LAU de los fixtures, con el máximo y el umbral del test de `tests/eval/run.test.ts:191-222`.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const fs=require('node:fs');
const {parseMetadata,parseFullText}=require('./src/sources/boe/parse.ts');
const {resolveVigencia}=require('./src/core/vigencia.ts');
const {createRunQuestion}=require('./src/pipeline/run.ts');
const leer=f=>fs.readFileSync('tests/fixtures/boe/'+f,'utf8');
const norma=parseMetadata(JSON.parse(leer('lau-metadatos.json')));
const bloques=parseFullText(norma.id,leer('lau-texto.xml'));
const bloque=bloques.find(b=>b.blockId==='a9');
const boe={source:'boe',search:async()=>[norma],getMetadata:async()=>norma,getFullText:async()=>bloques};
(async()=>{
 for(const refDate of ['2015-01-02','2024-03-01']){
  const question='¿Qué dispone el art. 9 de la LAU?';
  const plan={standaloneQuestion:question,ambito:'civil',refDate,normasCandidatas:[],searches:[{source:'boe',tituloWords:['arrendamientos'],textoPhrases:[]}],keyTerms:[]};
  const pasos=[plan,{responde:false,refs:[],motivo:'Prueba',fragmento:''}];
  const llm={complete:async()=>JSON.stringify(pasos.shift())};
  const traza=[];
  const ejecutar=createRunQuestion({llm,connectors:[boe],today:()=>refDate,failedRatioThreshold:0.3,maxEvidence:8,verificador:true});
  const final=await ejecutar({question,history:[]},e=>{if(e.type==='evidencia')traza.push(e)});
  const v=resolveVigencia(norma,bloque,refDate);
  console.log(refDate,v.version.fechaVigencia,v.version.fechaPublicacion,v.version.idNorma,norma.fechaActualizacion,require('node:crypto').createHash('sha256').update(v.version.text,'utf8').digest('hex'),JSON.stringify(traza),final.kind,final.reason);
 }
})();
NODE
```

El 2015-01-02 se resolvió `BOE-A-2013-5941`, publicado el 2013-06-05 y vigente desde 2013-06-06, huella `0ca7de2bc4c081d9a4b3fd164326408962921a0b280130fabc842a6eb33f8fde`. El 2024-03-01 se resolvió `BOE-A-2019-3108`, publicado el 2019-03-05 y vigente desde 2019-03-06, huella `284a3636d3b33a28ddbfa8b6e71a3c8c1bb57196f432f920a70ea3b4e7f8fec2`. En ambos casos se observó `20261113T084105Z`, la misma traza `[{"type":"evidencia","normaId":"BOE-A-1994-26003","blockId":"a9"}]` y `abstention sin_evidencia`. Es comprobación del instrumento con datos locales, sin inferir calidad jurídica ni rendimiento.

## Archivos que puedes tocar

`src/pipeline/contrato.ts`, `src/pipeline/run.ts`, `eval/run.ts`, `tests/pipeline/run.test.ts`, `tests/eval/run.test.ts`, `tests/server/chat.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `tests/pipeline/run.test.ts` prueba contrato y emisión real (`src/pipeline/contrato.ts` y `src/pipeline/run.ts`). Comprueba igualdad exacta del evento por versión y orden frente a `fetching`. Usa la sonda, una fecha de referencia distinta de hoy, espacios y texto multibyte, versión sin texto útil, bloque no vigente y tope alcanzado. Adapta las expectativas de las líneas 48-95 y el negativo de la 583, buscando por discriminante y pareja de identificadores para que la ausencia no pase por comparar con la forma antigua.
- `tests/eval/run.test.ts` prueba `eval/run.ts` leyendo el JSON que se ha escrito. Amplía las líneas 191-222, 858-884 y 1171. Cubre ambas fechas, rechazo, aceptación con solo E2 citada aunque se seleccionaron E1 y E2, etapa búsqueda, cero evidencias, selección repetida y reintento con descarte íntegro de la primera traza. En emisión sintética añade un campo señuelo mediante una variable tipada por inferencia y comprueba su ausencia. Comprueba los campos completos, el orden, la longitud, veredictos verdadero, falso y nulo y las cadenas antiguas.
- `tests/server/chat.test.ts:55-80` adapta la emisión de prueba y exige igualdad íntegra del SSE para respuesta y abstención. Usa una huella y una marca exclusivas del evento interno. Ambas deben quedar fuera del flujo y de los argumentos de persistencia. No cambies `src/server/chat.ts`.
- Para cada prueba pesada o asíncrona nueva o modificada usa `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y en toda propiedad `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10`).
- Focal sin BD ni red con `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts tests/server/chat.test.ts`. Declara omitido en esta focal el caso del coste en Postgres que crea y elimina un esquema (`tests/eval/run.test.ts:421-433,459-463`). Acredita que sí corre en `pnpm verificar --sin-mutantes` sobre la base temporal de producto.
- Desde el principio puedes mutar por fuente con `node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/contrato.ts`, `node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/run.ts` y `node herramientas/verificar.mjs producto pnpm mutar --mutate eval/run.ts`. Las órdenes de pruebas, producto y mutación usan la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Para producto y cada mutación usa solo el Postgres Docker local del proyecto y una base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir conexiones. Nunca uses la BD de trabajo.
- Si hace falta para respetar los cinco minutos por orden, divide desde el principio en tandas contiguas de funciones completas sobre la versión final. Usa `node herramientas/verificar.mjs producto pnpm mutar --mutate "${archivo}:${desde}-${hasta}"` en cada tanda, con ruta relativa y líneas inclusivas calculadas sobre esa fuente final. Empieza en la línea 1, sigue en la posterior a cada corte y termina al final efectivo de archivo (`awk 'END { print NR }' "$archivo"`), incluidos tipos y auxiliares. No cortes declaraciones ni cuerpos entre tandas. En `docs/encargos/RECIBOS/20261212_T54-INSTRUMENTO/RESULTADO.md:34,50-53` una tanda central de `eval/run.ts` agotó 280 segundos. No copies sus límites de línea ni sus opciones de ejecución.
- Antes de la siguiente ejecución guarda cada JSON recién emitido de `reports/mutation/mutation.json` en `tmp_codex/salidas/` con nombre único por fuente, rango e intento. Comprueba fuente íntegra idéntica al archivo entregado, continuidad de los intervalos hasta el final y ausencia de huecos y duplicaciones por archivo, ubicación inicial y final (línea y columna), mutador y sustitución. Conserva los reintentos por separado. Agrega una sola vez cada resultado válido por mutante, sumando los recuentos por estado y calculando el total ponderado por archivo, sin promediar porcentajes de tandas ni contar tiempos agotados como eliminados. Registra tiempos de Vitest y Stryker por separado y todos los rc reales. No rebajes umbrales, no cambies configuración ni omitas zonas. Si no cabe una función completa, falta informe o no puedes acreditar la cobertura, declara el bloqueo.

## Aceptación

- Repite la sonda. Los dos eventos distinguen las versiones con los valores exactos anteriores. Se mantienen abstención, pareja norma y bloque y marca de la ficha. Todo detalle conserva las versiones seleccionadas antes del verificador en correspondencia exacta con `bloquesPrevios`. Ningún cambio funcional en el chat ni en las decisiones del evaluador.
- Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (regla 8g, `herramientas/lib/codex.mjs:19` y `docs/conocimiento/paginas/redactar-encargos.md:24`). Informa por archivo y estado. Si el contrato de solo tipos no genera mutantes, acredita el resultado sin atribuir porcentaje. En RESULTADO deja rojo, verde, rc, omitidas, limpieza de temporales, las tres propuestas y lo que sigue pendiente. No presentes esta preparación como una medición ni como cierre de las tres palancas.
- Coordinación aprueba la división y el SHA-256 del bloque íntegro junto a su procedencia y fechas. F4-PALANCAS sigue abierta hasta los ensayos separados y sellados. La aprobación del instrumento no autoriza gastos ni mediciones.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
