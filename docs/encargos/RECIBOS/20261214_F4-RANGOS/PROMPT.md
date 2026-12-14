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
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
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

# F4-RANGOS · Reconocer Ley Orgánica en el orden de búsqueda y documentar el caso de T66

Complejidad: media (clasificación estable, integración local y límites de la evidencia histórica)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,97-105` y `herramientas/tarjetas.json:106`. Plan del núcleo `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md:225-231,250-252`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:4-6,95-100`, D5, D7, D20, D27, D30 y D31 de `docs/DECISIONES.md`. `docs/empresa/plan-de-empresa.md:339-347,353-357` y `eval/PRERREGISTRO.md:329-356`. Lee `docs/conocimiento/paginas/trampas-encargos.md`, `boe-api.md`, `metodo-evaluacion.md` y `recuperacion.md` en esa carpeta.
- `rg -ni 'F4-RANGOS|#0016|#0014|lit-rgpd-representacion|rankNormas' docs/`, `pjm search "rankNormas"` y `pjm search "lit-rgpd-representacion"`. Incidencia #0016, reapertura de #0014 (`.projectmem/plan.md:66`). `pjm precheck` sin avisos en `src/sources/boe/parse.ts` y `tests/sources/local.db.test.ts`, con aviso de cambios frecuentes en `tests/sources/boe/parse.test.ts`. Conserva los casos actuales.
- `src/sources/boe/parse.ts:20-23,32-47,184-195` toma el rango del texto de los metadatos. La clase 3 contiene Ley, Real Decreto Legislativo y Real Decreto-ley. Real Decreto puntúa 2, Orden 1 y todo lo demás 0. La ficha `tests/fixtures/boe/lopdgdd-metadatos.json:9-20,31` devuelve literalmente `Ley Orgánica`, estatal y no agotada. Falta en el mapa y cae en 0. La propuesta es incluirla en la misma clase técnica de búsqueda que Ley. El orden de recuperación no resuelve jerarquía normativa, vigencia ni prevalencia jurídica.
- `src/sources/boe/local.ts:26-60` filtra, ordena por relevancia del título y después por identificador (solo identificador sin título), llama a `rankNormas` sobre el conjunto completo y al final corta a `limit`. `src/sources/boe/client.ts:68-71` usa la misma función sobre lo ya devuelto por el BOE. `src/pipeline/run.ts:119-143` registra cada candidata que llega a procesar hasta alcanzar el límite. Véase `docs/encargos/RECIBOS/20261212_T66-ORDEN-RELEVANCIA/ENCARGO.md:14-27`. Mantén el desempate de T66 y los dos contratos de búsqueda.
- `docs/evidencia/2026-12-12-busqueda-local.md:92-107,157-174,187-189` identifica la pérdida de `lit-rgpd-representacion` en la etapa de búsqueda. El orden con corte previo de la primera tabla se descartó. La única repetición de desarrollo de T66 ya se hizo. PENDIENTE DEL COORDINADOR: contrastar el caso y posibles desplazamientos en la batería ancha, con regla sellada, control emparejado, copia local congelada e índice cotejado. Mantener el seguimiento de #0016 hasta disponer de esa evidencia. PENDIENTE DEL PROPIETARIO: cualquier decisión legal o autorización de gasto, cuentas y proveedores. Ninguna en este encargo.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por una prueba de orden que falle con el rango devuelto por `parseMetadata` para la ficha ya existente y otra con datos inventados que no dependan del título, número, identificador o materia de esa ley. Comprueba también el rojo del conector local con Postgres temporal antes de editar la fuente. Anota por separado los resultados y códigos de salida.
2. En `src/sources/boe/parse.ts:184-187` añade al mapa de `rangos` exclusivamente la entrada `['Ley Orgánica', 3]`, igual que `['Ley', 3]`. Respeta la etiqueta exacta del BOE. Sin normalizar, buscar subcadenas, usar prefijos, deducir el rango del título o añadir casos especiales por norma, código, consulta o artículo. Conserva la firma `rankNormas(ns: NormaMeta[]): NormaMeta[]`, el orden estatal primero, luego no agotada y después rango descendente, la estabilidad entre empates y la entrada sin mutar. No cambies las demás clases, el SQL, el desempate, los filtros, el conector, los límites ni el pipeline.
3. En `tmp_codex/RESULTADO.md` distingue el defecto del mapa, el contraste sintético de selección y el caso histórico. Registra el id esperado y el observado, candidatas y presencia de bloques antes del verificador en los tres informes citados. El informe no contiene el orden de todas las coincidencias SQL ni acredita el rango de la competidora. No infieras una causa única, un acierto de respuesta ni una recuperación ya lograda en el corpus. Deja como comprobación futura de cada brazo la posición de la norma esperada, bloques y versiones a fecha, cobertura del conjunto y efecto en la respuesta, junto con posibles regresiones fuera del caso (`docs/empresa/plan-de-empresa.md:353-357`). No ajustes contra la v1.1 ni repitas su medición. No abras baterías, reserva ciega ni modelos. Sin acceso al BOE ni cambio de prerregistro, informes, fixtures, incidencias o controles.

