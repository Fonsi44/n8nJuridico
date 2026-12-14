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

# F4-FECHASC · Reconocer una sola consulta temporal con independencia de la materia

Complejidad: alta (la fecha gobierna la versión jurídica y debe ser independiente de la batería)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria tras NO de coordinación y D32, petición 140326 ampliada el 14/12. Lee en `docs/encargos/RECIBOS/` los `ENCARGO.md`, `RESULTADO.md` y `REVISION.md` de `20261214_F4-FECHAS` (A) y `20261214_F4-FECHASB` (B). Conserva los contratos de A:9-22,78-81,111-130 y B:9-20,80-99. Según `20261214_F4-FECHASB/REVISION.md:10-43`, D32 calificó #0104 como P2 y #0105 como P1. Coordinación eleva el primero por su dependencia del banco. Corrige los dos P1 sin perder las reparaciones de #0089 y #0101–0103.
- `pjm search "F4-FECHAS"`, `rg -i 'F4-FECHASB|formulación de cuentas|marco inicial' docs/` y prechecks. #0104 (`evt_27311c89895e4c548bdc`). `src/pipeline/plan.ts:98` solo admite tras «el artículo» el complemento preciso de `eval/cases/v1.1.jsonl:100`. Basta cambiar el nombre de acción o su objeto para pedir precisión sin que haya cambiado la función de la fecha. #0105 (`evt_7e3686fad50e4f12b42b`). `plan.ts:84-90,121-130` acepta un marco inicial incluso si la interrogación contiene un segundo tiempo o una comparación fuera de su veto léxico. El precheck de `tests/pipeline/run.test.ts` avisa de veinte cambios en treinta días.
- Continúa el acumulado de B en `codex/fechas-consulta`. Cotejé en `c770e23` la huella SHA-256 de `git diff --binary HEAD` con `codex.diff` de B, `5b562dff776bafb871052e8752230c30a63a500914cfe702571742804a83ad0d`. Fuente inicial `3aadb3a1f376ce6b8175c5d2543ba609a73725cc1c38ee30ffce64c39a80b243`. Coordinación avanzó la base a `972b509` sin diferencias en las cuatro rutas y comprobó otra vez la misma huella del parche. Comprueba el acumulado antes de editar. Si falta o difiere, informa del bloqueo sin reponer ni reaplicar el parche.
- Lee `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-153`, `docs/evidencia/2026-12-14-embudo-t66.md:28-40`, T34 y T39 citadas en A, D7, D22, D27, D30 y D33 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md` y `trampas-encargos.md`. Los dos brazos futuros parten de la misma revisión corregida. Sin modificar casos, sellos, canarios, prerregistro, evaluador, juez, gastos, controles, ensayo de artículo o rutas de ejecución. Sin red, modelos, API de pago ni datos servidos.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto sin `any`. Lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Reproduce ambos P1 antes de tocar producción. Mantén `validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null` y el único detector temporal (`plan.ts:51-82,133-163`). Replantea el reconocimiento de la **pregunta completa** con contexto en `plan.ts:84-131`. Distingue marco temporal, interrogación, predicado, sujeto y complementos por posición. Conserva los tramos necesarios de todas las menciones y contextos. Sigue exigiendo palabras completas, límites Unicode, espacios flexibles, NFC, caja y un único mensaje para formar cada locución y su consulta. Nada de unir turnos, borrar menciones por valor o decidir antes de clasificar sus ocurrencias.
2. **#0104.** En el sujeto «el artículo» admite un complemento nominal acotado tras ese núcleo, dentro de una pregunta inequívoca de contenido. Reconoce por su forma los puestos `de <nombre de acción> de <nombre complementario>`, con las dos voces independientes. Deben encajar también predicado y objeto de la pregunta y, a continuación, el corte final completo `a [fecha de] <día> ?`. Debe seguir funcionando sin complemento. Conserva «el artículo del <contexto>» y el resto de cierres de B. No amplíes cualquier `de` a una secuencia libre.
3. Acota explícitamente la construcción admitida y justifica sus límites. Por ejemplo, en preguntas que enumeran documentos o requisitos, puede reconocerse un sustantivo de acción en `-ción` seguido de `de` y un nombre plural sin determinante, con ambos núcleos completos. La terminación aislada no acredita la función. Rechaza tramos que introducen un acto fechado, vencimiento, comparación, extremo de intervalo, subordinada o modificación que cambie el papel del día. Comprueba «de presentación de solicitudes firmadas», «de plazos del 1 de marzo», «de autorización de pagos de enero» y «de su entrada en vigor». Ante lectura dudosa devuelve `null`. No exijas resolver ambigüedades con el reloj.
4. **#0105.** Después de `En <mes y año>,` o `A [fecha de] <día completo>,` reconoce afirmativamente **una sola** pregunta completa de contenido, aplicación o estado con su contexto. Reutiliza construcciones del cierre cuando tengan la misma función. Acredita que se consumen el principio, la coma, la interrogación y su final, incluido lo que rodea a cada contexto. No basta una sola pareja de signos ni que el cuerpo no contenga ciertas palabras. Sustituye el veto de `plan.ts:128`. Una pregunta referida, una segunda predicación temporal, una comparación con la actualidad o con otro periodo, una alternativa, o contexto citado dentro de otra pregunta deben detenerse aunque solo haya una fecha numérica de consulta. No conviertas «entonces y qué dice ahora», «antes y después», «del vigente en la actualidad» ni una elipsis separada por coma en una sola vigencia. El historial que repite el día del marco no rescata el mensaje ambiguo.
5. Conserva los marcos iniciales legítimos de `tests/pipeline/plan.test.ts:124-149,275-287,370-390` y `tests/pipeline/run.test.ts:306-365`. Incluye la consulta de cuantía en el texto refundido (línea 97 del JSONL), las de plazo, permiso y deducción, el mes repetido con la misma precisión, el año contextual igual al de referencia, dos contextos en la misma pregunta y «qué regla regía para…». Admite que «permite <contexto>» lleve una acción y objeto como «aplazar el vencimiento» o «posponer el cobro» cuando la fecha encabeza la consulta. En posición final esos mismos hechos no pueden fechar la vigencia. Mantén el control con identificador de ley de `contraste-funcion.sh`. «Fijaba» en ese marco inicial debe seguir admitido con identificadores de distintos números y años. La única observación tolerada sobre «fijaba» es `final-sinonimo` en el cierre. Una coincidencia de posición sin construcción completa no basta.
6. **Independencia de contenido.** Sin cadenas de la batería, ids de caso, años concretos, nombres de norma, materias, plantillas de preguntas enteras, listas de combinaciones, equivalentes fragmentados o excepciones dictadas por las sondas en producción. No pases la excepción de la línea 100 a la 97. La misma construcción admite vocabulario nuevo en los puestos nominales sin cambiar el código. Distingue el vocabulario gramatical que delimita las funciones de las materias de los casos. No acumules palabras vetadas, comodines que absorban cláusulas o expresiones con retroceso no acotado. Explica el coste lineal en la longitud total. Una normalización por mensaje, sin reevaluar todos los prefijos o finales.
7. Conserva T34 y T39 fuera del contexto y los formatos de día, mes y año de A. La única excepción contextual sigue siendo el año desnudo en «texto [refundido] aprobado en AAAA» o «ejercicio [fiscal|económico|contable] cerrado en AAAA» con consulta inequívoca en ese mensaje. Contexto solo da `null`. Con dos valores distintos en las menciones restantes de pregunta o historial de usuario, `null`. La misma referencia repetida a igual precisión no crea conflicto. Si queda un valor, solo conserva la propuesta válida a esa precisión, incluido cualquier día válido del mes. Sin mención temporal conserva hoy. No uses hoy, la propuesta, el plan reformulado ni turnos del asistente para decidir el papel de la fecha. Conserva esquemas, prompts, fallback y `defaultPlan`.

## Comprobación previa

Repetí en `fechas-consulta` sobre el acumulado `5b562dff`. Desde la raíz asignada, coteja huellas y lee antes de ejecutar. Ejecuta las órdenes de sonda por separado antes y después, sin modificar, copiar ni importar estos ficheros desde Vitest.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
shasum -a 256 "$d"/{neutral,inicial,contraste-b}.sh
/bin/zsh -e "$d/neutral.sh"
/bin/zsh -e "$d/inicial.sh"
/bin/zsh -e "$d/contraste-b.sh"
```

