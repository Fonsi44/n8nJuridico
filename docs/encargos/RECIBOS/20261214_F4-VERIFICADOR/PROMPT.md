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

# F4-VERIFICADOR · Conservar y distinguir salidas inválidas en una evaluación privada sintética

Complejidad: alta (dos fronteras de pérdida, control de abstención y separación de datos)
Carril: A
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, claude-api, superpowers:verification-before-completion

## Antecedentes

La batería BOE de F0-BATERIAS corresponde a F6-CHAT. Aplica las enmiendas 1 y 2 de la regla de la beta. Diagnóstico sintético exclusivamente. Captura stop_reason de la respuesta devuelta incluso si la cambia el test. No registres texto privado. Usa context-mode para salidas de más de 20 líneas.

- Plan 2 C (`.projectmem/plan.md:65-73`), Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,134-142` y orden de coordinación del 14/12, 15:54:58, en `tmp_codex/mesa/registro.md` del principal. Esta entrega es la primera parte de #0009. Diagnostica la pérdida de información y prueba cómo conservar la salida en privado con datos exclusivamente sintéticos. La corrección causal queda separada. B se corrigió en F4-LIMITEC, integrada en `e3e531b`. Lee `docs/encargos/RECIBOS/20261214_F4-LIMITEC/REVISION.md:8-17`.
- Desde el principal, `pjm search "verificador_invalido"`, #0009 (`evt_44d590790b584513b60a`) y `rg -i 'verificador_invalido|salida inválida|#0009' docs/`. Ambos `pjm precheck` de las rutas nuevas sin avisos. Revisa D2, D3, D7, D9, D12, D20, D22, D27 y D30 a D33 de `docs/DECISIONES.md`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:88-110`, `docs/conocimiento/paginas/metodo-evaluacion.md:10-50`, `plataforma-claude.md:14-26` y `trampas-encargos.md:37-50` de esa carpeta. Tipos instalados únicamente. Sin llamadas a modelos, BOE, clientes reales, secretos, `.env.local`, `pnpm eval`, reserva ciega ni mediciones. Gasto 0 €.
- Contraste acotado a ocho lotes históricos de desarrollo publicados. `docs/evidencia/2026-12-12-brazos.md:5-13,33-41,88-100,112-120` y `docs/evidencia/2026-12-12-busqueda-local.md:209-219,241-247`, incluidas correcciones A09. En base, T44 y primer T44B aparecen `temp-lau-a38-octubre-ocho` y `der-lsc-nueva-empresa`. La prueba del sistema arroja otros cuatro casos distintos en 1.260 lanzamientos. Sin salida bruta ni motivo de parada en las filas. El identificador de un caso no acredita la causa. No atribuyas el fallo a la concurrencia, los límites, el esquema o una versión del prompt.
- Líneas sobre `6b3d905`. En `src/llm/anthropic.ts:148-153,190-195` la respuesta normal llega como concatenación de textos, sin `stop_reason` en `LlmProvider.complete` (`src/llm/provider.ts:8-17`). En `eval/run.ts:111-115,144-166`, `comprobarSalida` rechaza la cadena **antes** de que vuelva a `verificarEvidencia`. En `src/pipeline/verificador.ts:19-49`, JSON ilegible y objeto de forma inválida dan ambos `null`. La causa llega íntegra a la abstención y al informe ordinario (`src/pipeline/run.ts:335-344,354-390` y `eval/run.ts:434-454,543-585`). Poner el bruto en el error o en la causa lo expondría. Conserva el contrato íntegro.

- Aplica la indicación de coordinación de las 16:00:30. Antes de toda prueba o verificación del worktree asignado exporta `GITHUB_ACTIONS=false N8N_LIVE=0`. Comprueba con `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` que no hay fichero ni enlace en ninguna de las dos ubicaciones. Si falla, detén las pruebas e informa sin abrir, retirar, crear ni enlazar entornos. No cargues ni muestres credenciales. Mantén la guarda de destino de `herramientas/lib/postgres.mjs:10-15,31-41`.
- Ni el ejecutor ni las nuevas pruebas, módulos o auxiliares pueden abrir o usar otras baterías, contradicciones, informes históricos o material ciego. Trabaja solo con las síntesis locales y los recuentos publicados en la documentación citada. Mantén intactas las regresiones automáticas preexistentes. Solo ellas, también al mutar, conservan sus lecturas internas normales de fixtures históricos. De ellas utiliza únicamente códigos, rutas y agregados. Si fallan con datos de casos protegidos, no inspecciones mensajes ni extraigas casos. Informa del bloqueo.

