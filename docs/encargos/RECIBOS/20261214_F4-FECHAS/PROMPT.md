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

# F4-FECHAS · Distinguir la fecha de consulta del año de aprobación o de cierre

Complejidad: alta (la fecha del plan selecciona la versión jurídica)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria #0089. Lee `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-153` y `docs/evidencia/2026-12-14-embudo-t66.md:28-40`. Hubo 24 abstenciones `fecha_por_precisar` en las mismas dos preguntas de doce réplicas completas. `eval/cases/v1.1.jsonl:97,100` fija `2012-02-01` para «En febrero de 2012» y `2017-03-02` para «a 2 de marzo de 2017». En la primera se menciona además la aprobación del texto en 2010. En la segunda, el ejercicio cerrado en 2016.
- T34 fijó la comprobación frente a las palabras del usuario y excluyó identificadores legales (`docs/encargos/RECIBOS/20261211_T34-FECHA/ENCARGO.md:15-21` y `REVISION.md:7`). Lee la reapertura `docs/encargos/RECIBOS/20261211_T39-FECHAS/ENCARGO.md:42-54` y su `REVISION.md:7-8`. La abstención ante dos fechas distintas fue deliberada. Admitir cualquiera de las fechas o descartar la de hoy sirvió una versión equivocada o hizo depender el resultado del reloj. Ahora se acota solo el contexto de aprobación y cierre por encargo del propietario.
- Lee D7, D22, D27, D30 y D33 de `docs/DECISIONES.md` y `docs/conocimiento/paginas/metodo-evaluacion.md` y `trampas-encargos.md`. `pjm search "fecha_por_precisar"` devuelve evt_28289eeb1bf347d48bc5. `pjm search "T39-FECHAS"` y `rg -i 'T39-FECHAS|fecha_por_precisar|año.*(aprobación|ejercicio)' docs/` recuperan el antecedente. El precheck de `tests/pipeline/run.test.ts` avisa de veinte cambios en treinta días.
- Coordinación repitió las tres sondas sobre `eaf0847`, con F4-PALANCASD integrada y sin solapes de archivos. En cualquier par de medición posterior ambos brazos parten de la misma revisión con esta reparación. No atribuir el cambio de filtro al orden de los artículos. Aquí no se sella, mide, adopta ni publica ninguna palanca.

## Lo que hay que hacer

