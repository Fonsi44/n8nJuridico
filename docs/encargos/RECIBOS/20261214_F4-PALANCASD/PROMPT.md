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

# F4-PALANCASD · Exigir la misma copia y verificar qué evidencias permite cada orden

Complejidad: alta (reparación del contraste de artículo, vigencia e identidad del conector)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Dictamen NO en `docs/encargos/RECIBOS/20261214_F4-PALANCASC/REVISION.md:8-125`. Lee también en ese recibo `ENCARGO.md:17-29,36-69,95-112` y `RESULTADO.md:19-35,65-72`. Retoma las siete rutas de C en `palanca-articulo`. Comprobé base `f64c0a5112a3fd7ad88b071a49cbabf0327ec238` y diff binario SHA-256 `601c807b00f13b752acd05d78948f916c21612aedddd96508ee5ab208a22c4a6`. Las líneas de implementación y tests son las de ese acumulado. Base efectiva de D `46339cb31d6e17443d8fe5281bdcf6bfbe2c60cb`. Coordinación comprobó que no hay cambios de producción, evaluación o pruebas del ámbito entre las dos bases y que, tras actualizar, el diff binario de las siete rutas sigue siendo el mismo. No alteres el recibo de C.
- `pjm search "F4-PALANCASC"` devuelve #0090 P1 (evt_3d0ee81ff67d43d091ce), #0091 P1 (evt_6663fef6567046e8a043) y #0092 P2 (evt_f01f935be7374754a7b8). `rg -i 'F4-PALANCASC|cambio de elegibilidad|#009[012]' docs/`. Los prechecks de `src/pipeline/run.ts` y `tests/pipeline/run.test.ts` señalan 17 y 19 cambios en treinta días. Lee `docs/conocimiento/paginas/trampas-encargos.md`, `metodo-evaluacion.md` y `plataforma-claude.md:16-22`.
- D7, D9, D12, D22, D27, D30 y D33 en `docs/DECISIONES.md`. Plan 5 en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-152` de `193e8dc`. La construcción sigue desactivada. No modifiques contratos públicos, proveedor, conector, caché, selección, vigencia, prompts, juez, baterías, oro, prerregistro, herramientas ni presupuestos. No midas ni selles nada. No cambies la regla de fechas. F4-FECHAS se refrescará tras integrar D.
- PENDIENTE DEL COORDINADOR: presupuesto y observación de caché en otra entrega, cribado antes de medición completa, parada temprana y D33 del sello. D9 y `tmp_codex/mesa/COORDINADOR.md:169-209` de la mesa principal sustituyen la cifra antigua. Límite conjunto 200 USD contabilizado como 170 €, con topes de gasto real de 10 € para artículo, 60 € para Sonnet con control y 15 € para híbrida. El dominio global de OpenAI se reserva a preguntas públicas de desarrollo y la residencia europea debe acreditarse antes de G (D12). Esta reparación es local, sin coste ni acceso a APIs.

## Lo que hay que hacer

1. TDD en español. Lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Deja una aserción roja propia por hallazgo antes de corregir. Conserva los controles acumulados, TypeScript estricto sin `any`, Zod estricto en las entradas y la excepción `ErrorOrdenArticulo` con mensaje `Intento de orden de artículos inválido`. Quita la línea vacía extra de `tests/eval/par-articulo.test.ts:420` que hace fallar `git diff HEAD --check`, sin eliminar el salto final.
2. **Una misma elegibilidad (#0090).** Hoy `src/pipeline/run.ts:180-191,201-219` localiza versión con `versionEnFecha`. Por sí sola no acredita que el bloque vaya a aportar evidencia. En `EntradaOrden` y en `bolsaBase` de `eval/articulo.ts:9-19` conserva los campos y añade a la ficha `anulada:boolean` y `fechaDerogacion:IsoDate|null`. A cada miembro de `bolsa` añade `elegible:boolean`. Calcula el dato usando la misma `resolveVigencia(norma,block,refDate)` de `src/core/vigencia.ts:27-51` y la misma condición de contenido de `run.ts:234-242`. Es verdadero exactamente si la resolución es `vigente` y su `version.text.trim()` no está vacío. Sin duplicar el conjunto de reglas de vigencia ni reescribir los marcadores.
3. En ensayo comparte la resolución entre la observación de la bolsa y el recorrido real del original, sin ceder a la función de ordenación referencias mutables de producción. Conserva por separado la identidad de versión en fecha para cotejar el índice, también en bloques con versión no elegible. No elimines de la bolsa blancos, marcadores, futuras o no vigentes. Sin dependencia, mantén trabajo, llamadas, orden, eventos y cortes ordinarios sin precomputar la bolsa de evaluación. La anulación, la derogación desde la fecha incluida, la derogación sin fecha y los marcadores impiden incorporar evidencia como antes. Conserva `undatedRepeal` y la interrupción de esa norma. `copiaDerogada` es un dato de copia. Si la baja es posterior a la referencia no la uses para invalidar una versión histórica admisible.
4. **Identidad del contenido (#0091).** Añade `huellaFicha:string` por bolsa y `huellaRubrica:string` por miembro. SHA-256 hexadecimal minúsculo de JSON UTF-8 con campos explícitos en un orden fijo. Usa la ficha efectivamente leída por `getNormaConTexto`, no solo el resumen de búsqueda. Para la ficha proyecta en este orden `[source,id,titulo,rango,ambito,fechaVigencia,vigenciaAgotada,fechaDerogacion,anulada,fechaActualizacion,url,urlEli,derogada===true]`. Para cada rúbrica `[source,normaId,blockId,titulo]` (`src/domain/types.ts:36-59`). Sin concatenar con separadores, sin recortes, cambios de caja ni normalización del texto. No dependas del orden de inserción de propiedades. Valida sus formas en la frontera y exige que ambas huellas cumplan `huella` de `eval/articulo.ts:9`. No guardes título, URL, texto, consulta, términos o mensajes en la traza. La bolsa de ensayo sigue recibiendo `keyTerms` solo para consultar.
5. Conserva la marca de ficha, la disposición, fechas, límite exclusivo y SHA-256 íntegro del pasaje en `version`. La clave corta de `eval/articulo.ts:49-60` sirve solo para cruzar una posición. Incluye las nuevas proyecciones en el esquema común y en su comparación exacta, también para candidatas sin evidencias y miembros posteriores al corte. Exige coherencia de fechas, anulaciones, copia, pertenencia y versión en `comprobarBolsa`. Ningún elegible puede carecer de versión o contradecir un impedimento de la ficha. Una posición válida puede adelantar un bloque inadmisible, pero no convertirlo en evidencia. El generador de `src/pipeline/prompts.ts:33-40` y sus delimitadores aleatorios no se modifican.
6. **Selección observada.** Amplía `TrazaArticulo` en `eval/par-articulo.ts:16-32,86-123` con `seleccion: VersionPrevia[]`, estricta y separada de la parte común. Captura en orden cada `proyectarEvidencia(evento).version` de `src/pipeline/contrato.ts:21-45` al recibir `evidencia`, antes de reenviar el evento original una vez. Copia los ocho campos por valor. No uses la clave concatenada como identidad. Conserva `seleccionadas` y exígele igualdad con la longitud observada. Comprueba además que tras exponer una entrada de ordenación su mutación por el receptor no puede afectar los eventos ni las huellas ya registradas. No deduzcas la selección de las citas finales, referencias tras el verificador o la salida del modelo. El informe habitual y los eventos públicos no reciben campos del ensayo. Igualdad de trazas no equivale por sí sola a autenticidad de la fotografía. Si se manipulan a la vez todos los datos y sus huellas coherentemente, el cotejo externo con la copia congelada corresponde a la medición futura.
7. **Reconstrucción independiente.** En `comprobarParArticulo` valida por separado el control sin consulta ni preferencias y la variante con `validarVariante` antes de confiar en su orden (`eval/par-articulo.ts:125-173`). Recorre las bolsas en orden de candidatas. En control usa el orden de base. En variante antepón los ids comprobados por norma en orden de puesto y deja el resto en orden estable. Conserva solo elegibles, aplicando el saldo de `maxEvidence` restante entre todas las normas, nunca un límite nuevo por bolsa. No admitas más candidatas después de agotarlo. Reconstruye para cada elegible tomado el objeto `VersionPrevia` combinando norma, bloque, versión, referencia y marca. Exige igualdad estructural exacta con `seleccion`, posición por posición, y de su tamaño con `seleccionadas`. Hazlo aunque ambas trazas presenten la misma alteración.
8. Entre brazos exige la misma parte común, el mismo total y el mismo vector de cantidades por candidata, incluidos ceros. En `busqueda` exige el mismo tipo de corte en ambos. Con selección positiva solo vale el corte intencional de `etapa_busqueda`. Sin ella no lo certifiques. En `completa` permite que el orden cambie los bloques elegidos y que la respuesta y la abstención normales difieran. No exijas igualdad de los ids seleccionados entre brazos cuando hay preferencia válida. Nunca aceptes un fallo técnico, un intento incompleto o una abstención por fecha como sustituto de un corte con evidencia.
9. **Identidad del conector (#0092).** Elimina la clonación de `eval/par-articulo.ts:53-64,99`. Preserva el objeto, prototipo, receptor y clave del WeakMap de `src/cache/cached-connector.ts:8-15,29-35,58-81`. Nada de proxy, mutar métodos, reasignarlos temporalmente o sustituir el conector en el array. Añade a `RunDeps` un observador interno opcional `observarFalloBusquedaEval?: () => void | Promise<void>`. Exclúyelo de `Deps` junto a los otros dos. Desde `crearBrazoArticulo` instala una función por intento que marque el fallo sin datos ni referencias compartidas. Hazlo llegar al `catch` de `buscar` (`run.ts:113-149`) conservando `connector.search(query,NORMS_PER_SEARCH)` sobre su receptor original. Si falla la búsqueda, notifica una sola vez por fallo, espera el observador mediante `enEnsayo` y mantén el manejo ordinario de la excepción original. Si el observador falla, propaga solo `ErrorOrdenArticulo`.
10. Una búsqueda que falla seguida de otra con éxito conserva los resultados normales, pero su traza no certifica el ensayo. Mantén fallo parcial de lectura, reintentos, concurrencia, estado aislado y errores de guardado de C. Solo una consulta de índice por intento de variante con términos y bolsa, límite global de 50, reutilización en las candidatas y ninguna consulta en control (`eval/articulo.ts:73-98`). No añadas un segundo selector, un nuevo acceso a BD o una segunda ejecución del pipeline para reconstruir el prefijo.

## Comprobación previa

Desde la raíz de `palanca-articulo` con los bytes de C cotejé las tres huellas de `REVISION.md:76-108` mediante `shasum -a 256`. Ejecuté por separado las órdenes de coordinación sin modificar ninguno de los archivos. Usan conectores y modelos sintéticos en memoria, sin red ni PostgreSQL. Repite desde el árbol asignado antes y después. No importes estas sondas en los tests permanentes.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo
shasum -a 256 "$d/par-fijo.sh" "$d/dos-candidatas.sh" "$d/identidad.sh"
/bin/zsh "$d/par-fijo.sh"
/bin/zsh "$d/dos-candidatas.sh"
/bin/zsh "$d/identidad.sh"
```

