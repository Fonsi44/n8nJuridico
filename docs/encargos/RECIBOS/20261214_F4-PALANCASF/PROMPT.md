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

# F4-PALANCASF · Preparar la referencia de cada artículo a fecha desde la copia del BOE

Complejidad: alta (prueba independiente de identidad, vigencia y procedencia)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Pedido 121340 del 14/12. Referencias de `f059425` cotejadas en la base `6b3d905`. Las incorporaciones de `eval/articulo.ts` y `eval/par-articulo.ts` no participan en el oro independiente. Lee `docs/encargos/RECIBOS/20261214_F4-PALANCASB/RESULTADO.md:49-58,67-72`, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-152`, D3, D7, D9, D12, D22, D27, D30 y D33 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md` y `trampas-encargos.md:7-48,54-56`. F solo construye el instrumento de referencia. El manifiesto real, revisión, congelación de copia e índices, sello, medición y decisión se harán aparte.
- `pjm search "F4-PALANCAS"` señala #0090–0092 (elegibilidad, identidad y conector). `rg -i 'artículo.*oro|bloques.py|por rúbrica' docs/`. `docs/encargos/RECIBOS/20261212_A08-AUDITORIA/RESULTADO.md:161-163` acota el mapa histórico a sus fixtures. `docs/evidencia/2026-12-12-bloques.py:1-11,61-70,78-87` da por bueno cualquier acierto de bloque, incluye canarios y no comprueba versiones. `docs/evidencia/2026-12-14-embudo-t66.md:91-95` ilustra la pérdida de un artículo del conjunto. Nunca uses ese mapa, los informes, las respuestas de los brazos ni el índice como origen de la referencia.
- `eval/PRERREGISTRO.md:20-29` fija la v1.1 de desarrollo y la expectativa artificial de canarios. `eval/schema.ts:6-24,35-53` da norma, designación, inicio esperado y fragmento por cita y fecha por caso. No contiene identificador de bloque, disposición que dio la redacción, publicación, fin de intervalo, marca ni SHA del bloque. Extráelos de la copia. Un primer candidato internamente coherente aún requiere cotejo y revisión independiente.
- `docs/evidencia/2026-12-14-boe-recarga.md:148-168` registra una nueva carga. Según la respuesta 121340 del coordinador hay catorce huellas del chat sin T57, dos cambios y doce altas. Cambió `art2` de `BOE-A-1989-28112` incluso al resolver a 12/12. Reproduce el riesgo con datos sintéticos. No consultes esa norma en la base real. La marca por sí sola no acredita el contenido ni congela la copia.
- Solo pruebas sintéticas sin red externa, BOE remoto, modelos, gasto, clientes, credenciales ni `.env.local`. Sin prueba de rendimiento, recopilación real de oro, escritura de manifiestos ni `pnpm eval`. Ni tú ni los nuevos módulos, auxiliares o pruebas de F podéis abrir, explorar o usar como entrada otras baterías, la mitad ciega o ficheros de contradicciones. Mantén intactas las verificaciones automáticas que ya exige el repositorio. Solo esas pruebas preexistentes de regresión, también al mutar, hacen sus lecturas internas normales de fixtures históricos (incluidas v1.0 y contradicciones). No extraigas ni inspecciones sus datos o mensajes con contenido de casos. Usa resultados agregados, códigos y rutas de prueba. Si fallan con datos de casos protegidos, informa solo del bloqueo. Nada de evaluación sobre la mitad final. No cambies datos, prerregistro, casos, juez, chat, plan, recuperación, índice, controles, BD del proyecto ni herramientas. Sin depender de las variantes, del observador de gasto, de pgvector ni del comprobador F2.

## Lo que hay que hacer

