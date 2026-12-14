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

# F4-PALANCASE · Atribuir los cargos y la caché de cada réplica al modelo y la etapa

Complejidad: alta (contabilidad concurrente y prueba local del cableado del evaluador)
Carril: A
Skills: superpowers:test-driven-development, claude-api, superpowers:verification-before-completion

## Antecedentes

- Entrega de instrumentación pedida en la respuesta 114410 del 14/12, después de F4-FECHAS. Referencias de `3a3ccb4`, sin cambios en estos archivos de producción y pruebas en la base `0fe8494` de este encargo. Lee el Plan 5 en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-147`, D3, D7, D9, D12, D22, D27, D30 y D33 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md`, `plataforma-claude.md:16-33` y `trampas-encargos.md:7-48`. Coteja la versión instalada de los tipos, sin consultar la red.
- `pjm search "llm_spend"`, evt_f4fab0eff04d4955a18b, advierte que la entrada no incluye la caché. `rg -i 'llm_spend|cache_read_input_tokens|cache_creation_input_tokens' docs/`. Según `pjm precheck eval/run.ts`, #0009 sobre la salida inválida sigue aparte. La traza nueva no recogerá esa salida. Consulta también `docs/evidencia/2026-12-14-palancas-costes.md:3-8,35-62` y el precedente T20 en `docs/encargos/RECIBOS/20261211_T20-GASTO/REVISION.md:7`.
- En la mesa principal, `tmp_codex/mesa/COORDINADOR.md:169-209` con la corrección del `registro.md` de las 11:58 para F4-PALANCAS del 14/12. Hubo 105 casos por réplica y 315 por lote. En 12 réplicas tras T66 constan 3166 cargos por 2,323236 €. Los 755 compatibles con redacción por 0,484427 € son una inferencia. No los uses como verdad de etapa ni de caché. D9 fija 200 USD contabilizados como 170 € en total con repeticiones. Los máximos de artículo, Sonnet incluido control e híbrida son 10, 60 y 15 €. **Aquí el gasto autorizado es cero.** Sin red externa, modelos reales, BOE, credenciales, lectura de `.env.local` ni lanzamiento de `pnpm eval`.
- `eval/cli.ts:42-74,87-96` comparte libro entre Haiku y el redactor. `src/llm/provider.ts:81-96,99-126` puede reutilizar el general. `src/llm/anthropic.ts:7-18,34-53,86-113,138-155,156-199` reserva por intento y liquida antes de extraer texto, incluso si hay rechazo. `src/llm/budget.ts:21-35,51-94` redondea por cargo y devuelve por callback los microeuros realmente insertados. `eval/run.ts:711-731` solo informa del coste conjunto. D3 mantiene la suma de acumulado, reservas y nueva reserva. No varíes ese cálculo ni una tarifa.

## Lo que hay que hacer