- `par-fijo.sh`, `ce14f1e8226b031e6458a189aab2786ce7deaa1da9ea679a7c39ca5e956c6603`, rc 1 con `{ rojos: 12, otros: 0 }`. En las dos etapas admite anulación y derogación (dos contra cero), cambiar únicamente título, URL o rúbrica y rebajar el contador de dos a uno. En completa cambió la entrada observada por el redactor al variar cada campo descriptivo. La sonda fija solo las dos apariciones del atributo aleatorio para comparar. El par idéntico pasa y la huella de entrada distinta se rechaza.
- `dos-candidatas.sh`, `d2dda10b3cc392e73e3b7daaf50cc3c87032d8e496041567cb7bbc2e38ac4448`, rc 1. En `busqueda` y `completa` acepta `[BOE-A-2000-1#primero,otra#primero]` frente a `[otra#primero,otra#a1-2]`, sin preferencia y con el mismo total.
- `identidad.sh`, `71a2ed51d6c23aa555cf77b54db76db7db6b9ff60f851c15080003c989b60959`, rc 1. En ambos brazos la ruta de caché cambia de `getCopiaNorma` a `getMetadata,putNorma,getFullText` y pierde las dos evidencias. La clase da `TypeError` en ambos brazos. Con el literal las tres rutas conservan ambas evidencias.
- Repetí también la sonda de `ENCARGO.md:36-69` de C. Rc 0, control `primero` sin llamar a la función de ordenación y variante `a1-2` con una llamada en las dos etapas. Es una preferencia forzada con tope uno. Mantén ese control positivo.