## Lo que hay que hacer

1. Repite las dos órdenes previas y escribe primero la prueba que falla por falta de capturas privadas. Conserva el control real de las seis abstenciones y del redactor antes y después. No basta un error de importación. TypeScript estricto, sin `any`. Añade solo un módulo de evaluación local y su test. Nada importado desde producción o la CLI. No toques gasto, plan, proveedor, limitador, verificador, indicaciones del modelo, juez, baterías, informe público ni sellos.
2. En `eval/diagnostico-verificador.ts` exporta solo `async function diagnosticarVerificadorSintetico(): Promise<InformePrivado>`. Sin argumentos, configuración externa, lecturas ni efectos al importar. Escenarios cerrados definidos en código según la segunda orden. No admite proveedores, casos, rutas de salida ni cadenas del usuario. Devuelve únicamente en memoria `{version:1,sintetico:true,invalidas,controles}`. El informe privado es el único destino de las cadenas, aparte de los valores efímeros necesarios para procesarlas. Nada en archivos, consola, eventos, errores, `cause`, `causaTecnica`, `RESULTADO.md` ni informes ordinarios. No copies solicitudes, historial, evidencias ni respuestas válidas al informe privado.
3. Ejecuta los nueve recorridos de la segunda orden con `createRunQuestion`, `limitarModeloEval`, `createAnthropicProvider` y `describirRespuesta` reales. Usa `createMemorySpendStore()` (`src/llm/budget.ts:98`), cliente puramente sintético tipado con `AnthropicClient` (`src/llm/anthropic.ts:16-19`), beta inaccesible, conector local de la orden, fecha fija y verificador activo. Sin importar el SDK ni usar una clave. La ruta obligatoria es plan, recuperación, verificador y solo si procede redactor y auditoría. Identifica etapas por su sistema exacto. No uses índices de llamada para decidir la etapa. Mantén `maxTokens:1000` y el esquema existentes para V (`src/pipeline/verificador.ts:38-49`). Usa dos bloques de texto, cortando en la posición 4 de la cadena. Sin repararla, recortarla o completar llaves.
4. Captura en el cliente sintético el `stop_reason` de la respuesta devuelta para V y en un observador entre el proveedor y el limitador la única cadena que **devolvió** el proveedor para V. El orden es `limitarModeloEval(observador(proveedor),...)`. No deduzcas la parada del texto, el número de tokens ni el nombre del escenario. No construyas el informe leyendo de nuevo las entradas esperadas. Una llamada al proveedor por paso, sin repetir para diagnosticar. El texto vacío existe. La ausencia de una devolución, un rechazo o un error de transporte son otra situación.
5. Cada fila de `invalidas` tiene exactamente `{escenario,salida,motivoParada,categoria,bytes}`, en el orden de `malas` de la sonda. `salida` conserva la cadena íntegra y `bytes` es `Buffer.byteLength(salida,'utf8')`. `motivoParada` es `end_turn` o `max_tokens` observado. Clasifica solo si `parseVerificacion(salida)===null` y el recorrido real produjo `llm_no_disponible` con la causa exacta `{sitio:'verificador_invalido',clase:'salida_invalida',estadoHttp:null}` sin pasar al redactor. `json_invalido` si falla `JSON.parse`, `esquema_invalido` si el JSON se lee pero falla `VerificacionSchema.safeParse`. Sin esquema paralelo ni texto del error. Las filas de `controles` llevan únicamente `{escenario,resultado}`, en el orden de `buenas`. Usa la respuesta real, `sin_evidencia` para negativa y fragmento no literal y `answer` para la positiva literal auditada (`src/pipeline/verificador.ts:49-61`).
6. Estado local por invocación y escenario, preservando el orden incluso al terminar al revés. Impide informes parciales, mezclas o una falsa clasificación. Si falta una de las observaciones, se duplica, es de otra etapa, no concuerdan analizador, parada permitida y recorrido, o falla el ensayo, termina con `new Error('Diagnóstico sintético incompleto')` sin causa adjunta. Aísla las excepciones en esa frontera privada. Respeta las abstenciones originales. No añadas un segundo intento, un modo de depuración real ni rutas nuevas de persistencia.

