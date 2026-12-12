# T62 · Evaluación concurrente

Base 8873db3. Reanudación con cuatro archivos ya preparados en el índice. Revisé el diff completo frente a HEAD y conservé ese índice. La corrección adicional de la atribución HTTP queda en el árbol de trabajo. Sin commit ni llamadas reales a modelos o al BOE.

## Skills usadas

- superpowers:using-superpowers para seleccionar las guías. Leí encargo-codex y descarté su flujo reservado al coordinador.
- superpowers:test-driven-development para revisar los rojos conservados y reproducir un fallo adicional antes de tocar el código.
- superpowers:verification-before-completion para comprobar el árbol actual, las pruebas con y sin Git, los lectores y las mutaciones.

## Bloqueado

Ningún bloqueo de aceptación. Las mediciones reales de rendimiento, calidad y coste quedan fuera del ensayo con dobles.

## Cambiado

- eval/run.ts valida N, usa juez-v3, aísla los intentos BOE, reparte los casos por índice, conserva el orden y mide cada ejecución y sus percentiles.
- eval/cli.ts transmite N y valida PG_POOL_MAX antes de crear el pool, con 20 conexiones por defecto.
- tests/eval/run.test.ts cubre concurrencia, orden, réplicas, huellas, tiempos, reservas y bloqueos HTTP, incluidas respuestas en vuelo.
- tests/eval/cli.test.ts comprueba la transmisión de N y la configuración del pool manteniendo dobles del conector BOE, Git y proveedor.
- tmp_codex/RESULTADO.md recoge decisiones y evidencia local.

## Encontrado

### Inventario del estado previo a la paralelización

Reconstruido al reanudar mediante el diff frente a HEAD, antes de modificar la cola recuperada.

| Estado | Propiedad y acumulación |
| --- | --- |
| Reintentos | repetir, progreso y ejecución pertenecen a cada caso. Se suman tras esperar a todos los trabajadores. El control previo mantiene su contador secuencial. Un bloqueo durante la espera cancela el siguiente intento sin contarlo. |
| Causa técnica y trazas | La respuesta conserva causaTecnica. candidatasPipeline y bloquesPrevios se crean por intento. AsyncLocalStorage separa el fallo transitorio BOE y el identificador de cada intento. |
| Peticiones grandes rechazadas | limitarEntrada calcula la estimación y el recuento en variables de la llamada. resumirBusqueda cuenta las causas de las respuestas una vez terminada la réplica. |
| Corte de etapa | etapa es configuración de lectura. etapa_busqueda y contador_tokens se atribuyen a la llamada y no se reclasifican por el BOE. |
| Gasto | La cota previa suma los casos y multiplica por réplicas. El proveedor comparte las reservas antes de llamar. El callback suma microeuros de forma síncrona y la réplica toma la diferencia tras esperar todos los casos. |
| BOE | consultas registra peticiones mediante push síncrono. La validación se fotografía una vez y cada réplica toma su tramo. El primer 403/429 detiene el lote y conserva el caso de origen. Se esperan los trabajos ya lanzados. |
| Resultados | El iterador asigna cada índice sin await. Cada trabajador escribe su posición. Los veredictos de control se intercalan por identificador único en orden de batería. |

- Duración en ms redondeados con reloj monotónico desde la entrada al trabajador, incluidas esperas y reintentos. Se incluye el tiempo de fallos y cortes. El control previo y la espera en cola quedan fuera. Mediana de los dos centrales para tamaños pares y p95 por rango superior. Sin casos ejecutados ambos son null.
- N=1 figura en el informe y se omite de la huella. N>1 sí se sella. El coste estimado no se divide entre trabajadores. Juez v3 sigue el prerregistro de T60. Las evaluaciones de búsqueda siguen siendo parciales.
- El test de gasto utiliza el proveedor real con transporte y reservas simulados. La integración con Postgres usa el Docker del proyecto en 127.0.0.1:5433 y esquemas de prueba, sin t61_tmp.
- projectmem no encontró T62. Avisó de cambios frecuentes y de #0009 sobre la salida inválida del verificador, fuera del encargo.

## Órdenes ejecutadas

Los logs se guardan en tmp_codex/salidas. TMPDIR apunta a tmp_codex. Las órdenes largas se limitaron con timeout.

- Lecturas locales con git status --short, git diff HEAD, git diff HEAD --stat, git rev-parse HEAD, cat, head, tail, sed, grep y rg (0 para lecturas con coincidencia). La búsqueda T62 en la memoria local no dio coincidencias. La primera ruta de guía Next no existía (1), localizada con find en app/guides/testing/vitest.md (0).
- Desde el principal, pjm brief (0), primer bucle con argumentos sin separar en zsh (2), pjm search T62 (0) y pjm precheck sobre cada uno de los cuatro archivos (0 × 4). docker ps (0) confirmó n8njuridico-db-1 en 5433.
- Evidencia anterior al reinicio en rojo.txt (1, nueve fallos). Unknown option '--concurrencia', pico 1 en vez de 4, juez v2, reservas secuenciales y aislamiento incorrecto. rojo2.txt (1) registró tres llamadas en vez de dos tras el bloqueo. verde2.txt (1) detectó la huella antigua. El Stryker previo dejó un parcial (124).
- Tras reanudar, pnpm typecheck, pnpm lint, pnpm exec vitest run tests/eval y GIT_DIR=/nonexistent pnpm exec vitest run tests/eval (0 cada una, 285 pruebas por pasada).
- Nuevo rojo con pnpm exec vitest run tests/eval/run.test.ts -t 'el corte HTTP' (1, rojo3.txt). Un 403 del caso-1 se imputaba al caso-0 si terminaba antes. Tras registrar el primer origen y comprobar el bloqueo antes de sacar otro elemento, pnpm exec vitest run tests/eval/run.test.ts -t 'el corte HTTP|bloqueo concurrente|HTTP %i' (0, dos pruebas seleccionadas). La suite completa incluye también los dos estados HTTP parametrizados.