1. TDD en español, TypeScript estricto sin `any`. Lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Antes de editar producción deja rojas las pruebas de las tres rutas, incluida la expectativa positiva de evaluación. Conserva el contrato `validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null` en `src/pipeline/plan.ts:69-75`. `src/domain/types.ts:1-15` y `plan.ts:14-27,39-49` validan el día del plan. No cambies esquemas, prompts, fallback ni `defaultPlan`.
2. Trabaja por mensaje del usuario con el único detector `temporal` de `plan.ts:51-67`. Conserva formatos, límites, `setiembre`, NFC y minúsculas. Retén por ocurrencia el valor a precisión original (año, año-mes o día), el tipo y el tramo en ese mismo texto normalizado. Clasifica antes de deduplicar. No borres globalmente un año, no unas dos mensajes para formar una locución, no busques el año dentro de una fecha compuesta. Usa recorridos lineales, sin normalizar de nuevo prefijos crecientes ni reintentar todos los finales.
3. **Contexto cerrado.** Solo marca el año desnudo de cuatro cifras de una construcción afirmativa completa `texto [refundido] aprobado en AAAA` o `ejercicio [fiscal|económico|contable] cerrado en AAAA`. Los corchetes indican una palabra opcional. Exige palabras completas con límites Unicode y separación por espacio blanco, también duro o repetido. Admite caja y acentos descompuestos. Excluye prefijos pegados como «pretexto», negaciones interpuestas, palabras adicionales, cortes entre mensajes y coincidencias parciales. Una reforma de un año, «Hoy es…», una fecha de día o mes en vez de ese año y un mero participio aislado no cumplen esa regla. No uses ids, frases de la batería, números particulares, nombres de normas, materia ni datos del oro en producción.
4. **Consulta con contexto.** Exige una referencia explícita del usuario en el mismo mensaje. Limita la relajación inicial a un marco temporal de pregunta o a una fecha de corte expresa. Admite `En <mes y año>, ¿…?` y `A [fecha de] <día completo>, ¿…?` al comienzo, y `¿… a [fecha de] <día completo>?` como cierre de una interrogación, también tras un antecedente separado por coma. Usa las ocurrencias completas del detector, con espacios flexibles y el introductor como palabra autónoma. Comprueba el papel de la expresión en la pregunta, no solo el carácter anterior al número. El año de contexto puede preceder o seguir a la consulta. Exige un solo marco de pregunta y una sola consulta inequívoca en el mensaje contextual. Una segunda pregunta, una cita de una pregunta ajena o una fecha que modifica otro hecho no bastan. En el cierre con «a» admite un corte expreso y trata como ambiguo el mero extremo de «de … a …», «desde … a …» o «entre … y …». No conviertas «se firmó en mayo de 2018» en fecha de consulta, ni el límite de un rango, una alternativa, una comparación o un «Hoy es…» en desempate. Si solo hay contexto o no hay una consulta inequívoca en ese mensaje, devuelve null incluso si la propuesta o el reloj caen en el año mencionado.
5. Conserva **todas** las menciones restantes de la pregunta y del historial. No ignores una mención porque en otro lugar el mismo valor tenga función contextual. Una vez separado únicamente ese contexto inequívoco, aplica T39 al conjunto de los valores restantes con su precisión. Si hay más de un valor distinto, pide precisar con null, incluso cuando uno coincide con hoy o con la propuesta. Repetir la misma referencia no crea conflicto. Si no había contexto, conserva T34 y T39 sin nuevas restricciones de forma. Sin mención temporal alguna se conserva `hoy`. Un contexto sin referencia nunca equivale a ausencia de fecha.
6. Con una referencia única conserva `propuesta` solo si coincide a la precisión expresada como en `plan.ts:74`. Para día exige igualdad. Para mes conserva el día válido propuesto dentro de ese mes, incluso si es distinto del día uno. Para un año ordinario conserva T34. No construyas un día nuevo. Ni el reloj, ni la precisión, el orden, la proximidad, la reformulación o la preferencia del modelo resuelven ambigüedades. Ante discrepancia devuelve null antes de buscar.
7. `src/pipeline/run.ts:84-99,355-366` ya pasa la pregunta y los turnos de usuario del historial, sin el reloj añadido al mensaje del modelo ni el texto del asistente. Ya convierte null en `fecha_por_precisar`. Deja esas rutas y el instrumento intactos. Nada de consultar BOE, proveedores, bases del proyecto o modelos reales. No modifiques sellos, canarios, conjuntos, fixtures, prerregistro, evaluador, juez ni controles.

## Comprobación previa

Repetí en `eaf0847` desde el principal la sonda de coordinación de solo lectura (SHA-256 `fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56`).

```sh
/bin/zsh tmp_codex/salidas/coord-relevo/fechas/sonda-fechas.sh
```

