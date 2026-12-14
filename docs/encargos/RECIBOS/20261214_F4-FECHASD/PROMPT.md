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

# F4-FECHASD · Distinguir la fecha de consulta de un hecho o un intervalo antes de buscar

Complejidad: muy alta (rediseño tras dos reparaciones parciales, decisión temporal y selección de versión)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria tras EB, devolución `tmp_codex/mesa/respuestas/20261214-151323-F4-FECHASC.md` del principal. Lee en `/Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/` los `ENCARGO.md`, `RESULTADO.md` y `REVISION.md` de `20261214_F4-FECHAS` (A), `20261214_F4-FECHASB` (B) y `20261214_F4-FECHASC` (C). Mantén los contratos de A:9-22, B:9-20 y C:16-22. No repitas la solución de C. La propia entrega señala los homógrafos que encajan por forma en `RESULTADO.md:27-32`.
- C, `REVISION.md:10-53,57-92`, SHA-256 `ba92677cd9e88e4814a5c3648e98cfb14af393320bcb6ba1b3965ae0d46b83e3`. Dictamen NO. Con conector vacío, una búsqueda y `sin_evidencia` donde se debe precisar. En seis recorridos de búsqueda sintética, D32 observó la selección de la versión de 2020 entre 2013, 2020 y 2025 y cortó antes de redactar. Diferencia esa reproducción de la nuestra, que comprueba también el texto recibido por el redactor. Sin reabrir #0104 ni #0105, mantén sus controles. #0089 sigue pendiente.
- `pjm search "F4-FECHAS"`, `evt_f34049eb0b7f40e8ae55` y `evt_b3273bea48ca42e58c7b`. Persisten P1 #0101 y #0102. La acción contigua al día puede tener fecha propia o introducir el inicio de un intervalo. P2 #0107 prolonga #0104, al sustituir solo el sustantivo del objeto interrogado dejan de buscarse consultas inequívocas. `rg -i 'F4-FECHASC|reprogramación de pagos|fecha_por_precisar' docs/` y los cuatro `pjm precheck`. El de `tests/pipeline/run.test.ts` avisa de veinte cambios en treinta días. Mantén su montaje y todas las garantías anteriores.
- Lee Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-153`, `docs/evidencia/2026-12-14-embudo-t66.md:28-40` (#0089, dos preguntas en doce réplicas), `20261211_T34-FECHA/ENCARGO.md:15-21` y `20261211_T39-FECHAS/ENCARGO.md:42-54` de los recibos, D7, D22, D27, D30 y D33 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md` y `trampas-encargos.md`. Ambos brazos futuros compartirán la revisión corregida. Sin modelos externos, red, API, datos servidos, secretos, `.env.local`, sello, medición ni gasto.
- Coordinación avanzó `fechas-consulta` de `972b509` a `e46a692` por avance rápido. No cambiaron las cuatro rutas, la batería ni las dependencias de raíz. `git diff --cached --binary` y `codex.diff` de C dan SHA-256 `ad87c01298e0a54f884ecaca6b61f0b08f705094e13e2acd1b47817a32403873`. `src/pipeline/plan.ts` da `132556d7671fe3c9cce749002c5731a12492c4a135b1e9aaedcdea2bd62cb81d`. Coordinación ya ha cotejado esos bytes en la nueva base. Coteja el acumulado antes de editar. Si difiere, informa del bloqueo sin reponer el parche ni editar el índice.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto sin `any`. Lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Primero deja rojas pruebas propias sobre C para los tres defectos. Mantén `validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null`. El fallo ocurre antes de la selección en `src/pipeline/run.ts:84-98,256-287,357-381`. Corrige el filtro en `src/pipeline/plan.ts`, sin tocar el orquestador, esquemas, prompts, fallback, `defaultPlan` ni la selección del artículo.
2. **Rediseña cómo se asigna la fecha.** En `plan.ts:84-149` sustituye la decisión por coincidencia de las dos expresiones completas por análisis de los componentes y de la función de la mención. Conserva el único detector de `:51-82`, las ocurrencias con posición, precisión y valor, los signos y el orden. Distingue apertura, antecedente, objeto antes del verbo, predicado, sujeto, complemento y corte. Determina primero las funciones posibles del día en el mensaje entero. Por ejemplo, devuelve internamente `'consulta' | 'hecho' | 'intervalo' | 'indeterminada'` y confluye en `null` salvo una única lectura de consulta que consuma toda la pregunta. Una regla amplia de respaldo no puede rescatar un análisis rechazado.
3. **Dos posiciones distintas.** En `:90-92,111-112,121-123`, «qué tipo de …» y «qué plazo de …» son objetos anteriores a un verbo de contenido. Reconoce el puesto nominal por sus límites entre la preposición y un predicado completo seguido de su sujeto. Admite un núcleo nominal simple no temporal en singular o plural, con letras Unicode y límite de longitud documentado. Aplica la misma regla con fecha inicial y final y las correspondientes formas plurales. No depende del nombre concreto. Mantén los objetos directos ya admitidos y las consultas de aplicación y estado. Comprueba que ni una segunda proposición ni un extremo de intervalo pueden ocupar ese puesto. Sustituir solo «permiso» por «licencia», «visado», «certificado» o «acreditación», y «recurso» por «apelación», «impugnación», «alegaciones», «prescripción» o «subsanación» conserva el resultado. Nombres de prueba, sin listas de materias en producción.
4. **Cierre con artículo.** En `:87-89,103-112,149` analiza por separado `Para <contexto>, ¿qué <objeto> <predicado> el artículo [de <acción> de <complemento>] a [fecha de] <día>?`. Exige una enumeración o exigencia de contenido con objeto expreso para la forma larga. Conserva el cierre simple y las estructuras de A–C. La cadena `-ción de …s` no acredita una rúbrica. Separa el análisis del posible comienzo de un intervalo de la clasificación del predicado nominal y de la fecha de corte. Decide con independencia del año concreto, lugar en la batería y modelo. Una acción con lectura competidora de hecho, traslado, vencimiento, saldo o valoración a fecha impide certificar el corte. Cuando no puedas identificar la función, pide precisión.
5. **#0102, intervalo.** Examina la relación completa `de … a [fecha de] <día>` aun cuando `de` encaje en un complemento nominal. Un deíctico temporal, adverbio de anterioridad, día de semana, mes, fecha o acontecimiento que abre un periodo impide usar el extremo final como día único. Cubre «de entonces», «de antes», «de lunes», «de miércoles», «de viernes», «de su publicación», «de su entrada en vigor», «de setiembre» y «de septiembre». No deduzcas un plural nominal de la última letra ni descartes todo plural o toda unidad de tiempo. Contrasta «de contratación de contratos» frente a «de contratación de entonces». Distingue un plural sin ancla que hace de objeto de una referencia temporal concreta. Conserva las construcciones de `periodos.sh` en las que «meses», «años» o «semanas» no fijan por sí solos un inicio.
6. **#0101, hecho.** Clasifica positivamente las construcciones nominales que admiten un corte de vigencia. Explicita en el código qué clases de predicados admites como rúbricas y qué papel desempeñan sus argumentos. Delimita por ejemplo la enumeración de requisitos de documentación o registro, con núcleos intercambiables y sin modificadores de hecho, frente al desplazamiento de una obligación o la determinación de un valor al día indicado. Un repertorio acotado de predicados por función debe estar justificado con contrastes independientes, sin emparejarlo con una lista de temas, sin deducirlo de los ejemplos de la batería y sin tratar todo verbo desconocido como seguro. Exige tanto la construcción como una función acreditable. Una lista creciente de vetos, un sufijo o la mera ausencia de modificadores no resuelven el problema.
7. Con «inscripción de licencias» y «renovación de autorizaciones» en el marco de requisitos conserva la consulta. Con «reprogramación de pagos», «anticipación de vencimientos», «determinación de saldos» o «postergación de pagos» la fecha puede pertenecer al hecho. En ese caso abstente incluso con «a fecha de», día idéntico en el historial o reloj coincidente. Si se añaden «concedidas», «firmadas», una subordinada, una referencia a la publicación o un segundo periodo, no elimines ese tramo para que encaje. Comprueba también un par donde se mantenga el objeto y cambie solo la acción y otro donde se mantenga la acción y cambie solo la función del último elemento. No elijas por el artículo que devolvería el buscador.
8. **Conserva T34/T39 y las garantías acumuladas.** Solo es contextual el año desnudo de `texto [refundido] aprobado en AAAA` o `ejercicio [fiscal|económico|contable] cerrado en AAAA` con consulta inequívoca en el mismo mensaje. Contexto solo o duda en cualquier turno de usuario da `null`. Acepta el marco inicial `En <mes y año>,` o `A [fecha de] <día>,` y el cierre con día de la única interrogación. Mantén las consultas de cuantía, identificador legal, contexto doble, mes repetido, regla, permiso y «fijaba». «Permite … aplazar el vencimiento» con corte inicial inequívoco difiere de fechar el aplazamiento al final. No admitas comparación, alternativa, segunda vigencia, pregunta referida o elipsis temporal, aun sin conjunción.
9. Excluye solo las ocurrencias contextuales acreditadas antes de deduplicar. No unas mensajes ni borres un año por valor. Con varias referencias distintas a su precisión, `null`. Con una, comprueba la propuesta contra ella, con cualquier día válido del mes o año si esa es la precisión. Sin fechas conserva hoy. Nunca uses la propuesta, reloj, reformulación del plan, historial del asistente ni reiteración del día para resolver una ambigüedad. Mantén identificadores legales fuera del detector, formatos, caja, NFC, blancos flexibles y límites Unicode. Una normalización por mensaje y coste lineal total explicado, sin reexaminar prefijos crecientes ni patrones de retroceso no acotado.
10. No introduzcas en producción frases, ids, fechas, títulos, rúbricas enteras, parejas de sustantivos, fragmentos específicos de la batería o ramas para pasar una sonda. Conserva todos los tests anteriores. Si dos expectativas resultan incompatibles para la misma función, documenta las preguntas mínimas, sus dos lecturas y el efecto observado, mantén la abstención prudente y deja constancia del bloqueo para coordinación. Nunca cambies el oráculo para resolverlo.