1. Crea `eval/oro-articulo.ts` y `eval/copia-oro.ts` con `NUEVO-PORQUE:`. Separa el cálculo puro de la lectura. La única entrada desde disco, `prepararOroV11(pool: Pool)` en el segundo módulo, usa rutas fijas relativas al propio módulo para `cases/v1.1.jsonl` y `PRERREGISTRO.md`. Sin opciones de ruta, glob, lectura al importar, CLI ni escritura. Lee cada fichero una vez. Antes de consultar Postgres exige una sola sección exacta `## v1.1` con una única línea `sha256:` válida, coteja SHA-256 de los bytes originales y parsea esos mismos bytes, UTF-8 estricto y `CaseSchema` línea por línea. Sigue `eval/run.ts:236-265` sin modificarlo ni invocar el evaluador. Rechaza sello ausente, pendiente, ambiguo o divergente, entrada vacía, fecha imposible e id duplicado tras parsear. No aceptes un sello de otra sección. Devuelve junto al resultado `bateria: 'v1.1'`, `sha256Bateria` y `marcaCorte` del checkpoint. Los errores previos a conocer el universo invalidan el lote, sin presentar un conjunto vacío como correcto.
2. En `eval/oro-articulo.ts` exporta `extraerOroArticulo(casos: readonly EvalCase[], copias: readonly CopiaOro[]): OroArticulo`. Primero construye el universo completo desde los casos validados. `OroArticulo` lleva `valido, casos, denominadores, incidencias`. Cada caso conserva `id, tipo, estrato, fechaReferencia, normas, articulos` en orden de entrada. `estrato` toma `canario` si `canario === true`, luego `abstencion` si `respuesta_oro.abstencion_esperada` y `ordinario` en el resto. Mantén visibles los dos primeros estratos con sus recuentos separados y sin añadirlos al universo de recuperación. No uses la fecha sintética `9999-12-31` como vigencia real ni intentes subsanarla. No inventes anclas para abstenciones. Una incoherencia con el contrato sellado (canario sin su única expectativa artificial, ordinario sin citas o abstención con citas) invalida y se conserva.
3. En los ordinarios cuenta una vez por caso cada norma y cada identidad requerida `[norma_id, artículo canónico, version_fecha_vigencia]`. Mantén todas las exigencias de literal de la misma identidad y sus posiciones. No dejes que una repetición acertada tape una fallida. Fechas incompatibles para el mismo artículo, clave ilegible o alias de un mismo bloque con identidades distintas invalidan. Conserva los lugares fallidos. Usa claves estructurales, sin concatenaciones ambiguas. Da `denominadores` para `paresNorma, articulos, conjuntos` (casos con conjunto exigido no vacío), totales y desglose por `tipo`. No dependen del número de fuentes disponibles, de una bolsa, de un acierto ni de la eventual respuesta. Ningún fallo hace desaparecer un caso, una norma ni un artículo esperado. No calcules métricas de los brazos.
4. En `eval/copia-oro.ts` exporta `leerCopiaOro(pool: Pool, ids: readonly string[])`. Solo para los ids distintos de las expectativas ordinarias. Conserva también las ausencias. Lee en una única sentencia SELECT parametrizada con una vista MVCC común para todos los ids, checkpoint, fichas y bloques. Guíate por `db/migrations/001_init.sql:17-34`, `003_boe_copy.sql:2-8` y `src/cache/repo.ts:131-168,182-198`. Por ejemplo, parte de `unnest($1::text[]) WITH ORDINALITY`, conserva ids faltantes con uniones externas y lee los bloques de cada norma ordenados por `copy_position`. No llames por separado a `getMetadata` y `getFullText` (`src/sources/boe/local.ts:15-22,70-75`). No consultes búsquedas ni tablas de trozos. No introduzcas caducidad de caché.
5. Exige checkpoint singleton posterior al origen Unix y no futuro. Conserva `started_at` en UTC sin perder precisión. Exige `source = 'boe'`, identidad solicitada igual a `doc_id` e `id` de la ficha y `source_updated_at === copy_updated_at === metadata.fechaActualizacion` como cadenas originales, presentes y válidas con `sourceUpdateDate` de `repo.ts:55-62`. Descarta del origen filas de caché sin posición. Comprueba posiciones consecutivas desde cero sin duplicados de posición ni bloque, tal como guarda `repo.ts:146-159`. Valida en la frontera con Zod los campos de ficha, bloque y versiones de `src/domain/types.ts:4-15,28-59`, incluido `derogada?` de `src/sources/boe/parse.ts:38-47`. No conviertas una fecha ausente en la de hoy ni alteres bytes de texto o marcas. Un dato inválido genera un motivo ligado al id solicitado. Distingue error de lectura, corte inválido, ficha ausente, inconsistente y bloque ausente. El diagnóstico solo incluye códigos y claves de localización, sin mensajes de SQL, texto ni conexiones. Devuelve `{ marcaCorte, copias, incidencias }` y agrega los motivos al resultado puro sin perderlos ni recalcular denominadores a partir de las filas SQL.
6. `CopiaOro` contiene `norma, blocks, marcaOrigen, marcaCopia`. En el cálculo puro comprueba otra vez procedencia y marcas, incluso para la entrada directa. Una sola copia por norma solicitada, sin aceptar una copia extraña o ambigua. Cada bloque debe ser del BOE, de esa norma y tener identificador no vacío único. Para las expectativas v1.1 usa la clave de `normalizeArticleNumber` y `coincideArticulo` de `eval/judge.ts:25-29`, como `eval/run.ts:271-283`, sobre la rúbrica íntegra de los bloques de la norma. No reutilices `ANCLAS_CONTROL` ni construyas ids con prefijos. Exige un único bloque, aun si solo uno de dos candidatos satisface el fragmento. No uses el literal para decidir entre rúbricas. No interpretes una cifra inicial de un artículo compuesto como el entero simple.
7. Para este subconjunto de desarrollo las designaciones selladas son dígitos. Tras `normalizeText` exige que el número en la rúbrica de `Artículo` sea un miembro completo. Admite fin o puntuación `.` o `:` que termine el rótulo o separe por espacio el epígrafe. Ante continuación numérica `12.1`, sufijo cortado u otra forma dudosa deja incidencia sin inferir correspondencia. Si el juez devolviera varios candidatos no elimines la ambigüedad mediante ese filtro. No introduzcas otra gramática de texto libre ni cambies el juez. El código decide solo sobre rúbricas delimitadas del BOE y claves de v1.1.
8. Resuelve cada bloque a `fecha_referencia` con `resolveVigencia` de `src/core/vigencia.ts:7-51`. Respeta nulidad, baja incluida su fecha, baja sin fecha, ausencia de versión y marcadores de derogación, supresión y sin contenido. No uses `vigenciaAgotada` aislada como baja ni exijas que `idNorma` de la versión sea la norma base (`tests/core/vigencia.test.ts:145-179,192-217`). Exige texto no blanco y procedencia válida. Entre los inicios no posteriores a la referencia gana el más reciente y en éste la publicación más reciente. Conserva la distinción de ambas fechas, incluida retroactividad. Si sobreviven dos disposiciones o textos distintos en las mismas fechas máximas, marca `empate_version`. El desempate lexicográfico del chat no constituye prueba independiente. Las repeticiones idénticas de los cuatro campos de versión son una sola. No modifiques la resolución del chat.
9. Comprueba `version.fechaVigencia === version_fecha_vigencia` y cada `fragmento_literal` mediante `verifyQuote` (`src/core/quotes.ts:6-28`, `eval/run.ts:362-369`). No escojas otra versión porque contenga el fragmento. `vigenteDesde` es la fecha de vigencia elegida y `vigenteHasta` el siguiente inicio estrictamente mayor de ese bloque o `null`, extremo excluido, como en `src/indice/trozos.ts:121-145,163-173`. Comprueba pertenencia de la referencia al intervalo y guarda aparte `fechaDerogacion` y el estado de la ficha. Un fin abierto del bloque no anula la baja de la norma. No confundas el inicio con la publicación ni la fecha de la ficha.
10. En cada entrada de `articulos` conserva `normaId, articulo, fechaEsperada, posiciones, huellasLiterales, version, motivos`. Si no está acreditada, `version: null` y códigos explícitos de incidencia. Para una versión acreditada entrega todos los campos de `VersionPrevia` (`src/pipeline/contrato.ts:21-33`), más `vigenteDesde, vigenteHasta, fechaDerogacion, huellaFicha, huellaRubrica`. Registra `normaId` base y `blockId` reales, disposición `idNorma`, publicación, vigencia, referencia y `marcaFicha` exactas. Calcula `huellaPasaje` con SHA-256 hexadecimal minúsculo sobre `version.text` UTF-8 íntegro, sin recortar, normalizar, partir ni añadir encabezados. Rechaza sustituciones UTF-8 por sustitutos Unicode aislados. No sirve el digest del fragmento, del trozo ni el prefijo corto de versión del índice. Huella de rúbrica sobre `block.titulo` íntegro y de ficha sobre tupla fija JSON UTF-8 de campos de `NormaMeta` en orden de declaración más `derogada ?? false`. Sin volcar el cuerpo, texto, pregunta ni historial. Una discrepancia invalida el candidato completo con motivo, manteniendo el denominador y las demás filas.
11. Exporta `cotejarOroArticulo(referencia: OroArticulo, observado: OroArticulo): { coincide: boolean, motivos: string[] }`. Compara dos extracciones independientes, una destinada a revisión y otra de contraste. Verifica identidad y orden de casos, tipos, estratos, posiciones, exigencias (incluye SHA-256 de cada literal esperado por posición), denominadores y cada campo de procedencia, versión e intervalo. Compara también batería, sello y corte si vienen del lector. Si solo uno los trae, falla. No des por bueno el mismo total, ni una cabecera o huella declarada sin contrastar el contenido. Rechaza duplicados, faltantes, extras, incoherencia interna, incidencias y entradas inválidas aunque sean iguales. Una diferencia en cualquier campo comparado devuelve `coincide: false` con la ubicación y código del motivo, sin datos de texto. Ningún objeto devuelto comparte estado mutable con el llamante. Una coincidencia de dos extracciones no acredita la congelación del corpus entero ni reemplaza la revisión del coordinador.