Rc 1, `{ rojos: 4, otros: 0 }`. `sonda-fechas.sh:9-35` verifica v1.1 (SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`). Con ambos relojes rechazó dos de 105, `temp-lsc-capital-original` y `temp-lsc-formulacion-anterior`. Con `2012-02-01` y `2017-03-02` observé null, `fecha_por_precisar` y cero búsquedas en ambos relojes. Los controles `2010-01-01` y `2016-01-01` dieron esas mismas salidas correctamente. Se usan el filtro, `runQuestion` y `limitarModeloEval` reales (`eval/run.ts:144-156`), con respuestas de planificación y conector vacío sintéticos. No es una evaluación de cobertura.

Desde la raíz asignada repítela sin editar ni copiar, con `/bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/sonda-fechas.sh`. Sus rutas relativas cargan el código del árbol actual. No importes la sonda externa desde Vitest.

Además probé en el principal una matriz independiente con otros años, otros ámbitos y dos preguntas sin referencia.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {validarFechaDelPlan as v} from "./src/pipeline/plan.ts"
import {hoyEnMadrid} from "./src/server/deps.ts"
const mes="En setiembre de 2018, ¿qué permiso exigía el texto aprobado en 2007?"
const dia="Para un ejercicio fiscal cerrado en 2019, ¿qué regla regía a 12 de abril de 2021?"
const igual="En octubre de 2019, ¿qué plazo daba el texto refundido aprobado en 2019?"
const x="¿Qué regula el texto refundido aprobado en 2007?"
const y="¿Qué se incluye en el ejercicio cerrado en 2019?"
const casos=[
 [mes,"2018-09-23",true],[dia,"2021-04-12",true],[igual,"2019-10-04",true],
 [x,"2007-01-01",false],[y,"2019-11-02",false],
 [mes,"2007-01-01",false],[mes,"2018-10-01",false],[dia,"2021-04-13",false],
 [mes,"2018-09-23",false,["¿Y en 2007?"]],
 ["En julio de 2018, ¿qué decía la reforma de 2007?","2018-07-12",false],
 ["Se firmó en mayo de 2018 el texto aprobado en 2007. ¿Qué rige?","2018-05-01",false],
 ["Hoy es 2021-04-12. ¿Qué exigía el texto aprobado en 2019?","2021-04-12",false],
 ["Para el ejercicio cerrado en 2019, ¿qué regía a 12 de abril de 2021 o a 15 de mayo de 2022?","2021-04-12",false],
 ["En julio de 2018, ¿qué decía el pretexto aprobado en 2007?","2018-07-12",false]
]
for(const modo of ["evaluador","real"]){
 const errores=[]
 for(const [i,[q,p,acepta,h=[]]] of casos.entries()){
  const dado=v(p,modo==="real"?hoyEnMadrid():p,[q,...h])
  if(dado!==(acepta?p:null))errores.push([i,dado])
 }
 console.log(modo,casos.length,JSON.stringify(errores))
 if(errores.length)process.exitCode=1
}
JS
```

Rc 1. Para cada reloj, 14 filas e índices de discrepancia `[[0,null],[1,null],[2,null],[3,"2007-01-01"],[4,"2019-11-02"]]`. Se rechazan tres referencias explícitas y se aceptan dos años que por sí solos no fijan la consulta.

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts`, `tests/pipeline/run.test.ts`, `tests/eval/bateria.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/pipeline/plan.test.ts:1-17,95-119`. Añade un bloque propio de `validarFechaDelPlan` construido con `parseIsoDate`. Sin importar el evaluador. Lleva la matriz anterior a Vitest. Cruza el reloj real de `src/server/deps.ts:55-56`, el de referencia y uno que coincida con el año incidental. Conserva el día propuesto en febrero de 2012, incluido el 29, y rechaza marzo. Para el 2 de marzo de 2017 rechaza el día siguiente. Mantén un año ordinario solo, un día solo, un mes solo, fechas repetidas idénticas, las tres formas de identificador legal de `tests/pipeline/run.test.ts:324-326` y la ausencia de fecha con una propuesta distinta del reloj. Contrasta los conflictos con el historial sin hacer excepciones para el año contextual de otro mensaje.
- Prueba las dos construcciones de contexto en ambas posiciones. Incluye «A fecha de 2020-11-07, ¿qué deducción preveía el ejercicio cerrado en 2018?» y «¿Qué establecía el texto refundido aprobado en 2004 a 07/11/2020?», ambos con `2020-11-07`. Varía materia, caja, espacios duros y `ECONÓMICO` en NFD. Genera pares de años distintos con fast-check como en `tests/pipeline/run.test.ts:346-354` y contrasta aceptación de la consulta y rechazo del contexto. Incluye un caso donde la consulta sea anterior al año contextual. Añade controles negativos que mantengan las dos fechas en «¿Cambió el plazo desde el ejercicio cerrado en 2019 a 12 de abril de 2021?» y «¿Qué decía el texto aprobado en 2007? ¿Se firmó a 12 de abril de 2021?». Añade además «¿Se firmó el texto aprobado en 2007 a 12 de abril de 2021?». Es una única pregunta sobre la fecha de otro hecho. Exige `null` para `2007-01-01` y `2021-04-12` con el reloj real y el de cada propuesta, igual que en `eaf0847`. Prueba dos años solo de contexto, «texto no aprobado en 2007», «ejercicio abierto en 2019», un intervalo, dos fechas de corte, dos turnos en conflicto, «texto aprobado» y «en 2007» en turnos distintos, y un año repetido como contexto y además como fecha de consulta en el historial. Con conflicto, null para cada alternativa. Un único mensaje sin fecha sigue la regla de T34.
- `tests/pipeline/run.test.ts:35-44,52-77,223-354`. Conserva los casos actuales, incluidos los que incorporó F4-PALANCASD. No actives el modo de ensayo. Llama a `runQuestion` con `setup`, un plan válido con una sola búsqueda `{source:"boe",tituloWords:["prueba"],textoPhrases:[]}` y `connector.search` resolviendo a `[]`. En las dos preguntas de v1.1 contrasta la propuesta válida y la incidental con los dos relojes, incluido `tried:[]` en los rechazos. Añade también los casos independientes siguientes. La reformulación del plan puede introducir otro año y debe ignorarse. Solo debe haber una llamada al planificador. Si pasa el filtro hay búsqueda y `sin_evidencia`. Si falla, `fecha_por_precisar` y cero búsquedas. El conector vacío nunca acredita una respuesta jurídica.
- Ejecuté este contraste de integración en `eaf0847` sin dependencias de los brazos experimentales. Repite sobre el resultado. Rc 1, cuatro fallos de seis. Las filas 0, 1 y 5 se abstuvieron antes de buscar. La 3 hizo una búsqueda sin que el usuario hubiera fijado la fecha de consulta.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {runQuestion} from "./src/pipeline/run.ts"
import {hoyEnMadrid} from "./src/server/deps.ts"
import {PLANNER_SYSTEM} from "./src/pipeline/prompts.ts"
const mes="En setiembre de 2018, ¿qué permiso exigía el texto aprobado en 2007?"
const dia="Para un ejercicio fiscal cerrado en 2019, ¿qué regla regía a 12 de abril de 2021?"
const filas=[[mes,"2018-09-23",true],[dia,"2021-04-12",true],[mes,"2007-05-01",false],
 ["¿Qué regula el texto aprobado en 2007?","2007-05-01",false],
 [dia,"2021-04-12",false,[{role:"user",content:"¿Y en 2019?"}]],
 [mes,"2018-09-23",true,[{role:"assistant",content:"En 2007."}]]]
let fallos=0
for(const [i,[question,refDate,debe,history=[]]] of filas.entries()){
 let planes=0,busquedas=0
 const llm={async complete({system}){if(system!==PLANNER_SYSTEM)throw Error("otra etapa")
  planes++
  return JSON.stringify({standaloneQuestion:"Reformulación en 2025",ambito:"general",refDate,normasCandidatas:[],searches:[{source:"boe",tituloWords:["prueba"],textoPhrases:[]}],keyTerms:[]})}}
 const connectors=[{source:"boe",async search(){busquedas++;return []}}]
 const r=await runQuestion({question,history},{today:hoyEnMadrid,llm,connectors,failedRatioThreshold:0.5,maxEvidence:8},()=>{})
 const ok=planes===1&&(debe?r.reason==="sin_evidencia"&&busquedas>0:r.reason==="fecha_por_precisar"&&busquedas===0&&r.tried.length===0)
 console.log(i,r.reason,planes,busquedas,ok)
 if(!ok)fallos++
}
console.log({fallos})
if(fallos)process.exitCode=1
JS
```

- En `tests/eval/bateria.test.ts:27-40` reemplaza la expectativa de null y elimina la exclusión por id para el reloj de evaluación. Comprueba con `leerCasos` las 105 preguntas, incluidos los cinco canarios (líneas 42-51), con `fecha_referencia` como plan y reloj, sin `continue`. Exige igualdad exacta con esa fecha en todas. Para reloj real recorre también las 105 con `hoyEnMadrid()` capturado una vez. Exige igualdad exacta con `fecha` en las 25 que dicen una fecha de referencia en la pregunta o en el historial del usuario (líneas del JSONL sellado, desde uno, 1, 71, 81–86, 88 y 90–105) y con `hoy` en las 80 restantes. Fija esa clasificación de forma independiente solo en el test. No derives la expectativa con el detector bajo prueba, no permitas indistintamente ambas fechas. Añade un reloj fijo disjunto de las referencias, `2065-01-02`, con la misma clasificación para distinguirlas incluso si una coincidiera con el día de la ejecución. En `eaf0847` coordinación contó 23 referencias, 80 de hoy y los dos rechazos 97 y 100 con ese reloj y el real. Comprueba explícitamente la presencia de ambas preguntas de `v1.1.jsonl:97,100` y la igualdad con sus respectivas fechas de referencia. Los ids solo localizan esas pruebas positivas. Con reloj real comprueba además en un control estable sin fecha que se conserva hoy (`tests/pipeline/run.test.ts:306-312`). Conserva los turnos de usuario en orden inverso como ahora, las demás pruebas y los controles negativos del historial, «Hoy es…» y ambas propuestas para «Tras la reforma de 2013». Ningún test puede depender de Git, del worktree de otra entrega o de la activación del ensayo de artículo.
- Desde la raíz asignada y sin instalar dependencias. Cada orden hasta cinco minutos. Para casos pesados o propiedades usa `{ timeout: 35_000 }` o la firma de `tests/pipeline/run.test.ts:346-354`. Focal sin BD, resto solo en la base temporal propia `verif_*` del Postgres Docker local (`herramientas/lib/postgres.mjs:10-15,35-64` y `herramientas/lib/codex.mjs:18-19`). La orden de verificación completa limpia las variables locales de Git antes de ejecutar el hijo. Son las dos órdenes focales las que acreditan la ejecución con `GIT_DIR=/nonexistent`, incluido el `env` después de `producto`. `pnpm test` y `pnpm mutar` ya pasan por la cola (`package.json:13,30`).

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

- Conserva cada nuevo `reports/mutation/mutation.json` por intento y tramo en `tmp_codex/salidas/`. Si la fuente entera no cabe, usa tramos inclusivos por funciones completas con `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/pipeline/plan.ts:${desde}-${hasta}"`. Cubre desde 1 hasta `awk 'END { print NR }' src/pipeline/plan.ts` sin solapes ni huecos, incluidos tipos y módulo. Comprueba ruta, bytes finales y unicidad por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sobre esos bytes. No promedies porcentajes ni cuentes agotados como eliminados. Si falta un tramo, una función no cabe o el informe no tiene mutantes puntuables, anota el bloqueo.

## Alcance confirmado

Las locuciones y los marcos de los pasos 3 y 4 quedan acotados a las formas descritas. Fuera de estos marcos sigue la abstención de T39 cuando hay varios valores.

## Aceptación

- Rojos y verdes propios para #0089. Sonda externa rc 0, `{ rojos: 0, otros: 0 }`, sin rechazos del filtro en las 105 preguntas con los dos relojes. Las dos referencias llegan a búsqueda. Las incidentales y los conflictos se detienen antes. Matriz de catorce sin discrepancias en cada reloj y contraste independiente de seis con cero fallos. Mismo SHA-256 de la batería y sondas sin cambios.
- Focos, pruebas de pipeline y evaluación, verificación sin mutantes y ≥ 85 % de mutación sobre `src/pipeline/plan.ts` completa sin contar agotados (Plan 5:25). En RESULTADO deja órdenes, rc, tiempos, omitidas, estados de mutantes, supervivientes, huellas, limpieza de bases y esquemas propios, límites y posibles falsos negativos. Separa el filtro y la búsqueda sintética de una medición de precisión o cobertura.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
