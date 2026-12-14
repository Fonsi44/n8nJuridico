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

# F4-PALANCASB · Proyectar cada evidencia del evaluador con el contrato del pipeline

Complejidad: alta (reparación de la entrega acumulada con verificación por fuente)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria de F4-PALANCAS en `palancas-traza`. Lee el recibo de A que facilita coordinación, `docs/encargos/RECIBOS/20261214_F4-PALANCAS/`, en especial `REVISION.md:8-38,44-79` actualizada tras la integración, `ENCARGO.md:7-26,65-84` y `RESULTADO.md:39-67,100-138`. El NO posterior al intento en `f224bb5` sustituye al dictamen de `584f682`. El árbol candidato `69543ae` dio 91,10 % global pero la integración terminó con rc 1. Faltaba una de las tres fuentes exigidas. Queda sin efecto la excepción para un contrato de solo tipos de la aceptación de A.
- Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,131-142`, `docs/empresa/plan-de-empresa.md:339-357`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:228-237`, D3, D5, D7, D9, D12, D20, D27 y D30-D33 de `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md:39-47`, `recuperacion.md:31-50` y `metodo-evaluacion.md:10-31` de esa carpeta. `pjm search "F4-PALANCAS"` (evt_bdedb5f9674043ba89ba) y `rg -i 'F4-PALANCAS|VersionPrevia|informe sin datos' docs/`. Prechecks de `eval/run.ts`, `src/pipeline/contrato.ts` y `tests/eval/run.test.ts` con 12, 5 y 14 cambios en 30 días respectivamente. El aviso #0009 sobre la salida inválida del verificador corresponde a F4-VERIFICADOR.
- En A, `src/pipeline/contrato.ts:1-5,13-39` solo declara tipos. `src/pipeline/run.ts:167-183` observa la versión al seleccionarla y emite la huella SHA-256 del texto íntegro en UTF-8. `eval/run.ts:14,519-532,552-575` separa veredicto, intento, clave de bloque y datos de versión. `src/server/chat.ts:87-89` descarta los eventos internos. La construcción que hay que trasladar es precisamente la de `eval/run.ts:559-564`. `stryker.config.json:12-15` incluye las tres fuentes. La integración usa `herramientas/codex.mjs:493-508` y `herramientas/lib/mutacion-web.mjs:13-43` también para el núcleo.
- PENDIENTE DEL COORDINADOR: cotejar e integrar solo con los informes finales válidos por fuente, mantener F4-PALANCAS abierta y sellar cada ensayo por separado antes de medir. PENDIENTE DEL PROPIETARIO: cualquier autorización de gasto, cuentas, proveedores o salida de datos de los ensayos. Sin experimentos, modelos, llamadas externas, red, instalaciones, BD de trabajo, datos privados, cambios en herramientas, configuraciones, ganchos, umbrales, históricos ni prerregistro.

## Lo que hay que hacer

