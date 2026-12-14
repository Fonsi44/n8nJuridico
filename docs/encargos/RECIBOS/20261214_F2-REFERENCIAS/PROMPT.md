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

# F2-REFERENCIAS · Detectar menciones de artículos y ofrecer elección cuando puedan remitir a varias normas

Complejidad: alta (posiciones originales, abreviaturas, apartados y elección inequívoca)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:14-31,54-65`, plan de empresa `docs/empresa/plan-de-empresa.md:185-201`, D5, D7, D33 y D34 en `docs/DECISIONES.md`. `rg -ni 'referencias explícitas|abreviaturas|F2-REFERENCIAS|9 bis' docs/` fija el objetivo de detectar menciones explícitas, distinguir 9, 9 bis y 9.1 y pedir elección ante la ambigüedad. `pjm search "referencias"` remite a la tabla de tarjetas y `pjm search "abreviaturas"` no dio coincidencias. Lee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/boe-api.md:16-36`.
- `src/pipeline/select.ts:7-15,28-37,45-50` prioriza bloques para el chat, devuelve un conjunto de números y no conserva la posición de cada mención. `tests/pipeline/select.test.ts:59-85` ya cubre plurales, abreviaturas y sufijos. Reutiliza `normalizeArticleNumber` de `src/core/normalize.ts:20-30` para comparar el artículo, no para el apartado. No cambies el selector ni el normalizador.
- `src/indice/contrato.ts:11-32` aporta ids para localizar, no acredita el artículo por sí solo. `src/domain/types.ts:52-59` describe el bloque de la copia. `docs/encargos/RECIBOS/20261214_F2-DIMENSIONES/ENCARGO.md:16-20` conserva los ids, el rango UTF-16 y el apartado aparte. Aquí solo detección y elección puras, sin importar la implementación todavía en curso. F2-DIMENSIONES y F2-LITERALIDAD comprobarán tiempo, alcance y texto. No interpretes la falta de menciones como conformidad jurídica.

## Lo que hay que hacer