## Comprobación previa

Primera orden, solo la documentación publicada. En `6b3d905`, rc 0. En base, T44, T44B y repetición se documentan respectivamente 1, 2, 2 y 0 verificaciones inválidas sobre los dos identificadores citados arriba. En los cuatro lotes de búsqueda local hay otras cuatro sobre `der-lsc-objeto` (N=10 r2), `lit-lgt-sancion` y `pre-lec-recurso` (N=25 r1) y `turn-lrjsp-prorroga` (N=100 r1). Total de esos ocho lotes de tres réplicas, nueve incidencias en seis identificadores. Mantén los nombres históricos fuera del código y las pruebas.

```sh
sed -n '95,100p;119,120p' docs/evidencia/2026-12-12-brazos.md
sed -n '241,244p' docs/evidencia/2026-12-12-busqueda-local.md
```

Segunda orden, mismo SHA, rc 1. Las seis inválidas hicieron `PV llm_no_disponible verificador_invalido`. Los controles dieron dos `PV sin_evidencia` y un `PVR answer`. Observé `{ invalidas: 6, proyecciones: 1, red: 0 }` y `{ capturas: 0, igual: false, red: 0 }`. Se pierde la distinción incluso entre JSON roto y JSON de forma incorrecta, y dos cadenas idénticas venían con paradas diferentes. La primera línea de totales debe seguir igual. Solo cambia la segunda a `{ capturas: 6, igual: true, red: 0 }`, rc 0. Las simulaciones demuestran el mecanismo de pérdida, sin vincular un escenario a un caso histórico.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 NODE_ENV=test GITHUB_ACTIONS=false N8N_LIVE=0 node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {limitarModeloEval,describirRespuesta} from './eval/run.ts'
import {createRunQuestion} from './src/pipeline/run.ts'
import {PLANNER_SYSTEM,WRITER_SYSTEM} from './src/pipeline/prompts.ts'
import {VERIFIER_SYSTEM,parseVerificacion,VerificacionSchema} from './src/pipeline/verificador.ts'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {existsSync} from 'node:fs'
let red=0
globalThis.fetch=async()=>{red++;throw Error('Sin red')}
const fecha='2026-03-01',base='2021-01-01',id='NORMA-FICTICIA'
const norma={source:'boe',id,titulo:'Régimen ficticio de depósitos',rango:'Ley',ambito:'Estatal',
 fechaVigencia:base,vigenciaAgotada:false,fechaDerogacion:null,anulada:false,
 fechaActualizacion:base,url:'https://example.invalid/ficticia',urlEli:null}
function fuente(text){
 const b={source:'boe',normaId:id,blockId:'a1',titulo:'Artículo 1. Depósitos.',
  versions:[{idNorma:id,fechaVigencia:base,fechaPublicacion:base,text}]}
 return {source:'boe',search:async()=>[norma],getMetadata:async()=>norma,getIndex:async()=>[b],
  getBlock:async()=>b,getFullText:async()=>[b]}
}
function plan(question){
 return JSON.stringify({standaloneQuestion:question,ambito:'civil',refDate:fecha,normasCandidatas:[],
 searches:[{source:'boe',tituloWords:['depósitos'],textoPhrases:[]}],keyTerms:['depósitos']})
}
const question='¿Qué exige la norma ficticia para los depósitos?'
const texto='Los depósitos de la sala requieren un justificante de entrega.'
const no={responde:false,refs:[],motivo:'Prueba',fragmento:''}
const si={...no,responde:true,refs:['E1'],fragmento:texto}
const j=JSON.stringify
const malas=[['vacia',''],['tope','{"responde":','max_tokens'],['sintaxis','{"responde":'],
 ['incompleta',j({responde:false})],['tipo',j({...no,responde:'false'})],
 ['extra','  '+j({...no,otra:'Señal ñ, 漢'})+'\r\n']]