Ejecuté además esta sonda independiente de la comparación cuando **las dos trazas** sufren el mismo cambio y el contador no basta.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {crearBrazoArticulo,comprobarParArticulo} from "./eval/par-articulo.ts"
import {PLANNER_SYSTEM,WRITER_SYSTEM} from "./src/pipeline/prompts.ts"
const id="muestra",source="boe",refDate="2024-01-01",question="¿Qué dicen los artículos 1, 2, 3 y 4?"
const norma={source,id,titulo:"Ejemplo",rango:"Ley",ambito:"Estatal",fechaVigencia:refDate,vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:"20241201T000000Z",url:"",urlEli:null}
const blocks=[" \t","Artículo 2 (Derogado)","Tercero","Cuarto"].map((text,i)=>({source,normaId:id,blockId:"b"+i,titulo:"Artículo "+(i+1),versions:[{idNorma:id,fechaVigencia:refDate,fechaPublicacion:refDate,text}]}))
const plan={standaloneQuestion:question,ambito:"España",refDate,normasCandidatas:[],searches:[{source,tituloWords:["muestra"],textoPhrases:[]}],keyTerms:[]}
const llm={async complete({system}){if(system===PLANNER_SYSTEM)return JSON.stringify(plan);if(system===WRITER_SYSTEM)return "sin cita";throw Error("otra etapa")}}
const connectors=[{source,search:async()=>[norma],getMetadata:async()=>norma,getFullText:async()=>blocks}]
const deps={llm,connectors,today:()=>refDate,failedRatioThreshold:0.5,maxEvidence:1}
const par=[]
for(const brazo of ["control","articulo"]){
 const ids=[]
 await crearBrazoArticulo({query:async()=>{throw Error("no consultar")}},deps,brazo,t=>par.push(t),"completa")({question,history:[]},e=>{if(e.type==="evidencia")ids.push(e.blockId)})
 const t=par.at(-1),bolsa=t.bolsas[0].bolsa.map(x=>x.blockId)
 console.log(brazo,bolsa,ids)
 if(ids.join()!=="b2"||bolsa.join()!=="b0,b1,b2,b3")throw Error("control")
}
comprobarParArticulo(...par)
for(const [nombre,cambio] of [
 ["orden",t=>t.bolsas[0].bolsa.reverse()],
 ["pasaje",t=>t.bolsas[0].bolsa[2].version.huellaPasaje="0".repeat(64)],
 ["cuenta",t=>t.seleccionadas=0]]){
 const copia=structuredClone(par)
 copia.forEach(cambio)
 let acepta=true
 try{comprobarParArticulo(...copia)}catch(e){if(e.message!=="Intento de orden de artículos inválido")throw e;acepta=false}
 console.log(nombre,acepta?"ACEPTA":"RECHAZA")
 if(acepta)process.exitCode=1
}
JS
```

Rc 1. Las dos bolsas contienen `b0,b1,b2,b3`, solo se emite `b2` por el blanco, el marcador y el tope de uno. El par sin tocar se acepta. También se aceptan indebidamente las tres alteraciones `orden`, `pasaje` y `cuenta`. Esto reproduce un fallo del contraste con datos sintéticos. No demuestra una divergencia en la copia real.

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

- `tests/pipeline/run.test.ts:1093-1203` para `src/pipeline/run.ts`. Comprueba los campos nuevos sobre el recorrido ordinario y el experimental. Contrasta elegibilidad con evidencias efectivamente emitidas, incluido el caso de las dos normas homónimas de líneas 1115-1137. Sin ensayo no debe haber observación, alteración de eventos o lecturas adicionales. Prueba blanco, marcador de derogación y de supresión, sin contenido, versión futura, artículo explícito, ficha anulada, baja antes, el mismo día y después de la referencia y baja sin fecha. Conserva los eventos previos al verificador aunque se abstenga. Modificar la entrada de la función de ordenación no puede mutar los originales. Prueba un observador de fallo que lanza y otro que rechaza tras una espera.
- `tests/eval/articulo.test.ts:14-44,67-129` para `eval/articulo.ts`. Adapta los datos de las pruebas al esquema sin volver opcionales los campos. Incluye la copia derogada con baja posterior de una versión histórica válida. Rechaza huellas cortas, ausencias, campos sobrantes y elegibilidad incompatible con versión, anulación o fecha. Conserva los empates, caracteres separadores en ids, el orden parcial de preferencias, el control de posiciones y de la única consulta. Verifica huellas esperadas con proyecciones independientes.
- `tests/eval/par-articulo.test.ts:45-127,185-251,291-355,373-419` para `eval/par-articulo.ts`. Reproduce los casos de las tres sondas externas y la adicional en Vitest. Usa `crearBrazoArticulo`, `comprobarParArticulo` y `limitarModeloEval` reales para ambas etapas. Cambia cada dato por separado, conservando el resto. Incluye cambio de URL, título de ficha y rúbrica sin preferencias, también tras el tope. Reordenar propiedades sin cambiar valores debe pasar. Prueba que ni traza ni error contienen títulos, URL, texto o consulta de prueba y que el informe ordinario no recibe los campos nuevos.
- Prueba en cada brazo, y a la vez en ambos, selecciones truncadas, desplazadas, duplicadas, fuera de orden, de otra norma, de versión, marca o huella distinta, un contador incoherente y reparto cambiado con total idéntico. Rechaza el intercambio de `fin` o `desenlace` que intente certificar una búsqueda interrumpida sin evidencia. Controles positivos con dos bolsas de ids repetidos entre normas, una vacía, preferencias parciales, preferido no elegible, distinto prefijo válido por orden y tope global compartido. En completa conserva también los pares válidos con veredictos finales distintos.
- Repite #0092 con la caché real `withCache` y repositorio sintético según `src/cache/repo.ts:7-15`, con objeto literal y con clase de métodos en prototipo que usen un campo privado. En un contraste propio de etapa completa con dos evidencias, `getCopiaNorma` devolvía ambas y `getFullText` directo devolvía lista vacía. Observé dos en el recorrido ordinario y cero en ambos brazos, incluso sin marcar inválida la traza de caché. Con clase obtuve dos en el ordinario e inválida en ambos brazos. Exige las mismas lecturas y dos evidencias en las tres rutas en ausencia de preferencia. Con el mismo conector compartido solapa dos intentos, provoca solo en uno una búsqueda fallida seguida de éxito y comprueba trazas independientes. Reintento limpio, sin alterar el objeto ni perder errores.
- `tests/eval/articulo.db.test.ts:14-43,108-147`. Conserva las dos pruebas de C sobre PostgreSQL real, el aislamiento de `tests/indice/copia.ts`, `crearConectorBoe`, `cargarIndiceVersiones` y proveedor reales. Lleva el control y la preferencia que cambia el bloque al comparar el par con el índice real. Contrasta cada versión emitida, ficha y rúbrica con las sembradas. Rechaza la lectura alterada de una sola copia y conserva los casos de marca atrasada, falta de datos y tabla ausente. Sin HTTP. No confundas el objeto en memoria de las sondas con esta prueba.

- Desde la raíz asignada, ninguna orden de más de cinco minutos. Para casos pesados usa `{ timeout: 35_000 }` como en `tests/eval/par-articulo.test.ts:88`. Solo la base `verif_*` propia del envoltorio del Postgres Docker local (`herramientas/lib/postgres.mjs:10-15,31-64`). Conserva las guardas de destino y exige que se ejecuten los casos de BD, incluidos los seis del proveedor de C (`REVISION.md:115-116`). Sin colas anidadas, `pnpm test` y `pnpm mutar` ya se encolan. No muestres conexiones ni secretos.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
git diff HEAD --check
```