| Sonda | SHA-256 | Observado antes de C |
| --- | --- | --- |
| neutral | `d7a6a1b83c03e7e74f9b4cb68e69704c7b0aa8f71b8ecf0693d04edbe0ad58de` | rc 1, literal presente, 12 omisiones y cero aceptaciones indebidas de 80 |
| inicial | `a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d` | rc 1, 14 búsquedas indebidas y cero omisiones de 80 |
| contraste-b | `6870c962dea687634cce0c46bfae2227699ce882d96456be2c39b87b2697f5c0` | rc 0, cero errores de 80 |

Cada sonda cruza veinte preguntas, dos propuestas y dos relojes, con `validarFechaDelPlan`, `limitarModeloEval` en búsqueda y `runQuestion` reales, plan simulado y conector vacío. En neutral se pierden seis sustituciones para el día de consulta. En inicial se busca indebidamente en `antes-y-ahora, diferencias, presente, pasado, pares, hoy-puntuado, mismo-historial-2`. No sumes denominadores con controles compartidos.

Repite también los comandos y bloques de B `ENCARGO.md:26-46,51-73` (SHA-256 `6a97f39ab3b2214c68a065800c29aabf355ceb426c8200b643ba63c5541b290a`) con los seis SHA-256 de su tabla y los dos bloques de A `ENCARGO.md:39-67,84-108` (SHA-256 `576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9`). Si difiere alguna huella, informa de la comprobación bloqueada. En mi repetición, rc 0 para cortes (64), rangos (32), sintagmas (20), matriz B (32), contraste-105 (cuatro relojes), sonda-fechas, las 14 reglas por reloj y los seis recorridos de A. `contraste-funcion.sh` dio rc 1 solo por `final-sinonimo` («fijaba»), dos omisiones de 84 y ninguna aceptación indebida.