1. Crea `crearObservacionGasto()` en `eval/gasto.ts` con `NUEVO-PORQUE:`. Una instancia por ejecución de la CLI. Devuelve los métodos de los pasos siguientes y exporta su tipo `ObservacionGasto`. Mantén fuera de `src/` toda esta lógica. Usa `AsyncLocalStorage.run` por intento de caso y por llamada con objetos propios y referencia a la réplica en la que nacieron. Nada de «última llamada», cruce por euros, orden de llegada o reloj. No retengas objetos de solicitudes, respuestas ni errores en la observación. Los adaptadores delegan los métodos sobre el receptor original, exactamente una vez, y devuelven el mismo resultado o propagan el mismo error. No cambies el conector, su caché ni el contexto independiente `intentoBoe`.
2. En `eval/run.ts:184-202,543-569,595-610,693-753` añade `observacionGasto?: ObservacionGasto` a `Opciones`. Abre `iniciarReplica(replica: number)` antes de evaluar casos y cierra después de esperar también los que siguen en vuelo. Por cada ejecución real del caso dentro de `reintentar` usa `intento<T>(caso: number, intentoCaso: number, ejecutar: () => Promise<T>): Promise<T>` con el índice de `validos.entries()` más uno y `progreso.reintentos + 1` (líneas 325-338). Usa ordinales, sin preguntas ni identificadores libres. No descartes gastos de intentos repetidos o casos sin respuesta. Aísla réplicas y ejecuciones, limpia el contexto también en error y evita que una notificación tardía se impute a la siguiente.
3. En `limitarModeloEval` añade un quinto argumento opcional `observacionGasto?: ObservacionGasto`. Envuelve la llamada a `llm.complete` y su comprobación de salida en `llamada<T>(etapa: EtapaGasto, modelo: string, ejecutar: () => Promise<T>): Promise<T>`, conservando las cotas y errores de `eval/run.ts:117-171`. Mapea por igualdad exacta con las constantes de líneas 17-19 y 31-33, `PLANNER_SYSTEM → plan`, `VERIFIER_SYSTEM → verificador`, `WRITER_SYSTEM → redactor`, `IMPLICACION_SYSTEM → implicacion`. `EtapaGasto` es la unión de esos cuatro literales. Si falta una correspondencia, conserva el comportamiento del limitador y deja el fallo de atribución como incidencia. No adivines por modelo, texto parcial ni límites de tokens. Plan repetido cuenta dos llamadas. Redacción con el general sigue siendo `redactor`. Recuento de tokens, recorte de búsqueda y bloqueos previos no son cargos. Mantén prohibido el advisor. La comprobación de implicación sobre la salida ya pagada no factura de nuevo.
4. Adapta `cliente(original: AnthropicClient): AnthropicClient` con el tipo de `src/llm/anthropic.ts:16-19`. Observa `messages.create` dentro del intento de proveedor actual. Registra por intento si recibió un 429, aunque la llamada acabe bien tras reintento. Incluye `http429` en cada intento. Usa `true` para 429, `false` para una respuesta satisfactoria u otro estado HTTP confirmado y `null` si no hubo solicitud o se desconoce el estado tras fallo de transporte. En `porModeloEtapa` añade las cantidades confirmadas de 429 y de fallos de transporte sin estado, sin mensaje ni cabeceras. Cada futuro brazo usa una instancia distinta. Conserva la distinción de si hubo emisión para no confundir una reserva denegada con un fallo de transporte. Mantén intactos los reintentos, la forma del error y la semántica del proveedor. Prueba 429 seguido de éxito, varios 429, otro estado y un fallo sin estado, con señuelos en mensajes. No dupliques el recuento a la salida del proveedor. Delega sin alterar parámetros, opciones, sistema, esfuerzo, caché ni salida. Proyecta solo modelo solicitado y cuatro enteros seguros no negativos de `usage`, `input_tokens`, `output_tokens`, `cache_read_input_tokens` y `cache_creation_input_tokens`. En el SDK `resources/messages/messages.d.ts:4897-4909` los dos últimos admiten `null`, en el adaptador pueden faltar. Mantén el cero y representa desconocido por `null`. Nunca sustituyas por cero, extrapoles desde precios o sumes la caché a la entrada ordinaria. Un valor inválido queda desconocido e invalida la observación. El identificador de modelo del informe debe coincidir con el solicitado, el declarado en el cargo y, si la respuesta comunica su propio `model`, con el que realmente devuelve el SDK (`resources/messages/messages.d.ts:3896`). Ante discordancia no acredites una lectura y no copies identificadores no autorizados. No importes el SDK ni endpoints desde el módulo nuevo (`tests/salida/arquitectura.test.ts:23-60`).
5. Adapta `libro(original: SpendStore): SpendStore` una sola vez para ambos proveedores, preservando `blocked` del proveedor (`anthropic.ts:26,168-194`). Observa el inicio de cada `reserve` y su resultado, incluido el rechazo por saldo. Delega `totalEur` y `add` sin convertir importaciones en llamadas. Cada reserva otorgada lleva sus propios `release` y `settle`. Conserva los reintentos y esperas originales. Una liberación correcta por fallo reintentable cuenta como intento liberado, sin cargo. Un doble cierre, fallo de reserva, liberación o liquidación, o cierre pendiente queda señalado. No compenses, reprogrames ni liberes por iniciativa del observador.
6. `registrarCobro(microEur: bigint)` recibe, además del acumulador vigente, el callback original del libro **dentro** de la liquidación. Sin advisor esperamos un solo cargo por liquidación. Asocia el callback por contexto, contrasta modelo y entrada/salida del cargo con los de la petición y respuesta y contabiliza la fila una sola vez tras la liquidación confirmada. Si después hay `refusal`, salida inválida o fallo técnico conserva el cargo y el error original. Registra como incidencia la falta de asociación, notificación faltante o doble, varias filas, discrepancia o importe no verificable. Reconciliar exige también que cada abono coincida con el importe de su única fila con el redondeo de `src/llm/budget.ts:22-29`. Dos abonos permutados con la misma suma global no cuadran. No sustituyas la notificación por una estimación a partir del uso. Un callback de cero sin constancia de inserción no acredita lectura (`budget.ts:33-35,79-88` reduce también un conjunto vacío a cero). Conserva el total observado incluso si no puede atribuirse. No inventes ids SQL, no repartas un agregado ni deduzcas un cargo restando saldos globales.
7. En `eval/cli.ts:42-96` inyecta el cliente observado en los dos `createProvider`, con `maxRetries: 0`. Al inyectar el general no se ejecuta `crearCliente`. Conserva antes de construir el SDK la validación de clave obligatoria que no sea solo espacios de `src/llm/provider.ts:38-40,81-84` y su mensaje, nunca el valor. Mantén `countTokens` sobre el cliente real de la CLI, fuera de la contabilidad. Pasa el mismo libro adaptado y la misma observación a ambos limitadores y a `ejecutarReplicas`. Conecta el callback de `createPgSpendStore` sin alterar `gastoMicroEur` y expón al evaluador su valor exacto con `presupuesto.gastoEvaluacionMicroEur?: () => bigint`. Respeta las interfaces actuales y no cambies nada para quien no suministre la observación.
8. En el objeto de cada informe devuelto y guardado, añade solo si se pidió `gastoModelo`, resultado de `cerrarReplica(delta: bigint | undefined)`. Para el futuro mando expón también `consultarReplica(delta: bigint | undefined)` con el mismo formato y contraste del delta acumulado hasta ese instante, sin cerrar, resetear, ceder referencias ni alterar el informe. Prueba que dos consultas tras el primer caso coinciden aunque se mute la primera, detectan una diferencia de un microeuro y una reserva abierta y admiten el segundo caso. El cierre coincide con la última consulta si no hay más actividad. Las incidencias propias de una lectura temprana no borran ni inventan cargos y un fallo real no se olvida. No consultes automáticamente en el modo ordinario. Pasa la diferencia entre final e inicio del contador exacto de la ejecución, sin convertir a coma flotante. Conserva `costeEur` y verifica también su concordancia a seis decimales. El campo nuevo contiene `replica, intentos, cargos, porModeloEtapa, totalMicroEur, desfaseMicroEur, completo, incidencias, lecturaRedactorSonnet`. En `totalMicroEur` va la suma de callbacks y en `desfaseMicroEur` su diferencia firmada con la suma atribuida. Serializa los importes como cadenas de dígitos en microeuros. Sin delta fiable, concordancia de totales o trazabilidad completa marca `completo: false`. No dejes `bigint` sin serializar. Un fallo de observación no debe abortar una llamada, cambiar el libro, esconder la excepción del proveedor ni convertir una traza parcial en completa. Prohíbe en el nuevo campo y en los registros de instrumentación cualquier dato libre, cuerpos, mensajes de error, preguntas, prompt, historial, identificadores externos y credenciales. Usa códigos cerrados y los modelos permitidos de `src/llm/provider.ts:36`.
9. `intentos` conserva la clave ordinal `[caso,intentoCaso,llamada,intentoProveedor]` desde uno en cada nivel, etapa, modelo y estado de la reserva (`denegada | liberada | liquidada | fallida | pendiente`). Ordena por la clave dentro de la réplica. Para cada liquidación identificada pon en `cargos` esa clave, etapa, modelo, `microEur` y los cuatro contadores, ordenados igual. `porModeloEtapa` agrupa por el par exacto con número de cargos, suma de microeuros y, por contador, suma conocida, positivos, ceros y desconocidos. Un contador ausente o nulo queda en desconocidos y la observación incompleta. Si hay una incidencia de atribución, muestra el desfase entre lo notificado y lo asignado. No maquilles importes perdidos.
10. `lecturaRedactorSonnet` vale `positiva` solo con observación íntegra, conciliada y algún cargo de `redactor` con `claude-sonnet-5-5` y `cache_read_input_tokens > 0`. Con todas sus lecturas conocidas en cero vale `cero`, sin esos cargos `sin_cargos` y ante observación incompleta `indeterminada` con prioridad sobre las demás. Expón las incidencias técnicas conservando las causas, veredictos y códigos de salida que ya da `eval/run.ts:665-753`. Una réplica técnicamente inválida no habilita otra aunque existan tokens positivos. Las lecturas de Haiku, las escrituras y el mínimo de 512 tokens (`plataforma-claude.md:31-32`) no prueban una lectura Sonnet. Sin relleno, precalentamiento, Batch ni cambios al prompt.
11. La invocación existente con una réplica debe entregar el informe y terminar. No alteres el bucle general, la huella, la exclusión mutua al guardar, la etiqueta de lote, los costes, las cotas, la concurrencia ni la regla sellada. Sin activar Sonnet. El futuro mando solicitará una réplica por vez y parará si la primera no cumple la regla o no acredita lectura del redactor Sonnet cuando corresponda.