## Comprobación previa

En `db1918d`, `node herramientas/codex.mjs carriles` dio 2216 rutas y 0 sin asignación única. Sin solapes con F4-PALANCAS, F4-LIMITEB ni las demás reservas de producto. Sonda ejecutada sobre el clasificador real sin BD ni red, rc 0 de observación. Identificadores cortos y bolsas de contraste creados para la prueba. El último par usa la ficha existente.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const fs=require('node:fs')
const {parseMetadata,rankNormas}=require('./src/sources/boe/parse.ts')
const real=parseMetadata(JSON.parse(fs.readFileSync('tests/fixtures/boe/lopdgdd-metadatos.json','utf8')))
console.log(real.id,real.rango,real.ambito,real.vigenciaAgotada)
const n=(id,rango,extra={})=>({...real,id,rango,...extra})
const lo=n('lo',real.rango),ley=n('ley','Ley'),rdl=n('rdl','Real Decreto-ley'),rdleg=n('rdleg','Real Decreto Legislativo')
const rd=n('rd','Real Decreto'),orden=n('orden','Orden'),otra=n('otra','Resolución')
const agotada=n('agotada',real.rango,{vigenciaAgotada:true}),aut=n('aut',real.rango,{ambito:'Autonómico'})
for(const bolsa of [[otra,rd,orden,lo,ley,rdleg,rdl],[rdl,ley,lo,rdleg,otra,orden,rd],[aut,agotada,otra,lo,rd],[orden,real]]){
 const antes=JSON.stringify(bolsa)
 console.log(rankNormas(bolsa).map(x=>x.id).join(','),antes===JSON.stringify(bolsa))
}
NODE
```

```text
BOE-A-2018-16673 Ley Orgánica Estatal false
ley,rdleg,rdl,rd,orden,otra,lo true
rdl,ley,rdleg,rd,orden,lo,otra true
rd,otra,lo,agotada,aut true
orden,BOE-A-2018-16673 true
```

Rojo observado. `lo` queda detrás de `Orden` y empata con `Resolución`. En el último par, la Orden queda delante de la LOPDGDD. En las cuatro bolsas se conservó la entrada. Tras el cambio exige, en el mismo orden, `lo,ley,rdleg,rdl,rd,orden,otra`, `rdl,ley,lo,rdleg,rd,orden,otra`, `lo,rd,otra,agotada,aut` y `BOE-A-2018-16673,orden`, siempre con `true`.

Contraste de solo lectura ejecutado sobre los informes históricos citados en `docs/evidencia/2026-12-12-busqueda-local.md:157-174,187-189`, rc 0. En las tres réplicas de búsqueda de v1.1 en `f0d32c1` se observó `['BOE-A-2021-18134']` como única candidata procesada, ocho bloques previos y `false` para la presencia de `BOE-A-2018-16673`. Es evidencia histórica de recuperación. No es una prueba de la respuesta final ni del parche.

```sh
node - <<'NODE'
const fs=require('node:fs')
for(const i of [1,2,3]){
 const f='eval/resultados/2026-12-12T22-03-50.986Z-be499327-4d3e-4f7c-baa0-71a13d2e2637-busqueda-r'+i+'.json'
 const d=JSON.parse(fs.readFileSync(f,'utf8'))
 const r=d.respuestas.find(y=>y.caseId==='lit-rgpd-representacion')
 console.log(i,d.bateria,d.revisionGit.slice(0,7),r.candidatasPipeline,r.bloquesPrevios.length,r.bloquesPrevios.some(x=>x.startsWith('BOE-A-2018-16673#')))
}
NODE
```

## Archivos que puedes tocar

`src/sources/boe/parse.ts`, `tests/sources/boe/parse.test.ts`, `tests/sources/local.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `tests/sources/boe/parse.test.ts:8-14,128-142` prueba `src/sources/boe/parse.ts`. Usa `parseMetadata(JSON.parse(fixture('lopdgdd-metadatos.json')))` para verificar el rango, ámbito y estado. Comprueba posiciones explícitas en las bolsas anteriores con la orgánica antes, entre y después de las otras tres etiquetas de clase 3. Comprueba ambos sentidos en empates, prioridad de ámbito y agotamiento sobre rango, desconocidas en 0 incluso si el título contiene «Ley Orgánica», y que una etiqueta distinta como `Ley Orgánica Municipal` no sube por prefijo. Comprueba que ni el array ni sus objetos se alteran. No calcules la expectativa con el mismo comparador ni importes el mapa privado.
- `tests/sources/local.db.test.ts:11-21,63-100` comprueba el efecto de `rankNormas` en `crearConectorBoe` y la estabilidad del desempate de T66. Usa `test.skipIf(!process.env.DATABASE_URL)` con el `pool` real de `tests/indice/copia.ts:10-36`. Construye fichas sintéticas a partir de `lau` con título común `Prueba de navegación fluvial` y solo estos pares de identificador y rango para esa consulta, `A` Orden, `B` Ley, `C` Real Decreto, `Z` Ley Orgánica. Mismo ámbito estatal y no agotadas. Insértalas en orden `Z,C,B,A` con `createPgBoeCopyRepo(pool).guardar(meta, [])` y llama a `cargar(pool)`. Busca `{ tituloWords: ['navegación', 'fluvial'], textoPhrases: [] }`. Exige ids literales `['B','Z','C','A']` con límite 4 y `['B','Z']` con límite 2. El segundo comprueba que la ordenación precede al corte y el empate B/Z conserva el orden por identificador aunque se insertó Z primero. Verifica cero llamadas al espía de fetch. No uses `rankNormas` como oráculo ni cambies la prueba de relevancia existente.
- En cada prueba pesada o asíncrona nueva usa `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y en toda propiedad `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10`).
- Sin BD ni red, `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/sources/boe/parse.test.ts tests/sources/boe/client.test.ts`. Para el conector local, `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/sources/local.db.test.ts`. Exige que corra el caso nuevo en Postgres. Una omisión no acredita la regresión.
- `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/sources/boe/parse.ts`. Las órdenes usan ya la cola habitual del núcleo (`package.json:13,17,30`). No anides otra cola. Para la focal local, producto y mutación usa solo el Postgres Docker del proyecto sobre base temporal propia `verif_*`, con limpieza comprobada de esquema y base (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Sin imprimir conexiones ni acceder a la BD de trabajo. Guarda el informe de mutación en `tmp_codex/salidas/` y contrasta su fuente con la entregada.

## Aceptación

- Repite la sonda de clasificación. Los cuatro órdenes y la prueba local con ambos límites cumplen lo indicado. Único cambio de producción en la tabla de rangos, sin modificar la v1.1 ni el criterio de relevancia. Registra en RESULTADO la limitación del diagnóstico y la comprobación pendiente en la batería ancha, sin atribuir al parche el cierre empírico del caso.
- Órdenes a cero, ≥ 85 % en `src/sources/boe/parse.ts` completo sin contar tiempos agotados (D27, regla 8g, `herramientas/lib/codex.mjs:19` y `docs/conocimiento/paginas/redactar-encargos.md:24`). Indica rojo, verde, rc, omitidas, recuento por estado, tiempos de Vitest y Stryker por separado y limpieza de temporales.

## Dudas para el coordinador

¿Confirmas para búsqueda la misma clase 3 de Ley para la etiqueta exacta Ley Orgánica y la comprobación del caso histórico en la batería ancha? La incidencia pide corregir la omisión y prohíbe afinar contra la v1.1. La propuesta mantiene los empates de T66 y deja abierta la comprobación empírica.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