Repetí además el bloque de `REVISION.md:50-59` de B. El script imprime sin aseverar, rc 0. Por reloj «ahora», «hoy» y «actualmente» dieron día, null y día. Los tres complementos dieron día, null y null. Tras C exige tres null y tres veces `2023-05-17` respectivamente en cada reloj.

Este contraste adicional ejercita el filtro con materias nuevas, cambio de función y pregunta referida. Rc 1 en B. De 100 combinaciones, omite 0, 4, 8 y 12 y acepta indebidamente 20–23 con la propuesta de día en ambos relojes. Ocho diferencias de cada clase.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {validarFechaDelPlan as v} from "./src/pipeline/plan.ts"
import {hoyEnMadrid} from "./src/server/deps.ts"
const d="2022-08-06",a="2013-01-01",hoy=hoyEnMadrid()
const t="el texto refundido aprobado en 2013",ini="A 6 de agosto de 2022, ¿"
const base="Para un ejercicio económico cerrado en 2013, ¿qué requisitos enumera el artículo de "
const casos=[]
for(const accion of ["inscripción","renovación"])for(const objeto of ["licencias","autorizaciones"]){
 const s=base+accion+" de "+objeto
 const q=s+" a fecha de 06.08.2022?"
 casos.push([true,q],[false,s+" concedidas a fecha de 06.08.2022?"],
  [false,s+" de su publicación a 06.08.2022?"],[false,q,["¿Y en 2013?"]])
}
casos.push(
 [true,ini+"qué exigía "+t+"?",[d]],
 [true,ini+"permite "+t+" prorrogar el contrato?"],
 [true,"En agosto de 2022, ¿cuál era el mínimo legal de reservas de una entidad en "+t+"?"],
 [true,"En agosto de 2022, ¿qué decía en agosto de 2022 "+t+"?"],
 [false,ini+"qué exigía "+t+" en esa fecha y qué exige en la actualidad?",[d]],
 [false,ini+"qué exigía "+t+" en esa fecha respecto de lo que exige actualmente?"],
 [false,ini+"consta que la letrada preguntó «qué exigía "+t+"»?"],
 [false,"En agosto de 2022, ¿qué decía "+t+" entonces, qué dice actualmente?"],
 [false,ini+"qué exigía "+t+"?",["El 7 de agosto de 2022."]])
