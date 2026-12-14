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

# F2-DIMENSIONESC · Separar la designación del artículo de la rúbrica y validar la fecha de derogación

Complejidad: alta (segunda devolución por atribución falsa y una frontera temporal independiente)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Segunda devolución por identificación. Lee en el principal `docs/encargos/RECIBOS/20261214_F2-DIMENSIONESB/ENCARGO.md` y `REVISION.md:8-92`, además del encargo y revisión de `20261214_F2-DIMENSIONES`. Parte del parche B preparado por coordinación en `/Users/fonsi/Documents/n8nJuridico-wt-dimensiones` sobre `be4ae55`. Conserva la entrega acumulada con sus pruebas. Si falta, documenta el bloqueo sin reconstruir desde main, tocar otros árboles, el índice o los recibos.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:63-74` en el principal, diseño del chat `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`, `docs/empresa/plan-de-empresa.md:185-201` y D5, D7, D27, D33 y D34. `rg -ni 'F2-DIMENSIONES|normalizeArticleNumber' docs/` y `pjm search "F2-DIMENSIONES"` sitúan las dos devoluciones y el caso de `undecies`. `pjm precheck src/comprobador/dimensiones.ts` sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/boe-api.md:18-36,43-59`. Literalidad, apartados y resaltados quedan fuera. F2-LITERALIDAD sigue aparcada.
- `src/comprobador/dimensiones.ts:159-181,184-194,246-268` interpreta como ausencia de sufijo el rechazo de una palabra por `normalizeArticleNumber`. Después de un punto acaba considerando rúbrica una continuación numeral. `src/core/normalize.ts:20-30` es la única autoridad para las claves admitidas. `dimensiones.ts:100-121` comprueba el intervalo de redacción, pero no la relación entre fecha y fin en una derogación suministrada desde fuera. El cálculo ordinario en `dimensiones.ts:209-225` usa `src/core/vigencia.ts:27-50`.
- En `REVISION.md:70-92` de B, coordinación registra 110/110 focales, verificación con 1768 superadas y una omitida, y 269/278 mutantes eliminados. La entrega informó cuatro omisiones. Esos resultados son históricos y dejaron sin cubrir los dos fallos siguientes.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Antes de tocar la fuente añade en `tests/comprobador/dimensiones.test.ts` los dos grupos de regresión de `REVISION.md:23-45`. Registra el rojo esperado para cada grupo con la orden focal. Conserva las garantías, mensajes neutros, esquemas, tipos y firmas de `comprobarDimensiones(referencia: unknown, lectura: unknown): ResultadoDimension` y `resultadoDimension`. Sin `any`, cambios en el normalizador, el resolutor, el comparador o la extracción de referencias.
2. Rediseña el reconocimiento inicial del título. Separa la lectura de la designación completa, la detección de una continuación numeral dudosa y el comienzo real de la rúbrica. Distingue explícitamente «sin sufijo» de «continuación no admitida». No añadas una lista negra con los ejemplos del recibo. Ancla el análisis al inicio del título recortado y normalizado a NFC, conserva las posiciones originales de la referencia y consume unidades léxicas completas, incluidas marcas combinantes. Admite los prefijos y ceros iniciales ya válidos, el punto de `art.`, el ordinal `º` o `°` tras el punto y el sufijo válido junto al ordinal o separado. Examina lo que sigue tanto al entero como al ordinal y al sufijo antes de decidir que un punto introduce prosa. Conserva los separadores de rúbrica ya admitidos. No extraigas un número interno del título.
3. Si tras la parte leída continúa la numeración, rechaza la designación dudosa íntegra. Cubre subnumeración, ordinal incompatible o repetido, sufijos unidos, encadenados y separados por espacios o puntos y morfología numeral latina más allá de `decies`. Comprueba combinaciones de raíces numerales y terminaciones, en vez de comparar solo los literales del ejemplo. Distingue palabra completa de prefijo de una rúbrica. Si usas una vista sin diacríticos, que sirva exclusivamente para detectar duda. Nunca conviertas `quáter` en una clave válida por quitar su acento. Solo genera una clave con `normalizeArticleNumber` sobre la designación íntegra reconocida sin los signos tipográficos permitidos. Exige clave no nula en ambos lados y la misma clave para título y referencia. No amplíes los nueve sufijos válidos de `src/core/normalize.ts:21`.
4. Filtra por los dos ids cuando se indiquen, sin deducir el artículo por `blockId`, orden, cita ni texto de versión. Aparta la candidata dudosa incluso con su id exacto. Si no queda otra opción sobre copia coherente, exige `alcance.estado:"disponible"`, `identificacion.estado:"no_localizada"`, `candidatas:[]`, norma, bloque, fuente, marca y versión nulos, `tiempo:{estado:null,etiqueta:null}` y `revisionNecesaria:true`. Mantén `inicio`, `fin`, `articulo` y `apartado` originales. Sin norma explícita conserva `requiere_eleccion` únicamente con pares válidos, únicos y ordenados. Con norma explícita y un único bloque válido identifica ese bloque y solo entonces resuelve el tiempo.
5. En la variante `derogado_en_esa_fecha` de la salida pública exige `vigenteHasta <= fecha` para `articulo_derogado` y `norma_derogada`. Fechas ISO válidas y obligatorias, versión nula. Rechaza una fecha incompatible mediante `resultadoDimension.safeParse` sin corregirla. Prueba las dos causas con sus salidas ordinarias y mutando desde fuera únicamente `vigenteHasta`. Verifica anterior, igualdad y posterior. El cálculo ordinario del ejemplo ya es correcto. No cambies `resolveVigencia` ni la validación de `redaccion_encontrada`, cuyo fin sigue siendo exclusivo.
6. Conserva la revisión de la copia antes de filtrar (`dimensiones.ts:125-157`). Dos textos distintos para la misma terna de disposición, vigencia y publicación en un bloque producen `error_de_lectura` en ambos órdenes, también con marca obsoleta, sin fecha o si se descartaría el bloque. Mantén los duplicados idénticos, bloques distintos y desempates válidos y la diferencia entre `normaId` e `idNorma`. Mantén las dimensiones independientes, sin aprobado global ni afirmaciones de literalidad.

