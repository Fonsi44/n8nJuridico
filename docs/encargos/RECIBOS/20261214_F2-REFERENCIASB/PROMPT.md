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

# F2-REFERENCIASB · Consumir la referencia completa sin confundir artículos, leyes y siglas

Complejidad: alta (cinco errores de identificación o rango y elección sobre el texto original)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de `docs/encargos/RECIBOS/20261214_F2-REFERENCIAS/REVISION.md:18-56`. Lee en el repo principal ese recibo y su `ENCARGO.md` completo. Parte de la entrega existente en `/Users/fonsi/Documents/n8nJuridico-wt-referencias`, base `76d9e67`. Mantén el parche y sus pruebas. Coordinación prepara tarjeta y rama. No reconstruyas el módulo a partir de main ni cambies el índice o el recibo anterior.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:54-65` en esa base (líneas 63-67 en `d3baea1`), `docs/empresa/plan-de-empresa.md:150,185-201`, D5, D7, D27, D33 y D34. `rg -ni 'F2-REFERENCIAS|referencias explícitas' docs/`, `pjm search "F2-REFERENCIAS"` desde el principal recoge el lanzamiento y la revisión, `pjm precheck src/comprobador/referencias.ts` sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/boe-api.md:16-36`. La grafía LECrim figura en `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:58,67,242`.
- `src/comprobador/referencias.ts:6-43,139-186` define los esquemas estrictos, `detectarReferencias(entrada:unknown):HallazgoReferencia[]` y `elegirReferencia(entrada:unknown,seleccion:unknown):HallazgoReferencia`. Mantén su interfaz y la semántica de ids y candidatas de los pasos 5 y 6 del encargo previo. Conserva `normalizeArticleNumber` de `src/core/normalize.ts:20-30` sin editarlo. No cambies ni importes el chat o F2-DIMENSIONES. Una referencia identificada aún necesita comprobación independiente de vigencia, literalidad y alcance.

## Lo que hay que hacer

1. TDD en `tests/comprobador/referencias.test.ts`. Antes de tocar la fuente convierte la reproducción completa de `REVISION.md:45-56` en aserciones exactas. Ejecuta la primera orden de Tests y anota el rojo por cada hallazgo. Usa los localizadores sintéticos de esa reproducción y los controles del archivo entregado. Mantén TypeScript estricto y la pureza sin reloj, entorno, BD, web o modelos.
2. En `src/comprobador/referencias.ts:47-78,114-137,153-173` replantea la lectura como consumo de tramos del original. Tras una mención o enumeración y su designación, conserva el fin real consumido y reanuda allí, sin releer números interiores ni saltarte otro indicador. Una designación «Ley [Orgánica] número/año» con o sin indicador se reconoce completa antes de considerar una sigla antepuesta. Compara los alias completos por límites Unicode, NFC, espacios y mayúsculas como en `clave` y `ventanaAlias`. Los índices siempre pertenecen al original UTF-16. Nunca uses la longitud de una cadena normalizada para avanzar sobre el original.
   - Con los alias `LAU`, `Ley` y `Ley 29/1994` del ejemplo, «art. 9 LEY 9/2020» da solo `[5,6)` sin localizar. «LEY 9/2020» da `[]`. Ni `Ley` ni `Ley Orgánica` cortos permiten releer el número de la ley o suplir una designación completa ausente. «art. 9 LEY 29/1994» identifica solo el primer 9. Prueba mayúsculas, grafías de Orgánica, espacios no separables, un indicador siguiente y el alias válido «art.9 Ley». Mantén el alias completo más largo antes de filtrar por artículo y los casos `tests/comprobador/referencias.test.ts:116-139,292-315,370-378`.
3. Distingue ausencia de norma de designación explícita desconocida en `indice`, `designacion`, `esSigla` y `localizar` (`referencias.ts:93-110,124-157`). «art. 9 de la LECrim» y «art. 9 de la LECRIM» sin ese alias en catálogo dan `no_localizada` en `[5,6)`, ids nulos y `candidatas:[]`. Al elegir `L/a9` para ese rango exige `Error('Selección de referencia no válida')`. Nunca admitas una alternativa de otra norma. Con alias mixto `LECrim` y artículo 9 del par sintético `M/b`, «LECrim 9», «LECRIM 9», «art. 9 LECrim» y «art. 9 de la LECrim» identifican ese par incluso si existe `L/a9`. Conserva «LEC 135.5» y la forma en minúsculas de las pruebas, sin lista cerrada de siglas legales en producción.
   - Requiere que la sigla antepuesta sea inequívoca y del catálogo. La marca mixta tras nexo explícito desconocida impide heredar opciones. No clasifiques cualquier palabra seguida de un número como artículo. «art. 9 XXnombre» sin nexo conserva las opciones del 9 sin norma. «art. 9 de la LAU y 100 euros.» da solo el 9. Conserva importes y fechas sin indicador fuera del resultado y las ambigüedades con alias compartido. Sin designación y con una única candidata exige `requiere_eleccion` hasta elegirla.