1. Confirma la base efectiva de B y el parche de la comprobación previa. Si difieren, registra el bloqueo sin reconstruir el acumulado, cambiar de árbol o tocar el índice. TDD en español, TypeScript estricto. Empieza por los rojos en `tests/eval/run.test.ts` y en la prueba de exportaciones de `tests/pipeline/run.test.ts` sobre A. De las seis rutas acumuladas, cambia frente a A solo esas pruebas, `src/pipeline/contrato.ts` y `eval/run.ts`. Conserva `src/pipeline/run.ts` y `tests/server/chat.test.ts` byte por byte.
2. En `src/pipeline/contrato.ts` exporta la única función pura `proyectarEvidencia(evento: Extract<EventoInstrumento, { type: 'evidencia' }>): { clave: string, version: VersionPrevia }`. Documenta en la cabecera el contrato y su proyección interna, conservando `NUEVO-PORQUE` y retirando «solo tipos». Deja intactos los tipos y eventos existentes. Sin dependencias nuevas, validaciones de relleno, ramas artificiales ni llamadas a la función fuera de sus consumidores reales y pruebas.
3. Lee una sola vez por nombre `normaId`, `blockId`, `idNorma`, `fechaVigencia`, `fechaPublicacion`, `fechaReferencia`, `marcaFicha` y `huellaPasaje`. Forma `clave` con `normaId + "#" + blockId`. No confundas norma citada con disposición modificadora. Devuelve cada vez en `version` un objeto nuevo de datos propios con exactamente esos ocho campos, en ese orden y sin transformar los valores. No adjuntes el evento o `type`. No recorras ni leas otros campos, ni mediante propagación, resto, enumeración, serialización o clonado general. No alteres el original, recalcules fechas o huellas, ni permitas que cambios posteriores del emisor alteren los valores recogidos.
4. En `eval/run.ts` importa la función como valor, manteniendo las importaciones de tipos como tales. Sustituye la construcción en las líneas 559-564 de A por una llamada síncrona por cada `evento.type === 'evidencia'`. En el mismo callback, añade su `clave` a `traza.bloquesPrevios` y su `version` a `traza.versionesPrevias`. Sin volver a construir la clave ni los ocho campos. Mantén orden, longitud, multiplicidad y correspondencia posicional, incluso cuando dos fechas tienen la misma clave. No agregues por clave ni cambies el contrato de salida. No proyectes `candidata`, `fetching` u otros eventos.
5. Conserva la creación de la traza dentro de cada intento y solo la traza del intento publicado. Mantén listas vacías sin selección y la omisión de detalles cuando corresponda. Ningún cambio en selección, huellas, vigencia, número de llamadas, controles de gasto, tratamiento de fallos o reintentos, modo búsqueda, juez, veredictos verdadero, falso o nulo, respuesta, abstención, SSE, registros o persistencia del chat. No accedas a textos, preguntas o credenciales para construir la proyección.
6. Conserva en RESULTADO las tres propuestas independientes de A (líneas 39-67 de su RESULTADO), su control, única variable, datos, huellas, invariantes, descarte, requisito de adopción y pendientes. Búsqueda híbrida frente al control léxico T66 con vectores T57 cotejados, selección por artículo con el mapa real de la copia a fecha y cambio únicamente del redactor Haiku frente a Sonnet 5.5. Mantén oro independiente, pares sobre la misma copia congelada, caché aislada, denominadores y peor de tres réplicas. Ninguna ejecución o decisión de adopción. La marca observada de ficha no acredita atomicidad, identidad de corpus ni versión del índice. El rótulo histórico `boe-vivo` no demuestra el origen de la copia local.

## Comprobación previa

Base efectiva de B tras preparar el relevo, `86a6afbadfe4349bde82b46dc674f090678fdc3e`. Coordinación avanzó por fast-forward para incluir el dictamen NO de A. Entre la base histórica y la actual `git diff --name-status f224bb5..86a6afb -- src eval tests web` queda vacío. El parche acumulado del índice sigue dando exactamente el SHA-256 de A y `git diff --name-status` sigue vacío. Los siguientes datos de base y sonda corresponden a la comprobación anterior a ese avance.

En el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_F4-PALANCAS/codex.diff`. En `/Users/fonsi/Documents/n8nJuridico-wt-palancas-traza`, `git diff --cached --binary | shasum -a 256`. Ambas dieron `5bd80d7f67bed6cb08e127bdb48f42fda3bfc993e971cf9d43b2f703b693a61b`. `git rev-parse HEAD` dio `f224bb5bdbdc9be9f4006a722347dfe766b68d7f`, frente al `cf99203` original de META. `git diff --cached --name-status` dio las seis rutas y `git diff --name-status` quedó vacío.

La mesa ejecutó esta lectura de los dos informes ya disponibles desde la raíz del principal. El resultado histórico no debe cambiar. No ejecutes una integración ni escribas en el árbol principal. Usa el mismo control sobre tus propios JSON finales desde el árbol asignado.

```sh
GIT_DIR=/nonexistent node --input-type=module - <<'JS'
import { readFileSync } from 'node:fs'
import { extraerPuntuaciones, comprobarPuntuaciones } from './herramientas/lib/mutacion-web.mjs'
const raiz='tmp_codex/salidas/coord-relevo/'
const ruta='src/pipeline/contrato.ts'
for(const fichero of ['lote-firma-palancas/mutation.json','palancas/contrato-1-55-i2.json']){
 const informe=JSON.parse(readFileSync(raiz+fichero,'utf8'))
 const p=extraerPuntuaciones(informe)
 console.log(fichero,Object.keys(informe.files).length,'contrato',Object.hasOwn(informe.files,ruta))
 try { comprobarPuntuaciones([{tarjeta:'F4-PALANCAS',ruta}],p) }
 catch(e) { console.log(e.message); process.exitCode=1 }
 for(const r of ['src/pipeline/run.ts','eval/run.ts']){
   const datos=informe.files[r]
   if(!datos)continue
   const estados={}
   for(const m of datos.mutants)estados[m.status]=(estados[m.status]??0)+1
   console.log(r,datos.source===readFileSync('../n8nJuridico-wt-palancas-traza/'+r,'utf8'),estados)
 }
}
JS
```

Salida 1. El informe del lote tiene 72 entradas y el focal 0. En ambos `contrato false` y `F4-PALANCAS src/pipeline/contrato.ts: sin datos válidos en el informe Stryker`. Las otras dos fuentes coinciden con el acumulado. El lote tiene en pipeline 190 muertos, 15 supervivientes, 2 agotados y 146 errores de compilación. En el evaluador son 582 muertos, 72 supervivientes, 4 sin cobertura, 5 agotados y 391 errores de compilación. Son estados de A. No los sumes a la medición de B.

Desde el worktree de A ejecuté asimismo las dos sondas siguientes. La primera da rc 1 y `proyectarEvidencia undefined`. La segunda es el control funcional de A con el BOE de prueba y respuestas sintéticas, sin modelos.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const {proyectarEvidencia}=require("./src/pipeline/contrato.ts")
console.log("proyectarEvidencia",typeof proyectarEvidencia)
if(typeof proyectarEvidencia!=="function")process.exitCode=1'
```

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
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