## Comprobación previa

- En el principal `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-DIMENSIONESB/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-dimensiones diff --cached --binary | shasum -a 256` dieron `2e628f867c40351ccc325b53a4c45d237adf3aaac39f630c2191edc3b59830b2`. En el worktree `git rev-parse --short HEAD` dio `be4ae55`, `git diff --cached --name-status` mostró solo las dos altas indicadas y `git diff --name-status` salió vacío. En `main` `5c47050`, `node herramientas/codex.mjs carriles` dio 2155 rutas, 0 sin asignación única.
- Repetí en el worktree la sonda de `REVISION.md:50-67` de B, rc 0 de observación. En las cinco primeras designaciones, con y sin id de bloque, la entrega imprime `disponible identificada a9-2 redaccion_encontrada`. El control de `9.2` se abstiene, las tres rúbricas ordinarias identifican `9` y la de `bis` no se asigna al entero. En los cuatro fines alterados imprime `true`. El marcador ordinario sí devuelve fin 2015-01-01. Solo se reprodujo el defecto temporal al validar una salida externa.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const { comprobarDimensiones: comprobar, resultadoDimension: esquema } = require('./src/comprobador/dimensiones.ts');
const ref = {inicio:0,fin:7,articulo:'9',apartado:null,normaId:'N',blockId:null,fecha:'2015-01-02',cita:null};
const norma = {source:'boe',id:'N',titulo:'Ley',rango:'Ley',ambito:'Estatal',fechaVigencia:null,vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:'r1',url:'',urlEli:null};
const v = {idNorma:'R',fechaVigencia:'2015-01-01',fechaPublicacion:'2014-12-31',text:'Artículo 9. Derechos.'};
const u = {...v,text:'Artículo 9. (Derogado)'};
function probar(titulo,versions,articulo='9',blockId=null) {
 const bloque = {source:'boe',normaId:'N',blockId:'a9-2',titulo,versions};
 const r = comprobar({...ref,articulo,blockId},{estado:'copia',sincronizadaEn:null,candidatos:[{norma,bloque,marcaCopia:'r1'}]});
 console.log(titulo,articulo,versions.length,r.alcance.estado,r.identificacion.estado,r.identificacion.blockId,r.tiempo.estado);
 return r;
}
for(const t of ['Artículo 9. undecies. Objeto','Artículo 9. duodecies. Objeto','Artículo 9. quáter. Objeto','Artículo 9.º bis. undecies. Objeto','Artículo 9.ª bis. Objeto','Artículo 9.2','Artículo 9. Rúbrica','Artículo 9. De la propiedad','Artículo 9. Bisagra','Artículo 9. bis. Objeto']) {
  for(const id of [null,'a9-2']) probar(t,[v],t.includes('º bis')?'9 bis':'9',id)
}
const der=probar("Artículo 9",[u]);
for(const h of ['2015-01-01','2015-01-02','2015-01-03','2039-01-01']) console.log(der.tiempo.estado,'fin alterado desde fuera', h,esquema.safeParse({...der,tiempo:{...der.tiempo,vigenteHasta:h}}).success);
NODE
```

- Amplié en memoria a los dos motivos de derogación y el fin de 2039 fue admitido en ambos. En la misma sonda con norma explícita y dos bloques de ids A «Artículo 9. Rúbrica» y B «Artículo 9. undecies. Objeto», sin filtrar bloque salió `requiere_eleccion` con dos candidatas en ambos órdenes. Al pedir B se identificó B. Son reproducciones sintéticas. La observación de coordinación sobre la copia corresponde a formas sin punto (`REVISION.md:43-45`). No se acredita incidencia de estas atribuciones en el BOE ni en consultas de usuarios.

## Archivos que puedes tocar

`src/comprobador/dimensiones.ts`, `tests/comprobador/dimensiones.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- Amplía `tests/comprobador/dimensiones.test.ts:135-222` contra `src/comprobador/dimensiones.ts`. Familia positiva para `bis`, `ter`, `quater`, `quinquies`, `sexies`, `septies`, `octies`, `novies` y `decies`, con combinaciones de `Art. 09`, `Artículo`, mayúsculas, ordinales `.º` y `.°`, espacios internos múltiples y externos y formatos contiguos. Exige identificación exclusiva del sufijo correcto, nunca del entero. Conserva `9`, `9.`, `9: Objeto`, `9. Rúbrica`, `9. Ámbito de 2026`, `9. De la propiedad` y `9. Bisagra`. Prueba NFC y NFD.
- Familia negativa con y sin punto, ordinal y separaciones, en ambas normalizaciones y mayúsculas y minúsculas. Incluye la sonda, `terdecies`, `quaterdecies`, `quindecies` y `vicies` como casos sintéticos, variantes acentuadas, ordinal femenino, subnumeración `9.1` y `9.10`, varios sufijos y ordinales tras un sufijo válido. Cruza el entero, el prefijo válido y las referencias con clave nula, con y sin ids. En el ejemplo A/B anterior, prueba ambos órdenes, sin bloque, con A y con B. Con norma explícita espera A, A y no localizada, respectivamente. Sin norma explícita, solo A puede quedar en la elección. Haz lo mismo con un artículo sufijado verdadero y su señuelo encadenado. Conserva las pruebas previas de contradicciones, LAU a9 y permutación.
- Cubre los comportamientos de los nueve supervivientes de B (`REVISION.md:90-92` y `reports/mutation/mutation.json` de la repetición). Los 224, 257, 265 y 278 cambian los anclajes de palabra, comienzo de rúbrica, designación y ordinal. Los 235, 262, 267, 280 y 286 alteran recortes y espacios. Prueba título con texto anterior al número, ordinal desplazado, cifras dentro de la prosa, espacios junto al sufijo, punto y ordinal. Si cambia la estructura no persigas los ids antiguos en el nuevo informe. Documenta qué controles los sustituyen. No des por equivalentes los supervivientes por falta de prueba.
- Amplía las comprobaciones temporales de `tests/comprobador/dimensiones.test.ts:326-352,381-415`. Para ambos motivos usa consulta `2015-01-02` y los cuatro fines del ejemplo, con resultados `true, true, false, false`. Comprueba en paralelo fin exclusivo de una redacción, reforma posterior, derogación que adelanta el fin y coherencia de versión. Pruebas pesadas y propiedades con `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y todo generador con `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10`). Sin datos de clientes.
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/dimensiones.test.ts tests/core/quotes.test.ts tests/core/vigencia.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/dimensiones.ts`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

- Repite la sonda inicial sobre la reparación. Las primeras cinco designaciones se descartan con ambos filtros, los controles conservan su resultado y los cuatro fines dan `true, true, false, false`. Sin adjudicar tiempo ni versión a un señuelo. Órdenes a cero, ≥ 85 % de mutación en la fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). En RESULTADO distingue reproducciones sintéticas, rojos de B y verdes de C, órdenes, códigos de salida, omisiones, mutación por fuente y limpieza de temporales. Sin cambios en otros archivos ni controles.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
