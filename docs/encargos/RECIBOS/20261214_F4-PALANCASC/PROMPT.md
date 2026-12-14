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

# F4-PALANCASC · Contrastar el orden de artículos a fecha sin cambiar las normas candidatas

Complejidad: alta (selección previa, dos brazos de evaluación y contraste de versiones)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Prioridad del propietario para cobertura. Primera palanca tras el diagnóstico `4b75bfd`. Entrega local del brazo de artículo y su control, ambos invocables desde el evaluador. `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,141-144`, `docs/encargos/RECIBOS/20261214_F4-PALANCASB/RESULTADO.md:51-58,67-72` y `REVISION.md:76-82` de B. Lee `docs/conocimiento/paginas/recuperacion.md:31-46`, `metodo-evaluacion.md:10-51`, `trampas-encargos.md` y `plataforma-claude.md:15-23`. D3, D9, D20, D22, D27, D32 y D33 en `docs/DECISIONES.md`.
- `pjm search "F4-PALANCASC"` y `rg -i 'F4-PALANCAS|embudo.*T66|palanca de artículo' docs/`. Prioridad evt_ccfe215815624c029baa y contraste evt_2756db132b5a43a4bfe7. Los prechecks avisan de cambios recientes en `run.ts` del pipeline y su prueba. Revalida las líneas en tu base. Las decisiones posteriores de D9 y D12 sobre Sonnet y vectores pertenecen a los otros ensayos.
- `docs/evidencia/2026-12-14-embudo-t66.md:3-55,103-142` distingue 334 abstenciones indebidas y 59 respuestas emitidas y rechazadas. La norma estaba entre las candidatas y faltaba el artículo en 89 y 31 respectivamente, 120 de 393 pérdidas no técnicas. Son observaciones de desarrollo repetidas. La traza histórica no dice si ese artículo estaba entre los bloques que se podían reordenar. El objetivo es aislar ese cambio con Haiku, conservando el resto.
- `src/pipeline/run.ts:46-72,100-185,246-283` toma tres normas por búsqueda, hasta cinco distintas. Por norma `selectBlocks` recibe `blocks.length`. Se resuelve la vigencia, se omite texto inútil y se corta al llegar al límite global de evidencias, ocho en `eval/run.ts:26`. `src/pipeline/select.ts:45-61` da preferencia al número explícito, luego al de la pregunta autónoma y, en ausencia de ambos, puntúa términos distintos. `eval/run.ts:184-202,543-584` permite inyectar un `RunQuestion` y ya guarda candidatas y versiones previas por intento.
- Solo construcción y pruebas de la variante desactivada por defecto. Sin red, proveedor real, BOE, clientes, gasto, medición de desarrollo, acceso a la reserva ciega, sellado o adopción. No ejecutes `pnpm eval`. PENDIENTE DEL COORDINADOR: cerrar la regla, el plan congelado y la procedencia de datos, sellar en `eval/PRERREGISTRO.md` y someterla a D33 antes de gastar. Calcular tarifas, cotas y saldo neto de reservas vigentes para el lote completo. PENDIENTE DEL PROPIETARIO: cualquier gasto que exceda sus autorizaciones, cuentas y cambios de modelo. No apliques el tope de Sonnet a este ensayo.

## Lo que hay que hacer