const malas=[],omitidas=[]
for(const [i,[ok,q,h=[]]] of casos.entries())for(const p of [d,a])for(const reloj of [p,hoy]){
 const r=v(p,reloj,[q.toUpperCase().normalize("NFD").replaceAll(" ","  "),...h])
 if(r!==(ok&&p===d?p:null))(r?malas:omitidas).push(i)
}
console.log(JSON.stringify({n:casos.length*4,malas,omitidas}))
if(malas.length||omitidas.length)process.exitCode=1
JS
```

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts`, `tests/pipeline/run.test.ts`, `tests/eval/bateria.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/pipeline/plan.test.ts:124-156,275-287,300-400`. Añade a los tests ya acumulados las diferencias y controles de las tres sondas y el contraste propio. Con fast-check y semilla reproducible cruza por separado acciones, complementos, predicados, objeto preguntado, posición de contexto, años y separadores. Incluye sustituciones de cada núcleo por separado y de ambos a la vez, distintas de las sondas. Propiedad de invariancia de la consulta inequívoca frente al tema, la caja, NFD y espacios duros. Propiedad contraria al introducir un acto fechado, intervalo, segunda vigencia, disyuntiva o pregunta indirecta. Verifica completos los prefijos y finales incluso con mensajes largos y palabras que comparten prefijo. Comprueba pares con la misma función nominal en ámbitos distintos de las líneas 97 y 100. En el primero varía tanto la magnitud como la entidad y rechaza una cláusula adicional que añada otra vigencia. No introduzcas en producción la frase de cuantía de la línea 97 para pasar el caso. Comprueba los casos con fechas en los dos órdenes, contextos repetidos y año incidental igual o distinto del de consulta.
- `tests/pipeline/run.test.ts:306-365`. Reproduce ambos P1 con `setup` sin activar el ensayo. Incluye un par mínimo de función por cada incidencia, un tema ajeno al banco, una cláusula de contraste sin «y», pregunta referida y día repetido en historial. Para cada propuesta, reloj de esa propuesta y reloj de Madrid, exige una sola llamada al planificador y una búsqueda BOE con conector vacío y `sin_evidencia` solo al aceptar el día correcto. En conflictos y años incidentales, `fecha_por_precisar`, `tried: []` y cero búsquedas. El mismo día en el historial no resuelve ambigüedad. Otro día o el año contextual por separado introducen conflicto. Reformulación del plan y texto del asistente no deciden la fecha.
- `tests/eval/bateria.test.ts:27-57`. Conserva íntegro el oráculo independiente de las 105 preguntas y los cinco canarios incluidos. Con el reloj de evaluación exige siempre la referencia. Con `1991-04-25`, `2065-01-02` y el día real exige la referencia en las líneas 1, 71, 81–86, 88 y 90–105 y el reloj en las otras 80. Mantén las líneas 97 y 100 con `2012-02-01` y `2017-03-02`. Añade un test independiente con variaciones solo en memoria de los puestos nominales de ambas preguntas leídas. Verifica que la original no tiene privilegio y que una comparación temporal sí obliga a precisar. No alteres las preguntas del recuento ni añadas variantes al denominador. Mismo SHA-256 de v1.1 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`. No dependas de git, otra entrega o ficheros de mesa.
- Desde tu raíz, sin instalaciones, hasta cinco minutos por orden. Para propiedades pesadas usa `{ timeout: 35_000 }`. Primera orden sin BD, el resto solo con Postgres Docker local y la temporal propia `verif_*`. El verificador general limpia el entorno Git, atribuye la prueba sin Git a las focales.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

- Conserva cada `reports/mutation/mutation.json` por intento y tramo en `tmp_codex/salidas/`. Si no cabe, aplica `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/pipeline/plan.ts:${desde}-${hasta}"` por funciones completas, desde línea 1 hasta `awk 'END { print NR }' src/pipeline/plan.ts` inclusive, sin huecos ni solapes. Coteja bytes finales, ruta y claves únicas por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sobre esos bytes. Si faltan tramos, no cabe una función o no hay mutantes puntuables, anota el bloqueo.

## Aceptación

- Rojos y verdes propios para #0104 y #0105. En `neutral.sh` literal ausente y cero diferencias, sin sustituir el literal por otra especialización. Rc 0 y cero errores en neutral, inicial, contraste-b, matriz propia y controles obligatorios de A y B. En `contraste-funcion.sh` solo se admite la observación de B sobre «fijaba», sin búsquedas indebidas. Informa el rc real por separado, sin reclamar una sonda verde si sale con 1.
- Focos, pipeline y evaluación, verificación sin mutantes y ≥ 85 % de mutación sobre `src/pipeline/plan.ts` completa sin contar agotados como eliminados (Plan 5:25). En RESULTADO deja órdenes, rc, tiempos, rojos y verdes, omitidas, huellas, estados y supervivientes, saneamiento de bases y esquemas propios, complejidad, ejemplos admitidos y rechazados y límites del reconocimiento. Ninguna conclusión de cobertura o exactitud jurídica a partir de estas sondas.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
