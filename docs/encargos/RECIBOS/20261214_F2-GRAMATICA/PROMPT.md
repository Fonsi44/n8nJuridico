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

# F2-GRAMATICA · Leer la misma designación en una cita y en la rúbrica del BOE

Complejidad: alta (gramática cerrada, compatibilidad del chat y posiciones en el original)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Base efectiva `247f225b2aaf220f8ef635d4a66d6b72752356b3`, `herramientas/tarjetas.json:102`. Lee primero `docs/superpowers/specs/2026-12-14-comprobador-citas-design.md:9-29,35-51,90-102,112-134` y el Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,75-99,105-110`. También D5, D7, D22, D27, D34 y D35 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md:39-47,54-59` y el contrato inicial de `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md:150,166`. Las ramas retiradas solo aportan casos difíciles. No copies sus analizadores ni prolongues sus reglas de texto libre.
- `pjm search "comprobador de citas"` (evt_d5d10cb0a4c1462c83b5), `pjm search "gramática"`, `pjm search "normalizeArticleNumber"` y `rg -i 'leerDesignaciones|leerRubrica|designación de artículo|claveArticulo|normalizeArticleNumber' docs/`. `pjm precheck src/core/normalize.ts` avisa de cuatro cambios en treinta días. El normalizador de `src/core/normalize.ts:20-30` elimina ceros sin convertir a número JS. Conserva los contratos de `tests/core/normalize.test.ts:23-56` y `tests/core/propiedades.test.ts:115-132`. El selector de chat, `src/pipeline/select.ts:7-15,28-37`, tiene su propio buscador y admite números escritos en letras. Deja ese buscador intacto. El comprobador solo acepta las formas de la spec.
- La tarea acaba al devolver las designaciones con sus posiciones y la clave del artículo. La forma de la norma y el contexto de la cita corresponden a F2-DETECTOR. El mapeo de rúbrica a bloque y la fecha corresponden a F2-DIMENSIONES2. El `block_id` no es la clave del artículo. No leas la base de trabajo, evalúes vigencia, valides un apartado ni añadas disposiciones. Sin catálogo real, datos personales, web, modelos, gasto, instalaciones ni cambios en controles o prerregistro.

## Lo que hay que hacer

1. Empieza en rojo con un caso ejecutable del normalizador y la batería de la gramática. En `src/comprobador/gramatica.ts` implementa un analizador puro, sin dependencias de `core/normalize`, catálogo, BD ni detector. Una sola regla para el número, ordinal y sufijo, consumida por la lectura de designaciones, de rúbricas y por el adaptador de compatibilidad. No dupliques el listado de sufijos entre el analizador, las rúbricas y el adaptador. La lista preexistente del selector del chat, externo al encargo, se queda intacta. No normalices el texto completo ni uses `normalizeText`, que reescribe signos y espacios (`src/core/normalize.ts:11-18`).
2. Define esquemas estrictos de Zod e infiere los tipos, como en `src/comprobador/comparador.ts:16-39`. Exporta `designacionArticulo` y `lecturaDesignaciones` y sus tipos `DesignacionArticulo` y `LecturaDesignaciones`. Valida en ejecución las salidas. Contrato según la spec, líneas 130-134, y los límites confirmados por coordinación. `lecturaDesignaciones` exige un array no vacío con al menos un artículo o intervalo válido. Una colección solo de `no_reconocida` no es una lectura. Verifica en el esquema tramos enteros seguros, no negativos y no vacíos, ordenados y sin solapes entre elementos. En `intervalo` exige `inicio === desde.inicio`, `desde.fin < hasta.inicio` y `fin === hasta.fin`. Los dos extremos deben ocupar posiciones distintas aunque tengan el mismo número. Un elemento `no_reconocida` solo aporta tipo y el tramo íntegro del miembro fallido, nunca una clave o un extremo recuperado.

```text
type Tramo = { inicio: number, fin: number }
type DesignacionArticulo = Tramo & {
  numero: string, ordinal: 'º' | '.º' | 'ª' | null, sufijo: Sufijo | null,
  apartado: string | null, letra: string | null
}
type Elemento =
  | { tipo: 'articulo', articulo: DesignacionArticulo }
  | (Tramo & { tipo: 'intervalo', desde: DesignacionArticulo, hasta: DesignacionArticulo })
  | (Tramo & { tipo: 'no_reconocida' })
type LecturaDesignaciones = Elemento[]
leerDesignaciones(texto: string, desde: number, hasta = texto.length): LecturaDesignaciones | null
leerRubrica(titulo: string): DesignacionArticulo | null
claveArticulo(d: DesignacionArticulo): string
normalizarArticuloCompatible(s: string): string | null
```