const buenas=[['negativa',j(no)],['no_literal',j({...si,fragmento:'Falta'})],['positiva',j(si)]]
async function probar([caso,salida,fin='end_turn']){
 const orden=[]
 let saldadas=0,entrada=0,observada=false
 const cliente={messages:{async create(p){
  const sys=p.system[0].text
  const etapa=sys===PLANNER_SYSTEM?'P':sys===VERIFIER_SYSTEM?'V':sys===WRITER_SYSTEM?'R':'?'
  orden.push(etapa)
  const bruto=etapa==='P'?plan(question):etapa==='V'?salida:'«'+texto+'» [E1]'
  return {content:[bruto.slice(0,4),bruto.slice(4)].map(text=>({type:'text',text,citations:null})),stop_reason:etapa==='V'?fin:'end_turn',
   usage:{input_tokens:10,output_tokens:etapa==='V'&&fin==='max_tokens'?1000:10}}
 }}}
 const spend={reserve:async()=>({settle:async()=>{saldadas++},release:async()=>{throw Error()}})}
 const prov=createAnthropicProvider(cliente,spend,{model:'fixture',budget:1,
  prices:{input:1,output:1,cacheRead:1,cacheWrite:1}})
 const testigo={async complete(p){
  const s=await prov.complete(p)
  if(p.system===VERIFIER_SYSTEM)observada=s===salida
  return s
 }}
 const llm=limitarModeloEval(testigo,'fixture',async()=>{entrada++;return 1})
 const ejecutar=createRunQuestion({llm,connectors:[fuente(texto)],today:()=>fecha,
  maxEvidence:8,failedRatioThreshold:0.3,verificador:true})
 const respuesta=await ejecutar({question,history:[]},()=>{})
 const {caseId,...detalle}=describirRespuesta(caso,respuesta)
 assert.equal(caseId,caso)
 assert.equal(parseVerificacion(salida)===null,malas.some(m=>m[0]===caso))
 assert(observada&&saldadas===orden.length&&entrada===0)
 return {caso,orden:orden.join(''),detalle}
}
const rs=await Promise.all([...malas,...buenas].map(probar))
for(const {caso,orden,detalle:d} of rs)console.log(caso,orden,d.reason??d.kind,d.causaTecnica?.sitio??'-')
const malos=rs.slice(0,malas.length)
const proyecciones=new Set(malos.map(r=>j(r.detalle))).size
console.log({invalidas:malos.length,proyecciones,red})
assert.equal(red,0)
assert(malos.every(r=>r.orden==='PV'&&r.detalle.causaTecnica?.sitio==='verificador_invalido'))
assert.deepEqual(rs.slice(-3).map(r=>r.orden),['PV','PV','PVR'])
assert.equal(proyecciones,1)
const invalidas=malas.map(([escenario,salida,motivoParada='end_turn'])=>{
 let categoria='json_invalido'
 try{
  const x=JSON.parse(salida)
  assert.equal(VerificacionSchema.safeParse(x).success,false)
  categoria='esquema_invalido'
 }catch(e){if(!(e instanceof SyntaxError))throw e}
 return {escenario,salida,motivoParada,categoria,bytes:Buffer.byteLength(salida)}
})
const controles=buenas.map(([escenario],i)=>({escenario,resultado:i===2?'answer':'sin_evidencia'}))
const ruta='./eval/diagnostico-verificador.ts'
let privado=null
if(existsSync(ruta)){
 try{privado=await (await import(ruta)).diagnosticarVerificadorSintetico()}
 catch{console.log('El diagnóstico no pudo completarse')}
}
const igual=await import('node:util').then(m=>m.isDeepStrictEqual(privado,{version:1,sintetico:true,invalidas,controles}))
console.log({capturas:privado?.invalidas?.length??0,igual,red})
if(!igual||red!==0)process.exitCode=1
JS
```

## Archivos que puedes tocar

- `eval/diagnostico-verificador.ts`
- `tests/eval/diagnostico-verificador.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/eval/diagnostico-verificador.test.ts` cubre `eval/diagnostico-verificador.ts`. En rojo, ante la falta del módulo usa la proyección real y cero capturas como en la sonda. Comprueba los controles antes de exigir seis capturas. Deja en verde una importación normal, sin ruta alternativa. Prueba las claves exactas, orden, igual salida con dos paradas, tres fallos de JSON y tres de esquema, vacío, espacios iniciales, CRLF y bytes UTF-8 frente a longitud JS. Contrasta el cuerpo completo en memoria con un oráculo independiente. Las comprobaciones que puedan fallar no deben imprimir bruto, usa igualdad profunda booleana y etiquetas de escenario.
- Demuestra que los datos vienen de la devolución real. En un test, con `vi.spyOn` o `vi.mock` parcial con delegación al original, modifica la devolución sintética de `messages.create` para V después de generarla y antes de que el adaptador la lea. Cambia a la vez texto y parada, mantén JSON inválido y comprueba el informe. En otro altera solo lo que devolvió `complete` para V por JSON sintácticamente correcto incompatible con el esquema. Exige que cambien categoría, bytes y cadena, conservando el motivo de parada de esa llamada. Estos cambios pertenecen solo al test. Incluye bloque no textual intercalado y datos señuelo en plan y redactor.
- Intercala dos invocaciones con finales invertidos y marcadores diferentes. Comprueba que cada par de observaciones corresponde a su propia llamada y que modificar la primera devolución en memoria no cambia la segunda. Espía el flujo real, las seis causas, el negativo válido, el falso literal y la única llegada al redactor. Impide que el resultado se calcule por nombre. Los dobles de cliente no hacen red. Que una excepción que lleve un marcador, `refusal` sin texto, una etapa omitida o repetida y una parada ajena al contrato terminen en el error fijo, sin bruto ni informe parcial. Comprueba consola, registro, eventos, errores completos, respuesta y proyección ordinaria, y que las llamadas de producción no importan esta instrumentación. Restaura los espías incluso ante fallo.
- Ejecuta en la raíz asignada una orden por vez. La función limita a 280 s con 8 s de gracia **incluida la cola** y conserva el rc del proceso. Límite del encargo de cinco minutos por orden. Repite en verde con otra etiqueta. Los scripts de núcleo se encolan. Usa únicamente la base `verif_*` del envoltorio en el Docker local para las puertas que la requieren. Comprueba la limpieza sin tocar bases ajenas ni imprimir conexiones. El diagnóstico no requiere Postgres.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
mkdir -p tmp_codex/salidas
verificar_diagnostico() {
  local etiqueta="$1" rc=0
  shift
  test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || return 3
  timeout -k 8 280 "$@" >"tmp_codex/salidas/$etiqueta.txt" 2>&1 || rc=$?
  printf '%s rc=%s\n' "$etiqueta" "$rc"
  return "$rc"
}
verificar_diagnostico rojo node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts
verificar_diagnostico focal node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-verificador.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts tests/salida/arquitectura.test.ts
verificar_diagnostico nucleo env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar_diagnostico mutacion node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-verificador.ts
git diff --check
```

