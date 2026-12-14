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

# F4-FECHASB · Exigir que la fecha final delimite la consulta de vigencia

Complejidad: alta (una fecha ajena puede seleccionar otra versión jurídica)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria de F4-FECHAS. Lee en `docs/encargos/RECIBOS/20261214_F4-FECHAS/` el `ENCARGO.md:9-22,72-81,111-130` de A, `RESULTADO.md` y `REVISION.md:8-84`. Sigue íntegro el contrato de A, con el cierre más estricto de B. D32 y coordinación dictaminaron NO. `pjm search "F4-FECHAS"` y `rg -i 'F4-FECHAS|T39-FECHAS|fecha_por_precisar' docs/` recuperan #0089 y las regresiones #0101 (evt_69350606c060496281d5), #0102 (evt_cd81ae9e80d940c590c6) y #0103 (evt_bd8ce1d71aa04c75aad9).
- En `codex/fechas-consulta` continúa las cuatro rutas de A, sin descartar ni reaplicar el parche. Coordinación avanzó la base de `eaf0847` a `c770e23`. Comprobé antes y después el mismo SHA-256 de `git diff --binary HEAD` y de `codex.diff` de A, `e9fbb28a0b614466dfb4813e5b02b46718ab32a35f18b32a3d0bb8e51536b992`. Fuente inicial `src/pipeline/plan.ts`, `526a3bba33ea0c873284f0ae381a1eaffa1ddca8a07500b5ba0f5da7c829667d`. Verifica antes de editar. Si falta el acumulado, deja constancia del bloqueo.
- Lee `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-153`, `docs/evidencia/2026-12-14-embudo-t66.md:28-40` (24 abstenciones de dos preguntas en doce réplicas), T34 y T39 citadas en A, D7, D22, D27, D30 y D33 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md` y `trampas-encargos.md`. Ambos brazos futuros del ensayo de artículo deben partir de la misma corrección. Sin medición, gasto, consultas externas, servicios reales ni cambios de instrumento.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto sin `any`. Lee `node_modules/next/dist/docs/app/guides/testing/vitest.md`. Reproduce los tres defectos con pruebas nuevas antes de editar producción. En `src/pipeline/plan.ts:92-126` sustituye la decisión de `corteFinal`. Encontrar `predicados` en cualquier posición acepta «permite … aplazar el vencimiento» y buscar `de` o `del` en todo el prefijo pierde «plazo de recurso». La lista de meses tampoco reconoce el comienzo de cualquier intervalo.
2. Clasifica la construcción **completa** del cierre contextual con los tramos del detector de A (`plan.ts:51-90,129-157`). Consume desde el comienzo, incluido el eventual antecedente «Para el/un <contexto>,», una sola interrogación y la terminación `a [fecha de] <día completo> ?`. Debe quedar identificado el predicado de contenido, aplicación o estado de la norma y, cuando corresponda, su sujeto y complemento nominal. El corte modifica directamente esa consulta. Exige encaje íntegro, sin saltar texto intermedio ni aceptar un sufijo de una pregunta más larga. Define construcciones positivas acotadas por función y posición, reutiliza las locuciones y los formatos. Sin lista creciente de palabras vetadas, comodines que traguen otra cláusula, palabras sueltas como criterio suficiente ni coincidencia por pregunta o id.
3. Conserva los positivos de A, en particular `tests/pipeline/plan.test.ts:124-156,275-286` y `tests/pipeline/run.test.ts:306-340`. Incluye la pregunta por plazo «Para el ejercicio cerrado en 2007, ¿qué plazo se aplica a 12 de abril de 2021?», «¿Qué permite el texto aprobado en 2007 a [fecha de] 12 de abril de 2021?», «¿Era aplicable el texto aprobado en 2004 a fecha de 2020-11-07?» y la referencia de `v1.1.jsonl:100` con «qué documentos enumeraba el artículo de formulación de cuentas». Distingue las dos posiciones del contexto, en el antecedente o dentro de la pregunta, y ambos órdenes respecto a la consulta. Mantén el marco inicial `En <mes y año>, ¿…?` o `A [fecha de] <día>, ¿…?`. «A 12 de abril de 2021, ¿permite el texto aprobado en 2007 aplazar el vencimiento?» fija la consulta al principio aunque se pregunte por otro hecho.
4. #0101 y #0102. Si el tramo anterior al corte puede estar fechando una firma, emisión, saldo, pago, traslado o vencimiento, o el día cierra un intervalo, devuelve `null`. También con «a fecha de», con un segundo contexto, con «acerca del acuerdo firmado», «de setiembre», «de septiembre» o «de su entrada en vigor». Rechaza comparaciones, alternativas, preguntas citadas o múltiples y cierres con añadidos. Ante duda, pide precisar antes de buscar.
5. #0103. Admite el complemento nominal en su posición dentro de «qué decía el artículo del <contexto>», «qué plazo de recurso establecía el <contexto>» y «qué regla del <contexto> regía». Distingue el enlace al nombre del origen de un intervalo y del complemento que fecha otro hecho. No generalices a cualquier secuencia con `de` ni amplíes sin criterio los sinónimos. «Qué plazo fijaba…» se registra como observación.
6. Conserva `validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null` y el detector único. NFC, caja, espacios Unicode, límites de palabra, tiempo lineal sin renormalizar prefijos crecientes ni reintentar todos los finales. Contexto solo de año desnudo en «texto [refundido] aprobado en AAAA» o «ejercicio [fiscal|económico|contable] cerrado en AAAA». Clasifica por ocurrencia en cada mensaje, sin unir turnos. Solo retira esos años si hay consulta inequívoca en ese mensaje. Aplica T39 a **todas** las menciones restantes y turnos del usuario, aunque repitan un año contextual. Misma precisión y misma fecha no crean conflicto. Con valores distintos, contexto solo, discrepancia o ambigüedad, `null`. Con referencia única conserva la propuesta solo a su precisión, incluso un día válido interior del mes. Sin contexto sigue T34/T39, incluida la ausencia de menciones que conserva hoy. No uses reloj, modelo, historial del asistente ni reformulación para desempatar. Deja intactos `defaultPlan`, esquemas, prompts, fallback y `src/pipeline/run.ts:84-99,355-366`.

## Comprobación previa

Repetí en el árbol asignado con el acumulado sobre `c770e23`. Coteja SHA-256 antes de ejecutar cada sonda en ese árbol, sin copiarla, editarla ni importarla desde los tests. Si difiere, indica qué comprobación quedó bloqueada. Ejecuta las órdenes por separado antes y después.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas
shasum -a 256 "$d"/{cortes,rangos,sintagmas,contraste-funcion,contraste-105,sonda-fechas}.sh
/bin/zsh -e "$d/cortes.sh"
/bin/zsh -e "$d/rangos.sh"
/bin/zsh -e "$d/sintagmas.sh"
/bin/zsh -e "$d/contraste-funcion.sh"
/bin/zsh -e "$d/contraste-105.sh"
/bin/zsh -e "$d/sonda-fechas.sh"
```