1. TDD por comportamiento en español, TypeScript estricto sin `any`. Mantén el camino de producción sin accesos adicionales, eventos nuevos ni cambios de valores por defecto. No edites `selectBlocks`, `resolveVigencia`, el proveedor del índice, el juez, las baterías, los presupuestos ni los límites. Construye el brazo de evaluación en `eval/`. El pipeline no ha de importar ese directorio, PostgreSQL ni la implementación de la variante.
2. En `src/pipeline/run.ts` incorpora a `RunDeps` dos dependencias opcionales internas, `ordenArticulosEval?: (entrada: EntradaOrden) => Promise<readonly string[]>` y `observarPlanEval?: (huella: string | null) => void | Promise<void>`. Solo para evaluación. Tras `makePlan` comunica la huella SHA-256 hexadecimal del JSON UTF-8 del plan efectivo entero después de validar la fecha, o null si faltan datos de fecha. No invoques la función de ordenación en ese último caso. No alteres planificación, lecturas, relajaciones, orden de normas, deduplicación, número de búsquedas, límites ni reintentos.
3. En `collectEvidence` llama una sola vez a `selectBlocks(blocks, plan, question, refDate, blocks.length)`. Esa lista completa y ordenada constituye la bolsa de base. Si hay dependencia, invócala una vez por cada norma leída, incluso con bolsa vacía, antes de recorrer los bloques. Exporta el tipo `EntradaOrden` con `normaId, refDate, marcaFicha, copiaDerogada, keyTerms, bolsa`. Pasa valores de lectura independientes del plan y de los bloques. Marca y derogación proceden de `norma.fechaActualizacion` y `norma.derogada === true` (campo opcional de `src/cache/repo.ts:17-33`, como en `src/core/vigencia.ts:27`). `keyTerms` es una copia y `bolsa` contiene en orden objetos `{blockId, version}`. Para `version` usa null si `versionEnFecha` no halla redacción y, si existe, `{idNorma, fechaPublicacion, fechaVigencia, hasta, huellaPasaje}`. `hasta` es la menor fecha de vigencia estrictamente posterior al inicio elegido o null. La huella usa el texto completo UTF-8 exacto como en el evento de B, sin normalizar. No expongas fragmentos ni referencias mutables al estado interno. No calcules estas proyecciones en el chat ordinario.
4. La respuesta de la función de ordenación es una lista de ids de bloque preferidos de esa misma bolsa. Valida en ejecución que son cadenas no vacías, distintas y presentes. Rechaza una base con ids duplicados o ajenos a la norma en el modo de ensayo. Adelanta los preferidos en el orden recibido y deja detrás los demás en su orden relativo original. Solo permuta los objetos originales, nunca añadas, reconstruyas ni elimines bloques. Una lista vacía conserva el orden. Reutiliza el único recorrido de `run.ts:168-184`, en especial `resolveVigencia`, derogación sin fecha, blancos, `fetching`, referencias consecutivas, `evidencia` previa al verificador y tope global compartido. No recortes anticipadamente aunque solo quede una plaza.
5. En `eval/articulo.ts` exporta `crearOrdenArticulo(pool: Pool): NonNullable<RunDeps['ordenArticulosEval']>`. Una instancia por pregunta e intento. Fija esta variante para poder auditarla antes del ensayo. Usa `keyTerms` con la misma limpieza de `select.ts:52`, sin duplicados y en primer orden, unidos por un espacio. Si no quedan términos o la bolsa está vacía devuelve `[]` sin consultar. En otro caso llama a `buscarEnIndice(pool, {texto, fecha: refDate, limite: 50})`. Es el máximo contractual global de `src/indice/contrato.ts:4-8`. Reutiliza esa única respuesta en el mismo intento para las demás normas, comprobando que texto y fecha no cambian. Sin caché entre intentos, preguntas o brazos, sin relajaciones ni consulta por norma. Documenta que `plainto_tsquery` exige los términos significativos y que el límite global puede dejar artículos sin posición.
6. `src/indice/proveedor.ts:7-36` ya elige la mejor parte por norma y bloque, desempata por parte e id y ordena por rango, norma y bloque. Respeta el orden devuelto. Valida con el contrato v1, exige el límite de 50 también en la respuesta, rechaza un par `(normaId, blockId)` duplicado y cruza por ambos ids exactos. Descarta para el orden los resultados de otras normas y los bloques fuera de la bolsa. Para cada intersección exige versión a fecha, `marcaCopia === marcaFicha`, coincidencia de `copiaDerogada`, intervalo exacto `[fechaVigencia, hasta)` que contenga la referencia y clave `fechaVigencia + '~' + huellaPasaje.slice(0,12)`. Es el formato de `src/indice/trozos.ts:131-175`, con la misma elección en empates que `src/core/vigencia.ts:6-24`. No equipares la clave corta a una huella completa ni a una prueba de copia congelada. El pasaje solo localiza. El literal procede siempre de la redacción íntegra resuelta en el pipeline. Una búsqueda válida sin coincidencias equivale a lista de preferencias vacía. Un índice ausente, un error o una contradicción invalidan el intento.
7. En `eval/par-articulo.ts` exporta `crearBrazoArticulo(pool: Pool, deps: Omit<RunDeps, 'ordenArticulosEval' | 'observarPlanEval'>, brazo: 'control' | 'articulo', guardar: (traza: TrazaArticulo) => void | Promise<void>, etapa: 'busqueda' | 'completa'): RunQuestion` y `comprobarParArticulo(control: TrazaArticulo, variante: TrazaArticulo): void`. Adapta el primero a la firma ya inyectable en `eval/run.ts:188,553-564`. Llama al `runQuestion` real con las dependencias suministradas, sin cambiar el conector local, planificador, verificador, redactor ni sus guardas. El control recoge la misma bolsa y devuelve `[]` sin tocar el índice. La variante usa `crearOrdenArticulo`. Instancia todo el estado dentro de cada invocación del `RunQuestion` devuelto, también cuando el evaluador reintenta con la misma función.
8. Para cada invocación terminada entrega a `guardar` una copia independiente de la traza interna. Incluye brazo, etapa obligatoria, estado de fin, huella de entrada (SHA-256 del JSON UTF-8 de pregunta e historial en orden), huella de plan, `maxEvidence`, secuencia de huellas de búsquedas (fuente y términos), candidatas en orden, bolsas por norma (id, fecha, marca, derogación e identidades de bloque y versión en orden base) y preferencias efectivas por norma. Para la variante deja constancia de si se consultó y, cuando proceda, de la huella SHA-256 de la consulta exacta y de los ids y posiciones de los resultados usados, incluida la parte. La marca, intervalo y versión de cada posición deben poder cotejarse con la bolsa. Distingue en la traza una consulta sin resultados de un intento sin consulta. El control no tiene preferencias ni datos de consulta. No repitas la búsqueda para observarla. Copia explícita por campos. No guardes texto de pregunta, historial, términos, pasajes, plan o credenciales. Reenvía al emisor original sus eventos en el mismo orden y una sola vez. No cambies `ProgressEvent`, `FinalAnswer`, SSE, registros generales, persistencia ni el informe vigente. `versionesPrevias` y `bloquesPrevios` siguen siendo los que llegan a `eval/run.ts`, incluso si se rechaza la evidencia.
9. `comprobarParArticulo` exige los dos brazos en ese orden, control sin preferencias y coincidencia exacta de entrada, plan, búsqueda, candidatas, límite y bolsas, incluidas marcas y versiones. Comprueba correspondencia de cada bolsa con su candidata, también si está vacía. Una candidata sin lectura impide certificar el par. Solo pueden cambiar preferencias y su efecto posterior en selección y respuesta. Un plan nulo por fecha se distingue de una traza incompleta. Si ambos carecen de plan por la misma causa, no hay selección ni consulta al índice. Guarda como estado de fin `normal` para respuesta o abstención ordinaria, `busqueda` para el corte intencional de `etapa_busqueda` e `invalida` para presupuesto, fallo de fuente o de modelo sin ese corte. No valides un par con estado inválido. Distingue plan pendiente de plan nulo comunicado y compara las entradas estructuradas por su valor, sin ambigüedad de delimitadores. Al validar trazas exige esquemas estrictos y rechaza duplicados o cruces de preferencias, normas, bolsas e identidades. Impide que un fallo de lectura de una candidata quede oculto por el éxito de otra. En el cribado una abstención normal anterior al corte puede no llamar al modelo. El quinto argumento de la fábrica lo pasa explícitamente el llamante según el valor de `etapa` de `ejecutarEvaluacion` (`undefined` equivale a `completa`). Exige etapas iguales al emparejar y un estado coherente con la etapa. Una respuesta producida en cribado o un corte intencional de búsqueda en completa invalida el intento. Distingue la etapa incluso ante dos abstenciones anteriores al corte. La coordinación emparejará además por caso, fecha, etapa, réplica e intento que produjo el detalle.
10. Ante una preferencia inválida, excepción del índice, desajuste de identidades o fallo del observador de plan, interrumpe el intento sin continuar al redactor ni caer al control. Espera a que termine cada callback, tanto si lanza sincrónicamente como si rechaza una promesa. Si falla `guardar` cuando ya terminó el intento, no lo marques válido ni repitas las llamadas por ese motivo. Aísla las excepciones propias de las dependencias de evaluación con un error específico de mensaje fijo `Intento de orden de artículos inválido`, sin datos. Propágalo al evaluador para que figure como incidencia en `eval/run.ts:575-585`. Preserva el manejo ordinario de `abstainOnError` y las causas técnicas ajenas a estas dependencias. Nunca uses un fallo para cambiar de conector, lanzar otro plan o saltar la guarda de gasto. Comprueba los contratos en las fronteras con Zod. No cambies la CLI ni permitas activar esta variante por petición o variable de entorno.
11. Propón en RESULTADO la regla de artículo, sin sellarla. Respeta las seis condiciones de B:51-58 y la propuesta 2:67-72. Congelar por par el plan de Haiku, búsquedas, controles, casos v1.1 de desarrollo y sesgo, revisión, configuración, juez, orden, concurrencia, reintentos, límites, cachés separadas y fotografía inmutable de copia e índices. Identificar con huellas consulta, partes, marcas, intervalos y correspondencia antes y después. Verificar el conector local de `src/server/deps.ts:59-62` y `consultasBoe` vacío, incluso si `eval/run.ts:621-632` etiqueta `boe-vivo` la vía de evaluación. Un cotejo entre dos lecturas no prueba por sí solo congelación.
    - Preparar y sellar aparte el oro, independiente de las salidas. Por caso y fecha, norma y bloque reales, disposición, publicación, vigencia, referencia, marca y SHA-256 íntegro. Nunca deducir un id de bloque concatenando letra y número. Mantener denominadores fijos por estrato para normas entre las cinco primeras, identidades de artículo recuperadas y casos con el conjunto completo. Una identidad cuenta una vez por caso. Ausentes como fallos, canarios y abstenciones esperadas aparte. No redefinir el universo por lo que entró en la bolsa. Separar en el diagnóstico norma ausente, bloque fuera de bolsa y pérdida por orden o corte.
    - Tres réplicas emparejadas por brazo y etapa, diferencias por par y peor de tres por criterio. Exigir idéntica recuperación de normas. El cribado solo descarta, según artículos y conjuntos completos. En respuesta completa exigir ganancia de cobertura frente al control y guardas en las tres. Informar citas correctas entre emitidas, cobertura entre respondibles, abstenciones indebidas, vigencia falsa, errores técnicos con causa, 429, P0, latencia p95 y costes. Sin citas no se acredita precisión. Cero vigencia falsa, ningún canario aprobado ni error inesperado. Conservar ejecuciones inválidas y detener la decisión. Proponer umbrales de cribado, adopción, no degradación y parada para auditoría previa. D20, reserva v1.2 y adopción en el chat quedan separados. Solo tras auditar el informe podrá decidirse la adopción.