Salida 0 en la segunda. Para `BOE-A-1994-26003#a9`, marca `20261113T084105Z`, el 2015-01-02 se observó `BOE-A-2013-5941`, vigente desde 2013-06-06, publicado el 2013-06-05 y huella `0ca7de2bc4c081d9a4b3fd164326408962921a0b280130fabc842a6eb33f8fde`. El 2024-03-01, `BOE-A-2019-3108`, vigente desde 2019-03-06, publicado el 2019-03-05 y huella `284a3636d3b33a28ddbfa8b6e71a3c8c1bb57196f432f920a70ea3b4e7f8fec2`. En ambas fechas coinciden los ocho campos del evento y el cálculo de referencia, con `abstention sin_evidencia`.

## Archivos que puedes tocar

`src/pipeline/contrato.ts`, `src/pipeline/run.ts`, `eval/run.ts`, `tests/pipeline/run.test.ts`, `tests/eval/run.test.ts`, `tests/server/chat.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- En `tests/eval/run.test.ts` prueba directamente `src/pipeline/contrato.ts` y a través de `eval/run.ts`. Primero exige la función real en A y registra su ausencia, sin crear un sustituto. Después de definirla y antes de conectarla observa con `vi.spyOn` la exportación real sin reemplazar su implementación. El caso del evaluador debe fallar entonces por falta de llamadas aunque el JSON antiguo tenga el mismo contenido. Restaura la observación en `finally`. Comprueba después una llamada por evidencia y ninguna adicional por candidatos o progreso. No fijes el resultado esperado mediante la propia función probada.
- Usa `tests/eval/run.test.ts:191-230,245-270,907-946,1229-1230` y los valores independientes de la sonda. Directamente y por el evaluador usa las dos fechas del mismo bloque. Exige la misma clave exacta `BOE-A-1994-26003#a9` y versiones con fechas, modificadores y huellas diferentes. Intercala otro bloque de clave distinta y repite uno de los eventos. Haz visible una inversión de orden incluso si se conservaran longitudes. Verifica las dos listas completas por índice, con duplicados y sin pérdida de campos. Contrasta también el JSON realmente escrito por `ejecutarEvaluacion` y conserva su limpieza de temporales propios.
- Aporta un campo extra propio enumerable con un accesor que incrementaría un contador y devolvería un señuelo exclusivo en castellano llano, sin apariencia de credencial. En ambos caminos exige contador a cero, objeto devuelto distinto del evento, claves exactas, ausencia del señuelo, del nombre del campo y del discriminante en la versión. No expandas, serialices ni compares en profundidad el evento señuelo en la preparación o las aserciones. Tras proyectar o devolver el control desde `emitir`, cambia los campos del objeto original antes de finalizar la evaluación. Acredita que las claves y los ocho datos ya emitidos quedan intactos. Proyectar dos veces el mismo objeto da copias independientes. Comprueba que la propia función no escribe en el emisor.
- Conserva las regresiones de A. `tests/pipeline/run.test.ts:81-115,161-163` cubre `src/pipeline/run.ts` con emisión real por versión antes del verificador, orden respecto de `fetching`, espacios y multibyte, bloque sin texto útil, no vigente y tope. `tests/eval/run.test.ts` mantiene rechazo y aceptación citando solo E2, etapa búsqueda, cero evidencias, veredictos independientes, concurrencia y reintento sin arrastre de la primera traza. `tests/server/chat.test.ts:55-86` mantiene SSE y persistencia sin la marca ni huella internas en respuesta y abstención. En `tests/pipeline/run.test.ts:78-79` cambia exclusivamente el nombre de la prueba de exportaciones y sustituye la aserción de lista vacía por `expect(Object.keys(contrato)).toEqual(['proyectarEvidencia'])`. Debe fallar primero sobre A. Mantén todos los `expectTypeOf` de las líneas 80-87 y el resto del archivo intactos. No edites las pruebas del chat. Usa `{ timeout: 35_000 }` para pruebas pesadas o asíncronas y `{ seed: 20261211 }` para propiedades (`tests/indice/embeber.test.ts:119` y `tests/core/propiedades.test.ts:9-10`).
- Desde la raíz asignada ejecuta las sondas del worktree, la focal en rojo y verde y las órdenes finales separadas. La focal sin BD omite explícitamente la prueba de coste de `tests/eval/run.test.ts:470-516`. Acredita que esa prueba sí corre dentro de producto con evidencia de creación y retirada de su esquema `t20_eval_*`. Para producto y mutaciones solo Postgres Docker local con base temporal propia `verif_*`, reglas 8f y 8g de `herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:31-65`. Constata ejecución y limpieza sin imprimir conexiones. No anides colas (`package.json:13,17,30`). Cada orden dura como máximo cinco minutos.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts tests/server/chat.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/contrato.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
```

- A ya tuvo que dividir las dos fuentes mayores (`REVISION.md:69-79`). Puedes ir directamente por tramos si una fuente no cabe completa. Para cada `archivo` de las tres rutas fija el último número con `awk 'END { print NR }' "$archivo"` en la entrega final. Desde la primera línea hasta esa última forma tramos contiguos sin solapes por declaraciones y funciones completas, incluidos auxiliares y tipos. Recalcula los límites tras los cambios. Ejecuta cada tramo con `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"`. No dejes huecos. Si una función no cabe o un tramo no termina, declara el bloqueo.
- Guarda la salida larga y el JSON recién generado `reports/mutation/mutation.json` antes de la orden siguiente en `tmp_codex/salidas/` con nombres propios por fuente, tramo e intento. Comprueba en cada informe `config.mutate`, ruta, límites y coincidencia de `files[archivo].source` por bytes con el archivo entregado. Conserva los informes previos como historial. Nunca mezcles fuentes o intentos con bytes diferentes. Si divides, suma los estados de un informe completo por tramo de esa fuente final. Acredita unicidad por archivo, inicio y fin con columnas, mutador y sustitución. No sumes el intento completo al fraccionado. No promedies porcentajes.
- Exige por fuente la presencia de datos que pasen `extraerPuntuaciones` y `comprobarPuntuaciones` sobre el informe final o el agregado de tramos verificados en memoria. Además exige mutantes puntuables reales y al menos el 85 % sin aprovechar agotados. Informa `Killed / (Killed + Survived + NoCoverage)` y la cota conservadora `Killed / (Killed + Survived + NoCoverage + Timeout)` de `RESULTADO.md:126` de A, con el umbral del 85 % aplicado por archivo al primer cociente, sin contar los agotados. Nunca los sumes a los muertos. El denominador sin agotados debe ser positivo. Identifica los demás estados y cualquier medición incompleta. Contrasta supervivientes y agotados por código y posición al repetir. Un informe vacío, una ruta ausente, una puntuación nula, una fuente desfasada o una cobertura parcial bloquean la aceptación. Ningún ajuste de controles ni mutación global.

## Aceptación

- La sonda de la función pasa a rc 0 y la sonda de ambas fechas conserva exactamente los valores de A. Una única proyección real consumida por el evaluador, sin lecturas, filtraciones ni cambios de decisión. Frente al acumulado solo se tocan contrato, evaluador, prueba del evaluador y las dos líneas de la prueba de exportaciones del pipeline. Seis rutas en total además del resultado.
- Focal, producto y cada ejecución final de mutación a cero. Datos válidos y corte por separado para `src/pipeline/contrato.ts`, `src/pipeline/run.ts` y `eval/run.ts`. En RESULTADO distingue el bloqueo histórico de las nuevas comprobaciones de B. Detalla rojo, verde, rc, tiempos, omitidas, informes, estados por archivo, controles de privacidad, limpieza y tres propuestas todavía sin sellar. La comprobación de integración corresponde al coordinador. La tarjeta queda abierta para los ensayos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