| Sonda | SHA-256 | Observado antes de B |
| --- | --- | --- |
| cortes | `c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4` | rc 1, 18/64 búsquedas indebidas |
| rangos | `f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131` | rc 1, 6/32 búsquedas indebidas |
| sintagmas | `b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91` | rc 1, 6/20 omisiones |
| contraste-funcion | `4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f` | rc 1, 6/84 omisiones, dos complementos y un sinónimo por dos relojes |
| contraste-105 | `a01aec4e69aeeb848e27934a304d346c38c57b071b0db29e9aa5dde6b7191bb7` | rc 0, sin discrepancias en cuatro relojes |
| sonda-fechas | `fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56` | rc 0, `{ rojos: 0, otros: 0 }` |

Las cuatro primeras cruzan dos propuestas y dos relojes con filtro, `limitarModeloEval` en etapa `busqueda` y `runQuestion` reales, plan simulado y conector vacío. Comparten controles. Las otras dos sondas originales de A, bloques de `ENCARGO.md:39-67,84-108` (SHA-256 del encargo `576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9`), dieron rc 0, 14 reglas sin diferencias por reloj y seis recorridos sin fallos. Repite literalmente ambos bloques desde tu raíz.

Además ejecuté este contraste propio. Rc 1, diez diferencias en 32 combinaciones. Con `2023-05-17` en ambos relojes se omitieron las filas 0 y 6 y se aceptaron 3, 5 y 7. El resto coincidió.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {validarFechaDelPlan as v} from "./src/pipeline/plan.ts"
import {hoyEnMadrid} from "./src/server/deps.ts"
const t="el texto refundido aprobado en 2014",e="Para un ejercicio económico cerrado en 2014, "
const d="17 de mayo de 2023",p="2023-05-17",a="2014-01-01"
const casos=[
 [true,"¿Qué plazo de recurso establecía "+t+" a "+d+"?"],
 [false,"¿Qué plazo de recurso establecía "+t+" para los recibos expedidos a "+d+"?"],
 [true,e+"¿qué plazo se aplica a fecha de "+d+"?"],
 [false,e+"¿qué plazo se aplica de su publicación a fecha de "+d+"?"],
 [true,"A "+d+", ¿permite "+t+" posponer el cobro?"],
 [false,"¿Permite "+t+" posponer el cobro a "+d+"?"],
 [true,"¿Qué decía el artículo d"+t+" a fecha de "+d+"?"],
 [false,"¿Qué decía "+t+" acerca del recibo expedido a fecha de "+d+"?"]
]
const errores=[]
for(const [i,[ok,q]] of casos.entries())for(const fecha of [p,a])for(const reloj of [fecha,hoyEnMadrid()]){
 const r=v(fecha,reloj,[q.normalize("NFD").replaceAll(" ","  ")])
 if(r!==(ok&&fecha===p?p:null))errores.push([i,fecha,r])
}
console.log(errores)
if(errores.length)process.exitCode=1
JS
```

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts`, `tests/pipeline/run.test.ts`, `tests/eval/bateria.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/pipeline/plan.test.ts`. Incorpora las diferencias y controles de las tres sondas dirigidas y la matriz propia, sin dependencia de ficheros de coordinación. Pares mínimos de corte inicial y final, complemento nominal frente a hecho fechado o intervalo, ambas propuestas y relojes. Añade combinaciones nuevas con fast-check como en A, variando años, contexto, grafía, orden, separadores y forma de día. Prueba entradas largas y prefijos o sufijos que cambian la función. Acredita el coste lineal por estructura del recorrido. Mantén los casos de A, incluidos año solo ordinario, dos contextos con consulta inicial, febrero bisiesto, fecha repetida, identificadores legales y turnos separados.
- `tests/pipeline/run.test.ts:223-340`. Con `setup` sin activar ensayo de artículo, plan válido con una sola búsqueda BOE y conector vacío, recorre los tres defectos y sus controles, ambas propuestas y relojes. Exige una llamada al planificador. Para corte correcto, una búsqueda y `sin_evidencia`. Para propuesta incidental o ambigüedad, `fecha_por_precisar`, `tried: []` y cero búsquedas. Incluye historial de usuario que repite el día del hecho, que introduce el año contextual por separado o entra en conflicto, y asistente o reformulación ajenos. El historial no rescata un cierre ambiguo.
- `tests/eval/bateria.test.ts:27-57`. Conserva la clasificación independiente de A, añade el reloj fijo `1991-04-25` a los otros tres. Comprueba los 105 casos incluidos los cinco canarios, sin exclusiones. Igualdad exacta con su referencia como reloj de evaluación. Para los dos fijos y el real usa la referencia en las líneas 1, 71, 81–86, 88 y 90–105 y el reloj en las otras 80. Son 25 y 80 por clasificación, aunque alguna fecha coincida con hoy. Comprueba de forma expresa las líneas 97 y 100, `2012-02-01` y `2017-03-02`. Sello v1.1 intacto, SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`. No edites casos, evaluador, juez, prerregistro, controles ni gastos.
- Desde tu raíz, sin instalaciones, hasta cinco minutos por orden. Para propiedades pesadas usa `{ timeout: 35_000 }`. Primera orden sin BD, el resto solo con Postgres Docker local y la temporal propia `verif_*`. El verificador general limpia el entorno Git, atribuye la prueba sin Git a las focales.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

- Conserva cada `reports/mutation/mutation.json` por intento y tramo en `tmp_codex/salidas/`. Si no cabe, aplica `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "src/pipeline/plan.ts:${desde}-${hasta}"` por funciones completas, desde línea 1 hasta `awk 'END { print NR }' src/pipeline/plan.ts` inclusive, sin huecos ni solapes. Coteja bytes finales, ruta y claves únicas por posición inicial y final, mutador y sustitución. Suma el último informe completo de cada tramo sobre esos bytes. Si faltan tramos, no cabe una función o no hay mutantes puntuables, anota el bloqueo.

## Aceptación

- Rojos y verdes propios de #0101, #0102 y #0103. Rc 0 y cero errores en cortes, rangos, sintagmas, matriz propia, las tres sondas de A y contraste-105. En contraste-funcion exige cero aceptaciones indebidas y recupera ambos complementos. Informa aparte de `final-sinonimo`, única omisión admisible en sus dos relojes, incluido su rc real. No contabilices la observación como sonda verde si sale con 1.
- Focos, pipeline y evaluación, verificación sin mutantes y ≥ 85 % de mutación de la fuente completa sin contar agotados (Plan 5:25). En RESULTADO deja órdenes, rc, tiempos, omitidas, huellas, estados y supervivientes, limpieza de bases y esquemas propios, límites y posibles falsos negativos. Separa el filtro y búsquedas sintéticas de una medición de cobertura o exactitud jurídica.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