## Comprobación previa

Sonda local ejecutada en `3a3ccb4`. Repite antes y después. Los valores del cliente, tarifas y presupuesto son datos sintéticos de esta sonda. Se usa el código de `createPgSpendStore` con un doble que devuelve lo que recibe, sin conectar con Postgres. La comprobación de la base real temporal va en Tests.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {createPgSpendStore} from './src/llm/budget.ts'
import {limitarModeloEval} from './eval/run.ts'
import {existsSync} from 'node:fs'
import {PLANNER_SYSTEM,WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const obs=existsSync('eval/gasto.ts')?(await import('./eval/gasto.ts')).crearObservacionGasto():undefined
const filas=[],costes=[],vistas=[]
const pool={connect:async()=>({release(){},query:async sql=>({rows:sql.includes('RETURNING id')?[{id:'1'}]:[]})}),
  query:async(sql,[,json])=>{const rows=JSON.parse(json);filas.push(...rows);return {rows}}}
const casos=[[512,0],[0,41],[0,0],[],[null,null]]
const cliente={beta:{messages:{create(){throw Error('beta prohibida')}}},messages:{async create(){const [r,w]=casos[vistas.length];vistas.push(r)
  return {content:[],stop_reason:'end_turn',usage:{input_tokens:2,output_tokens:1,
    ...(r!==undefined&&{cache_read_input_tokens:r,cache_creation_input_tokens:w})}}}}}
const model='claude-haiku-5-5'
const libro=createPgSpendStore(pool,x=>{costes.push(String(x));obs?.registrarCobro(x)})
const p=createAnthropicProvider(obs?.cliente(cliente)??cliente,obs?.libro(libro)??libro,
  {model,budget:10,prices:{input:1,output:1,cacheRead:.1,cacheWrite:1.25}})
const llm=limitarModeloEval(p,model,async()=>0,undefined,obs)
obs?.iniciarReplica(1)
for(const [i] of casos.entries()){
  const f=()=>llm.complete({system:i?WRITER_SYSTEM:PLANNER_SYSTEM,messages:[],maxTokens:i?4000:2000})
  await (obs?obs.intento(i+1,1,f):f())
}
const traza=obs?.cerrarReplica(costes.reduce((s,x)=>s+BigInt(x),0n))
console.log(JSON.stringify({lecturas:vistas.map(x=>x===undefined?'ausente':x),costes,claves:Object.keys(filas[0]),
  distintas:new Set(filas.map(x=>JSON.stringify(x))).size,cargos:traza?.cargos.length??0}))
const proyectadas=traza?.cargos.map(c=>[c.etapa,c.cache_read_input_tokens,c.cache_creation_input_tokens,c.microEur])
const objetivo=[['plan',512,0,'55'],['redactor',0,41,'55'],['redactor',0,0,'3'],
  ['redactor',null,null,'3'],['redactor',null,null,'3']]
if(JSON.stringify(proyectadas)!==JSON.stringify(objetivo))process.exitCode=1
JS
```

Rc 1. Salida `{"lecturas":[512,0,0,"ausente",null],"costes":["55","55","3","3","3"],"claves":["provider","model","inTok","outTok","micros"],"distintas":2,"cargos":0}`. Los cinco usos quedan en dos proyecciones del libro. Tras implementar, rc 0 y cinco cargos observados con la misma liquidación total de 119 microeuros. La combinación de plan con lectura y redactor con escritura conserva su ambigüedad en el libro. El detalle se distingue en la observación.

### Contraste de coordinación

En `0fe8494` repetí el bloque anterior y comprobé además reintentos recuperados. Desde tu raíz, lee antes la sonda local y verifica su huella. Ejecuta ambas antes y después, sin modificar esos archivos ni importarlos desde Vitest.

```sh
f=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/429.sh
shasum -a 256 "$f"
/bin/zsh -e "$f"
```

SHA-256 `3ed903ff718fdb23e1c8f6b4560b4e97bc402368fe87eeba0455a12b3517ae2c`. Con SDK solo para construir excepciones, proveedor y limitador reales, cliente local y doble del libro, rc 1 con `{"visitas":[429,200,500,200],"reservas":4,"liberadas":2,"cargos":["3","3"],"http429":[]}`. En la entrega exige rc 0 e idéntico control salvo `"http429":[true,false,false,false]`. Coteja la evidencia contra los intentos, sin derivar el estado de la liberación ni tomar una llamada de contador como cargo. Si difiere la huella, informa del bloqueo de esta sonda.

## Archivos que puedes tocar

- `eval/gasto.ts`
- `eval/run.ts`
- `eval/cli.ts`
- `tests/eval/gasto.test.ts`
- `tests/eval/run.test.ts`
- `tests/eval/cli.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- TDD. `tests/eval/gasto.test.ts` para `eval/gasto.ts`. Repite el contraejemplo y usa `createAnthropicProvider` con cliente en memoria y reservas controladas. Fuerza con promesas dos casos y dos instancias que acaban en orden inverso con el mismo importe. Cubre respuestas y cierres entrelazados, receptor de clase, doble cierre, callback duplicado, ausente, tardío y sin fila, cargo múltiple, modelo o uso discordante, cantidades grandes sin pérdida y reserva pendiente. Añade dos cargos de distinto importe cuyos callbacks se permutan sin variar la suma, y discrepancia de `model` en la respuesta del cliente con nombre señuelo. En ninguno se acredita la lectura ni se expone el dato no permitido. En el mismo libro, 429 seguido de éxito, reintentos agotados, saldo denegado tras liberar, fallo de reserva, de liberación y de liquidación, bloqueo posterior de ambos proveedores. Reloj simulado, sin esperas reales. Contrasta el error original y llamadas exactas. Inyecta señuelos en mensajes, cuerpos y errores, comprueba el JSON del campo y las nuevas salidas.
- `tests/eval/run.test.ts` para `eval/run.ts`. Comprueba los cuatro sistemas y dos planes de un mismo caso, reintento por BOE con cargos anteriores, búsqueda sola, contador fallido y cota, rechazo ya pagado y verificador inválido. Ejecuta con casos sintéticos y directorio efímero una réplica y luego un lote con dos. Lee el JSON guardado, comprueba que la segunda no hereda cargos, conserva los informes previos sin observación y contrasta huellas, conectores, respuestas, salidas e interrupción técnica. Prueba los cuatro estados de lectura, desconocido junto a positivo, cero junto a escritura, positivo solo en Haiku u otra etapa y descuadre de un microeuro. Usa `tests/eval/run.test.ts:578-624` y `tests/llm/reserva.test.ts:244-260,284-292,372` para cotejar cargos y reservas contra Postgres real en el esquema temporal exclusivo, con otro pool que añade gasto ajeno. Comprueba el redondeo por fila con el mismo importe dos veces. Sin tocar la base de proyecto ni dejar esquemas.
- `tests/eval/cli.test.ts` para `eval/cli.ts`. Extiende los dobles existentes (líneas 5-99). Prueba cableado completo con clientes falsos, clave de prueba solo sintética y rechazo de ausente o blanca, general compartido y redactor propio. Los dos atraviesan la observación desde el SDK hasta el contador, `countTokens` sigue fuera y no se cambian argumentos, presupuesto ni identidad del conector. No dependas de Git ni de variables locales. No importes la CLI sin aislar efectos.
- Ejecuta en la raíz asignada, una orden por vez y ninguna de más de cinco minutos. `pnpm test` y `pnpm mutar` ya se encolan. Solo `verif_*` del envoltorio Docker local, comprueba destino, ejecución efectiva y limpieza. No muestres conexiones. Mantén intactos controles y configuraciones.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cli.ts
git diff --check
```

- `stryker.config.json:12-15` y `vitest.config.ts:15-16` excluyen el punto de entrada por defecto. Se pide también mutación focal explícita de la CLI. Acredita las tres fuentes por separado, con bytes finales y mutantes puntuables. Conserva las salidas largas y cada `reports/mutation/mutation.json` por fuente, intento y tramo en `tmp_codex/salidas/`. Si no cabe una fuente, abarca desde 1 hasta `awk 'END { print NR }' "$archivo"` por tramos inclusivos contiguos sin solapes, por funciones completas con el resto del módulo, con `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"`. Coteja bytes y extremos, identifica cada mutante por ubicación (líneas y columnas iniciales y finales), mutador y sustitución. Si hay tramos, compara también el conjunto exacto contra la instrumentación estática de la misma fuente final completa, antes del filtrado del comprobador. Usa el `Instrumenter` instalado en el árbol, misma configuración y ruta. No cortes un bloque de nivel superior entre tramos. En 0fe8494, `eval/cli.ts` completa produce 118, y 1–63 más 64–115 producen 117 al perder `BlockStatement` de 42:5 a 110:2. Con 1–41 y 42–115 son 118. Son ejemplos previos a tus cambios. La instrumentación estática solo acredita el universo esperado. Un faltante, sobrante o duplicado impide dar la fuente por comprobada. Suma el último informe completo de cada tramo. Informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25` y `100 × Killed / (Killed + Survived + NoCoverage)`, también con `Timeout` y `RuntimeError` solo en el denominador. No cuentes agotados como muertos. Informa como bloqueo un informe vacío, una función que no cabe o evidencia parcial.

## Aceptación

- Informe local conciliado con cada liquidación, contadores fiables y separación demostrada entre intentos, etapas, modelos, réplicas y ejecuciones. Una observación insuficiente nunca acredita la lectura. Sin cambios en producción, BD, prompts, juez, baterías, oro, casos reales, prerregistro, herramientas ni D3. Gasto y llamadas externas cero.
- Pruebas focales y verificación correctas, ≥ 85 % de mutación por fuente. En `tmp_codex/RESULTADO.md` deja Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rojos y verdes, rutas y cifras comprobadas, omitidos, gastos sintéticos y límites. No presentes el ensayo como observación real del prefijo de Sonnet.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: el mando para pares de una réplica, planes congelados, controles de costes y el sellado con D33 se tramitan aparte. Antes de medir, cribado de desarrollo, misma revisión y configuración congelada para compartir control, peor de tres con parada temprana y sin saltar reservas. La futura híbrida queda limitada en el dominio global configurable a preguntas públicas de batería de desarrollo, sin historial, preguntas reales ni datos de personas. Residencia europea acreditada antes de G (D12).
- PENDIENTE DEL PROPIETARIO: cualquier cambio de tarifa, contador o controles y la adopción de Sonnet.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