### Informe sintético y lectores

Generación con fixtures v1.1 en tmp_codex/reanudado y repetición final en tmp_codex/t62 (0 ambas). El doble devuelve sin_evidencia siempre. Las 105 ejecuciones incluyen cinco canarios. El código interno 1 refleja cobertura nula, como corresponde al doble. Solo se acredita compatibilidad del formato. La mediana y el p95 fueron 0 ms por redondeo en esta simulación.

```sh
export REV="$(git rev-parse HEAD)"; timeout 60s pnpm exec tsx -e "import {ejecutarReplicas} from './eval/run.ts'; ejecutarReplicas({casosPath:'eval/cases/v1.1.jsonl',prerregistroPath:'eval/PRERREGISTRO.md',salidaDir:'tmp_codex/t62',revisionGit:process.env.REV,ahora:()=>new Date(),umbral:0.3,concurrencia:4,crearRunQuestion:()=>async()=>({kind:'abstention',reason:'sin_evidencia',message:'fixture',tried:[],candidates:[],notices:[]}),presupuesto:{topeEur:1000,precios:{entrada:1,cacheRead:1,cacheWrite:1,salida:1},gastoAcumuladoEur:async()=>0,gastoEvaluacionEur:()=>0}},1).then(({informes:[i]})=>console.log(i.archivo,i.respuestas.length,i.resumen,i.concurrencia))"
```

python3 docs/evidencia/2026-12-12-{validez,alcance,bloques}.py, cada uno por separado con tmp_codex/t62/*.json (0 × 3, también 0 × 3 en la primera pasada).

```text
tmp_codex/t62/2026-12-12T15-11-46.428Z-a8507ab6-56ed-43eb-98d0-f0e776c1bcdd-r1.json: brazo réplica 1/1 revisión 8873db3: técnicas 0/100, respuestas 0, cortes previstos 0, coste 0.00000 € → válido
coste total de los informes: 0.00000 € (compárese con la diferencia del registro de gasto)
tmp_codex/t62/2026-12-12T15-11-46.428Z-a8507ab6-56ed-43eb-98d0-f0e776c1bcdd-r1.json: respondibles 80 (en el informe 80), alcance 0.0% (0), mitad candidatas 0, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
tmp_codex/t62/2026-12-12T15-11-46.428Z-a8507ab6-56ed-43eb-98d0-f0e776c1bcdd-r1.json: respondibles 80, con la norma esperada entre los bloques 0 (0.0%), con el artículo esperado 0 (0.0%) [solo informativo]
```

### Comprobaciones del árbol final

| Orden | rc | Salida resumida |
| --- | --- | --- |
| pnpm typecheck | 0 | tsc --noEmit, sin diagnósticos (ft.txt) |
| pnpm lint | 0 | eslint --max-warnings 0, sin avisos (fl.txt) |
| pnpm exec vitest run tests/eval | 0 | Test Files 12 passed (12), Tests 286 passed (286), fe.txt |
| GIT_DIR=/nonexistent pnpm exec vitest run tests/eval | 0 | Test Files 12 passed (12), Tests 286 passed (286), fg.txt |
| pnpm verificar --sin-mutantes | 0 | Test Files 47 passed (47), Tests 1007 passed (1007), cobertura global 99.68 % sentencias, 98.14 % ramas, 99.67 % funciones, 99.95 % líneas. Found 0 clones. rv.txt |
| git diff --check HEAD | 0 | Sin incidencias |

La verificación global esperó en la cola y ejecutó las 1007 pruebas con la regresión del 403 ya incorporada. La orden de Stryker por tanda fue

```sh
timeout -k 12s 275s pnpm mutar --mutate eval/run.ts --tempDirName tmp_codex/stryker --reporters clear-text,progress --incremental --incrementalFile tmp_codex/mutantes.json
```

Las tandas m1, m2, m3 y m4 terminaron por límite de tiempo (rc 124 cada una) y guardaron parciales. La primera aún correspondía al árbol recuperado. Desde m2 Stryker instrumentó los 1051 mutantes del árbol final y recalculó la reutilización por cambios de código y pruebas. m5 terminó con rc 0. Solo se mutó eval/run.ts.

```text
File      | total | covered | killed | timeout | survived | no cov | errors
run.ts    | 89.88 |   90.43 |    581 |      14 |       63 |      4 |    389
Final mutation score of 89.88 is greater than or equal to break threshold 85
```

La lectura del JSON incremental con Node (0) confirmó 389 CompileError. Stryker computa los 14 timeouts como detecciones. Entre los supervivientes hay una mutación aritmética de la duración, por lo que la puntuación no acredita por sí sola el cálculo de tiempos. git status --short (0) confirmó únicamente los cuatro archivos autorizados de código y pruebas.

Siguiente paso: auditar el diff completo frente a HEAD, incluida la corrección sin preparar del 403, antes de integrar.