## Comprobación previa

Desde tu raíz asignada, lee y contrasta primero las huellas SHA-256. Ejecuta las órdenes en zsh por separado antes y después, sin detener la serie ante el primer rojo. No alteres los guiones ni dependas de ellos en los tests. Si cambia un fichero, informa del bloqueo de esa comprobación.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
shasum -a 256 "$d"/{contraste-105,contraste-b,contraste-c,contraste-funcion,contraste-relevo-c,cortes,inicial,matriz-b,matriz-c,neutral,periodos,rangos,sintagmas,sonda-fechas,sonda-pipeline,sonda-reglas}.sh
/bin/zsh -e "$d/contraste-105.sh"
/bin/zsh -e "$d/contraste-b.sh"
/bin/zsh -e "$d/contraste-c.sh"
/bin/zsh -e "$d/contraste-funcion.sh"
/bin/zsh -e "$d/contraste-relevo-c.sh"
/bin/zsh -e "$d/cortes.sh"
/bin/zsh -e "$d/inicial.sh"
/bin/zsh -e "$d/matriz-b.sh"
/bin/zsh -e "$d/matriz-c.sh"
/bin/zsh -e "$d/neutral.sh"
/bin/zsh -e "$d/periodos.sh"
/bin/zsh -e "$d/rangos.sh"
/bin/zsh -e "$d/sintagmas.sh"
/bin/zsh -e "$d/sonda-fechas.sh"
/bin/zsh -e "$d/sonda-pipeline.sh"
/bin/zsh -e "$d/sonda-reglas.sh"
```

- `contraste-105.sh` → `a01aec4e69aeeb848e27934a304d346c38c57b071b0db29e9aa5dde6b7191bb7`
- `contraste-b.sh` → `6870c962dea687634cce0c46bfae2227699ce882d96456be2c39b87b2697f5c0`
- `contraste-c.sh` → `7ef6d57633829c62421358f5cab3aed6db8794ff7f0d6d2a28e49383cfeffca7`
- `contraste-funcion.sh` → `4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f`
- `contraste-relevo-c.sh` → `e50f7375f480abf68f63b613dd379c05b841f3f86f6c794a2ffa8431dd67ba61`
- `cortes.sh` → `c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4`
- `inicial.sh` → `a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d`
- `matriz-b.sh` → `c17317b76d14851fa38963d2c49c7f8d2817508ba7c6ca1befbee358f2d5fbc5`
- `matriz-c.sh` → `349810a9cc180085ddc2e0789a75fd202ede133d487d010db1bd8107969c4af5`
- `neutral.sh` → `d7a6a1b83c03e7e74f9b4cb68e69704c7b0aa8f71b8ecf0693d04edbe0ad58de`
- `periodos.sh` → `0fe33371b0de81a030f841cce4fe19b896e0d457766e855a56e5b3f09dd2ad54`
- `rangos.sh` → `f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131`
- `sintagmas.sh` → `b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91`
- `sonda-fechas.sh` → `fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56`
- `sonda-pipeline.sh` → `174c211c7702fb6acf3981f34fb3832d53292fd1e4ad2314b1397e2754b6aad5`
- `sonda-reglas.sh` → `9ccd5aa18624b4d8c107b9497e9eea09b92b1c0402b3094df8efee63b2f41867`

- `periodos.sh` rc 1, 216 cruces, 34 búsquedas indebidas y 24 omisiones. `contraste-relevo-c.sh` rc 1, 80 cruces, 12 búsquedas indebidas y 16 omisiones. Con los dos relojes, tanto `a` como `a fecha de` pueden dar una búsqueda en vez de pedir precisión. `contraste-c.sh` rc 0, 856 cruces sin diferencias. Conserva cada denominador por separado.
- Los otros trece controles dan rc 0. Cortes 64, rangos 32, sintagmas 20, contraste-funcion 84, neutral 80, inicial 80, contraste-b 80, matriz-b 32 y matriz-c 100. En C también pasa `final-sinonimo`. Sonda-reglas da 14 por reloj, sonda-pipeline seis recorridos, sonda-fechas cero rojos y cero diferencias adicionales. Contraste-105 verifica cuatro relojes. Cotejé los guiones de reglas, pipeline y ambas matrices con los bloques literales de A:39-67,84-108, B:51-73 y C:51-81. Los SHA-256 de los encargos A, B y C son `576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9`, `6a97f39ab3b2214c68a065800c29aabf355ceb426c8200b643ba63c5541b290a` y `00744190a11cde223339c9ef903e6e21655564731b04b6ad3a9cb408f6a7dce5`.

Contraste propio ejecutado con tres versiones ficticias y el orquestador ordinario, sin transporte ni modelo real. Repite desde el mismo árbol.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {runQuestion} from './src/pipeline/run.ts'
import {PLANNER_SYSTEM,WRITER_SYSTEM} from './src/pipeline/prompts.ts'
import {hoyEnMadrid} from './src/server/deps.ts'
const dia='2024-06-30', anterior='2011-01-01', hoy=hoyEnMadrid()
const meta={source:'boe',id:'ficticia',titulo:'Prueba',rango:'Ley',ambito:'estatal',
 fechaVigencia:'2010-01-01',vigenciaAgotada:false,fechaDerogacion:null,anulada:false,
 fechaActualizacion:'2025-01-01',url:'https://example.invalid/',urlEli:null}
const versions=[2010,2020,2025].map(y=>({idNorma:'v'+y,fechaPublicacion:y+'-01-01',
 fechaVigencia:y+'-01-01',text:'El registro requiere el documento de la serie '+y+'.'}))
const bloque={source:'boe',normaId:meta.id,blockId:'a1',titulo:'Artículo 1. Registro',versions}
const base='Para un ejercicio cerrado en 2011, ¿qué requisitos exige el artículo de '
const preguntas=[
 [true,base+'inscripción de licencias a fecha de '+dia+'?'],
 [false,base+'inscripción de viernes a fecha de '+dia+'?'],
 [false,base+'postergación de pagos a '+dia+'?'],
 [false,base+'prorrogación de vencimientos a '+dia+'?'],
 [true,'A '+dia+', ¿qué tipo de acreditación exigía el texto aprobado en 2011?'],
 [true,'¿Qué plazo de subsanación establecía el texto aprobado en 2011 a '+dia+'?']
]
let n=0, indebidas=0, omitidas=0
for(const [ok,q] of preguntas)for(const refDate of [dia,anterior])for(const reloj of [refDate,hoy])
for(const history of [[],[{role:'user',content:dia}]]){
 const question=q.toUpperCase().normalize('NFD').replaceAll(' ','  ')
 let planes=0, busquedas=0, redacta=0, recibido=''
 const seleccion=[]
 const conn={source:'boe',async search(){busquedas++;return [meta]},
   async getMetadata(){return meta},async getFullText(){return [bloque]}}
 const llm={async complete({system,messages}){
   if(system===WRITER_SYSTEM){redacta++;recibido=messages[0].content;return ''}
   assert.equal(system,PLANNER_SYSTEM);planes++
   return JSON.stringify({standaloneQuestion:'Registro',ambito:'civil',refDate,normasCandidatas:[],
    searches:[{source:'boe',tituloWords:['registro'],textoPhrases:[]}],keyTerms:['registro']})
 }}
 const r=await runQuestion({question,history},{llm,connectors:[conn],today:()=>reloj,
   failedRatioThreshold:0.5,maxEvidence:8},e=>{if(e.type==='evidencia')seleccion.push([e.idNorma,e.fechaReferencia])})
 assert.equal(planes,1)
 const debe=ok&&refDate===dia
 if(busquedas){
   assert.deepEqual([busquedas,redacta],[1,1])
   const serie=refDate===dia?'v2020':'v2010'
   assert.deepEqual(seleccion,[[serie,refDate]])
   assert.deepEqual(versions.filter(v=>recibido.includes(v.text)).map(v=>v.idNorma),[serie])
   if(!debe)indebidas++
 }else{
   assert.deepEqual([r.reason,r.tried,seleccion,redacta],['fecha_por_precisar',[],[],0])
   if(debe)omitidas++
 }
 n++
}
console.log({n,indebidas,omitidas})
if(indebidas||omitidas)process.exitCode=1
JS
```

