# F4-HECHOSC · 14/12/2026 · base 97191e6

## Skills usadas

- superpowers:test-driven-development para reproducir los ocho pares en la llamada real a V antes del cambio, comprobar el rojo y ajustar el transporte tras la prueba de artículo.
- superpowers:verification-before-completion para repetir las pruebas, comprobar los códigos y contrastar los 136 oráculos.
- Revisé la aplicabilidad de las skills del repo. Preparación e integración son del coordinador. Para Codex, cierre-de-sesion remite a este recibo.

## Bloqueado

**El diagnóstico integrado sigue rojo.** Los 10 fallos finales corresponden a tests/eval/diagnostico-hechos.test.ts. En eval/diagnostico-hechos.ts:199-211 el observador exige un único mensaje idéntico a writerUserMessage(guion.autonoma, evidencia, id) tanto en V como en R. Además lee la reformulación de la última línea de V. En tests/eval/diagnostico-hechos.test.ts:116-125 se exige de nuevo ese sufijo en ambas llamadas. Para «aporta» e «inventa» esa igualdad obliga a omitir la diferencia que pide HECHOSC. Los dos archivos están fuera de la lista permitida y permanecen intactos. No hay excepción para el doble en producción.

El ensayo adicional en memoria confirma los 136 resultados previstos y los 68 recorridos de chat con las comprobaciones SSE originales. No convierte en verde la suite integrada. Falta adaptar las dos comprobaciones a la entrada de V y observar la reformulación en la devolución efectiva de P. Se conserva el cotejo actual de R.

## Cambiado

- src/pipeline/run.ts comparte los seis últimos turnos recortados a 2000 caracteres con P, filtra los del usuario en orden y pasa a V la pregunta original. Las fechas conservan los turnos sin recortar dentro de esa ventana.
- src/pipeline/verificador.ts serializa pregunta, turnoUsuario y pasaje con XMLBuilder de fast-xml-parser ya instalado. Mantiene referencia, metadatos y texto íntegro entre comillas angulares. Aclara el formato de datos en la instrucción y conserva las reglas de decisión.
- tests/pipeline/run.test.ts añade los ocho pares con ambos limitadores, las repreguntas, los límites, el pasaje del caso, el control general, la suplantación y los cortes antes de R. Distingue la pregunta de V y la de R.
- tests/pipeline/verificador.test.ts coteja campos, orden y caracteres escapados en las tres fuentes mediante un lector XML.
- tmp_codex/RESULTADO.md registra resultados, bloqueo y reproducción.

## Encontrado

La sonda previa encontró 136 filas y 8/8 pares con originales distintos, expectativas opuestas y peticiones iguales salvo el ID. El rojo de regresión reprodujo esa igualdad en los ocho pares. En verde los pares comparten pasajes y reformulación, difieren en la pregunta original y producen respuesta frente a sin_evidencia. La salida inválida produce llm_no_disponible. Ningún rechazo llega a R. El historial se filtra después de aplicar la ventana. Las etiquetas incrustadas quedan como texto.

