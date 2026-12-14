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

# F4-PALANCASEC · Observar el uso que se liquida sin cambiar el gasto ni el resultado

Complejidad: muy alta (dos devoluciones, contabilidad en el proveedor y transparencia de los reintentos asíncronos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, claude-api, superpowers:verification-before-completion

## Antecedentes

Coordinación trasladó el acumulado sin cambios al nuevo worktree gasto-replicas-ec en c807b5d. Trabaja solo en el nuevo árbol. Las bases antiguas identifican el origen del parche. Autorizadas las ocho rutas, incluido el punto de observación del proveedor y su prueba. Conserva tarifas, reserva y liquidación. Context-mode obligatorio para salidas de más de 20 líneas, imprime solo conclusiones.

- Reparación prioritaria de E y EB sobre el acumulado de `gasto-replicas`. En el principal `/Users/fonsi/Documents/n8nJuridico/` lee `docs/encargos/RECIBOS/20261214_F4-PALANCASE/ENCARGO.md:14-26,91-114`, `REVISION.md:15-56` de E y los tres documentos de `docs/encargos/RECIBOS/20261214_F4-PALANCASEB/`, en especial `ENCARGO.md:15-23,99-126`, `RESULTADO.md:35-59` y `REVISION.md`. Rigen también `tmp_codex/mesa/respuestas/20261214-160919-F4-PALANCASEB.md` y las instrucciones de coordinación del registro a las 16:00:30 y 16:12:17 del 14/12. D32 y coordinación NO. Devuelto por un P2 de observación que cambia tanto el consumo como su atribución y un P3 del limitador incluso sin observación. El acumulado terminó con salida 143 y sin cerrar la mutación de `run` ni `cli`. Coteja la revisión escrita de EB antes de empezar.
- Base `942700b`, SHA-256 de `git diff --cached --binary` y `codex.diff` de EB `823cf83cb1627f105120c0af58fbeb94084df6918add10b3aa3307803c8f757b`. Coteja el acumulado antes de editar. Las seis huellas finales están en el recibo de EB. En esa base `src/llm/anthropic.ts` da `9deb68368de8d59ce9f12f04187135a669308c280bb92a4d53c7f26cb47c3833` y `tests/llm/provider.test.ts` da `0090af3affff03714a73e1a7e58b382c4d5629b4694d854f1bc95e239df882c2`. Si coordinación avanza la base, coteja también los bytes. Informa de divergencias y conserva el índice intacto. Referencias de código al acumulado de EB.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md`, apartado F4-PALANCAS (líneas 148-154 en `9d8c889` del principal). D3, D7, D9, D12, D22, D24, D27, D30, D32 y D33 en `docs/DECISIONES.md`. Lee `docs/evidencia/2026-12-14-palancas-costes.md:145-154`, `docs/conocimiento/paginas/metodo-evaluacion.md`, `plataforma-claude.md:16-33` y `trampas-encargos.md:37-48`. Una lectura positiva infundada permitiría continuar la medición. La entrada ordinaria excluye caché. Sin `pnpm eval`, red externa, API real, BOE, clientes reales, medición, cambios de juez, sello o prerregistro. Gasto 0 €.
- `rg -i 'F4-PALANCASE|lecturaRedactorSonnet' docs/`, `pjm search "F4-PALANCASEB"` (evt_0eafae1ecc6148f2bf36 y evt_80c8467c91ea4f4c87dc), #0106, `pjm search "llm_spend"` (evt_f4fab0eff04d4955a18b) y los ocho `pjm precheck`. Cambios frecuentes de `eval/run.ts`, `eval/cli.ts` y `tests/eval/run.test.ts`. #0009 se trata aparte. Todos los desvíos siguientes proceden de interfaces sintéticas. No tenemos evidencia de que los clientes reales cambien así.
- Aplica la indicación de coordinación de las 16:00:30. Antes de toda prueba o verificación del worktree asignado exporta `GITHUB_ACTIONS=false N8N_LIVE=0`. Comprueba con `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` que no hay fichero ni enlace en ninguna de las dos ubicaciones. Si falla, detén las pruebas e informa sin abrir, retirar, crear ni enlazar entornos. No cargues ni muestres credenciales. Mantén la guarda de destino de `herramientas/lib/postgres.mjs:10-15,31-41`.
- Ni el ejecutor ni las nuevas pruebas, módulos o auxiliares pueden abrir o usar otras baterías, contradicciones, informes históricos o material ciego. Trabaja solo con las síntesis locales y los recuentos publicados en la documentación citada. Mantén intactas las regresiones automáticas preexistentes. Solo ellas, también al mutar, conservan sus lecturas internas normales de fixtures históricos. De ellas utiliza únicamente códigos, rutas y agregados. Si fallan con datos de casos protegidos, no inspecciones mensajes ni extraigas casos. Informa del bloqueo.

## Lo que hay que hacer

1. Crea y actualiza `tmp_codex/RESULTADO.md` desde el inicio. EB acabó con 143 e informe parcial. Haz TDD en TypeScript estricto sin `any`. Reproduce los rojos y los cuatro verdes antes de editar. Mantén todo el contrato E y EB de informes, aislamiento, clasificación, callbacks, cobros y CLI. Tras dos devoluciones cambia el diseño de observación. Tomar fotos de una respuesta antes o después del cálculo no acredita los valores consumidos. Dos usos distintos pueden producir la misma fila, hasta el último microeuro.
2. En `src/llm/anthropic.ts:104-113,138-146,188-196` toma los cuatro primitivos en **las mismas lecturas** de `charge` que determinan el cargo. Conserva el orden de evaluación de argumentos, umbral, precios y campos. Distingue el valor bruto de caché del cero de `?? 0` que ya usa el cálculo. No leas de nuevo `usage` ni sus contadores. Une la proyección a su fila por identidad antes de `settle`. Mantén la forma y los bytes de la fila. Sin añadir columnas, claves, símbolos, metadatos de SDK ni inferencias por precio, delta, tamaño o saldo. No cambies fórmulas, redondeo, cargos de advisor, estimación, rutas beta, bloqueos del libro ni política de reintentos.
3. Limita la intervención en el proveedor a observación opcional, síncrona y aislada. Por ejemplo, asociación privada débil por identidad, restringida a la operación observada, con copia separada de contadores ya validados y señales cerradas de concordancia. En `eval/gasto.ts:95-148,215-243,283-336` concilia la proyección del mismo intento con la única fila y el único abono confirmado. Ningún consumidor de la proyección puede modificar la fila, decidir la operación o sustituir su resultado. No retengas la respuesta, error, petición, primitivos libres ni referencias a objetos de terceros en el registro. Sin `eval` importado desde `src`, sin importar el SDK desde `eval/gasto.ts`, sin identificadores o mensajes del proveedor en el informe. Fallo interno del observador, proyección ajena, perdida, repetida, tardía o sin vínculo inequívoco deja la lectura indeterminada, sin afectar a la ejecución ni inventar cargos. Aísla instancias y réplicas concurrentes, sin contador global del último uso.
4. Preserva el flujo nativo en `src/llm/anthropic.ts:49-64,86-98,156-199` y `eval/gasto.ts:266-337`. Toma las señales de éxito, error y fin en las continuaciones que ya existen. No añadas un turno a reserva, envío, liberación, liquidación ni retorno. La observación no debe anticipar la ejecución tampoco. Delega una sola vez, mismo receptor, argumentos, orden, referencias, excepciones síncronas y rechazos. `cliente(...).messages.create` devuelve exactamente la promesa o thenable original sin consumirla, envolverla, inspeccionar `then` ni añadir `.then`, `.catch` o `await`. `node_modules/@anthropic-ai/sdk/core/api-promise.mjs:17-33,84-90,143-150` devuelve una promesa especializada con análisis diferido. Delega `beta` solo si se pide. Mantén la integridad del libro compartido entre los dos modelos y la detección de callbacks fuera de la liquidación real. No reemplaces ni interceptes métodos en objetos ajenos. El observador maneja exclusivamente una proyección de los cuatro primitivos y las señales cerradas imprescindibles. Mantén en el proveedor solo los puntos mínimos de observación junto a la operación real.
5. Contrasta el sistema y el modelo **en cada emisión** antes de delegar conforme a EB, también tras 429. Contrasta `model` de la respuesta si existe, estado HTTP y campos opcionales sin ejecutar accesores ni trampas de proxies. En valores ajenos detecta primero `util.types.isProxy` y usa descriptores de datos propios sin invocar conversiones ni `in` sobre proxies. No normalices, copies, congeles ni guardes la respuesta. Mide solo enteros seguros no negativos. Ausente, nulo o inválido queda `null` e invalida la lectura, respetando los cargos verificables de E. Nunca acredites con un accesor o acceso inseguro, ni aunque devuelva una constante. Conserva la distinción entre ausencia permitida de modelo, discordancia, transporte sin estado, estado no verificable y respuesta satisfactoria. Un fallo sin `status` ordinario sigue como en EB. Un accesor de `status` deja `http429: null` e incidencia cerrada. La política del proveedor sigue haciendo exactamente sus lecturas legítimas. Mantén el código fijo `observacion` ante fallo de observación y la lista cerrada de EB.
6. `eval/run.ts:145-162` añade una lectura de `system` incluso sin instrumentación. Compara con `git show 942700b:eval/run.ts`. Usa para clasificar el valor de la **primera lectura ya necesaria** para `MAX_TOKENS`. Respeta las otras lecturas de la base, cota, `soloBusqueda`, contador, espera, delegación y `comprobarSalida`. Conserva el camino original de la base sin observación y equipara el observado en efectos y tiempos relativos. Una discrepancia de etapa invalida la atribución, jamás altera la petición. Mantén `eval/cli.ts:44-77,96-104` como en EB si ya cumple.
7. Conserva la clave de cuatro ordinales, los importes exactos, el desfase firmado y las consultas independientes. No mezcles la contabilidad de consumo con la de notificaciones. Una fila suelta de un doble sin paso por `charge` no acredita caché. Lleva los controles positivos manuales al recorrido del proveedor real en memoria, también los que comprueban otros contratos con una fila artificial. Para probar en aislamiento una discordancia, parte de un control atribuible e introduce una sola variación. No añadas un atajo público para fabricar el testigo. Documenta en el resultado qué pruebas migraste y cómo mantienen sus aserciones.

## Comprobación previa

Desde la raíz asignada en entorno aislado. Lee los cinco guiones locales, coteja estos SHA-256 en orden y ejecuta cada orden por separado antes y después. Ante diferencias en un guion informa del bloqueo sin usarlo. No los edites ni los importes desde Vitest. Las cinco sondas que ahora dan 1 y las cuatro que dan 0 han de acabar con rc 0 y los efectos indicados. Comprueba las aserciones en tests además del rc.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica
shasum -a 256 "$d/control-lecturas.sh" "$d/etapa.sh" "$d/429.sh" "$d/sonda.sh" "$d/previa-eb-reversion.sh"
/bin/zsh -e "$d/control-lecturas.sh"
/bin/zsh -e "$d/etapa.sh"
/bin/zsh -e "$d/429.sh"
/bin/zsh -e "$d/sonda.sh"
/bin/zsh -e "$d/previa-eb-reversion.sh"
```

- `control-lecturas.sh`, `391aaef4ec6664e7967f1a99bcbdca7dbcaebc077bb5f3d00a12efb33b298482`. Rc 1. `fijo` 4 µ€, positiva 10. `variable` pasa de una lectura y 4 µ€ a dos y 3 µ€, completa positiva 10. `falla` pasa de éxito y 4 µ€ a error sin liquidar. Con datos planos y dos microtareas publica 10 al pagar por 0. Con tres también cambia de 4 a 3 µ€. `sin observación 2 0 error`. Tras el arreglo conserva 4 µ€ y éxito con una sola lectura en ambos accesores, incompleta e indeterminada. En planos debe conservar el coste del control y jamás atribuir otro consumo. En la base comprobé `base 4 1 OK` con el mismo getter y `git show 942700b:eval/run.ts` transpilado en memoria. Exige cuatro accesos, una delegación y `OK` también en el test sin observar.
- `etapa.sh`, `b23bd600b90e9c638739383e77edced1507cb519ef7db57d6f0eef5f7b509142`. Rc 0. Estable 4000, 4 µ€ y positiva. Cambios del llamador y contador emiten plan 2000, sin atribución y 4 µ€. Incidencia reducida a `observacion`. Clave duplicada conserva dos filas de 4 µ€ y `contexto`. Las cuatro anomalías, incompletas e indeterminadas.
- `429.sh`, `3ed903ff718fdb23e1c8f6b4560b4e97bc402368fe87eeba0455a12b3517ae2c`. Rc 0. Visitas 429, 200, 500, 200. Cuatro reservas, dos liberaciones, dos cargos de 3 µ€ y `[true,false,false,false]`.
- `sonda.sh`, `f7278244b1c4731a7d1bb8e0de7a633702d510488f1a7bf24da3c0ed5ab627ab`. Rc 0. Lecturas 512, 0, 0, ausente y nula. Cinco cargos de 55, 55, 3, 3 y 3 µ€, dos proyecciones distintas en libro.
- `previa-eb-reversion.sh`, `6a753f854d2f6e2b327e0eda2239855a0dd613f54ec8b121669c3c2d27019af5`. Rc 0. Tras 429, estable redactor/redactor 4 µ€, desfase 0, positiva. Revertido redactor/plan 4 µ€, desfase 4, sin atribución, indeterminada aunque la petición vuelva al valor inicial.

### Mismo cargo con consumos distintos

Rc 1. El doble de umbral apunta el uso en el cálculo y lo restaura antes de liquidar. Para 2 microtareas ambos proveedores usan `[0,2]` y EB publica `[25,0]` completa y positiva. Para 3 el proveedor sin observar usa `[25,0]` y el observado `[0,2]`, que publica como `[25,0]`. Misma fila y 6 µ€ en todos. Los datos planos válidos deben dar los primitivos consumidos, sin alterar los del control. El uso incierto nunca da lectura positiva.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {createPgSpendStore} from './src/llm/budget.ts'
import {limitarModeloEval} from './eval/run.ts'
import {crearObservacionGasto} from './eval/gasto.ts'
import {WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const model='claude-sonnet-5-5'
const j=JSON.stringify
async function medir(observar,n,read,write){
 let cargos=[],reservas=0,total=0n,usados,pagados=0
 const obs=observar?crearObservacionGasto():undefined
 const usage={input_tokens:2,output_tokens:1,cache_read_input_tokens:25,cache_creation_input_tokens:0}
 const cliente={messages:{async create(){
   const cambiar=m=>{if(m>0)queueMicrotask(()=>cambiar(m-1))
    else{usage.cache_read_input_tokens=read;usage.cache_creation_input_tokens=write}}
   cambiar(n)
   return {model,content:[],stop_reason:'end_turn',usage}
 }}}
 const pool={connect:async()=>({release(){},query:async sql=>({rows:sql.includes('RETURNING id')?[{id:String(++reservas)}]:[]})}),
  query:async(sql,[,json])=>{pagados++;cargos.push(...JSON.parse(json));return {rows:JSON.parse(json)}}}
 const libro=createPgSpendStore(pool,x=>{total+=x;obs?.registrarCobro(x)})
 const prices={input:1,output:1,cacheRead:.1,cacheWrite:1.25}
 const longPricing={get threshold(){
  if(reservas>0){
   usados=[usage.cache_read_input_tokens,usage.cache_creation_input_tokens]
   usage.cache_read_input_tokens=25
   usage.cache_creation_input_tokens=0
  }
  return 200000
 },prices}
 const p=createAnthropicProvider(obs?.cliente(cliente)??cliente,obs?.libro(libro)??libro,
  {model,budget:10,prices,longPricing})
 const llm=limitarModeloEval(p,model,async()=>0,undefined,obs)
 obs?.iniciarReplica(1)
 const f=()=>llm.complete({system:WRITER_SYSTEM,messages:[],maxTokens:4000})
 const salida=await(obs?obs.intento(1,1,f):f())
 const vista=obs?.cerrarReplica(total)
 const c=vista?.cargos[0]
 const observado=[c?.cache_read_input_tokens,c?.cache_creation_input_tokens]
 return {proveedor:[reservas,pagados,salida,String(total),cargos],usados,observado,
  completo:vista?.completo,lectura:vista?.lecturaRedactorSonnet}
}
let fallos=0,mismo=0
for(const n of [0,1,2,3,4]){
 const a=await medir(false,n,0,2),b=await medir(true,n,0,2),c=await medir(false,n,25,0)
 const iguales=j(a.proveedor)===j(c.proveedor)&&j(b.proveedor)===j(c.proveedor)
 const estable=j(a.usados)===j(b.usados)
 const fiel=b.completo?j(b.observado)===j(b.usados):b.lectura==='indeterminada'
 console.log(n,a.usados,b.usados,b.observado,b.completo,b.lectura,b.proveedor[3],iguales,estable,fiel)
 if(!iguales||!estable||!fiel)fallos++
 if(iguales&&j(a.usados)!==j(c.usados))mismo++
}
assert(mismo>0)
process.exitCode=Number(fallos!==0)
JS
```

### Errores, campos opcionales y thenable de un solo consumo

Rc 1. Cada vector indica accesos a `then`, consumos, lecturas de `status`, `beta` y `model`, envíos, liberaciones, microeuros y resultado. En `estado` la base da `[1,1,2,0,0,1,1,"0",400]`. EB da `[2,2,3,1,0,2,1,"4","OK"]` y dos `false` de HTTP. En `error` y `modelo` lee campos que la base no toca. Incluso en `fijo` lee `beta`. Tras reparar, los vectores han de coincidir, el fijo sigue completo y los tres accesos inseguros quedan indeterminados. El registro propio de indisponibilidad 400 es el del proveedor.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false node --import tsx --input-type=module <<'JS'
import Anthropic from '@anthropic-ai/sdk'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {limitarModeloEval} from './eval/run.ts'
import {crearObservacionGasto} from './eval/gasto.ts'
import {WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const model='claude-sonnet-5-5'
const prices={input:1,output:1,cacheRead:.1,cacheWrite:1.25}
const j=JSON.stringify
let fallos=0
async function medir(modo,ver){
 const o=ver?crearObservacionGasto():undefined
 let total=0n,k=0,emitidas=0,liberadas=0,beta=0,modelo=0,then=0,accesos=0
 const raro=Anthropic.APIError.generate(400,undefined,'sintetico',new Headers({'retry-after':'0'}))
 const fallo=modo==='estado'?raro:new Error('fallo')
 Object.defineProperty(fallo,'status',{get(){k++;return k===3?429:400}})
 const salida={content:[{type:'text',text:'OK'}],stop_reason:'end_turn',
  usage:{input_tokens:2,output_tokens:1,cache_read_input_tokens:10,cache_creation_input_tokens:0}}
 if(modo==='modelo')Object.defineProperty(salida,'model',{get(){modelo++;return model}})
 const cliente={get beta(){beta++;return {}},messages:{create(){
  emitidas++
  return {get then(){accesos++;return (bien,mal)=>{
   then++
   if(then===1&&(modo==='estado'||modo==='error'))mal(fallo)
   else bien(salida)
  }}}
 }}}
 const libro={reserve:async()=>({release:async()=>{liberadas++},settle:async([f])=>{
  const n=BigInt(Math.round(f.eur*1e6));total+=n;o?.registrarCobro(n)
 }})}
 const p=createAnthropicProvider(o?.cliente(cliente)??cliente,o?.libro(libro)??libro,{model,prices,budget:10})
 const llm=limitarModeloEval(p,model,async()=>0,undefined,o)
 o?.iniciarReplica(1)
 const f=()=>llm.complete({system:WRITER_SYSTEM,messages:[],maxTokens:4000})
 let resultado
 try{resultado=await(o?o.intento(1,1,f):f())}
 catch(e){resultado=e===fallo?'original':e.causa?.estadoHttp??'otro'}
 const t=o?.cerrarReplica(total)
 return {efectos:[accesos,then,k,beta,modelo,emitidas,liberadas,String(total),resultado],
  diagnostico:[t?.completo,t?.lecturaRedactorSonnet,t?.intentos.map(x=>x.http429)]}
}
for(const modo of ['fijo','error','estado','modelo']){
 const a=await medir(modo,false),b=await medir(modo,true)
 const estable=j(a.efectos)===j(b.efectos)
 const [completo,lectura]=b.diagnostico
 const seguro=modo==='fijo'?completo&&lectura==='positiva':!completo&&lectura==='indeterminada'
 console.log(modo,j(a.efectos),j(b.efectos),j(b.diagnostico),estable,seguro)
 if(!estable||!seguro)fallos++
}
process.exitCode=Number(fallos!==0)
JS
```

### Promesa especializada del SDK local

Rc 1. Antes de consumir devuelve `[false,false,'undefined',0,0]`. Exige `[true,true,'function',0,0]` y `true 1 1` después. Esta sonda usa la clase instalada con un analizador en memoria, sin instancia de red ni llamada real.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false node --import tsx --input-type=module <<'JS'
import {APIPromise} from '@anthropic-ai/sdk/core/api-promise'
import {crearObservacionGasto} from './eval/gasto.ts'
import {WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const model='claude-sonnet-5-5'
const o=crearObservacionGasto()
o.iniciarReplica(1)
let consumos=0,parses=0
class P extends APIPromise{
 then(a,b){consumos++;return super.then(a,b)}
}
const salida={model,content:[],stop_reason:'end_turn',usage:{input_tokens:2,output_tokens:1,cache_read_input_tokens:10,cache_creation_input_tokens:0}}
const promesa=new P({},Promise.resolve({options:{}}),async()=>{parses++;return salida})
const c=o.cliente({messages:{create(){return promesa}}})
const l=o.libro({reserve:async()=>({async release(){}})})
await o.intento(1,1,()=>o.llamada('redactor',model,async()=>{
 const r=await l.reserve(1,5)
 const p=c.messages.create({model,messages:[],system:WRITER_SYSTEM,max_tokens:1})
 const antes=[p===promesa,p instanceof APIPromise,typeof p.withResponse,consumos,parses]
 const igual=await p===salida
 await r.release()
 console.log(antes,igual,consumos,parses)
 if(!antes[0]||!antes[1]||antes[2]!=='function'||antes[3]||antes[4]||!igual||consumos!==1||parses!==1)process.exitCode=1
}))
JS
```

### Orden alrededor de la reserva y de la liquidación

Rc 1, dos diferencias de ocho. Al cambiar los datos tres microtareas después de iniciar la reserva pasa de 9 a 5 µ€. Dos microtareas después de iniciar el cierre devuelve `final` en vez de `inicial`. Todos los ejemplos tienen una sola visita. Exige los ocho efectos iguales con y sin observación y la lectura exacta. Este doble usa `Math.ceil` solo para los importes sintéticos concretos. Conserva el redondeo del libro original.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false node --import tsx --input-type=module <<'JS'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {limitarModeloEval} from './eval/run.ts'
import {crearObservacionGasto} from './eval/gasto.ts'
import {WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const model='claude-sonnet-5-5'
const prices={input:1,output:1,cacheRead:.1,cacheWrite:1.25}
const j=JSON.stringify
async function medir(modo,n,ver){
 const o=ver?crearObservacionGasto():undefined
 let total=0n,leidos=17,escritos=3,visitas=0
 const cambiar=(cuantos,f)=>cuantos>0?queueMicrotask(()=>cambiar(cuantos-1,f)):f()
 const bloque={type:'text',text:'inicial'}
 const libro={reserve:async()=>{
  if(modo==='reserva')cambiar(n,()=>{leidos=0;escritos=1})
  return{async settle([f]){
   const x=BigInt(Math.ceil(f.eur*1e6))
   total+=x;o?.registrarCobro(x)
   if(modo==='liquidacion')cambiar(n,()=>{bloque.text='final'})
  },async release(){throw Error()}}
 }}
 const cliente={messages:{async create(){
  visitas++
  return {model,content:[bloque],stop_reason:'end_turn',
   usage:{input_tokens:2,output_tokens:1,cache_read_input_tokens:leidos,cache_creation_input_tokens:escritos}}
 }}}
 const p=createAnthropicProvider(o?.cliente(cliente)??cliente,o?.libro(libro)??libro,{model,prices,budget:10})
 const llm=limitarModeloEval(p,model,async()=>0,undefined,o)
 o?.iniciarReplica(1)
 const f=()=>llm.complete({system:WRITER_SYSTEM,messages:[],maxTokens:4000})
 const salida=await(o?o.intento(1,1,f):f())
 const vista=o?.cerrarReplica(total)
 return {real:[salida,String(total),visitas],informe:[vista?.completo,vista?.lecturaRedactorSonnet]}
}
let fallos=0
for(const modo of ['reserva','liquidacion']){
 for(const n of [1,2,3,4]){
  const a=await medir(modo,n,false),b=await medir(modo,n,true)
  const estable=j(a.real)===j(b.real)
  console.log(modo,n,j(a.real),j(b.real),j(b.informe),estable)
  if(!estable||!b.informe[0])fallos++
 }
}
console.log({fallos})
process.exitCode=Number(fallos!==0)
JS
```

## Archivos que puedes tocar

- `eval/gasto.ts`
- `eval/run.ts`
- `eval/cli.ts`
- `src/llm/anthropic.ts`
- `tests/eval/gasto.test.ts`
- `tests/eval/run.test.ts`
- `tests/eval/cli.test.ts`
- `tests/llm/provider.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/llm/provider.test.ts` cubre `src/llm/anthropic.ts`. Compara los efectos del mismo guion con y sin observación usando instancias limpias. Recorre los cuatro contadores, `usage`, `model`, `status` y `beta`, incluidos accesores constantes, alternos, ausentes, que lanzan al primero y al segundo acceso y objetos con trampa. Prueba que se leen los mismos campos tantas veces y en idéntico orden. En planos usa microtareas antes, durante y después del cálculo, mutación y restauración en el umbral, precios y cifras distintos con igual cargo, cero y desconocido. Compara filas completas, uso realmente calculado, reservas, visitas, bloqueos, errores, texto, `refusal` y saldo. Prueba un observador que falla y un intento de modificar la proyección sin afectar fila o datos ajenos. Cubre ambos modelos, tramo largo y regresiones de advisor.
- `tests/eval/gasto.test.ts` cubre `eval/gasto.ts`. Prueba la promesa especializada real en memoria y thenable de un solo consumo, receptor privado, argumentos adicionales, errores síncronos y asíncronos, lecturas diferidas y rechazos sin estado. Reloj simulado para reintentos. Mantén 429, 500, éxito y agotamiento, cambio con reversión en cada intento, cuatro sistemas y todos los cruces de texto y bloque de EB. Conserva los señuelos y comprueba ausencia en consola, error agregado, proyección y JSON. Incluye fila o abono permutado, cierre doble, importe grande exacto, suma por encima del entero seguro, consulta en vuelo, callbacks ausentes, múltiples y tardíos. Revisa las emisiones directas de `:186-253,354-424,461-527,532-633`. Prueba expresamente que la coincidencia del precio por sí sola no acredita el consumo.
- `tests/eval/run.test.ts` cubre `eval/run.ts`. Comprueba el control sin observación y también con ella contando accesos, orden, delegación, identidad y resultado, con y sin contador. Conserva cambios durante la espera, dos planes, rechazo cobrado, verificación, implicación y fuente, caída con otro caso aún en vuelo, colisión de las cuatro posiciones y controles que varían cada una, concurrencia inversa y consultas de réplicas independientes en disco. Repite la prueba de `:578` con **PostgreSQL real** en el contenedor aislado, dos pools y gasto ajeno. Comprueba dos cargos propios de 92 µ€ tras redondeo por fila y total propio de 184 µ€ como en `RESULTADO.md:52` de EB. Acredita ejecución efectiva y limpieza. Nunca uses la BD de trabajo.
- `tests/eval/cli.test.ts` cubre `eval/cli.ts`. Mantén los casos aislados de la CLI con dos modelos, un único libro y una observación, contador fuera, clave ausente o blanca, argumentos, controles de 12 y 21 µ€ y corte si el árbol está modificado. No importes la CLI sin aislar efectos. Comprueba importes e informes en la ruta completa con clientes locales simulados.
- Ejecuta en la raíz asignada una orden por vez. La función limita a 280 s con 8 s de gracia **incluida la cola** y conserva el rc del proceso. Límite del encargo de cinco minutos por orden. Repite en verde con otra etiqueta. Los scripts de núcleo se encolan. Usa únicamente la base `verif_*` del envoltorio en el Docker local para las puertas que la requieren. Comprueba la limpieza sin tocar bases ajenas ni imprimir conexiones. En la prueba de libro real comprueba el esquema temporal exclusivo y la ejecución efectiva del caso.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
mkdir -p tmp_codex/salidas
verificar_gasto_ec() {
  local etiqueta="$1" rc=0
  shift
  test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || return 3
  timeout -k 8 280 "$@" >"tmp_codex/salidas/$etiqueta.txt" 2>&1 || rc=$?
  printf '%s rc=%s\n' "$etiqueta" "$rc"
  return "$rc"
}

verificar_gasto_ec ec-rojo node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts
verificar_gasto_ec ec-focal node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts
verificar_gasto_ec ec-nucleo env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

### Mutación de las cuatro fuentes

- EB agotó 280 s con 492/1116 en `run` completo y con 328/493 al pedir 1-391 (`RESULTADO.md:59`). Recalcula tramos cortos por funciones completas en los bytes finales antes de mutar. En EB he comprobado **solo por instrumentación en memoria** los cortes siguientes. La columna final cuenta mutantes que abarcan más de una línea. Los inventarios completos y la unión de los instrumentados por tramos coincidieron en las cuatro fuentes. No trasladar resultados previos ni cortes antiguos a EC.

| Fuente | Líneas inclusivas por tramo en EB | Mutantes de cada tramo | Total | Multilínea |
| --- | --- | --- | --- | --- |
| `eval/gasto.ts` | 1-121, 122-188, 189-251, 252-367 | 152, 128, 95, 144 | 519 | 71 |
| `eval/run.ts` | 1-162, 163-276, 277-390, 391-515, 516-602, 603-705, 706-797 | 167, 175, 151, 174, 144, 167, 138 | 1116 | 163 |
| `eval/cli.ts` | 1-125 | 126 | 126 | 28 |
| `src/llm/anthropic.ts` | 1-199 | 174 | 174 | 38 |

- Para reproducir los cortes usa `Instrumenter` local 10.1.1 resuelto con `createRequire(require.resolve('@stryker-mutator/core'))` y `@stryker-mutator/instrumenter`. Opciones predeterminadas de `strykerCoreSchema.properties` de `@stryker-mutator/api/core` más `stryker.config.json`, `plugins: null`, `excludedMutations: []` e `ignorers: []`. Fuente completa `{name: resolve(archivo), content, mutate: true}`. Sube líneas y columnas de `location.start` y `location.end` de base cero a uno al cotejarlas con el JSON. Usa por clave ambos extremos, `mutatorName` y `replacement`. Ignora el identificador local para unir tramos.
- Del AST de TypeScript toma los finales de sentencias de nivel superior y la última línea de `awk 'END { print NR }' "$archivo"`. Excluye todo límite `l` que corte un mutante (`inicio <= l && fin > l`). Desde la primera línea libre toma el último límite que no pase de unos 175 mutantes, o la función completa si sola los supera. Incluye declaraciones, colas, huecos y líneas sin mutantes. Recalcula tras editar. Todas las líneas una vez, sin solapes. Si un tramo agota, reintenta con cortes menores y cuenta solo una partición íntegra. Si una sola función no cabe, documenta bloqueo.
- En `/bin/zsh` ejecuta esta orden para cada fuente y tramo recalculado, con `archivo`, `desde`, `hasta` y `vuelta` fijados de forma explícita. Un tramo de fichero completo admite la misma orden sin `:${desde}-${hasta}`. Exige la CLI por ruta explícita aunque `stryker.config.json:12-15` la excluya por defecto. El segundo comando solo para repetición en exclusiva por agotados, conserva cada intento por separado.

```sh
nombre="ec-${archivo:t:r}-$desde-$hasta-$vuelta"
verificar_gasto_ec "$nombre" node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"
verificar_gasto_ec "$nombre-exclusiva" node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"
```

- Conserva las salidas e inventarios y copia tras **cada** ejecución válida su `reports/mutation/mutation.json` nuevo a `tmp_codex/salidas/` con nombre único antes de la siguiente. Verifica inicio, rc y fin, ausencia de restos y bytes de `source` contra el archivo final. No atribuyas a una orden fallida un informe anterior. Repite sobre el conjunto final de código y pruebas. Compara por fuente el multiconjunto exacto de claves de la instrumentación estática completa con la unión de los últimos JSON íntegros por tramo, incluidos errores de compilación. No basta la igualdad de totales. Documenta ausencias, extras o duplicados como bloqueo.
- Desglosa `Killed`, `Survived`, `NoCoverage`, `Timeout`, `RuntimeError`, `Ignored` y `CompileError`. Informa `100 × Killed / (Killed + Survived + NoCoverage)` y la tasa añadiendo también `Timeout` y `RuntimeError` solo al denominador. Nunca cuentes un agotado como muerto. Coteja por ubicación, mutador y sustitución los supervivientes de atribución, conciliación y transparencia y los agotados, incluidos los que cambien de estado en exclusiva. Nada de alterar puertas, configuraciones, exclusiones o mutantes. Una fuente vacía, sin puntuables, parcial o con solo instrumentación estática impide afirmar cierre.

## Aceptación

- Nueve controles con los efectos exactos, misma ejecución de negocio con y sin observación. Única atribución de cada lectura acreditable y cierre indeterminado en los casos inseguros. Todo E y EB preservado. Ninguna llamada o medición real.
- Focal, suite, libro real y mutación íntegra ≥ 85 % por fuente sin atribuir muertes a agotados. En `tmp_codex/RESULTADO.md` escribe Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas. Anota al empezar la base, las huellas y los rojos. Tras cada orden incorpora hora, rc, ruta y bloqueo, aunque no acabes. Explica las omisiones y las diferencias de plataforma. Incluye efectos, importes, claves, cortes y las dos tasas. Distingue los resultados de EC de las pruebas de sus antecesores.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: contrastar el acumulado al avanzar la base, las ocho rutas autorizadas, los informes nuevos y la revisión independiente. El mando, la medición, el sello y D33 quedan aparte.
- PENDIENTE DEL PROPIETARIO: cualquier cambio de tarifa, presupuesto o controles.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