## Comprobación previa

En `f059425` comprobé solo la estructura de los bytes de desarrollo de `eval/cases/v1.1.jsonl` tras cotejar su SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f` con `eval/PRERREGISTRO.md:20-29`. `CaseSchema` dio 105 ids únicos. Separando primero por `canario` y después por `respuesta_oro.abstencion_esperada` salen 5 canarios, 25 abstenciones sin citas y 75 ordinarios con 76 citas, 75 pares caso-norma, 76 identidades por caso sumadas y 75 conjuntos. Globalmente hay 51 pares norma-artículo en 8 normas con 13 fechas distintas de referencia. Control documental, sin ejecutar medición. No codifiques esos recuentos en la extracción.

Ejecuté estas sondas con datos inventados. La primera suministra al script histórico únicamente dos flujos en memoria. Nunca le pases informes de los brazos. Las dos primeras deben seguir dando el mismo diagnóstico.

```sh
python3 -I -B - <<'PY'
from io import StringIO
import json, runpy, sys
from unittest.mock import patch
n='BOE-A-2018-16673'
casos=[{'id':i,'tipo':'LITERAL','canario':i=='cebo',
 'citas_esperadas':[{'norma_id':n,'articulo':x,'version_fecha_vigencia':'9999-12-31' if i=='cebo' else '2000-01-01'} for x in xs]}
 for i,xs in [('par',['12','32']),('cebo',['12']),('ausente',['32'])]]