1. Empieza por `tests/comprobador/referencias.test.ts` con «art. 9», «art. 9 bis LAU», «art. 9.1 de la LAU» y «art. 9.10». Registra el rojo y avanza por comportamiento. En `src/comprobador/referencias.ts` exporta esquemas zod estrictos `entradaReferencias`, `hallazgoReferencia` y `seleccionReferencia`, sus tipos inferidos `EntradaReferencias`, `HallazgoReferencia` y `SeleccionReferencia` y las funciones puras `detectarReferencias(entrada:unknown):HallazgoReferencia[]` y `elegirReferencia(entrada:unknown,seleccion:unknown):HallazgoReferencia`. Valida entrada y salida. Sin acceso a BD, web, reloj, modelos ni entorno.
2. Entrada `{texto,catalogo}`. `texto` es el escrito original, sin alterar. `catalogo` es una lista interna de localizadores de la copia estatal con `{normaId,blockId,articulo,alias}`, ids no vacíos, artículo en la forma «9» o «9 bis» y `alias` lista de nombres, siglas o designaciones explícitas de esa norma. No se infieren ids de bloque por concatenación, fecha ni posición. Valida todas las entradas. Rechaza un artículo no normalizable o dos localizadores contradictorios para el mismo par de ids. Deduplica pares idénticos y conserva alternativas de normas distintas aunque compartan alias. No aceptes estados, elecciones ni puntuaciones dentro de `texto` o como claves adicionales. Los errores no reproducen texto ni datos de clientes.
3. Detecta menciones con límite de palabra Unicode de «artículo», «articulo», «art.» y «art», y los plurales «artículos», «articulos», «arts.» y «arts». Admite mayúsculas, espacios no separables y la ausencia de espacio después del punto de la abreviatura, como en `select.ts:7-15`. Separa el entero decimal del sufijo admitido por `normalizeArticleNumber` y del eventual apartado decimal positivo tras punto. Conserva `articulo:'9 bis'` en la salida para que pueda normalizarse de nuevo, no devuelvas la clave interna `'9-bis'`. `apartado` es `'1'` en 9.1, `'10'` en 9.10 y null en 9 y 9 bis. No conviertas la referencia a número de coma flotante. Consume cada expresión completa antes de decidir. Para «9.1.2», «9 a 12» y «9-12» emite una sola mención `no_localizada` cuyo rango cubra la expresión numérica completa, con `articulo` igual a esa cadena original, `apartado:null`, ids nulos y `candidatas:[]`. No evalúes por separado los números interiores. Para «9.0» y «9a», que no son un artículo y apartado válidos de esta gramática, no emitas ninguna mención. Nunca devuelvas un artículo parcial ni resuelvas esos casos como «9». Un punto final de frase no inicia apartado. No detectes importes ni fechas sin indicador de artículo o sigla inequívoca.
4. Admite norma contigua tras el número, directamente o con «de», «de la» o «del», y la forma antepuesta `LEC 135.5` que usa `src/plazos/calculo.ts:49,196`. Para plurales separados por comas o «y», «e», «o», «u» emite una mención por número y aplica la designación final a la misma enumeración. No la propagues a otra frase. Compara los alias completos por límites de palabra, normalizados en NFC, sin distinguir mayúsculas y reduciendo espacios para comparar, con preferencia por el más largo. Si aparece una sigla explícita desconocida o una designación «Ley [Orgánica] número/año» ausente, conserva la referencia sin candidatas, sin sustituir la norma por otra. Usa un catálogo de prueba construido con los metadatos de la comprobación previa. No fijes un catálogo jurídico exhaustivo en producción.
5. Cada hallazgo tiene `{inicio,fin,articulo,apartado,normaId,blockId,estado,candidatas}`. El rango semiabierto `[inicio,fin)` se mide en unidades UTF-16 y delimita en el original el número con su sufijo y apartado, sin el indicador ni la norma. Conserva todas las apariciones en orden aunque se repitan. Usa `texto.slice(inicio,fin)` como prueba. No recortes ni normalices el escrito antes de calcular sus índices. `candidatas` contiene solo pares `{normaId,blockId}` compatibles con el artículo exacto y la designación, ordenados lexicográficamente por norma y bloque. Con cero pares, `estado:'no_localizada'` e ids nulos. Con varios, `estado:'requiere_eleccion'` e ids nulos. Con uno y norma explícita inequívoca, `estado:'identificada'` y esos ids. Contrato confirmado con F2-DIMENSIONES. Para `art. 9` sin norma pide elección incluso con un solo par disponible. Si los dos ids son nulos y hay una o más candidatas compatibles, el estado es `requiere_eleccion` hasta validar la selección. La lista vacía de menciones se devuelve como `[]`.
6. `seleccionReferencia` contiene solo `{inicio,fin,normaId,blockId}` con enteros `0 <= inicio < fin` e ids no vacíos. `elegirReferencia` recalcula las menciones sobre la misma entrada, exige una pendiente en ese rango exacto y ese par en su lista. Devuelve una copia identificada de esa mención sin alterar texto, rangos, apartado ni opciones. Si falta, es de otra aparición, no estaba pendiente o el par no es admisible, lanza `Error('Selección de referencia no válida')`. Ni la detección ni esa elección acreditan vigencia, literalidad o validez del razonamiento. El consumidor proyectará `{inicio,fin,articulo,apartado,normaId,blockId}` de la mención resuelta y añadirá `fecha` y `cita` solo según la entrada del escrito, null si se desconocen. Una norma explícita desconocida queda `no_localizada` y llega a F2-DIMENSIONES sin candidatas, nunca con el catálogo de otra norma. No importes la otra tarjeta ni inventes una fecha o un literal.

## Comprobación previa