## Comprobación previa

En `4b75bfd` ejecuté en la raíz la sonda siguiente. Usa una norma, dos bloques y una firma sintéticos, fecha fija y tope de uno para hacer visible el corte. Fuerza la preferencia del segundo id en la interfaz propuesta. Pasa por `runQuestion`, `limitarModeloEval` y `proyectarEvidencia` reales, con conector y modelo locales de prueba. No prueba PostgreSQL ni la eficacia del índice.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {limitarModeloEval} from './eval/run.ts'
import {proyectarEvidencia} from './src/pipeline/contrato.ts'
import {runQuestion} from './src/pipeline/run.ts'
import {selectBlocks} from './src/pipeline/select.ts'
import {PLANNER_SYSTEM} from './src/pipeline/prompts.ts'
import {VERIFIER_SYSTEM} from './src/pipeline/verificador.ts'
import {crearTrozador} from './src/indice/trozos.ts'
const refDate='2024-01-01', id='BOE-A-2000-1', question='¿Qué plazo hay para la vivienda?'
const norma={source:'boe',id,titulo:'Ley de muestra',rango:'Ley',ambito:'Estatal',fechaVigencia:'2000-01-01',vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:'20241201T000000Z',url:'',urlEli:null}
const plan={standaloneQuestion:question,ambito:'España',refDate,normasCandidatas:[],searches:[{source:'boe',tituloWords:['muestra'],textoPhrases:[]}],keyTerms:['plazo','vivienda']}
const blocks=['primero','a1-2','firma'].map((blockId,i)=>({
 source:'boe',normaId:id,blockId,titulo:['Artículo 1','Artículo 15 ter','Firma'][i],
 versions:[{idNorma:id,fechaVigencia:'2000-01-01',fechaPublicacion:'2000-01-01',text:(i?'Plazo vivienda':'Plazo de formalización de la entrega de vivienda')+' en la muestra de prueba.'}]}))
