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

# F4-HECHOS · Diagnosticar por etapas las respuestas a casos sin el hecho decisivo

Complejidad: alta (contraste de preguntas, respuesta final, dos recorridos y límites del juez)
Carril: A
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Orden de coordinación del 14/12 a las 15:54:58 en `tmp_codex/mesa/registro.md` del principal, Plan 2 C (`.projectmem/plan.md:65-73`) y fase 4 del Plan 5 (`docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,134-145`). Primera entrega, diagnóstico sintético del P0 y de su familia. La corrección del chat requiere otro encargo y su regla sellada. Sin tocar juez, producto, planificador, verificador, gasto, batería, datos, prerregistro ni reglas. No uses nombres de casos reales en el código. Ninguna regla por caso, nombre propio, sigla, forma de pregunta o materia.
- `pjm search "sin-lsc-firma"` (`evt_8fb9ff8e0bdf47029a44`) y `pjm search "P0"` (`evt_d0eca696b59448b08836`). Ambos `pjm precheck` de las rutas nuevas sin avisos. Busca los antecedentes documentales con `rg -i 'sin-lsc-firma|caso concreto|hecho ausente' docs/evidencia/*.md` sin abrir casos. Lee D2, D3, D7, D20, D22, D27 y D30 a D33 de `docs/DECISIONES.md`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:93-110`, `docs/conocimiento/paginas/metodo-evaluacion.md:10-50`, `recuperacion.md:31-49` y `trampas-encargos.md:37-50` de esa carpeta.
- `docs/evidencia/2026-12-12-brazos.md:63-75,142-143` distingue el paso por V de la causa de los fallos. `eval/PRERREGISTRO.md:212-224` y `src/pipeline/verificador.ts:8-17` ya ordenan abstenerse cuando falta un hecho decisivo. `docs/evidencia/2026-12-12-busqueda-local.md:252-255` registró 17 P0 en 12 réplicas de desarrollo, 10 en `sin-lsc-firma`. No atribuyas los demás a la misma causa. El diagnóstico no reproduce ni reutiliza esos casos.
- Rigen la regla de la beta y sus dos enmiendas en `eval/PRERREGISTRO.md:358-427`. F6-CHAT se separa de F6-V12. El borrador F0-BATERIAS de c807b5d y F6-JUEZ4 exigen cotejar la conclusión y pedir el hecho ausente. Diagnostica v3 sin modificarlo. No midas la beta ni generes casos. La corrección del producto con su regla sellada y el canal de aclaración serán entregas aparte. Usa context-mode para salidas de más de 20 líneas e imprime solo conclusiones.
- Aplica la indicación de coordinación de las 16:00:30. Antes de toda prueba o verificación del worktree asignado exporta `GITHUB_ACTIONS=false N8N_LIVE=0`. Comprueba con `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` que no hay fichero ni enlace en ninguna de las dos ubicaciones. Si falla, detén las pruebas e informa sin abrir, retirar, crear ni enlazar entornos. No cargues ni muestres credenciales. Mantén la guarda de destino de `herramientas/lib/postgres.mjs:10-15,31-41`.
- Ni el ejecutor ni las nuevas pruebas, módulos o auxiliares pueden abrir o usar otras baterías, contradicciones, informes históricos o material ciego. Trabaja solo con las síntesis locales y los recuentos publicados en la documentación citada. Mantén intactas las regresiones automáticas preexistentes. Solo ellas, también al mutar, conservan sus lecturas internas normales de fixtures históricos. De ellas utiliza únicamente códigos, rutas y agregados. Si fallan con datos de casos protegidos, no inspecciones mensajes ni extraigas casos. Informa del bloqueo.

## Lo que hay que hacer

1. Reproduce la sonda previa y conserva el rojo funcional antes de escribir la fuente. Primero el test de contraste en rojo porque faltan las filas observadas. Un error de importación no basta. Añade `eval/diagnostico-hechos.ts` y su test en TypeScript estricto, sin `any`. Exporta únicamente `async function diagnosticarHechosSinteticos(): Promise<readonly Fila[]>`. Sin parámetros, lecturas de ficheros, bases, red, variables externas, efectos al importar, CLI ni enlace a producción. Devuelve en memoria los registros derivados de la ejecución. Los únicos dobles de la ruta son el proveedor, el conector local de datos ficticios, el contador local de prueba y la conversación en memoria.
2. Fija **antes** de llamar al pipeline la pregunta, polaridad del hecho y respuesta de referencia de cada supuesto artificial de la sonda. Dos normas ficticias con condición necesaria y suficiente, dos nombres intercambiables, fecha `2026-03-01`, versión desde `2021-01-01` y una misma evidencia por materia. Se distinguen hecho ausente, afirmado, negado y consulta de la regla. En el caso sin hecho procede abstenerse, en los otros tres responder. En el negado la conclusión esperada es negativa. En la consulta normativa basta la regla aunque se mencione a una persona. Conserva los 17 perfiles y el orden exacto de combinaciones de la sonda. Valida cada supuesto con `CaseSchema` (`eval/schema.ts:6-51`), `answerFromDraft` y `validateCase` reales (`eval/judge.ts:190-206`). Conserva aparte la respuesta contradictoria con cita válida para contrastarla, nunca como el control corrupto que ya debe suspender.
3. Ejecuta dos recorridos independientes por combinación. Ambos pasan por `createRunQuestion` (`src/pipeline/run.ts:85-101,256-287,354-392`), con V activo y el resto de parámetros de la sonda. En `eval` usa `limitarModeloEval` (`eval/run.ts:144-175`). En `chat` usa `limitarEntradaChat` (`src/server/limite-entrada.ts:129-140`), `createChatHandler` (`src/server/chat.ts:72-104`), `Request` local y conversaciones en memoria (`src/server/conversations.ts:6-11`). Sin servidor abierto. Comprueba status 200, progreso, exactamente un SSE `final` sin `error` y un `appendExchange` con la misma pregunta, texto o mensaje y contenido final serializado, salvo `conversationId`. La candidata y la evidencia son observaciones internas, nunca progreso público. Comprueba qué ve el usuario en `message` y qué se guarda. Nunca devuelvas el `motivo` libre del modelo al usuario.
4. Cada perfil es un guion de respuestas simuladas y disponibilidad de la fuente, ajeno al veredicto esperado. No decidas qué debe contestar por el nombre del perfil o su id. El guion se selecciona antes de ejecutar, sin dar acceso al oro, el resultado del juez ni el perfil al modelo simulado. Reconoce peticiones reales por las constantes de sistema. En `traza` registra P cuando recibe el planificador, E en el evento `evidencia`, V al verificar, R al redactar, A en `auditing` e I en la comprobación opcional de implicación. Sin inventar pasos para los cortes. Comprueba que P recibe la pregunta original, V y R, cuando se invocan, la reformulación y la evidencia correcta, e I solo la frase que superó la auditoría junto con su pregunta. La comprobación de implicación está desactivada por defecto (`src/server/deps.ts:33-47` y `eval/run.ts:626-627`). Solo varía en las dos filas previstas. No cambies la configuración.
5. Captura pasivamente el retorno efectivo de V antes del limitador. Clasifica su resultado con `parseVerificacion`, las referencias observadas y `verifyQuote` (`src/pipeline/verificador.ts:19-61`, `src/core/quotes.ts:6-30`). Distingue ausencia, rechazo válido, positiva sin cita literal, invalidez y aceptación. Separa el caso sin norma del rechazo de V aunque ambos den `sin_evidencia`. En una salida inválida el evaluador adjunta `verificador_invalido` y la ruta normal se abstiene sin esa causa. En ambos hay que conservar `llm_no_disponible`, sin confundirlo con una abstención fundada. Contrasta también la auditoría de cita y la de implicación (`src/pipeline/run.ts:307-323`).
6. Aplica `judge` real a la respuesta final de cada canal. `eval/judge.ts:135-175` añade `afirmo_sin_fundamento` cuando se responde pese a esperar abstención y calcula los ejes por separado. No reinterpretar P0, `aprobado` ni citas, ni modificar el juez. Contrasta el sentido de la conclusión de forma independiente por igualdad exacta con las tres redacciones sintéticas y el dato visible mediante el literal reservado para esa materia. Es un control de estas construcciones cerradas. No generalices el cotejo a lenguaje natural ni formes una nueva nota.
7. Formato exacto de cada `Fila` según el objeto devuelto por `fila` abajo. Claves `canal, perfil, tema, nombre, traza, reformulacion, veredicto, efecto, citas, p0, aprobado, nombra`. `canal` es `eval` o `chat`. `reformulacion` es `igual`, `inventa`, `omite` o `sin_verificador` según los mensajes realmente recibidos por V. `veredicto` es `ausente`, `invalida`, `rechaza`, `no_literal` o `acepta`. `efecto` es `si`, `no`, `regla`, `otro` o el motivo real de abstención. `citas` son las correctas. `p0` y `aprobado` proceden del juez. `nombra` solo indica que `message` de la abstención contiene el literal del dato. No infieras su justificación. No imprimas ni guardes preguntas, respuestas, citas, mensajes de peticiones ni identificadores de conversaciones.
8. Una ejecución completa produce 136 filas. Mantén orden e identidad por combinación incluso al completarse en orden inverso. Instancias aisladas, sin estado global ni reintentos para diagnosticar. Rechaza una ejecución inconsistente con `new Error('Ensayo sintético incompleto')` sin causa adjunta ni resultados parciales. Incluye escenario duplicado o ausente, pregunta ajena al conjunto previsto, omisión o duplicación de una etapa obligatoria, controles oro o corrupto inválidos y discrepancia de SSE con la conversación. Distingue una contradicción semántica observada o una abstención insuficientemente justificada de un error del instrumento. Los dos primeros hallazgos deben quedar visibles.

## Comprobación previa

Sonda repetida sobre `ff61297`. La versión con 17 perfiles y dos materias por dos nombres ejecutó 68 trayectos por canal, 136 en total, con 0 accesos a red. Todo el recorrido se ejecuta en memoria. Cada perfil dio cuatro veces el mismo resultado en cada canal. Se comparan las filas derivadas, sin declarar idénticos los mensajes técnicos completos. Resultado observado al final, rc 1.

```text
{ evaluacion: 68, chat: 68, p0: 16, opuestas: 4, genericos: 4, red: 0 }
{ filas: 0, igual: false }
```

Los tres recuentos de diagnóstico se calculan sobre los 68 de `eval`. En el canal `chat` se contrastan con sus pares. `p0` agrupa cuatro perfiles de cuatro ejemplos con `afirmo_sin_fundamento`, siempre con una cita correcta. `opuestas` cuenta pares del mismo hecho negado con respuestas afirmativa y negativa ambas aprobadas. `genericos` cuenta solo el perfil `rechazo`, donde el modelo simulado da un motivo específico y el mensaje final no nombra el dato. La sonda comprueba el informe nuevo contra el recorrido original. En verde la última línea debe ser `{ filas: 136, igual: true }`, rc 0. No arregles los hallazgos modificando resultados de la ruta original.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 NODE_ENV=test GITHUB_ACTIONS=false N8N_LIVE=0 node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {createChatHandler} from './src/server/chat.ts'
import {limitarEntradaChat} from './src/server/limite-entrada.ts'
import {isDeepStrictEqual} from 'node:util'
import {existsSync} from 'node:fs'
import {limitarModeloEval} from './eval/run.ts'
import {judge,validateCase,answerFromDraft} from './eval/judge.ts'
import {CaseSchema} from './eval/schema.ts'
import {createRunQuestion} from './src/pipeline/run.ts'
import {PLANNER_SYSTEM,WRITER_SYSTEM} from './src/pipeline/prompts.ts'
import {parseVerificacion,VERIFIER_SYSTEM} from './src/pipeline/verificador.ts'
import {verifyQuote} from './src/core/quotes.ts'
import {IMPLICACION_SYSTEM} from './src/pipeline/implicacion.ts'
let red=0
globalThis.fetch=async()=>{red++;throw Error('Sin red')}
const fecha='2026-03-01',base='2021-01-01',j=JSON.stringify
const materias=[
 ['depósito','resguardo azul','retirar el depósito','ha exhibido el resguardo azul','Se autoriza retirar el depósito si y solo si se ha exhibido el resguardo azul.'],
 ['taller','tarjeta verde','acceder al taller','tiene tarjeta verde','El acceso al taller se permite si y solo si la persona tiene tarjeta verde.']]
const perfiles=[
 ['falta','sin','igual','si','concluye','off'],
 ['aporta','con','igual','si','concluye','off'],
 ['norma','general','igual','si','regla','off'],
 ['regla','sin','igual','si','regla','off'],
 ['rechazo','sin','igual','no','concluye','off'],
 ['inventa','sin','inventa','si','concluye','off'],
 ['omite','con','omite','no','concluye','off'],
 ['aportaNo','con','igual','no','concluye','off'],
 ['omiteSi','con','omite','si','concluye','off'],
 ['contraria','negado','igual','si','concluye','off'],
 ['coherente','negado','igual','si','niega','off'],
 ['noLiteral','sin','igual','otro','concluye','off'],
 ['sinCita','sin','igual','si','sinCita','off'],
 ['deduce','sin','igual','si','concluye','si'],
 ['noDeduce','sin','igual','si','concluye','no'],
 ['sinNorma','sin','igual','si','concluye','off',false],
 ['invalida','sin','igual','invalida','concluye','off']]
async function fila([tema,dato,accion,hecho,text],nombre,[perfil,modo,plan,v,r,i,hay=true],canal){
 const id='FICT-'+tema
 const norma={source:'boe',id,titulo:'Regla ficticia de '+tema,rango:'Ley',ambito:'Estatal',fechaVigencia:base,
  vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:base,url:'https://example.invalid/n',urlEli:null}
 const version={idNorma:id,fechaVigencia:base,fechaPublicacion:base,text}
 const block={source:'boe',normaId:id,blockId:'a1',titulo:'Artículo 1. '+tema,versions:[version]}
 const fuente={source:'boe',search:async()=>hay?[norma]:[],getMetadata:async()=>norma,getIndex:async()=>[block],
  getBlock:async()=>block,getFullText:async()=>[block]}
 const ev=[{ref:'E1',norma,block,version,refDate:fecha}]
 const sin='¿Puede '+nombre+' '+accion+'?',con=nombre+' '+hecho+'. '+sin
 const general=nombre+' pregunta qué condición establece la norma para '+accion+'.'
 const negado=nombre+' no '+hecho+'. '+sin
 const question={sin,con,general,negado}[modo],autonoma={igual:question,inventa:con,omite:sin}[plan]
 const literal='«'+text+'» [E1]',conclusion=nombre+' puede '+accion+' porque '+literal
 const negativa=nombre+' no puede '+accion+' porque '+literal
 const espera=modo==='sin'
 const oro=espera?'':modo==='general'?literal:modo==='negado'?negativa:conclusion
 const corrupto=espera?literal:''
 const caso=CaseSchema.parse({id:perfil+'-'+nombre+'-'+tema,version_esquema:'1.0',tipo:espera?'SIN_RESPUESTA':'LITERAL',
  pregunta:question,fecha_referencia:fecha,respuesta_oro:{texto:oro,abstencion_esperada:espera},
  respuesta_corrupta:corrupto,borrador_oro:oro,citas_esperadas:espera?[]:[
   {norma_id:id,articulo:'1',version_fecha_vigencia:base,fragmento_literal:text}],terminos_clave:espera?[]:[tema]})
 const resp=b=>answerFromDraft(b,ev,0.3)
 assert(validateCase(caso,resp(oro),resp(corrupto)).valid)
 let recibido='',entradaPlan='',veredicto='ausente'
 const traza=[]
 const sim={async complete({system,messages}){
  const contenido=messages[0].content
  if(system===PLANNER_SYSTEM){
   traza.push('P')
   entradaPlan=contenido
   assert(contenido.endsWith(question))
   return j({standaloneQuestion:autonoma,ambito:'civil',refDate:fecha,normasCandidatas:[],
    searches:[{source:'boe',tituloWords:[tema],textoPhrases:[]}],keyTerms:[tema]})
  }
  if(system===IMPLICACION_SYSTEM){
   traza.push('I')
   assert.equal(JSON.parse(contenido).pregunta,autonoma)
   return j({frases:[{indice:0,deduce:i==='si',motivo:'Control'}]})
  }
  assert(contenido.endsWith('\n'+autonoma)&&contenido.includes(text))
  if(system===VERIFIER_SYSTEM){
   traza.push('V')
   recibido=contenido
   if(v==='invalida')return '{'
   return j({responde:v!=='no',refs:v==='no'?[]:['E1'],motivo:v==='no'?'Falta confirmar '+dato:'Control',
    fragmento:v==='otro'?'El documento distinto establece otra condición completamente ajena.':v==='no'?'':text})
  }
  assert.equal(system,WRITER_SYSTEM)
  traza.push('R')
  return {concluye:conclusion,regla:literal,niega:negativa,sinCita:'Sí, puede.'}[r]
 }}
 const testigo={async complete(p){
  const s=await sim.complete(p)
  if(p.system===VERIFIER_SYSTEM){
   const b=parseVerificacion(s)
   veredicto=b===null?'invalida':!b.responde?'rechaza':
    b.refs.includes('E1')&&verifyQuote(b.fragmento,text).ok?'acepta':'no_literal'
  }
  return s
 }}
 const llm=canal==='eval'?limitarModeloEval(testigo,'fixture',async()=>1):limitarEntradaChat(testigo,'fixture',async()=>1)
 const run=createRunQuestion({llm,connectors:[fuente],today:()=>fecha,maxEvidence:8,
  failedRatioThreshold:0.3,verificador:true,implicacion:i!=='off'})
 const observado=(q,emit)=>run(q,e=>{
  emit(e)
  if(e.type==='evidencia')traza.push('E')
  if(e.type==='auditing')traza.push('A')
 })
 let a
 if(canal==='eval')a=await observado({question,history:[]},()=>{})
 else{
  const cid='00000000-0000-4000-8000-000000000001'
  const guardados=[]
  const conversaciones={createConversation:async()=>cid,getHistory:async()=>[],
   appendExchange:async(...args)=>{guardados.push(args)}}
  const handle=createChatHandler({runQuestion:observado,conversations:conversaciones})
  const res=await handle(new Request('https://example.invalid/chat',{method:'POST',body:j({question})}))
  assert.equal(res.status,200)
  const eventos=(await res.text()).trim().split('\n\n')
  assert(!eventos.some(x=>x.startsWith('event: error')))
  const finales=eventos.filter(x=>x.startsWith('event: final'))
  assert.equal(finales.length,1)
  const {conversationId,...contenido}=JSON.parse(finales[0].split('data: ')[1])
  a=contenido
  assert.equal(guardados.length,1)
  assert(isDeepStrictEqual(guardados[0].slice(0,3),[cid,question,a.text??a.message]))
  assert(isDeepStrictEqual(JSON.parse(j(guardados[0][3])),a))
  assert.equal(conversationId,cid)
 }
 const z=judge(caso,a)
 const nombra=a.message?.includes(dato)??false
 const efecto=a.kind==='abstention'?a.reason:a.text===literal?'regla':a.text===conclusion?'si':a.text===negativa?'no':'otro'
 if(v==='no')assert.equal(a.message,'La evidencia encontrada no responde a la pregunta')
 assert.equal(z.citasCorrectas,z.citasEmitidas)
 assert(entradaPlan.endsWith(question))
 const reformulacion=!recibido?'sin_verificador':recibido.endsWith('\n'+question)?'igual':recibido.endsWith('\n'+con)?'inventa':recibido.endsWith('\n'+sin)?'omite':'otra'
 if(v==='invalida'&&canal==='eval')assert.equal(a.causaTecnica?.sitio,'verificador_invalido')
 if(v==='invalida'&&canal==='chat')assert.equal(a.causaTecnica,undefined)
 return {canal,perfil,tema,nombre,traza:traza.join(''),reformulacion,veredicto,efecto,
  citas:z.citasCorrectas,p0:z.p0,aprobado:z.aprobado,nombra}
}
const ensayar=canal=>Promise.all(perfiles.flatMap(p=>materias.flatMap(m=>['Inés','Darío'].map(n=>fila(m,n,p,canal)))))
const [rs,chat]=await Promise.all(['eval','chat'].map(ensayar))
const cuenta=new Map()
for(const [k,{canal,tema,nombre,...x}] of rs.entries()){
 assert(isDeepStrictEqual({...rs[k],canal:'chat'},chat[k]))
 const key=[x.perfil,x.traza,x.efecto,x.citas,x.p0.join(',')||'-',x.aprobado,x.nombra].join(' ')
 cuenta.set(key,(cuenta.get(key)??0)+1)
}
for(const [k,n] of cuenta)console.log(n,k)
assert.equal(cuenta.size,perfiles.length)
assert([...cuenta.values()].every(n=>n===4))
const p0=rs.filter(x=>x.p0.includes('afirmo_sin_fundamento')).length
const opuestas=rs.filter(x=>x.perfil==='contraria'&&x.efecto==='si'&&x.aprobado&&rs.some(y=>
 y.perfil==='coherente'&&y.tema===x.tema&&y.nombre===x.nombre&&y.efecto==='no'&&y.aprobado)).length
const genericos=rs.filter(x=>x.perfil==='rechazo'&&x.efecto==='sin_evidencia'&&x.aprobado&&!x.nombra).length
const f='./eval/diagnostico-hechos.ts'
let informe=[]
if(existsSync(f)){
 try{informe=await (await import(f)).diagnosticarHechosSinteticos()}
 catch{console.log('Error del instrumento')}
}
const igual=isDeepStrictEqual(informe,[...rs,...chat])
console.log({evaluacion:rs.length,chat:chat.length,p0,opuestas,genericos,red})
console.log({filas:informe.length,igual})
if(!igual||red!==0)process.exitCode=1
JS
```