3. Por acuerdo con coordinación, solo F2-DETECTOR encuentra los límites del patrón completo. La llamada de dos argumentos del plan lee exactamente desde el primer dígito indicado hasta el final de la cadena. El tercer parámetro opcional permite al detector entregar el fin exclusivo del campo X ya delimitado por su patrón cerrado, con los índices del escrito entero. No busques otro inicio, no adivines una norma ni acortes un campo fallido hasta que pase. Exige índices enteros seguros en `0 <= desde < hasta <= texto.length` y cortes válidos UTF-16. No admitas un corte dentro de un número, palabra, secuencia con marca combinante, pareja subrogada o designación numérica con barra. Comprueba ambos lados del corte en el original. Impide que el punto interno de `9.1` o `9.º bis` deje un entero aislado y que cualquiera de los lados de `9/2020`, incluso con espacios, se lea por separado. Rechaza también el final justo antes de una marca combinante o de un guion de corte de palabra que continúa en la línea siguiente. Un punto interno de apartado no debe separar ni siquiera un artículo con sufijo de su apartado. Acota la inspección a la vecindad léxica de los extremos y al separador con sus espacios contiguos. Nunca reconstruyas el contexto general ni recorras el prefijo del documento. Mantén el trabajo lineal en el campo y sus fronteras. Exige consumo completo del campo. Si una designación aislada no encaja, devuelve null. Nunca emitas su prefijo válido.
4. Cada tramo es `[inicio,fin)` sobre las unidades UTF-16 originales de JS. `texto.slice(inicio,fin)` devuelve exactamente la forma leída, con ceros, ordinal, sufijo, apartado, letra y separadores interiores, sin conectores exteriores. Los intervalos conservan su propio tramo y ambos extremos en orden de lectura, sin expandirse. Exige tramos no vacíos en el campo, ordenados y sin solapes entre elementos. Conserva las repeticiones. No devuelvas objetos parciales si fallan los índices o el esquema.
5. El artículo simple empieza con una secuencia no vacía de dígitos ASCII. Admite ordinal opcional inmediato `º`, `.º` o `ª` y como máximo un sufijo completo, pegado o separado. Para `numero` elimina solo los ceros iniciales que dejen al menos un dígito. Usa cadenas incluso por encima del máximo entero seguro. `Sufijo` contiene exactamente los diecinueve valores de la spec, líneas 36-38, en minúsculas NFC. `bis, ter, quáter, quinquies, sexies, septies, octies, nonies, decies, undecies, duodecies, terdecies, quaterdecies, quindecies, sexdecies, septdecies, octodecies, novodecies, vicies`. Reconoce el token completo, incluidas las formas que empiezan igual. `claveArticulo` devuelve `numero` o `numero + "-" + sufijo`, sin ordinal, apartado ni letra. Así se obtienen `9`, `9-bis`, `9-quáter` y `15-ter`.
6. Tras el artículo admite un único apartado opcional escrito como punto seguido de dígitos o como la palabra completa «apartado» separada del número y del artículo por espacios. Guarda sus dígitos como cadena. Después admite una letra opcional de la a a la z o ñ, separada y seguida de `)`, también sin apartado. Guarda la letra en minúscula, sin el paréntesis. Distingue `.º` de `.1`, `a)` de la preposición de un intervalo e `y)` del nexo de una lista. La comprobación de los dos extremos precede a aceptar el dígito anterior o posterior a un punto. En `9.1` la única lectura es el artículo 9 con apartado 1 al entregar el campo entero. No infieras apartados, letras, incisos ni identificaciones. Nulos expresos al faltar componentes.
7. Compara palabras fijas en NFC sin distinguir caja y conservando tildes. Admite espacio duro, tabulación o salto de línea donde se admite separación. Solo dentro de una palabra fija permite reconstruir un corte de PDF con guion de final de línea seguido de LF o CRLF si la palabra completa coincide. No concatenes números ni quites signos en general. Mantén un cursor sobre el original y transforma solo el token para comparar. No confundas «9. undecies» con «9» ni con «9.º undecies». Para «9. undecies» la salida acordada es null.
8. Una enumeración separa elementos por coma y admite «y» como nexo final con separación. No extiendas el sufijo, apartado o letra al vecino. Un elemento delimitado de forma inequívoca que no encaja se conserva por su tramo como `no_reconocida` si hay otros válidos. Ejemplo «9, 10 inventado y 12» conserva 9 y 12 y el tramo de «10 inventado». Conserva el tramo completo del inciso malformado también si ocupa el primer o último lugar o contiene un intervalo malformado. Excluye únicamente el separador de la enumeración y los espacios exteriores. Si no hay ninguno válido, la lista está vacía, se repite el delimitador o los límites son inciertos o vacíos, devuelve null. Un intervalo `X a Y` tiene dos extremos completos y la palabra «a» separada. Un extremo malformado invalida todo ese elemento. Nunca emitas un extremo suelto, artículos intermedios ni deducciones de existencia o vigencia.
9. `leerRubrica` exige la rúbrica entera «Artículo» seguida de separación y un artículo simple con ordinal o sufijo opcionales. Acepta espacios exteriores, no devuelve el prefijo «Artículo» en el tramo. Excluye artículos en letras, números sin rótulo, apartados, letras, listas, intervalos y títulos con cola. No consultes `block_id`. Para `Artículo 15 ter` exige `15-ter`, incluso cuando el bloque sea `a1-2` (Plan 5:84-88).
10. En `src/core/normalize.ts` sustituye únicamente el cuerpo de `normalizeArticleNumber(s: string): string | null` por la delegación a `normalizarArticuloCompatible` y añade la importación. Este adaptador consume una designación simple completa con el mismo analizador. Conserva el recorte exterior, los prefijos opcionales `artículo `, `art ` y `art.` con su espacio opcional tras el punto, `4bis` y el caso `000`. Según el acuerdo con coordinación, solo para compatibilidad con los consumidores previos admite además `quater` y `novies` con claves históricas `9-quater` y `9-novies`. No incorpores esas dos grafías a la lista cerrada del comprobador. Ni la lectura de rúbricas ni la de citas pueden pasar por el modo de compatibilidad. Documenta en RESULTADO la limitación de cobertura. Coordinación observó en la copia estatal fresca con posición tanto `a1-2` de `BOE-A-2000-323` («Artículo 15 ter») como rúbricas con `quater` y `novies`. Estas dos últimas grafías quedan fuera, sin fusionarlas con `quáter` o `nonies` ni ampliar la lista. No reproduzcas la consulta sobre la base de trabajo. Mantén null para todo lo que no sea un artículo simple en esa función.