4. En `leerNumero`, `enumeracion` y la validación del hallazgo (`referencias.ts:28-78`), usa la misma lectura de número, sufijo completo y apartado en cada extremo. Exige límite de palabra tras el sufijo. «art. 9 termina aquí.» y «art. 9 tiene efectos.» conservan el 9 en `[5,6)`, sin absorber `ter` de «termina». «art. 9a», «art. 9bisx» y «art. 9.0» dan `[]`. «art. 9.1.2» conserva el intervalo numérico entero sin localizar. «art. 9.» conserva el 9. Mantén `9.1` y `9.10` como apartados diferentes y el apartado positivo tras sufijo.
5. Consume cada intervalo completo, incluidas las formas con sufijo pegado o separado y apartados en cualquier extremo. Es una sola mención `no_localizada`, `articulo` igual a la expresión original, `apartado:null`, ids nulos y lista vacía. Continúa la enumeración plural y aplica la designación final a esa lista. «arts. 9 a 12 bis y 10 LAU» da `[6,16)` «9 a 12 bis» y `[19,21)` «10» identificado como `L/a10`. En «arts. 9.1 a 12 bis.2 y 10 LAU» exige `[6,20)` y `[23,25)` con el mismo criterio. Comprueba también el control sin bis, `9 bis.1-12.2` y la forma singular «art. 9-12bis y 10 LAU», donde el intervalo es `[5,12)` «9-12bis» sin extraer artículos interiores. Conserva la distinción de singular y plural y las pruebas de `referencias.test.ts:317-329`.
6. Si un punto u ordinal precede a un sufijo inequívoco, conserva la expresión y normaliza solo el artículo para su comparación. «art. 9.º bis LAU» cubre `[5,12)` y «art. 9. BIS LAU» `[5,11)`. Ambas son `articulo:"9 bis"`, nunca `"9"` ni la clave interna `"9-bis"`. Con solo `L/a9` y `L/a10` quedan sin localizar, sin opciones ni elección posible. Con bloque 9 bis de LAU en el catálogo, identifica solo ese bloque. Prueba también «9.° ter», «9 bis», «9 ter» y el punto que termina una frase. Ante una forma dudosa no devuelvas el prefijo entero ni ofrezcas sus candidatas.

## Comprobación previa

- `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-REFERENCIAS/codex.diff` en el principal y `git -C /Users/fonsi/Documents/n8nJuridico-wt-referencias diff --cached --binary | shasum -a 256` dieron `9f24c5fef494becd72097374086026c4b8b85d79089a2ef68e8e6f8c83266b7d`. En el worktree `git rev-parse --short HEAD` dio `76d9e67`, `git diff --cached --name-status` solo las dos altas y `git diff --name-status` vacío.
- Ejecuté allí esta reproducción de `REVISION.md:45-56`, rc 0 del programa de observación. En «art. 9 LEY 9/2020» aparece un segundo 9 identificado en `[11,12)` y «LEY 9/2020» inventa otro en `[4,5)`. La mención de LECrim ausente admite elegir `L/a9` y el alias mixto antepuesto presente da `[]`. «termina» pierde el 9. El plural con bis da solo `[6,12)` «9 a 12», y el intervalo pegado singular da `[]`. Las dos formas con punto antes de bis dan `[5,6)` con una candidata del 9 simple. Los controles «tiene efectos», intervalo sin sufijo, «9 bis» y «9 ter» convencionales distinguen los casos correctos.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const {detectarReferencias:d,elegirReferencia:e}=require('./src/comprobador/referencias.ts');
const catalogo = ['9','10'].map(x=>({articulo:x,blockId:'a'+x,normaId:'L',alias:['LAU','Ley','Ley 29/1994']}));
for (const texto of ['art. 9 de la LECrim','art. 9 de la LECRIM','art. 9 LEY 9/2020','LEY 9/2020','art. 9 termina aquí.','art. 9 tiene efectos.','arts. 9 a 12 bis y 10 LAU','arts. 9 a 12 y 10 LAU','art. 9-12bis y 10 LAU','art. 9.º bis LAU','art. 9. BIS LAU','art. 9 bis LAU','art. 9 ter LAU','art. 9.0','art. 9a','art. 9.1.2','art. 9 de la LAU y 100 euros.']) {
  console.log(texto,JSON.stringify(d({texto,catalogo}).map(r=>[r.inicio,r.fin,texto.slice(r.inicio,r.fin),r.estado,r.candidatas.length,r.blockId])));
}
try {console.log(e({texto:'art. 9 de la LECrim',catalogo},{inicio:5,fin:6,normaId:'L',blockId:'a9'}).estado)}
catch(err){console.log(err.message)}
for (const texto of ['LECrim 9','LECRIM 9','art. 9 LECrim']) {
  console.log(texto,d({texto,catalogo:[{articulo:'9',blockId:'b',normaId:'M',alias:['LECrim']}]}).map(r=>r.estado));
}
NODE
```

## Archivos que puedes tocar

`src/comprobador/referencias.ts`, `tests/comprobador/referencias.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/comprobador/referencias.test.ts` cubre los dos exportados de detección y elección y los tres esquemas de `src/comprobador/referencias.ts`. Por cada caso comprueba lista completa, posiciones y `texto.slice(inicio,fin)`, orden sin solape, artículo, apartado, ids, estado y pares. Repite con catálogo permutado y prefijos con emoji, acento descompuesto y espacio no separable. Conserva fixtures LAU, errores neutros y prueba de pureza. En propiedades y fixtures pesados mantén `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y `{ seed: 20261211 }` en todos los generadores (`tests/core/propiedades.test.ts:9-10,22`).
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Las dependencias ya están instaladas en este worktree sin conexión. No reinstales ni descargues nada. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

- Repite la reproducción sobre la reparación. Los cinco hallazgos quedan cubiertos sin introducir elecciones ajenas ni rangos parciales. Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). La revisión previa (`REVISION.md:59-70`) obtuvo 121/121 focales y 341/359 mutantes sin contar el tiempo agotado. Esos resultados son históricos. Detalla en RESULTADO el rojo, el verde, códigos de salida, omitidas, estado de mutación y limpieza de las bases temporales de esta reparación. Sin cambios de controles ni datos de clientes. Documenta gramática y límites sin alegar cobertura del banco ciego.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