datos={'eval/cases/v1.1.jsonl':'\n'.join(map(json.dumps,casos)),
 'sintetico':json.dumps({'respuestas':[{'caseId':i,'bloquesPrevios':[n+'#a1-4']} for i in ['par','cebo']]})}
sys.argv=['bloques.py','sintetico']
with patch('builtins.open',side_effect=lambda p,*a,**k:StringIO(datos[p])):
 runpy.run_path('docs/evidencia/2026-12-12-bloques.py',run_name='__main__')
PY
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {coincideArticulo} from './eval/judge.ts'
console.log(['Artículo 12. Título','Artículo 012','Artículo 12 bis','Artículo 12.1','Artículo 12.º'].map(titulo=>coincideArticulo({titulo},'12')))
JS
```

Rc 0. El control antiguo dice `respondibles 3` y `con el artículo esperado 2 (66.7%)` al contar el canario y un conjunto parcial. El nuevo universo de este ejemplo tiene dos casos ordinarios, tres artículos requeridos y dos conjuntos, aunque uno falte. El juez devuelve `[ true, true, false, true, true ]`. El cuarto valor muestra el riesgo del prefijo decimal.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {CaseSchema} from './eval/schema.ts'
import {coincideArticulo} from './eval/judge.ts'
import {resolveVigencia} from './src/core/vigencia.ts'
import {verifyQuote} from './src/core/quotes.ts'
const sha=x=>createHash('sha256').update(x,'utf8').digest('hex')
const id='BOE-A-2018-16673', marca='20260102T010203Z', f='2000-01-01', ref='2012-01-01'
const norma={source:'boe',id,titulo:'Norma de prueba',rango:'Ley',ambito:'Estatal',fechaVigencia:f,
 vigenciaAgotada:false,derogada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:marca,
 url:'https://www.boe.es/buscar/act.php?id='+id,urlEli:null}
const literal='La muestra conserva el mismo fragmento en ambas redacciones.'
const c=CaseSchema.parse({id:'sintetico',version_esquema:'1.0',tipo:'LITERAL',pregunta:'Prueba',
 fecha_referencia:ref,respuesta_oro:{texto:'',abstencion_esperada:false},respuesta_corrupta:'',borrador_oro:'',
 terminos_clave:[],citas_esperadas:[{norma_id:id,articulo:'12',version_fecha_vigencia:f,fragmento_literal:literal}]})
const v={idNorma:'BOE-A-2000-1',fechaPublicacion:'1999-12-30',fechaVigencia:f,text:literal+'\nA '}
const v2={...v,fechaVigencia:'2015-04-04',fechaPublicacion:'2015-04-01',text:literal+'\nB'}
const b={source:'boe',normaId:id,blockId:'a1-4',titulo:'Artículo 012. Prueba',versions:[v2,v]}
const z={...v,text:v.text.trimEnd()}
const reproduce=x=>{const r=resolveVigencia(norma,{...b,versions:[v2,x]},ref)
 return coincideArticulo(b,'12')&&r.kind==='vigente'&&r.version.fechaVigencia===f&&verifyQuote(literal,r.version.text).ok}
console.log({anclas:[v,z].map(reproduce),mismoTexto:sha(v.text)===sha(z.text),atajo:b.blockId==='a12'})
const api=existsSync('eval/oro-articulo.ts')?await import('./eval/oro-articulo.ts'):undefined
function observar(versions){
 const copia={norma,blocks:[{...b,versions}],marcaOrigen:marca,marcaCopia:marca}
 return api?.extraerOroArticulo([c],[copia])
}
const a=observar([v2,v]),d=observar([z,v2]),t=observar([z,v,v2]),visto=a?.casos[0]?.articulos[0]?.version
console.log({oro:a?.valido??false,empate:t?.valido??null,cambio:d?api.cotejarOroArticulo(a,d).coincide:null})
if(!a?.valido||!d?.valido||t?.valido!==false||api.cotejarOroArticulo(a,d).coincide||
 visto?.huellaPasaje!==sha(v.text)||visto?.vigenteHasta!==v2.fechaVigencia||visto?.blockId!=='a1-4')process.exitCode=1
JS
```