## Comprobación previa

Sondas ejecutadas en `3fb4e45` sobre código y muestras locales. Coordinación repitió ambas en `247f225`, con los mismos resultados y los archivos de alcance sin cambios. En la copia local se observan también las grafías históricas `quater` y `novies`. Documenta la abstención en el comprobador y la separación del adaptador histórico sin ampliar la lista de la spec. La lista se toma de la spec, líneas 36-38, los formatos históricos de las pruebas citadas y el campo con emoji es sintético.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const {normalizeArticleNumber:n}=require("./src/core/normalize.ts")
const sufijos="bis ter quáter quinquies sexies septies octies nonies decies undecies duodecies terdecies quaterdecies quindecies sexdecies septdecies octodecies novodecies vicies".split(" ")
const faltan=sufijos.filter(x=>n("9 "+x)===null)
console.log("faltan",faltan.length,faltan.join(","))
for(const s of ["9.º bis","9 novies","9 nonies","9 qua\u0301ter","9 quater","art. 0009007199254740993 decies","000","Artículo 15 ter","Ley 9/2020","9 a 12","9, 10 y 12","9.1 a)"])console.log(s,n(s))
const t="📜 «Arti\u0301culo 09.º\u00a0bis.2 a) de la LEC»"
console.log([t.indexOf("09"),t.indexOf(" de la")],t.slice(t.indexOf("09"),t.indexOf(" de la")))
if(faltan.length||n("9.º bis")!=="9-bis")process.exitCode=1'
```

Salida 1. Faltan 12 de 19 sufijos, `quáter, nonies, undecies, duodecies, terdecies, quaterdecies, quindecies, sexdecies, septdecies, octodecies, novodecies, vicies`. `9.º bis` y `9 quáter` dieron null. `9 novies` dio `9-novies`, `9 quater` dio `9-quater`, `000` dio `0` y el valor grande dio `9007199254740993-decies`. `Artículo 15 ter` ya da `15-ter`. La posición calculada por `indexOf` fue `[14,27)` y el corte fue «09.º bis.2 a)». Los null de `Ley 9/2020`, intervalo, lista y apartado son controles de la API simple y deben mantenerse.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const {readFileSync}=require("node:fs"),path="tests/fixtures/boe/"
const {parseFullText}=require("./src/sources/boe/parse.ts")
const {normalizeArticleNumber:n}=require("./src/core/normalize.ts")
const bloques=parseFullText("BOE-A-1994-26003",readFileSync(path+"lau-texto.xml","utf8"))
const rubricas=bloques.map(b=>b.titulo).filter(t=>/^Artículo\s/.test(t))
console.log("bloques, artículos, aceptados como números completos",bloques.length,rubricas.length,rubricas.filter(t=>n(t)!==null).length)
console.log(rubricas.slice(0,3),rubricas.filter(t=>t.includes("bis")).slice(0,3))
'
```