const trocear=crearTrozador(refDate,'todas')
const trozos=blocks.slice(0,2).flatMap(b=>trocear({...b,tituloNorma:norma.titulo,tituloBloque:b.titulo,derogada:false}))
console.log('bolsa',selectBlocks(blocks,plan,question,refDate,blocks.length).map(b=>b.blockId),'versiones',trozos.map(t=>t.version))
const connector={source:'boe',search:async()=>[norma],getMetadata:async()=>norma,getFullText:async()=>blocks}
const llm={async complete({system}){if(system===PLANNER_SYSTEM)return JSON.stringify(plan)
 if(system===VERIFIER_SYSTEM)return JSON.stringify({responde:false,refs:[],motivo:'control',fragmento:''})
 throw Error('Etapa no esperada')}}
for(const etapa of [undefined,'busqueda'])for(const variante of [false,true]){
 let llamadas=0
 const eventos=[]
 const protegido=limitarModeloEval(llm,'claude-haiku-5-5',async()=>{throw Error('No procede')},etapa)
 const deps={llm:protegido,connectors:[connector],today:()=>refDate,failedRatioThreshold:0.5,maxEvidence:1,verificador:true}
 if(variante)deps.ordenArticulosEval=async()=>{llamadas++;return ['a1-2']}
 const salida=await runQuestion({question,history:[]},deps,e=>eventos.push(e))
 const ids=t=>eventos.filter(e=>e.type===t).map(e=>t==='candidata'?e.normaId:e.blockId)
 const pre=eventos.filter(e=>e.type==='evidencia').map(e=>proyectarEvidencia(e).clave)
 console.log(etapa??'completa',variante,llamadas,ids('candidata'),pre,salida.reason,salida.causaTecnica?.sitio)
 if((etapa?salida.causaTecnica?.sitio!=='etapa_busqueda':salida.reason!=='sin_evidencia')||llamadas!==Number(variante)||ids('evidencia').join()!==(variante?'a1-2':'primero'))process.exitCode=1
}
JS
```

Rc 1. Bolsa `['primero','a1-2']`, versiones `2000-01-01~9c0748032474` y `2000-01-01~64c36107fd13`. En las cuatro pasadas hubo cero llamadas a la función de ordenación, candidata `BOE-A-2000-1` y evidencia `BOE-A-2000-1#primero`. Al rechazar el verificador salió `sin_evidencia`. En cribado salió `llm_no_disponible` con `etapa_busqueda`. El rojo es la ausencia de la inyección de orden.