Rc 1. `{ anclas: [ true, true ], mismoTexto: false, atajo: false }` y `{ oro: false, empate: null, cambio: null }`. La única diferencia entre las redacciones es un espacio final. Las dos cumplen el anclaje, sus SHA íntegros difieren y el id real del ejemplo es `a1-4`. Repite con el instrumento. Debe dar rc 0 y segunda línea `{ oro: true, empate: false, cambio: false }`.

Controles adicionales de coordinación en `6b3d905`. La primera sonda dio 0 y la segunda 1. Los dos módulos faltan. La batería de desarrollo conserva su SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`, 105 casos, cinco canarios, 25 abstenciones ordinarias, 75 conjuntos y 75 pares norma-caso, con 76 citas. No fijes los denominadores en el código.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 node --import tsx --input-type=module <<'JS'
import pg from 'pg'
import {coincideArticulo} from './eval/judge.ts'
const leer=pg.types.getTypeParser(1184,'text')
const a=leer('2024-01-02 00:00:00.123456+00'),b=leer('2024-01-02 00:00:00.123457+00')
console.log(a.toISOString(),b.toISOString(),a.getTime()===b.getTime())
console.log(['Artículo 12. bis. Título','Artículo 12: ter','Artículo 12. Título'].map(titulo=>coincideArticulo({titulo},'12')))
JS
```