Rc 1 en C, `{ n: 48, indebidas: 12, omitidas: 8 }`. Seis preguntas, dos propuestas, dos relojes y dos historiales. Las doce búsquedas indebidas eligen `v2020` a fecha `2024-06-30` y envían solo el texto de esa versión al redactor sintético. Se pierden ocho consultas por el objeto anterior al verbo. Tras D exige rc 0, cero indebidas y omitidas, y la selección positiva comprobada con sus eventos.

Cruce acordado con coordinación a las 15:17 del 14/12, en `tmp_codex/mesa/registro.md` del principal. El primer complemento se usa como rúbrica de un procedimiento en el marco acotado de enumeración o exigencia documental de `neutral.sh`. En el segundo el saldo puede determinarse al día indicado. Distingue la posibilidad de datar el resultado aun cuando no se difiera un pago. Cambia también la pregunta que rodea a cada complemento.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx --input-type=module <<'JS'
import {validarFechaDelPlan as validar} from './src/pipeline/plan.ts'
import {hoyEnMadrid} from './src/server/deps.ts'
const dia='2024-09-11', contexto='2009-01-01', hoy=hoyEnMadrid()
for(const predicado of ['documentos enumeraba','requisitos exige'])
for(const [accion,ok] of [['liquidación de impuestos',true],['determinación de saldos',false]]){
 let n=0,aceptadas=0,errores=0
 for(const corte of ['a','a fecha de'])for(const propuesta of [dia,contexto])
 for(const reloj of [propuesta,hoy])for(const historia of [[],[dia]]){
  const q='Para un ejercicio cerrado en 2009, ¿qué '+predicado+' el artículo de '+accion+' '+corte+' 11 de septiembre de 2024?'
  const r=validar(propuesta,reloj,[q,...historia])
  if(r)aceptadas++
  if(r!==(ok&&propuesta===dia?dia:null))errores++
  n++
 }
 console.log(predicado,accion,{n,aceptadas,errores})
 if(errores)process.exitCode=1
}
JS
```

Rc 1 en C, cuatro grupos de 16. Cada grupo admite ocho. En los dos grupos de determinación de saldos las ocho admisiones son indebidas. Tras D exige rc 0 y cero errores por grupo. No generalices a un hecho fechado, una deuda pendiente, un aplazamiento o una ventana de liquidación. Si concurre esa lectura, prevalece pedir precisión.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`
- `tests/pipeline/run.test.ts`
- `tests/eval/bateria.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/pipeline/plan.test.ts:124-156,291-354,392-409,440-451,472-551` para `src/pipeline/plan.ts`. Conserva los pares y propiedades de C. Añade pruebas de #0101, #0102 y #0107. Usa fast-check con semilla publicada. Separa generadores de referencia, interrogación, acción, núcleo complementario, objeto previo al verbo y extremos temporales. Calcula el resultado esperado desde la construcción de cada familia, sin consultar el analizador ni copiar su patrón. Comprueba pares con la misma morfología, con cada núcleo sustituido por separado y con los dos a la vez. Aporta ejemplos de cada función fuera de las sondas y de los ejemplos literales del encargo, incluidas acciones no clasificables y un nuevo verbo de desplazamiento nominalizado.
- Contrasta las posiciones inicial y final, `a` y `a fecha de`, año incidental igual o distinto, contexto repetido, caja, NFD, espacios duros y formatos numéricos y literales. Incorpora colisiones con días de semana en singular terminados en vocal y «s», deícticos y fechas de hechos con complemento plural aparentemente válido. Exige rechazo de oraciones incompletas, falsos prefijos, dos preguntas, subordinadas y periodos en ambos órdenes. Prueba entradas largas. No borres los casos #0103–0105 ni recortes las semillas o el número de ejemplos.
- `tests/pipeline/run.test.ts:308-403`. Amplía `setup` con conector vacío y control sintético de versiones distintas antes, en y después del día, sin activar el ensayo. Para plan válido, una sola llamada al planificador. Cuando deba precisar, exige `fecha_por_precisar`, `tried: []`, sin búsqueda, lectura de norma, evento de evidencia, verificación ni redacción. Si la fecha es inequívoca y la propuesta correcta, una búsqueda y `sin_evidencia` en el vacío, y con el artículo comprueba `blockId, idNorma, fechaVigencia, fechaReferencia` y el texto efectivo elegido en la entrada al redactor. Usa textos diferenciables entre versiones en el test. Incluye la frontera exacta del cambio de versión. Cruza reloj de propuesta y Madrid, propuesta del día y del año incidental, historial sin fecha, repetición, conflicto y turno de asistente. Ningún efecto de una reformulación fechada por el plan. Contrasta los dos P1 y el P2 en este recorrido.
- `tests/eval/bateria.test.ts:27-78`. Conserva el oráculo independiente de las 105 preguntas de v1.1 con los cinco canarios incluidos. SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`. Con reloj de evaluación, cada fecha de referencia. Con Madrid, `1991-04-25` y `2065-01-02`, las líneas 1, 71, 81–86, 88 y 90–105 mantienen su referencia y las otras 80 toman el reloj. Las líneas 97 y 100 conservan `2012-02-01` y `2017-03-02`. Prueba aparte en memoria, fuera del denominador, que al alterar la función del cierre de la línea 100 para crear un intervalo o un hecho se exige precisión incluso con su fecha correcta. Mantén controles positivos por sustitución de voces de ambas preguntas. Sin cambios en archivos de casos, sellos, canarios, prerregistro, evaluador, juez o herramientas. Ningún test depende de Git, de otros recibos o de la mesa.
- Desde tu raíz, sin instalaciones, hasta cinco minutos por orden. Para propiedades pesadas usa `{ timeout: 35_000 }`. Primera orden sin BD, el resto solo con Postgres Docker local y la temporal propia `verif_*`. El verificador general limpia el entorno Git, atribuye la prueba sin Git a las focales.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

- Conserva cada `reports/mutation/mutation.json` por intento y tramo en `tmp_codex/salidas/`. Si no cabe, aplica `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/pipeline/plan.ts:${desde}-${hasta}"` por funciones completas, desde línea 1 hasta `awk 'END { print NR }' src/pipeline/plan.ts` inclusive, sin huecos ni solapes. Coteja bytes finales, ruta y claves únicas por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sobre esos bytes. Si faltan tramos, no cabe una función o no hay mutantes puntuables, anota el bloqueo.
- Si hay tramos, coteja además el multiconjunto exacto contra la instrumentación estática completa de los mismos bytes con el `Instrumenter` instalado y la misma configuración. Un corte entre funciones no puede eliminar un bloque superior. El inventario no aporta puntuación. No reutilices informes de C ni los de una orden interrumpida. Repite sobre el conjunto final de código y pruebas. Registra los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`, los agotados y la tasa `100 × Killed / (Killed + Survived + NoCoverage)`, también con `Timeout` y `RuntimeError` solo en el denominador. Distingue ambas tasas de la cifra automática de Stryker. Ningún agotado se considera eliminado, como en `RESULTADO.md:91` de C y `trampas-encargos.md:45-47`.

- Para interpretar los resultados propios contrasta `REVISION.md:77-92` de C. Coordinación informó 2.222 correctas y una omisión por plataforma frente a 2.219 correctas y cuatro omitidas de la entrega. Con las mismas 299 claves de mutación hubo nueve y once agotados, respectivamente. Distingue los resultados de D y revisa sus supervivientes de parseo, de las capturas y del límite del año por ubicación y sustitución. No traslades esas cifras.

## Aceptación

- Rojos previos y controles reproducidos sobre C. Después, rc 0 y cero discrepancias de los dieciséis guiones y de los dos bloques propios. Informa cada resultado por separado. Sin falsas búsquedas de intervalos o hechos, sin omitir las consultas inequívocas por la materia, sin selección de artículo ante ambigüedad y sin degradar #0089 ni los controles de A–C. `neutral.sh` con literal ausente.
- Pruebas focales, pipeline y evaluación, verificación general y ≥ 85 % de mutación sin acreditar los agotados sobre `src/pipeline/plan.ts` completa. En `tmp_codex/RESULTADO.md` deja Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rojos y verdes, huellas, versiones ficticias, rc, tiempos, omitidas, supervivientes, saneamiento de bases y esquemas propios, familias admitidas, límites y coste del reconocimiento. Sin inferencias de cobertura o exactitud jurídica a partir de sondas.

## Dudas para el coordinador

- Coordinación repetirá por separado contrastes de predicados y objetos fuera de las sondas. En C hubo 24 búsquedas indebidas y 20 omisiones entre 112 cruces adicionales. No añadas diccionarios de respuestas. Ante cualquier incompatibilidad documentada entre las expectativas y una interpretación prudente, mantener la abstención hasta resolverla.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