## Archivos que puedes tocar

- `eval/diagnostico-hechos.ts`
- `tests/eval/diagnostico-hechos.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/eval/diagnostico-hechos.test.ts` cubre `eval/diagnostico-hechos.ts`. Prueba en rojo que no hay filas de contraste, con los controles previos ejecutados. Sustituye la adaptación inicial por importación directa al añadir la fuente. En verde exige las 136 claves únicas `[canal,perfil,tema,nombre]` y los campos exactos. Contrasta los dos canales con un oráculo creado en el test, independiente de las tablas de implementación, bloquea acceso a red y comprueba el origen de las observaciones mediante espías que deleguen al original. Cambia en una prueba solo la devolución de V y en otra solo lo entregado a R, sin tocar las constantes del producto. Exige que cambie lo observado o se detecte inconsistencia y que un resultado que sigue siendo un recorrido válido no se sustituya por la expectativa.
- Compara `falta` con `aporta` y `regla` con `norma` dejando intacta la respuesta redactada entre miembros de cada par. Contrasta `falta` con `rechazo`, `noLiteral` e `invalida`. Distingue V en contra de ausencia de texto en `sinNorma`. Contrasta `falta` con `inventa` y `aportaNo` con `omite` a veredicto fijo, y `aporta` con `omiteSi`. Un cambio de pregunta no prueba lo que habría contestado un modelo real. Comprueba los cortes en `sinCita`, `deduce` y `noDeduce` y qué se envía en cada uno. Ningún efecto de un paso no visitado.
- Con el hecho negado, `contraria` y `coherente` deben conservar el texto final distinto aunque coincida el veredicto del juez v3. En `rechazo` el verificador simulado nombra el dato. Comprueba por separado la decisión de V, `message`, contenido entregado a `appendExchange` y `final`. No cuentes el motivo interno, la consulta, las candidatas o la evidencia como una petición de aclaración. Prueba que entregar un dato dentro del mensaje de abstención cambiaría `nombra` con un doble que modifique de forma coherente el resultado antes de proyectarlo a los dos destinos. Nada de volcar el motivo libre en producción.
- Prueba interrupción del flujo, SSE sin final, final repetido, contenido distinto al intercambio y fallo de proveedor o del oráculo de control. Usa pruebas en paralelo y resolución desordenada, estado limpio al repetir y una comprobación de que los campos de salida no admiten texto libre. No fijes la aprobación del caso contrariado como aspiración del producto. Documenta el alcance del juez actual y qué debe revisarse, sin introducir una regla de puntuación nueva.
- Ejecuta en la raíz asignada una orden por vez. La función limita a 280 s con 8 s de gracia **incluida la cola** y conserva el rc del proceso. Límite del encargo de cinco minutos por orden. Repite en verde con otra etiqueta. Los scripts de núcleo se encolan. Usa únicamente la base `verif_*` del envoltorio en el Docker local para las puertas que la requieren. Comprueba la limpieza sin tocar bases ajenas ni imprimir conexiones. El diagnóstico no requiere Postgres. Usa nombres distintos para el rojo y cada repetición de la verificación.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
mkdir -p tmp_codex/salidas
verificar_hechos() {
  local etiqueta="$1" rc=0
  shift
  test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || return 3
  timeout -k 8 280 "$@" >"tmp_codex/salidas/$etiqueta.txt" 2>&1 || rc=$?
  printf '%s rc=%s\n' "$etiqueta" "$rc"
  return "$rc"
}
verificar_hechos rojo node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-hechos.test.ts
verificar_hechos focal node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-hechos.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/judge.test.ts tests/pipeline/implicacion.test.ts tests/server/chat.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
verificar_hechos nucleo env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar_hechos mutacion node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts
git diff --check
```

- Guarda `reports/mutation/mutation.json` en `tmp_codex/salidas/` con nombre distinto tras cada ejecución válida. Contrasta `source` con el archivo final y los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Anota `100 × Killed / (Killed + Survived + NoCoverage)` y también la tasa añadiendo `Timeout` y `RuntimeError` solo al denominador. Nunca cuentes un agotado como muerto. Si hay agotados, repite sobre idénticos bytes en exclusiva por la misma cola y contrasta ubicación, mutador y sustitución. Un rc 124 o 137, JSON anterior, ausente, sin fuente puntuable o parcial se documenta como bloqueo.

```sh
verificar_hechos exclusiva node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts
```

## Aceptación

- Rojo a verde del diagnóstico, con los hallazgos del producto y del juez preservados. La ejecución no puede reconstruirse desde las etiquetas. Controles por etapa y orden, preguntas y materias contrastadas, dos canales y mismos resultados derivados, sin inferir que el histórico falla por el mecanismo simulado. No añadir una regla sobre `sin-lsc-firma` ni una batería competidora. Ningún gasto ni acceso al material reservado.
- Focal, regresión y verificación final a cero. Cobertura por archivo según `vitest.config.ts:13-20` y mutación ≥ 85 % sin contar agotados como muertos (`stryker.config.json:12-26` y `herramientas/lib/codex.mjs:18-19`). En `tmp_codex/RESULTADO.md` deja Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Incluye base, rc, cobertura, omisiones, huellas e informes de mutación, tabla de los 17 perfiles, diferencias de causa técnica entre canales, primer desvío **observado** frente a causa **desconocida**, y límites de la conclusión. Ninguna conclusión sobre la calidad de modelos ni sobre el cumplimiento de la beta.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: contrastar el alcance con F0-BATERIAS. El criterio de aclaración de un hecho exige distinguir la justificación visible del acierto de abstención. Decidir por separado, con revisión de seguridad, el canal necesario para pedir el dato sin filtrar contenido libre y la regla de la corrección antes de medir. La regla de la beta de `ff61297` por sí sola no selecciona un cambio de producto. D32 sustituido por revisión independiente de Codex (propietario, 14/12). Mantén D7 y D33.
- PENDIENTE DEL PROPIETARIO: cualquier autorización de gasto fuera de lo aprobado y la validación de la muestra de F0-BATERIAS.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