Observado `2024-01-02T00:00:00.123Z` dos veces, igualdad `true` y tres coincidencias del juez. Es una demostración de las dos limitaciones, no una orden de modificar el juez ni el analizador global de pg.

## Archivos que puedes tocar

- `eval/oro-articulo.ts`
- `eval/copia-oro.ts`
- `tests/eval/oro-articulo.test.ts`
- `tests/eval/copia-oro.db.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- TDD. En `tests/eval/oro-articulo.test.ts` prueba la extracción y el cotejo puros. Cubre los ejemplos anteriores, `a12` con título ajeno, `a1-4` con rúbrica correcta, alias numéricos, sufijos, decimal, dos candidatos incluso si solo un literal encaja y bloque ajeno. Prueba dos normas con el mismo id de bloque. Mismo caso con dos artículos, duplicado exacto y dos fragmentos distintos del mismo artículo, uno fallido. Canario, abstención y ordinario ausente con sus estratos y denominadores. Misma cita en dos casos a distinta fecha. Ninguna pérdida de denominador aunque no haya copia alguna.
- En la misma suite prueba día anterior, inicio y fin exclusivo, versiones futuras, baja, nulidad, marcadores, corrección publicada después, empate de máxima publicación y fechas repetidas idénticas. Usa fast-check para permutar versiones y preservar las entradas. Varía de uno en uno disposición, norma, referencia, ids, publicación, inicio, fin, marca, estado, URL, título, rúbrica y un byte fuera del literal (espacio, salto de línea, NFC/NFD). Comprueba de forma independiente los hashes UTF-8 con texto no ASCII y que no valen los de un fragmento o una partición. Desplaza dos redacciones entre casos conservando totales. No basta que coincidan las dos huellas de cabecera. Dos informes inválidos nunca acreditan el cotejo.
- En `tests/eval/copia-oro.db.test.ts` prueba el lector y la entrada de desarrollo. Inyecta con Vitest solo en la lectura de los dos ficheros bytes y secciones sintéticos, sin reemplazar criptografía ni Postgres. Verifica las rutas exactas, que no se buscan otros archivos y que no hay consultas si falla el sello, la unicidad o el esquema. Incluye bytes alterados, UTF-8 inválido, CRLF, LF final, id repetido, fecha inválida, secciones duplicadas y otro sello ajeno. Sin tocar ficheros reales. Prueba con `tests/indice/copia.ts:14-34`, `createPgBoeCopyRepo` y normas y casos inventados en el esquema temporal. Comprueba varias normas en una sola sentencia parametrizada de lectura, filas de caché ajenas con posición nula, ausencia, posición repetida o hueco, sellos compactos e ISO, discordancia de cada marca y de metadata, checkpoint ausente o futuro, JSON de versiones inválido, cambio de texto sin mover marca e índice vacío. Sin filtros que oculten la incidencia. Comprueba el cierre del esquema aun si falla la lectura.
- En el puro comprueba que `Artículo 12. bis. Título`, `Artículo 12: ter`, `Artículo 12. 1`, `Artículo 12.º` y variantes con espacio Unicode no acreditan el 12 simple. Contrasta con `Artículo 12. Título`, `Artículo 12: Título` y `Artículo 12.`. Si el juez daba dos candidatos, conserva la ambigüedad. No supedites la prueba al título concreto del ejemplo.
- En la BD de prueba fija dos cortes pasados que difieran en un microsegundo como arriba. Misma marca exacta al cambiar el huso de la sesión PG y marcas diferentes entre esos dos instantes. Ensaya al menos UTC y otra zona, garantizando que SELECT usa la conexión configurada. Compara los resultados completos y comprueba la divergencia del corte. Usa, por ejemplo, texto ISO UTC con seis decimales producido en la propia consulta, sin pasar la identidad del instante por Date o números de coma flotante. Conserva el orden temporal al comprobar el futuro. Rechaza también `infinity`, `-infinity`, el origen Unix y un corte anterior. Nada de cambiar configuración global o de sesión persistente. Si abres transacción de prueba, haz rollback en finally, también tras fallo.
- Raíz asignada, ninguna orden de más de cinco minutos. Pruebas costosas con `{ timeout: 35_000 }` como en `tests/eval/run.test.ts:275,316,345` si procede. Comprueba ausencia de `.env.local` en la raíz y en web, también como enlace, sin abrirlos. Si aparecen detén las pruebas e informa. No crees ni enlaces entornos. Usa el envoltorio normal de verificación con `export GITHUB_ACTIONS=false N8N_LIVE=0` antes de todas las órdenes, sin mostrar ni cargar variables de credenciales. El control de destino de `herramientas/lib/postgres.mjs:10-15,31-41` trata el archivo local ausente y usa la configuración de ejemplo. No sustituyas sus protecciones. Solo Postgres local desechable `verif_*` del envoltorio, comprueba destino, ejecución efectiva y limpieza sin mostrar conexiones. `pnpm test` y `pnpm mutar` ya se encolan. Acota cada orden pesada, incluidas las repeticiones por tramo, con `timeout -k 8 280` por fuera de la orden completa, contando la espera de la cola. Ante asignaciones de entorno usa `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`. Preserva el rc y distingue espera, ejecución y limpieza.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-oro.ts
git diff --check
```