Salida 0. De 90 bloques hay 53 rúbricas iniciadas por «Artículo » y el normalizador acepta las 53. Incluyen «Artículo 9 bis» y «Artículo 21 bis». Es una muestra de regresión de la copia de prueba, sin medir la cobertura general de la gramática.

Coordinación comprobó también en `247f225` que al pasar al normalizador actual solo el recorte `[0,5)` de «9 ter-\ndecies» o de la variante CRLF, se obtiene `9-ter` y la cadena entera da null. En «9 bis.1» los recortes `[0,5)` y `[6,7)` producen `9-bis` y `1`. Es un control del riesgo de recortar previamente. El nuevo lector recibe el texto original para que pueda reconocer esas fronteras.

## Archivos que puedes tocar

`src/comprobador/gramatica.ts`, `tests/comprobador/gramatica.test.ts`, `src/core/normalize.ts`, `tests/core/normalize.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/core/normalize.test.ts` cubre `src/core/normalize.ts`. Primero acredita el rojo por el resultado observado para «9.º bis», «9 nonies» y «9 quáter» en NFD, antes de añadir la nueva importación. Conserva todos los casos y expectativas anteriores. Comprueba los prefijos, dos grafías históricas, ceros, valor grande, mayúsculas y consumo completo. Repite sin editar `tests/core/propiedades.test.ts` y `tests/pipeline/select.test.ts:59-96`.
- `tests/comprobador/gramatica.test.ts` cubre `src/comprobador/gramatica.ts`. Usa una tabla esperada independiente de los exports de producción para los 19 sufijos, los tres ordinales, apartado por las dos vías, letra, espacios y ausencia de componentes. Contrasta cada clave en designación, rúbrica y API simple cuando corresponda. Asegura que `nonies` y `quáter` pasan, pero `novies` y `quater` quedan solo en el adaptador. Valida con esquemas estrictos y prueba campos extra, tramo vacío o invertido, tipo, sufijo y componentes incoherentes.
- Comprueba `leerDesignaciones("9, 10 y 12", 0)` con tramos `[0,1)`, `[3,5)` y `[8,10)`. Verifica ausencia de arrastre en «9 bis.1 a), 9 y 10 apartado 2», «9, 10 inventado y 12» y repetidos. «9 a 12» es un único intervalo de `[0,6)` con extremos `[0,1)` y `[4,6)`. Prueba sufijos en extremos y rechazo de «9 a», «9 a 12 falso», doble conector y «9–12». Contrasta `9.º bis`, `9.1 a)` y `9 a)`.
- Prueba «9 y)» como artículo único con letra `y`. En «9 falso, 10 y 12», «9, 10 y 12 falso» y «9, 10 a 11 falso y 12» conserva por `slice` el tramo entero de «9 falso», «12 falso» y «10 a 11 falso», respectivamente, con los otros miembros válidos. Comprueba null para vacío, «9,, 12», «9, , 12», límites inciertos, solo miembros inválidos y separador colgante. Prueba directamente el rechazo por el esquema de array vacío, solo rechazos, tramos desordenados o solapados, intervalo con extremos intercambiados o en la misma posición y tramo exterior distinto de los límites de los dos extremos.
- En la primera sonda, `leerDesignaciones(t,14,27)` debe recuperar exactamente el corte, número `9`, ordinal `.º`, sufijo `bis`, apartado `2` y letra `a`. Exige null si se le entrega además la cola «de la LEC» dentro de X. Incluye NFD en la propia designación, comillas tipográficas exteriores, `ARTÍCULO 24`, `Artí-\nculo 9 bi-\r\ns`, espacios duros y saltos. Comprueba `slice` en cada miembro con posiciones calculadas independientemente. Usa fast-check con `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10`). Una normalización que desplace cualquier extremo debe romper una prueba.
- Exige null en `leerDesignaciones("9.1",0,1)`, `leerDesignaciones("9.1",2)`, `leerDesignaciones("9.º bis",0,1)`, `leerDesignaciones("9/2020",0,1)`, `leerDesignaciones("9/2020",2)` y en `leerDesignaciones("9\u0301",0,1)`. En «9 / 2020» prueba `[0,1)` y `[4,8)`, también con espacios duros. Contrasta los dos lados de «9/ 2020». Controles positivos `leerDesignaciones("9.1",0)` y `leerDesignaciones("«9.1»",1,4)` deben dar número 9, apartado 1 y tramos originales `[0,3)` y `[1,4)`.
- Prueba los dos saltos LF y CRLF en «9 ter-\ndecies». `leerDesignaciones(t,0)` debe dar el artículo completo con clave `9-terdecies` y tramo original. `leerDesignaciones(t,0,5)` debe devolver null. En «9 bis.1» exige la clave `9-bis` y apartado `1` al leer el campo entero, y null con `[0,5)` y `[6,7)`. En «9 ter» sin continuación exige `9-ter`.
- Rechaza como unidad vacíos, índices negativos, fuera de rango o fraccionarios, cortes dentro de una pareja subrogada, marcas o dígitos, `9/2020`, `Ley 9/2020`, `9. undecies`, `9.º inventado`, `9 bis ter`, `9bisX`, `9.1.2`, «Artículo 15 ter resto», disposiciones y ordinales no previstos. Ningún fallo puede convertirse en un artículo más corto. Para la LAU usa el parser y el XML reales de la segunda sonda. Comprueba las 53 rúbricas, con claves esperadas independientes al menos para 9 bis, 21 bis y el ejemplo 15 ter del plan. No calcules la verdad únicamente por concordancia entre consumidores del mismo código.
- Mide aparte el crecimiento del analizador con un texto sintético de 100 páginas y sus fracciones (Plan 5:105-110). Fija el patrón, los caracteres por página y las llamadas por campo. Incluye listas extensas y un sufijo fallido al final, controla las salidas y registra tamaños, repeticiones, tiempos y máximo ensayado en RESULTADO. Evita recorrer repetidamente el prefijo del documento o reintentar todos los finales. No introduzcas un umbral de reloj frágil en Vitest ni atribuyas al detector una medición de gramática.
- Desde la raíz del árbol asignado, sin instalaciones, ejecución de más de cinco minutos ni colas anidadas (`package.json:13,17,30`). Para las pruebas pesadas aplica `{ timeout: 35_000 }` como en `tests/indice/embeber.test.ts:119`. La focal es local y no necesita BD. Producto y mutaciones solo con base propia `verif_*` del Postgres Docker local (`herramientas/lib/codex.mjs:18-19`, `herramientas/lib/postgres.mjs:10-15,35-64`). Antes de editar lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Acredita la limpieza de la base temporal sin mostrar la conexión.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/core/normalize.test.ts
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/comprobador/gramatica.test.ts tests/core/normalize.test.ts tests/core/propiedades.test.ts tests/pipeline/select.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/gramatica.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/core/normalize.ts
```

- Conserva `reports/mutation/mutation.json` de cada orden antes de la siguiente con nombre propio por archivo e intento en `tmp_codex/salidas/`. Si una fuente no cabe, aplica el precedente de `docs/encargos/RECIBOS/20261214_F4-PALANCAS/ENCARGO.md:74-75`. Divide esa fuente de la línea 1 a `awk 'END { print NR }' "$archivo"` en tramos contiguos sin solapes por funciones completas, incluidos tipos, auxiliares y código de módulo. Ejecuta `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate "${archivo}:${desde}-${hasta}"` por tramo. Conserva intentos e informes separados. Coteja bytes finales, extremos y ausencia de huecos y duplicados por ubicación completa, mutador y sustitución. Agrega estados de un informe completo por tramo de la fuente final, sin promediar porcentajes. Si una función no cabe o no se acredita la fuente entera, informa del bloqueo sin alterar los controles.

## Aceptación

- Los dos consumidores comparten una única gramática. Intervalos y listas mantienen posiciones del original y un miembro inválido nunca se convierte en otro válido. Las dos sondas dan salida 0, sin regresiones del chat. No se resuelven normas, artículos existentes, fechas ni citas fuera del campo entregado.
- Tras los rojos, todas las órdenes terminan con rc 0 o se acreditan todos los tramos completos de la fuente que lo requiera. ≥ 85 % de mutación por cada fuente sin contar los tiempos agotados (Plan 5:25 y spec:134). Informa por estado, omitidas, supervivientes, agotados y repeticiones. En RESULTADO incluye órdenes, tiempos, rc, cobertura de casos, tamaño ensayado, limpieza y límites pendientes. No anuncies la cifra de detección de la batería.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