Repetí en microeuros la aritmética histórica de `docs/evidencia/2026-12-14-embudo-t66.md:129-142`.

```sh
node -e 'const s=2323236*630/1260,p=132160,c=2*(2660130+10928880); console.log({sistema:s,cribados:p,total:s+p,cotas:c})'
```

Rc 0. Seis réplicas de 105 son 630 casos. Con los 2,323236 € de 1.260 lanzamientos salen 1,161618 € de sistema y 0,132160 € por dos cribados, 1,293778 € juntos. Las cotas anteriores de ambos lotes por etapa sumaban 27,178020 €. Estas cifras históricas no autorizan gasto ni acreditan saldo. Antes de medir, coordinación verificará coste y reservas por el camino vigente de `eval/cli.ts:75-95` y `eval/run.ts:466-509`, con regla auditada previamente.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `eval/articulo.ts`
- `eval/par-articulo.ts`
- `tests/pipeline/run.test.ts`
- `tests/eval/articulo.test.ts`
- `tests/eval/articulo.db.test.ts`
- `tests/eval/par-articulo.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/pipeline/run.test.ts` cubre `src/pipeline/run.ts`, además de conservar 81-115 y 150-170. Prueba primero el orden de la sonda. Control sin inyección y con preferencias vacías idénticos en consultas, eventos, versiones, referencias y respuesta. Variante con preferencia parcial, empate, bolsa vacía, dos normas con el mismo blockId y tope global compartido. Constata que un id ausente, repetido, de otra norma o una respuesta mal formada no producen evidencia nueva. Comprueba que tocar las copias entregadas al callback no cambia los datos usados ni el plan. Ninguna mutación de la colección de origen.
- Prueba artículo numérico explícito, sufijo, pregunta autónoma, términos repetidos o vacíos, bloque descartado por `selectBlocks` aunque figure en el índice, fechas históricas, empates, versión futura, texto vacío, artículo suprimido, norma anulada y derogación sin fecha. Conserva el orden relativo de los bloques sin posición, también si se omite el primero por vigencia. Mantén exactos los avisos, causas, eventos y textos de B. No dependas de cambios pendientes de F2-GRAMATICA.
- `tests/eval/articulo.test.ts` cubre `eval/articulo.ts` con entradas sintéticas y fronteras controladas. Exige texto, fecha y límite exactos, una sola consulta reutilizada dentro del intento, separación por intento y ausencia de consultas si procede. Comprueba el cruce de pares, huecos, partes, intervalo inicial inclusivo y final exclusivo, extremo abierto, duplicados, otra marca, versión o derogación y respuesta inválida. Incluye bloques con espacios, tildes y saltos que cambian la huella y dos versiones del mismo día. El pasaje indexado puede diferir del texto íntegro. Una clave mal formada o falta de índice no se acepta como búsqueda vacía.
- `tests/eval/articulo.db.test.ts` para la ruta desde el pipeline al proveedor real. Reutiliza el aislamiento de `tests/indice/copia.ts:14-34` y la carga de `tests/indice/cargar-versiones.db.test.ts:23-35`. Usa la guarda al registrar la prueba, antes de que el fixture cree un esquema. Si no hay URL de pruebas se omite como en `tests/indice/proveedor.db.test.ts:8`. Con URL ajena falla antes de conectar. En el verificador comprueba esquema y base propios después del montaje. En local exige `N8N_VERIFICAR=1`, `127.0.0.1:5433` y el nombre completo de base temporal de `herramientas/lib/postgres.mjs:12-15,31-41`. Conserva la excepción del servicio efímero real de GitHub Actions. Sin simular CI ni tocar la base de trabajo. Verifica retirada de recursos propios sin imprimir conexiones.
- Usa `crearConectorBoe` local, `cargarIndiceVersiones` y `buscarEnIndice` sin simular PostgreSQL ni la puntuación. Siembra datos sintéticos que empaten en `selectBlocks` y cuya posición real en el índice sea distinta por proximidad de términos. Comprueba ambas premisas antes de la comparación. Demuestra que con el mismo plan y tope cambia el bloque que llega al verificador. Verifica una norma distinta con idéntico blockId, versiones a ambos lados de una fecha de cambio, empate y varias partes como en `tests/indice/proveedor.db.test.ts:39-79`. Prueba marca discordante y caída del proveedor por separado de cero resultados. Para la marca distingue el `JOIN` que descarta una fila atrasada antes de devolverla y una intersección realmente devuelta con `metadata.fechaActualizacion` divergente. Verifica huella y literal íntegros contra la copia y ausencia de HTTP. Para pruebas pesadas aplica `{ timeout: 35_000 }` (`tests/eval/run.test.ts:275,316,345`).
- `tests/eval/par-articulo.test.ts` cubre `eval/par-articulo.ts`. Recorre ambos brazos a través de `ejecutarEvaluacion` con casos sintéticos y prerregistro temporal como en `tests/eval/run.test.ts:24-115`, plan determinista, `limitarModeloEval` real y modelo de prueba sin red. Incluye etapa de búsqueda y respuesta completa, rechazo del verificador y respuesta que solo usa E2. Coteja la traza auxiliar con `candidatasPipeline`, `bloquesPrevios` y `versionesPrevias` del detalle. Comprueba que no llega al informe normal ni al chat. Verifica que el control no llama al índice y que no cambian las cotas ni los argumentos del modelo salvo la evidencia y sus consecuencias. Mantén los fallos de presupuesto, de entrada y de proveedor distinguibles.
- Rechaza cambios independientes de etapa (también con dos abstenciones previas al corte), estado incoherente con la etapa, candidato, orden, búsqueda, fecha, huella de entrada o plan, marca, bolsa y tope. Reproduce una candidata que no se pudo leer. Añade el fallo parcial de `search` por `SourceUnavailableError` seguido de una búsqueda con éxito, aun si ambas listas finales de candidatas parecen completas. En el ensayo el intento debe quedar inválido. Observa el fallo sin alterar las respuestas ni la lógica de reintentos ordinaria. Incluye reintento y concurrencia cruzada con valores de prueba distintos, nueva traza y consulta por intento, plan nulo, fallo del observador, rechazo asíncrono de guardar y de observar, tope de 50 en la respuesta, trazas truncadas o contradictorias, proyección sin datos adicionales y ningún rastro compartido. Exige que el fallo de la variante invalide el par y se preserve como incidencia sin texto privado. Comprueba la equivalencia del control con el evaluador sin inyección.
- Repite la sonda con las fuentes finales. Desde la raíz del worktree, una orden cada vez y máximo cinco minutos por orden. Salidas largas en `tmp_codex/salidas/`. Acredita las pruebas con PostgreSQL en producto sin omitidas por falta de conexión. Nada de eval real ni de red.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
```

- Si una fuente no cabe completa, procede directamente por tramos como en `F4-PALANCASB/ENCARGO.md:114-116` y `REVISION.md:56-70`. Con `archivo` igual a su ruta, determina el final mediante `awk 'END { print NR }' "$archivo"`. Por funciones y declaraciones completas sobre los bytes finales, desde la primera línea a la última, ejecuta `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"` una vez por tramo inclusivo disjunto y contiguo. Recalcula límites si cambian las fuentes. Conserva antes de la siguiente ejecución cada `reports/mutation/mutation.json` fresco por ruta, intento y tramo. Coteja origen por bytes, rutas, extremos y unicidad por posición inicial y final, mutador y sustitución. Sin huecos, promedios ni mezcla de versiones. Informa cada estado, `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste añadiendo `Timeout` y `RuntimeError` solo al denominador. Nunca acredites tiempos agotados o errores como eliminados.