- Guarda salidas largas y cada nuevo `reports/mutation/mutation.json` por archivo, intento y tramo en `tmp_codex/salidas/` antes de ejecutar la siguiente orden. Si una fuente no cabe, por funciones completas incluidos tipos y módulo, cubre desde 1 hasta `awk 'END { print NR }' "$archivo"` con tramos contiguos inclusivos sin solapes. Ejecuta `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"` por tramo. Coteja bytes finales, rutas, extremos y unicidad por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sin promediar. Por fuente informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`, `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste añadiendo `Timeout` y `RuntimeError` solo al denominador. Si una función no cabe o no se acredita la fuente completa, declara el bloqueo.

## Aceptación

- Rojos y verdes propios para #0090, #0091 y #0092. Tres sondas externas intactas con rc 0. `{ rojos: 0, otros: 0 }`, reparto divergente rechazado en las dos etapas y las dos evidencias por vía en `identidad.sh`, con `getCopiaNorma` en los tres recorridos de caché. La sonda adicional rechaza los tres cambios y acepta el par intacto. La de C conserva la preferencia legítima. Todo ello sin alterar la ruta normal ni imponer identidad de respuestas posteriores al orden.
- Focos en PostgreSQL, verificación sin mutantes y comprobación del diff en verde. ≥ 85 % de mutación por cada una de las tres fuentes finales sin acreditar agotados como eliminados (Plan 5:25). En RESULTADO deja órdenes, rc, tiempos, huellas, positivas y negativas, omitidas, supervivientes y limpieza de esquemas y bases propios. Distingue lo sintético de la BD temporal y de los ensayos pendientes. Sin atribuirse una medición, una copia congelada o una ganancia de cobertura.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