- Guarda `reports/mutation/mutation.json` en `tmp_codex/salidas/` con nombre distinto tras cada ejecución válida. Contrasta `source` con el archivo final y los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Anota `100 × Killed / (Killed + Survived + NoCoverage)` y también la tasa añadiendo `Timeout` y `RuntimeError` solo al denominador. Nunca cuentes un agotado como muerto. Si hay agotados, repite sobre idénticos bytes en exclusiva por la misma cola y contrasta ubicación, mutador y sustitución. Un rc 124 o 137, JSON anterior, ausente, sin fuente puntuable o parcial se documenta como bloqueo.

```sh
verificar_diagnostico exclusiva node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-verificador.ts
```

## Aceptación

- Dos comprobaciones reproducidas, segunda de rojo a verde sin alterar las proyecciones ordinarias. Seis capturas privadas sintéticas, tres controles, sin mezcla, duplicación, gasto ni fuga. Ningún código de caso histórico en las rutas nuevas. Ninguna inferencia de causa histórica ni cambio en el chat. Verdes finales, mutación por fuente ≥ 85 % sin otorgar crédito a agotados (D27, `stryker.config.json:12-26` y `herramientas/lib/codex.mjs:18-19`).
- En `tmp_codex/RESULTADO.md` deja Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Registra base, rc, cobertura, omisiones, evidencia de mutación, recuentos por parada y categoría, diferencias entre simulación y fallos históricos y condiciones pendientes para probar una causa. Solo datos derivados. #0009 queda abierta.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: contrastar el instrumento contra la revisión integrada de F4-PALANCASEB antes de reutilizarlo. Una reparación requiere causa reproducida en el recorrido del fallo y revisión independiente. D32 sustituido por revisión independiente de Codex (propietario, 14/12). Mantén D7 y D33.
- PENDIENTE DEL PROPIETARIO: cualquier nueva medición de pago o ampliación de las condiciones de custodia. Esta entrega no habilita capturas reales.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