- En `main` (`ba19ccb`), `rg -n 'detectarReferencias|extraerReferencias|referenciasExplicitas|elegirReferencia' src tests` dio rc 1. `node herramientas/codex.mjs carriles` dio `2080 rutas, 0 sin asignación única`.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {normalizeArticleNumber:n}=require("./src/core/normalize.ts"),{selectBlocks}=require("./src/pipeline/select.ts"),{parseFullText:p}=require("./src/sources/boe/parse.ts"),fs=require("fs");const b=p("BOE-A-1994-26003",fs.readFileSync("tests/fixtures/boe/lau-texto.xml","utf8"));for(const s of ["9","9 bis","9.1","9.10"])console.log(s,n(s),selectBlocks(b,{keyTerms:[],standaloneQuestion:""},"art. "+s+" LAU","2024-01-01",5).map(x=>x.blockId))'`. En orden salió `9 9 [ 'a9' ]`, `9 bis 9-bis [ 'a9-2' ]`, `9.1 null [ 'a9' ]` y `9.10 null [ 'a9' ]`. El selector cumple la localización de bloques del chat. No representa el apartado ni su rango en el escrito.
- Ejecuté `TSX_DISABLE_CACHE=1 node --import tsx -e 'const {parseMetadata}=require("./src/sources/boe/parse.ts");for(const a of ["lau","lec","lgt","lpac","lopdgdd"]){const n=parseMetadata(require("./tests/fixtures/boe/"+a+"-metadatos.json"));console.log(a,n.id,n.titulo)}'`. Los fixtures locales dan LAU, Ley 29/1994 (`BOE-A-1994-26003`), LEC, Ley 1/2000 (`BOE-A-2000-323`), LGT, Ley 58/2003 (`BOE-A-2003-23186`), LPAC, Ley 39/2015 (`BOE-A-2015-10565`) y LOPDGDD, Ley Orgánica 3/2018 (`BOE-A-2018-16673`). Úsalos con sus títulos y abreviaturas como ejemplos de prueba, sin atribuirles cobertura nacional completa.

## Archivos que puedes tocar

`src/comprobador/referencias.ts`, `tests/comprobador/referencias.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba las dos funciones y los tres esquemas. Con `parseFullText` y `parseMetadata` de `src/sources/boe/parse.ts:38,169` usa `tests/fixtures/boe/lau-texto.xml` y sus metadatos. Comprueba los bloques `a9` y `a9-2` y los dos apartados en el mismo `a9`. Incluye «arts. 9, 9 bis y 10 de la LAU», «art. 9 de la Ley 29/1994», «LEC 135.5», las demás siglas, dos normas con el mismo artículo, sigla compartida, sigla ajena, elección válida y rechazada, rangos de otra mención, catálogo vacío, repetición, ceros iniciales, mayúsculas, puntuación, salto de línea, espacios no separables, emoji y letras descompuestas antes del rango. Usa localizadores sintéticos declarados como tales para las ambigüedades. Comprueba que una mención con norma expresa desconocida no hereda otra y que ninguna cadena parcial del paso 3 se resuelve como «9».
- Con «art. 9» sin norma y una única candidata exige ambos ids nulos y `requiere_eleccion` antes de elegir. Tras `elegirReferencia` con el par admitido, exige los ids y `identificada`. En una norma desconocida comprueba `no_localizada`, lista vacía y rechazo de una elección de otra norma.
- Un caso independiente para cada entrada «art. 9.1.2», «art. 9.0», «art. 9a», «art. 9 a 12» y «art. 9-12», incluso con el artículo 9 disponible. Comprueba exactamente la salida del paso 3, incluido el rango completo donde corresponda, y que no se identifica ni se ofrece elegir «9». Añade el control válido «art. 9.».
- En una prueba de pureza ejecuta `detectarReferencias` con una entrada válida conocida. Solo durante esa llamada síncrona instrumenta la lectura de `process.env` y del reloj (`Date.now()`, `Date()`, `new Date()` sin argumentos y `performance.now()`) para contar accesos, sin leer ni imprimir variables de entorno. Restaura los descriptores originales en `finally` antes de las aserciones. Comprueba resultado esperado y cero lecturas. No alteres otras pruebas ni uses el reloj para construir la entrada.
- Con `@fast-check/vitest` comprueba que permutar el catálogo conserva resultados, cada elección es de su lista y los rangos ordenados sin solape recuperan los números originales. Para propiedades y fixtures grandes usa `{ timeout: 35_000 }`, todos los generadores con `{ seed: 20261211 }` (coordinación, 14/12, `tests/core/propiedades.test.ts:9-10,22` y `tests/indice/embeber.test.ts:119`).
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Las dependencias ya están instaladas en este worktree sin conexión. No reinstales ni descargues nada. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`), sin cambios de controles, clientes reales ni escritura en la copia. Sin BD ni red en el módulo y las pruebas focales. RESULTADO indica gramática, usos no admitidos y cobertura limitada de los casos locales. Sin afirmar la detección del 95 % ni la superación de la batería ciega del plan 5, línea 64.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
