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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# P1-CONTRATOS · Consumir en la web la versión 1 del índice por fecha jurídica

Complejidad: alta (dos instalaciones de Zod, contrato estricto y prueba de productor a consumidor con Postgres)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Base `f224bb5`, sin cambios en web ni en el índice desde la sonda de `b48fb1e`. Plan 8 `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:13-25,66-68`, Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:45-54` y `herramientas/tarjetas.json:119`. Lee D2, D3, D7, D22 y D35 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md` y `docs/empresa/plan-de-empresa.md:649-655,659-661,671`. Los campos se acuerdan sin importar el código interno del núcleo en la web. El índice localiza. Una cita exige volver a la copia histórica, según `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:191-204`.
- `pjm search "P1-CONTRATOS"` (`evt_c1ea7a03188d467eb2fd`, #0022), `pjm search "F1-PROVEEDOR"` (#0045) y `rg -i 'P1-CONTRATOS|versión del índice' docs/`. Las dos dependencias figuran ya en la tabla. `docs/encargos/RECIBOS/20261213_F1-INDICE/REVISION.md:8-10` distingue la identidad del trozo. `docs/encargos/RECIBOS/20261213_F1-PROVEEDOR/ENCARGO.md:9-19` fija la autoridad en `src/indice/contrato.ts`. Prevalecen las líneas 4-32 del contrato actual frente al ejemplo antiguo detectado en `docs/encargos/RECIBOS/20261213_A13-AUDITORIA/RESULTADO.md:62`. El campo público es `copiaDerogada`. Zod 4.6.7 en `package.json:42` y `web/package.json:46`, también comprobado en las dos instalaciones locales.
- `src/indice/proveedor.ts:7-36` ordena, agrupa por norma y bloque, aplica intervalo semiabierto y separa una tabla nunca cargada de una búsqueda sin resultados. `web/config/indice.ts:4-8` ofrece otra firma, `(consulta:string,pagina:number)=>Promise<Ficha[]>`. `web/lib/boe/articulo.ts:10-15` exige título y sello. `web/app/normas/page.tsx:19-31,42-60,134-138` usa esa firma y solo muestra el selector con proveedor. Convertir un pasaje en título o una marca de copia en fecha inventaría datos. Conserva íntegra esa vía.
- Coordinación aceptó el 14/12 el desglose por productores, la copia idéntica y la prueba conjunta. Esta entrega prueba únicamente índice v1 y consumo de servidor. P1-CONTRATOS sigue abierta hasta cubrir la conexión al buscador y el enlace histórico en A, y los contratos de eventos y coste cuando se acuerde su versionado. `src/server/chat.ts:81-95` emite SSE sin importe, `web/lib/chat/contrato.ts:117-121` los recibe y `web/config/nucleo.ts:11-17` conserva el importe ausente como desconocido. El contrato del comprobador queda pendiente de sus productores en el rediseño del 14/12 (Plan 5, fase 2). No cerrar la tarjeta global ni desbloquear dependientes con esta entrega parcial.

## Lo que hay que hacer

1. Empieza por el contrato ausente y por el consumidor ausente en las pruebas. Comprueba primero que el rojo corresponde a la exportación o módulo que falta. Respeta las dos raíces de `web/next.config.ts:7-8` y los carriles de `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md:41-54`. Reproduce en `web/lib/nucleo/contrato-indice.ts` exactamente los bytes de `src/indice/contrato.ts`, sin generar nada en la instalación ni añadir dependencia. Importa solo `zod` en esa copia. Conserva `consultaIndice`, `respuestaIndice` y los tipos `ConsultaIndice`, `ArticuloIndice` y `RespuestaIndice`. La copia está subordinada a la fuente de F1 y se coteja en la misma revisión. No introduzcas el proveedor SQL, sus credenciales ni importaciones de fuera de `web/` en el producto web.
2. En `web/config/indice.ts` conserva `IndiceDelNucleo` e `indiceDeTexto` tal cual. Añade `export type ProveedorIndiceV1 = (consulta: ConsultaIndice) => Promise<unknown>` y `export function indicePorFecha(proveedor?: ProveedorIndiceV1): ((entrada: unknown) => Promise<RespuestaIndice>) | undefined`. Solo devuelve una función si `WEB_BUSQUEDA_TEXTO` vale exactamente `"1"` al construirla y hay proveedor invocable. Sin invocación al configurar ni proveedor implícito. No cambies valor predeterminado, interfaz pública, variables persistentes, red, base web ni permisos.
3. En cada llamada valida con `consultaIndice.safeParse`. Si devuelve un resultado inválido o lanza una excepción al leer o validar la entrada, rechaza con `Error("Consulta de índice no válida.")` antes de llamar. Aísla esta validación de la llamada al proveedor y de la validación de respuesta. Sin causa, datos de entrada ni mensajes ajenos en el error o en registros. Entrega al proveedor una sola vez la consulta analizada, con texto recortado y fecha original. Conserva fecha y límite en valores locales antes de ceder el control. Nunca envíes campos ajenos, ni añadas hora, zona, paginación, valor por defecto o una bandera de vigencia. Ante excepción síncrona o rechazo del proveedor, usa `Error("Índice no disponible.")`, sin propagar causa, traza del proveedor, pregunta ni pasaje. Sin reintento ni sustitución por una búsqueda distinta.
4. Valida la respuesta completa con `respuestaIndice.safeParse`. Para una consulta válida exige además como máximo `limite` artículos, sin parejas `(normaId,blockId)` repetidas y con `vigenteDesde <= fecha` y `(vigenteHasta === null || fecha < vigenteHasta)` en cada uno. Son garantías de `src/indice/proveedor.ts:14-32`, no amplíes el esquema público. Compara las fechas ISO civiles que valida Zod. Para las parejas usa una identidad sin colisiones, por ejemplo `JSON.stringify([normaId,blockId])`. Una sola incoherencia, error de formato o excepción al leer o validar la respuesta rechaza todo con `Error("Respuesta de índice no válida.")`, sin causa, datos de entrada o del proveedor, detalles ni resultados parciales. Captura en esta fase las excepciones de los accesores, sin convertirlas en un fallo de disponibilidad. No modifiques por ello la copia del esquema. Devuelve los datos analizados, sin ordenar ni mutar los originales. `{version:1,resultados:[]}` es un éxito. Conserva literalmente la versión textual del artículo, parte, pasaje, intervalo, `marcaCopia` y `copiaDerogada` aunque sea verdadera. La versión numérica del sobre y la versión del artículo tienen funciones distintas. No derives vigencia jurídica, citas ni enlaces del pasaje.
5. Prueba en `web/pruebas/indice-nucleo.test.ts` las dos fuentes web con casos válidos, inválidos y observación de las llamadas. La prueba de intercambio real va en `tests/herramientas/indice-nucleo.db.test.ts`, fuera de la aplicación y de `herramientas/`. Reutiliza el `test` con `pool` de `tests/indice/copia.ts:14-34`, la preparación de `tests/indice/proveedor.db.test.ts:8-28` y el productor real `buscarEnIndice`. Para los casos que piden `pool` declara `const conBase = test.skipIf(!process.env.DATABASE_URL)` y regístralos con `conBase` como en `tests/indice/proveedor.db.test.ts:8`. La URL es obligatoria en `tests/indice/copia.ts:17`. La matriz pura del paso 6 se registra con `test` sin solicitar `pool` ni aplicar `skipIf`, y se ejecuta también sin BD. Usa `vi.stubEnv("WEB_BUSQUEDA_TEXTO","1")` solo en prueba y restaura el entorno. Inyecta en `indicePorFecha` una función que reciba la consulta, la pase por JSON, invoque `buscarEnIndice(pool,consultaRecibida)` y devuelva su respuesta tras otra ida y vuelta por JSON. Ningún doble de base o productor en esta prueba. Sin API, servidor ni acceso a datos de trabajo. No importes la prueba de servidor desde web.
6. Compara en la prueba de raíz las decisiones y salidas de ambos pares de esquemas sobre la misma matriz de datos, con y sin campos adicionales, fechas inválidas, recorte, extremos del límite y tipos de las dos versiones. No compares instancias de error de instalaciones distintas. El cotejo de bytes se hace aparte, en la orden ordinaria sobre los originales. No compares una fuente instrumentada por Stryker ni hagas depender una prueba de `.git` o de una ruta a `main`.

## Comprobación previa

En `b48fb1e` ejecuté en la raíz, sin BD ni red, con los datos del contrato de `tests/indice/contrato.test.ts:4-15` y la variante de #0045.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const {readFileSync}=require("node:fs"), {createHash}=require("node:crypto")
const {consultaIndice:Q,respuestaIndice:R}=require("./src/indice/contrato.ts")
const w=require("./web/config/indice.ts"), {ficha}=require("./web/lib/boe/articulo.ts")
const a={normaId:"BOE-A-1994-26003",blockId:"a1",version:"2020-01-01~abc",parte:1,pasaje:"La renta",vigenteDesde:"2020-01-01",vigenteHasta:null,copiaDerogada:true,marcaCopia:"20241201"}
const q={texto:" renta ",fecha:"2024-02-29",limite:1}
const {copiaDerogada,...resto}=a
console.log(createHash("sha256").update(readFileSync("src/indice/contrato.ts")).digest("hex"))
console.log(Q.parse(q).texto,[1,50,51].map(limite=>Q.safeParse({...q,limite}).success))
console.log([a,{...resto,derogada:true}].map(x=>R.safeParse({version:1,resultados:[x]}).success),ficha.safeParse(a).success)
process.env.WEB_BUSQUEDA_TEXTO="1"
console.log("proveedor antiguo sin inyectar",typeof w.indiceDeTexto())
console.log("indicePorFecha",typeof w.indicePorFecha)
if(typeof w.indicePorFecha!=="function")process.exitCode=1'
```

Salida 1 por `indicePorFecha undefined`. Se observó `renta [ true, true, false ]`, `[ true, false ] false` y `proveedor antiguo sin inyectar undefined`. El artículo real del contrato no cumple `Ficha`. SHA-256 del contrato de partida `6d0b0db9a1e13e42a89a4741465746751c7d743d50c390d93f92c46b5a08e9c1`. La huella identifica esta comprobación, no sustituye al cotejo de ambos archivos. La sonda no ejecuta la consulta SQL.

Repetí la sonda en `af13190` y obtuve lo mismo. Además, ejecuté contra el contrato de partida esta comprobación de las excepciones que el consumidor debe aislar.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const {consultaIndice:Q,respuestaIndice:R}=require("./src/indice/contrato.ts")
const lanzar=()=>{throw Error("x")}
for(const [nombre,esquema,entrada] of [["consulta",Q,{get texto(){return lanzar()}}],["respuesta",R,{version:1,get resultados(){return lanzar()}}]]){
 let propaga=false
 try{esquema.safeParse(entrada)}catch(e){propaga=e instanceof Error&&e.message==="x"}
 console.log(nombre,"propaga",propaga)
 if(propaga)process.exitCode=1
}'
```

Salida 1, `consulta propaga true` y `respuesta propaga true`. La excepción de cada accesor atraviesa `safeParse`. Esta observación es de los esquemas de F1, no de un consumidor todavía inexistente.

## Archivos que puedes tocar

`web/lib/nucleo/contrato-indice.ts`, `web/config/indice.ts`, `web/pruebas/indice-nucleo.test.ts`, `tests/herramientas/indice-nucleo.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Lee `web/node_modules/next/dist/docs/app/guides/environment-variables.md` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`. Usa dependencias ya instaladas. Sin red externa, instalaciones, cambios de controles o ficheros de entorno.
- Web. Prueba bandera ausente, `"0"`, `"true"` y `"1"`, con y sin proveedor, preservando la identidad de la función antigua y su ausencia invocada sin argumentos. Comprueba una única llamada, entrada congelada, rechazo sin llamada para texto vacío, límite 0, fracción, 51, número como texto, 29 de febrero inválido y claves adicionales. Acepta 1, 50 y 2024-02-29 (`src/indice/contrato.ts:4-8` y `tests/indice/contrato.test.ts:12-22`). Prueba entrada mutada por el proveedor sin cambiar el límite ni la fecha con que se comprueba su respuesta. Reproduce los dos accesores de la comprobación previa con un señuelo largo y único en cada uno para buscarlo sin coincidencias accidentales. Con `get texto()` exige cero llamadas y el error exacto de consulta. Con `get resultados()` entregado por un proveedor que resuelve normalmente, una sola llamada y el error exacto de respuesta. Asegura en ambos que no sale el señuelo por el mensaje, causa, traza, propiedades ni registros. El rechazo del propio proveedor debe seguir produciendo solo el mensaje de indisponibilidad.
- Web. Cubre todo el contrato estricto de `tests/indice/contrato.test.ts:25-35`, con versión ausente, cadena o distinta de 1, `derogada` en lugar de `copiaDerogada`, parte no positiva, campos vacíos, tipos incorrectos, campos de más y elementos inválidos mezclados con válidos. Prueba límite exacto y superado, inicio inclusivo, fin exclusivo, extremo abierto, marca opaca, parejas repetidas aunque cambien parte o versión, parejas distintas que colisionarían al concatenarlas con un separador y orden original. Verifica los tres mensajes completos, incluida excepción del proveedor con texto señuelo que no puede salir. No registres entradas ni salidas.
- Postgres. Prueba la tabla vacía (indisponibilidad), tabla cargada sin coincidencias (éxito vacío), el cambio de versión en el día exacto, artículo histórico con `copiaDerogada:true`, marca antigua excluida y el límite y orden por artículos de `tests/indice/proveedor.db.test.ts:30-78,87-92`. Compara el resultado completo del consumidor con el esperado, no solo el del productor. Usa timeout propio `{ timeout: 35_000 }` para casos pesados como `tests/indice/embeber.test.ts:119`. La ejecución de aceptación exige Postgres real y cero omisiones de estas pruebas. El aislamiento de `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,31-41,57-65` usa una base temporal `verif_*` en Docker local. Comprueba su retirada y la de los esquemas propios de web. No migres ni consultes las bases de trabajo.
- Desde la raíz, sin `--` entre `test` y los ficheros, ejecuta las órdenes siguientes por separado. Registra el rc y las cuentas de prueba de cada una. Si falta una de las instalaciones, deja el bloqueo expreso.

```sh
cmp src/indice/contrato.ts web/lib/nucleo/contrato-indice.ts
GIT_DIR=/nonexistent DATABASE_URL='' pnpm test tests/herramientas/indice-nucleo.db.test.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/herramientas/indice-nucleo.db.test.ts tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/indice-nucleo.test.ts pruebas/contratos.test.ts pruebas/normas.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/nucleo/contrato-indice.ts,config/indice.ts'
```

En la pasada deliberadamente sin BD se exige la matriz pura y se omiten solo los casos con `pool`. En la pasada con `producto` se exigen todos, sin omisiones. Coordinación repetirá `cmp` y la prueba conjunta sobre el mismo árbol al integrar. Las huellas de núcleo y web cubren conjuntos distintos (`herramientas/lib/verificar.mjs:74-81`). La comprobación de una sola de ellas no acredita ambos lados.

## Aceptación

- Todo a cero, cotejo byte a byte, integración real núcleo → web con fechas de frontera y diferencia entre error y vacío. Ambas fuentes web con prueba y mutación focal ≥ 85 % por archivo sin contar agotados, según regla 8g (`herramientas/lib/codex.mjs:20-23`). Incluye expresamente `config/indice.ts` en la medición focal aunque los patrones ordinarios de `web/stryker.config.json:14-20` no lo enumeran. Ninguna fuente de núcleo modificada ni mutada. Informa en RESULTADO del alcance comprobado, la falta de conexión a la pantalla y los contratos restantes.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