Primero probé JSON. Escapaba los saltos de línea y rompía la comprobación de texto íntegro de tests/eval/articulo.db.test.ts:134. El XML conserva los saltos, escapa los delimitadores y dejó ese control verde. Los limitadores eval/chat usan contadores locales. La simulación solo acredita transporte y decisiones programadas. Sin servicios externos, batería, modelo real ni juez adicional. El diagnóstico sintético existente conserva sus controles locales. No se modificaron recuperación, I, R, rutas, SSE ni almacenamiento. Quedan pendientes de estimación, presupuesto y autorización del propietario la medición pareada de abstenciones indebidas, cobertura y afirmaciones sin fundamento, con lo peor de tres.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/*.txt. Tiempos de pared cuando están disponibles. Las consultas y ediciones breves se agrupan por herramienta.

- rc 0 · mkdir -p tmp_codex/salidas, pwd, git status --short, git log -1 --oneline, git rev-parse --short HEAD, git merge-base --is-ancestor 7b5215e HEAD. Lectura local con wc, grep, rg, sed, head, tail, find y cat de AGENTS.md, docs/README.md, las dos respuestas de mesa, skills, guía Vitest de Next, sonda, código, pruebas y envoltorios. La búsqueda inicial con ls de la guía dio 1 y head -0 dio 1. find localizó app/guides/testing/vitest.md. Ediciones con python3 y apply_patch y comprobación de XMLBuilder con node, rc 0.
- rc 0 · export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent. test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local. Sin lectura de secretos ni instalaciones.
- rc 0 · shasum -a 256 "$sonda" con sonda=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/sonda-pares.sh. SHA-256 1dce1ffaba492bd9af1d8a3dc72ccae71345d7c562dad4cc5c0722fd60df0d7a.
- timeout -k 8 280 /bin/zsh -e "$sonda" · previa rc 0, menos de 1 s, 136 filas y 8 iguales. Post rc 1, 0,425 s, Ensayo sintético incompleto por el observador anterior.
- Orden A · timeout -k 8 280 env DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/diagnostico-hechos.test.ts
- Orden B · timeout -k 8 280 env DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts
- Orden C · timeout -k 8 280 pnpm verificar --sin-mutantes. Postgres temporal del envoltorio en Docker local 127.0.0.1:5433. Sin Stryker.
- A · rojo rc 1 por EPERM de la cola desde el subproceso de context-mode. Repetí desde la shell con la misma cola, redirigiendo las salidas para resumirlas con context-mode. rojo2 rc 1 en 2,658 s y rojo3 rc 1 en 2,424 s por fixture sin selección. A con -t 'V distingue aporta de inventa en eval, depósito, Inés' rc 1 en 1,781 s. Corregí selección y términos sintéticos. rojo4 rc 1 en 2,445 s por formato previo. **rojo5 rc 1 en 2,458 s, 17 fallos y 189 pases**, ocho igualdades indebidas tras normalizar solo ID.
- A · verde1 rc 1 en 1,900 s, 195 pases y 11 fallos. Actualicé la expectativa antigua de V en run.test.ts y conservé la de R.
- C · verificar1 rc 1 en 45,123 s, 1986 pases, 4 omitidos y 11 fallos, incluido artículo con JSON. Contraste provisional en memoria con node -r tsx/cjs rc 0, 136 oráculos.
- B · rojoXML rc 1 en 1,851 s, 19 fallos y 155 pases. verdeXML rc 0 en 1,794 s, 174 pases.
- C final · rc 1 en 43,252 s. tsc --noEmit y eslint --max-warnings 0 rc 0. Cobertura rc 1, 86 archivos verdes de 87, 1988 pases, 4 omitidos y 10 fallos del diagnóstico.
- A final · rc 1 en 1,933 s, 197 pases y 10 fallos del diagnóstico. B final · rc 0 en 1,698 s, **174/174**, incluidos los 8 pares.
- timeout -k 8 280 pnpm duplicados · rc 0 en 0,671 s, 2 clones, 0,12 % de líneas.
- Contraste XML en memoria reproducible debajo · rc 0 en 0,408 s, 136/136 oráculos, 68 chat, 68 eval y 8/8 pares diferenciados con los mismos pasajes. SHA-256 de la fuente temporal 17612bbd79cc91bacfcc71dacc020f988d76c01388bebc52bee673f0590b297b.
- git diff --stat con GIT_DIR aún inválido dio 129. unset GIT_DIR, git diff --stat, git diff --check, git diff --cached --check y git status --short rc 0. Cuatro archivos versionados modificados, índice vacío. git diff | shasum -a 256 rc 0, 1502b56dd52ced77891032997bc7d83e2f47cbdeeb56bc525ef34f3ed34c965a. Sin commit.
- shasum -a 256 de los registros rc 0. rojo5.txt 96914add538df5afb265e11afe90d27ef3187f0ac6cc87c8186e096ae37f75fe, pipeline.txt 17980fa6390a3f7215d38730f3317051a84734d7e38cad9c1387fa2f4839d48c, final.txt 8675ba4eae928abd86ec2c85e62bf11eaa8d90f4c12d87e6693797761b6f204d, verificar.txt 0f158b79736ee87c773188ec251e8888af129f9ac50b5f4af28a7bbf80651e64.

### Contraste auxiliar en memoria

Solo cambia el lector de V y el origen de la observación de la reformulación en una copia en memoria. Compara todas las filas con el oráculo del test sin editar el diagnóstico ni sus pruebas.

```sh
d=tmp_codex/salidas
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
export GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 NODE_DISABLE_COMPILE_CACHE=1 NODE_ENV=test
inicio=$(node -p Date.now\(\)); timeout -k 8 280 node -r tsx/cjs > "$d/contrasteXML.txt" 2>&1 <<'JS'
const fs=require('node:fs'), ts=require('typescript'), assert=require('node:assert/strict')
global.fetch=()=>{throw Error('Sin red')}
const f=require.resolve('./eval/diagnostico-hechos.ts')
const original=fs.readFileSync(f,'utf8')
const test=fs.readFileSync('./tests/eval/diagnostico-hechos.test.ts','utf8')
const esperado=Function(ts.transpile(test.slice(test.indexOf('const perfiles ='),test.indexOf('beforeEach(() =>')),{target:9})+'\nreturn esperado')()
global.pares=[]
let s=original.replace('function observar({ guion','function observar({ clave, guion')
.replace('const redaccion: Redaccion = {};','const redaccion: Redaccion = {}; let plan;')
.replace("registro.traza += 'P';","plan=JSON.parse(salida).standaloneQuestion; registro.traza += 'P';")
.replace('const id = contenido.match','if (p.system === WRITER_SYSTEM) { const id = contenido.match')
.replace('if (p.system === WRITER_SYSTEM) {\n          registro','registro')
.replace("const pregunta = contenido.split('\\n').at(-1);", [
"const datos=new (require('fast-xml-parser').XMLParser)({trimValues:false,parseTagValue:false,isArray:n=>n==='pasaje'}).parse(contenido).consulta;",
"assert.deepEqual(datos,{pregunta:caso.pregunta,pasaje:evidencia.map(({ref,norma,block,version})=>({ref,norma:norma.titulo,articulo:block.titulo,vigenteDesde:version.fechaVigencia,url:norma.url,texto:'«'+version.text+'»'}))});",
"if(['aporta','inventa'].includes(clave.perfil))global.pares.push({clave,datos,espera:caso.respuesta_oro.abstencion_esperada});",
"const pregunta=plan;"
].join('\n'))
const m=new module.constructor(f,module)
m.filename=f;m.paths=module.paths
m._compile(ts.transpile(s,{target:9,module:1,esModuleInterop:true}),f)
m.exports.diagnosticarHechosSinteticos().then(filas=>{
assert.deepEqual(filas,esperado)
let n=0
for(const x of pares.filter(p=>p.clave.perfil==='aporta')){
const y=pares.find(p=>p.clave.perfil==='inventa'&&['tema','nombre','canal'].every(k=>p.clave[k]===x.clave[k]))
assert.notEqual(x.datos.pregunta,y.datos.pregunta);assert.notEqual(x.espera,y.espera);assert.deepEqual(x.datos.pasaje,y.datos.pasaje);n++
}
assert.equal(n,8)
console.log({oraculos:filas.length,chat:filas.filter(f=>f.canal==='chat').length,paresDiferenciados:n,huellaFuente:require('crypto').createHash('sha256').update(s).digest('hex')})
})
JS
echo rc=$? ms=$(($(node -p Date.now\(\))-inicio)); head -8 "$d/contrasteXML.txt" | cut -c1-150
```

Siguiente paso: ampliar el alcance a eval/diagnostico-hechos.ts y tests/eval/diagnostico-hechos.test.ts para actualizar el observador y repetir la verificación integrada.