## Delimitación del coordinador

Fijo para la construcción la consulta única por términos distintos del plan con el máximo global de 50 y orden base para los ausentes. Se comprobará por separado que las bolsas realmente permiten cambiar la evidencia antes de proponer un ensayo de pago. Quedan fuera de esta entrega la preparación de planes idénticos, la asociación de cada intento con su informe, el cotejo completo de la copia y el índice, el oro, los márgenes de decisión y el sellado previo a D33. No actives el brazo con el lanzador habitual ni comiences mediciones en esta entrega.

## Aceptación

- La sonda termina a cero. Misma candidata y misma causa final en cada par. El control conserva `primero` sin llamada y la variante elige `a1-2` con una llamada. La prueba temporal demuestra una permutación efectiva con el proveedor real, sin sustituir el literal. Un desajuste invalida el intento. El chat ordinario conserva el resultado y no consulta el índice histórico.
- Focal, producto y medidas finales a cero, ≥ 85 % de mutación en cada una de las tres fuentes con mutantes puntuables sobre los bytes entregados. En RESULTADO incluye rojos, órdenes, tiempos, rc, omitidas, supervivientes, límites y limpieza. Separa la demostración sintética, la propuesta de regla y los pendientes. Mantén F4-PALANCAS abierta. Sin afirmaciones de mejora, sellado, gasto o adopción.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