- Guarda salidas largas y cada `reports/mutation/mutation.json` por fuente, intento y tramo en `tmp_codex/salidas/`. Si una fuente no cabe, por funciones completas incluidos tipos y módulo cubre desde 1 hasta `awk 'END { print NR }' "$archivo"` con tramos contiguos inclusivos sin solapes. Ejecuta `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"` por tramo. Coteja bytes finales, rutas, extremos y unicidad por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sin promediar. Por fuente informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`, `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste añadiendo `Timeout` y `RuntimeError` solo al denominador. Si falta una fuente puntuable, una función no cabe o la evidencia es parcial, declara el bloqueo.

## Aceptación

- Referencia reproducible sin conocimiento de lo recuperado por los brazos, identidad demostrada por versión completa y conjunto de expectativas invariable. Invalida y localiza cada divergencia, sin ventajas por omisiones. Pruebas y verificación correctas, ≥ 85 % de mutación por fuente. Sin cambios en chat, juez, datos, prerregistro, herramientas ni controles. Cero evaluación de brazos, llamadas externas o gasto.
- En `tmp_codex/RESULTADO.md` deja Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rojos y verdes, rutas, cifras, omitidos, procedencia de la prueba, límites del cotejo y lo pendiente. No presentes los ejemplos como oro revisado, resultado de cobertura ni autorización para medir.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: revisar el candidato y preparar el manifiesto final separado de los brazos. Congelar contenido, marca, copia e índices antes y después del par. Prerregistrar y auditar con D33 el protocolo, cribado y métricas de B, incluida recuperación de norma entre las cinco primeras, identidades completas y casos con todos sus artículos. Separar después universo léxico y cobertura vectorial de la híbrida. Siguen fuera de F los planes congelados, gasto, mando por réplica y reglas de parada. Se propone invalidar empates que solo resuelve el criterio lexicográfico y remitir a revisión las rúbricas dudosas, sin cambios al juez.
- PENDIENTE DEL PROPIETARIO: cualquier decisión sobre gastos, controles o cambio de modelo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
