# F4-PALANCASB · Proyección de la evidencia previa al verificador

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al ejecutor. Revisé el alcance de las tres guías locales. `encargo-codex` e `integrar-encargo` corresponden a coordinación. Apliqué la indicación de `cierre-de-sesion` para Codex de entregar este RESULTADO.
- `superpowers:systematic-debugging` para aislar la falta de una exportación ejecutable en A y distinguir la ausencia de llamadas del contenido correcto del informe.
- `superpowers:test-driven-development` para los dos rojos consecutivos, primero por exportación y después por consumo, y el verde con la implementación real.
- `superpowers:verification-before-completion` para contrastar sondas, pruebas, bases, fuentes, informes y umbral antes de emitir el resultado.

## Bloqueado

El bloqueo histórico de A fue la ausencia de `src/pipeline/contrato.ts` en los informes Stryker. El NO tras el intento en `f224bb5` (árbol candidato `69543ae`, rc 1, 91,10 % global) reemplaza el dictamen de `584f682`. El contrato de tipos producía cero mutantes y no daba una puntuación válida por fuente. No usé cifras de A para puntuar B.

En B no queda un bloqueo de cobertura por fuente. Dos intentos intermedios se interrumpieron al límite de tiempo y se excluyeron. Los nueve informes finales cubren las tres fuentes completas y pasan los dos controles exigidos. La integración queda pendiente de coordinación. Los ensayos siguen abiertos.

## Cambiado

Frente al índice de A se modifican cuatro rutas. El acumulado respecto de HEAD incluye las seis.

- `src/pipeline/contrato.ts` documenta el contrato y exporta como único valor la función pura `proyectarEvidencia`. Mantiene intactos los tipos.
- `eval/run.ts` consume su clave y su versión una vez por evidencia en el callback del intento, sin reconstruirlas.
- `tests/eval/run.test.ts` comparte las referencias independientes de LAU, comprueba la proyección directa, las llamadas reales y las listas en memoria y en disco.
- `tests/pipeline/run.test.ts` cambia solo el nombre y la aserción de exportaciones de las líneas 78 y 79. Se conservan las comprobaciones estáticas.
- `src/pipeline/run.ts` se conserva byte por byte como en A, incluida la emisión al seleccionar cada redacción.
- `tests/server/chat.test.ts` se conserva byte por byte como en A, incluidas las comprobaciones de SSE y persistencia.
- `tmp_codex/RESULTADO.md` reúne esta entrega y las tres propuestas pendientes. Las salidas auxiliares están en `tmp_codex/salidas/pb/` (en adelante, `pb/`).

## Encontrado

### Relevo y decisión

HEAD efectivo de B `86a6afbadfe4349bde82b46dc674f090678fdc3e`. Entre `f224bb5` y este HEAD no hay cambios en src, eval, tests ni web. Índice inicial de seis rutas, sin diferencias de trabajo respecto del índice. El SHA-256 de `git diff --cached --binary` coincide con el de `codex.diff` del recibo del principal, `5bd80d7f67bed6cb08e127bdb48f42fda3bfc993e971cf9d43b2f703b693a61b`. El índice sigue igual. Sin commit, integración, cambio de rama ni escritura en el principal.

`pjm search "F4-PALANCAS"` confirmó el diagnóstico en `evt_bdedb5f9674043ba89ba`. Los prechecks de evaluador, contrato y prueba del evaluador avisaron de 12, 5 y 14 cambios en 30 días. #0009 corresponde a F4-VERIFICADOR. El código de A ya generaba las dos listas, por lo que verificar únicamente el JSON habría dejado pasar el error de cableado.

### Contrato y privacidad

La clave combina la norma citada y el bloque. La disposición que da la redacción permanece en `idNorma`. Se desestructuran una sola vez los ocho datos y se devuelve un objeto nuevo de propiedades propias, sin texto, pregunta, credenciales, discriminante ni copia general. No se recalculan fechas ni huellas. Las pruebas detectan enumeración, escrituras, lecturas de campos ajenos y lecturas repetidas. El accesor enumerable `notaAjena` se leyó cero veces. Su nombre y el señuelo quedaron fuera del informe. Se cambiaron los ocho valores originales antes de comprobar las copias y, por el evaluador, antes de terminar el intento.

Se observaron cuatro llamadas reales por cuatro evidencias, en orden a9 (2015), a1 (2024), a9 (2024) y el mismo objeto a9 (2015). Se comprobó la identidad de cada argumento y de la versión recogida, las copias independientes y ambas listas completas por posición en memoria y en el JSON escrito. El espía se restaura y se retira el directorio de prueba en bloques `finally`. Candidata y progreso no se proyectan. La traza sigue siendo local al intento publicado. Se mantienen los casos de rechazo, respuesta con E2, búsqueda, vacíos, omisiones, veredictos independientes, concurrencia, reintento, huella UTF-8 íntegra y exclusión de datos internos del chat.

La sonda local con el BOE de prueba y respuestas sintéticas dio el mismo resultado byte por byte antes y después. Para `BOE-A-1994-26003#a9` se observó la marca `20261113T084105Z` y en ambos casos `abstention sin_evidencia`.

| Referencia | Disposición | Vigencia | Publicación | SHA-256 del texto íntegro |
|---|---|---|---|---|
| 2015-01-02 | BOE-A-2013-5941 | 2013-06-06 | 2013-06-05 | `0ca7de2bc4c081d9a4b3fd164326408962921a0b280130fabc842a6eb33f8fde` |
| 2024-03-01 | BOE-A-2019-3108 | 2019-03-06 | 2019-03-05 | `284a3636d3b33a28ddbfa8b6e71a3c8c1bb57196f432f920a70ea3b4e7f8fec2` |

La marca de ficha observada no acredita atomicidad, identidad del corpus ni versión del índice. El rótulo histórico `boe-vivo` no acredita el origen de la copia local. Siguen a continuación las propuestas de A, sin sellar, ejecutar ni adoptar. No se abrió la reserva ni se efectuaron llamadas a modelos, gasto, instalaciones o consultas externas.

### Reglas que deberá incorporar cada uno de los tres prerregistros

1. **Emparejamiento.** Solo desarrollo. Sellar por separado cada control y su variante antes de mirar resultados. Registrar revisión, versiones y huellas SHA-256 del código, instrumento, juez, casos, historial, fechas jurídicas, copia local congelada, índices y configuración de cada brazo. Congelar planificación y consultas del par, instrucciones, límites, esfuerzo, concurrencia, reintentos y orden de ejecución emparejado por caso, fecha y réplica. Separar las cachés por brazo o desactivarlas. Archivar cada informe con identificador propio, también si es negativo. No abrir, regenerar ni consumir la reserva ciega.
2. **Correspondencia obligatoria.** Cotejar el manifiesto y el contenido de cada índice contra la misma copia inmutable por identificador, versión, vigencia, fecha y huellas antes de ejecutar. Registrar los cotejos y comprobar al terminar que el corte se mantuvo. Invalidar el ensayo ante deriva, huecos sin justificar, correspondencia sin acreditar, mezcla de cachés, cambios ajenos a la variable o consultas al BOE. Exigir `consultasBoe` vacío y evidencia del conector local.
3. **Oro independiente a fecha.** Prepararlo por separado desde la fuente congelada, con revisión propia, sin leer las salidas de los brazos. Sellar por caso el mapa real de artículo a norma y bloque y la redacción resuelta a su fecha de referencia, con `idNorma`, publicación, vigencia y SHA-256 sobre el texto íntegro exacto del bloque en UTF-8, sin recortar ni normalizar. Registrar la procedencia y la marca de la ficha. El fragmento literal de `eval/schema.ts:16-21` o su digest no valida el bloque entero. El trozo indexado con encabezado y posible partición tiene otra huella.
4. **Recuperación.** Fijar antes del ensayo los universos y denominadores por estrato a partir del oro. Contar una vez cada identidad esperada por caso. Mantener los ausentes, errores y detalles perdidos como fallos. Medir por separado (a) pares caso y norma esperada presentes entre las cinco primeras candidatas sobre todos los pares esperados, (b) identidades de artículo necesarias recuperadas sobre todas las requeridas y (c) preguntas con todos sus artículos sobre las que requieren un conjunto no vacío. En (b) y (c) exigir coincidencia de norma, bloque, disposición, ambas fechas, referencia y huella íntegra contra el oro. Verificar la marca contra la copia. Deduplicar solo al puntuar. Comparar la selección previa, aunque el verificador la rechace. Separar abstenciones esperadas y canarios de los denominadores de recuperación.
5. **Decisión.** Tres réplicas emparejadas por brazo y etapa aplicable. Informar diferencias por par y usar la peor réplica para cada criterio, mínimo para beneficios y máximo para daños. El cribado parcial solo permite descartar. Para adoptar, exigir mejora de respuesta completa frente al control y superar las guardas selladas en las tres réplicas. Informar precisión de citas (correctas entre emitidas) junto a cobertura (aprobados entre respondibles), abstenciones indebidas entre respondibles, vigencia falsa, errores técnicos y 429, latencia p95 y coste por caso y total. Sin citas no se acredita precisión. Cero vigencia falsa, ningún canario aprobado, ningún error inesperado del pipeline. Conservar ejecuciones inválidas y detener la decisión. Fijar antes de medir los márgenes de mejora y no degradación, mínimos de desarrollo, topes de errores, latencia y coste y reglas de parada o repetición pendientes. El corte 61/80 de T66 era de repetición única. D20 y la puerta pública de v1.2 siguen independientes de estos ensayos de desarrollo.
6. **Pendientes comunes.** Coordinación debe verificar versiones de modelos y API, infraestructura, batería de desarrollo, oro, huellas, parámetros, denominadores, umbrales y presupuesto estimado, y sellar cada regla en `eval/PRERREGISTRO.md`. El propietario debe autorizar previamente todo gasto, cuenta, proveedor y salida de datos aplicables. La aprobación del instrumento no autoriza esas operaciones.

### Propuesta 1 · Híbrida

- **Control y variable.** Control léxico T66 de `src/sources/boe/local.ts:23-60`, con relevancia del título dentro de clase. Cambiar solo el método de recuperación de normas mediante fusión del resultado léxico y vectores T57. Mantener el resto de la selección y respuesta, filtros, consulta, fecha y topes del par.
- **Datos y huellas.** Aplicar las seis reglas comunes. Cotejar manifiesto, fecha, recuento y SHA-256 de la exportación, modelo y dimensión reales frente al formato T57 (`text-embedding-3-large`, 3072, float32 little-endian), lotes, intentos, binarios y ficheros de huellas. Vincular cada vector por su huella de salida a los identificadores reales de trozo, parte, norma, bloque y versión de la copia. Verificar contenido y tratar colisiones de identidad, repeticiones y ausencias explícitamente. El orden de exportación no prueba el enlace con la salida por `custom_id`. No presuponer cobertura actual ni vectores de consulta.
- **Descarte y adopción.** Invalidar ante discordancia o procedencia sin acreditar. Descartar si incumple el cribado sellado de recuperación o las guardas. Adoptar solo con mejora de respuesta completa y todas las guardas comunes en la peor de tres, incluyendo coste y latencia de generar la consulta y fusionar.
- **Pendiente.** Sellar función y parámetros de fusión, profundidad, agregación por norma, empates y procedencia, versión y huella de la representación de consulta. Verificar infraestructura vectorial. Postgres 17 en Compose no demuestra disponibilidad de pgvector.

### Propuesta 2 · Artículo

- **Control y variable.** Selección actual de `src/pipeline/select.ts` frente a cambiar únicamente el orden de artículos según el índice a fecha de `src/indice/proveedor.ts:7-36`. Congelar exactamente las mismas candidatas, orden de normas, bolsa elegible, vigencia, límites y demás parámetros del par.
- **Datos y huellas.** Aplicar las seis reglas comunes. Sellar la lista de candidatas, mapa real de identificadores y huellas del índice por versión, partes, intervalos y marcas cotejados con la copia. Nunca derivar el bloque concatenando letra y número. El índice localiza. El literal procede siempre del bloque íntegro de la copia resuelto a fecha.
- **Descarte y adopción.** Invalidar por diferencias de candidatas, límites o correspondencia. Descartar si no supera el cribado sellado de artículos y conjuntos completos o falla alguna guarda. Comprobar la igualdad de la recuperación de normas del par. Exigir mejora de respuesta completa con las guardas comunes en la peor de tres.
- **Pendiente.** Cerrar cobertura temporal y mapa, consulta, reducción de partes, desempates, tratamiento de artículos sin posición y márgenes de cribado y adopción.

### Propuesta 3 · Redactor

- **Control y variable.** Haiku 5.5 del control frente a Sonnet 5.5 exclusivamente en `llmRedactor` de T58. Fijar modelo general, planificación, recuperación, evidencia ordenada, verificación, auditoría, implicación, instrucciones, esfuerzo y topes. Comparar respuesta completa cuando se autorice.
- **Datos y huellas.** Aplicar las seis reglas comunes. Guardar identificadores verificados de modelos y API, huellas de configuración, entradas de redacción y evidencia, decisiones previas, tarifas, uso y costes con el mismo registro y tope. Cotejar igualdad de las entradas previas por par. Aplicar los precios propios de cada redactor.
- **Descarte y adopción.** Invalidar si cambia otra etapa o difieren los insumos. La recuperación sirve para comprobar el emparejamiento. Descartar si no mejora la respuesta o vulnera las guardas comunes, incluido el coste total. Adoptar solo con mejora y guardas satisfechas en la peor de tres.
- **Pendiente.** Confirmar identificadores y disponibilidad, compatibilidad del esfuerzo y límites, precios y caché vigentes, presupuesto y autorizaciones. La revisión histórica de T58 acredita el cableado de entonces y no fija las condiciones actuales.

## Órdenes ejecutadas

Desde la raíz asignada con `TMPDIR="$PWD/tmp_codex"` y `GIT_OPTIONAL_LOCKS=0`. Se redirigieron las salidas largas a `pb/`. Cada fila agrupada indica el rc de cada orden de la fila. Las lecturas se hicieron con `cat`, `sed -n`, `head`, `tail`, `grep`, `rg` y `wc` sobre las rutas indicadas.

### Inspección y preparación

| Orden o grupo | rc | Evidencia |
|---|---:|---|
| `pwd`, `git rev-parse HEAD`, `git diff --cached --binary \| shasum -a 256`, `shasum -a 256 …/20261214_F4-PALANCAS/codex.diff` en la ruta absoluta del principal | 0 | Base y huellas indicadas arriba |
| `git diff --cached --name-status`, `git diff --name-status`, `git diff --name-status f224bb5..86a6afb -- src eval tests web` al recibir | 0 | Seis, cero y cero rutas |
| `mkdir tmp_codex/salidas/pb`, lecturas de AGENTS.md, docs/README.md, guías, páginas de conocimiento, plan, spec, decisiones, recibo A y encargo B | 0 | uso.txt, docs.txt, skills.txt, verify.txt, paginas.txt, plan.txt, recibo.txt y propuestas.txt |
| `ls` del patrón antiguo de guía Vitest en 01-app | 1 | No se expandió el patrón |
| `find node_modules/next/dist/docs -iname '*vitest*'` y lectura de `app/guides/testing/vitest.md` | 0 | Guía instalada |
| Desde el principal, `pjm brief`, `pjm search "F4-PALANCAS"`, `pjm precheck eval/run.ts`, `pjm precheck src/pipeline/contrato.ts`, `pjm precheck tests/eval/run.test.ts` | 0 | brief.txt, search.txt y los tres *.ts.txt |
| `rg -i 'F4-PALANCAS\|VersionPrevia\|informe sin datos' docs/` y lecturas de fuentes, tests, configuración y herramientas indicadas | 0 | rg.txt, casos.txt, contrato.txt, retorno.txt, limites.txt, pg.txt y puerta.txt |
| `node -v`, `pnpm -v`, `which` de ejecutables, `uname -s`, `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services --filter status=running` | 0 | Node 24.22.2, pnpm 12.8.1, Darwin, db en ejecución |
| `node tmp_codex/salidas/pb/monitor.cjs sonda` | 0 | Consulta administrativa local. Una base verif previa ajena, intacta |
| `apply_patch` y `sed -i ''` de los cuatro ficheros de B y preparación de auxiliares en pb/ | 0 | Pasos TDD de abajo |

Incidencias de exploración sin efecto en las pruebas. Dos patrones de zsh para *.sh y directorios eval-* sin coincidencias (rc 1), un grep auxiliar con expresión vacía (rc 2) y las consultas posteriores con `find` o grep literal (rc 0). No se asumió que las salidas vacías de esas sondas acreditaran limpieza.

### Sondas y focal

Se ejecutaron `sh tmp_codex/salidas/pb/funcion.sh` y `sh tmp_codex/salidas/pb/fechas.sh`, extraídas de las líneas 59–62 y 66–89 del encargo B, con `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx`. La primera dio rc 1 en A (`undefined`) y rc 0 en B (`function`). La segunda dio rc 0 en ambas. `cmp` de fechas-A.txt y fechas-B.txt dio rc 0.

Orden focal de cada fila, con límite externo de 285 segundos.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts tests/server/chat.test.ts
```

| Log de pb/ | rc | Pared | Vitest | Resultado en tres archivos |
|---|---:|---:|---:|---|
| rojo1.txt | 1 | 3,60 s | 2,27 s | 192 pasan, 2 fallan, 1 omitida. Exportaciones vacías y función ausente en A |
| rojo2.txt | 1 | 4,08 s | 2,84 s | 194 pasan, 1 falla, 1 omitida. Función ya definida sin conectar. Listas y JSON correctos, 0 llamadas frente a 4 |
| verde.txt | 0 | 4,08 s | 2,85 s | 195 pasan, 1 omitida tras conectar |
| verde-final.txt | 0 | 3,41 s | 2,16 s | 195 pasan, 1 omitida tras ajustes de tipos y comprobación directa de claves y lecturas |

Se omite explícitamente al vaciar DATABASE_URL la prueba de coste de Postgres de `tests/eval/run.test.ts` (`test.skipIf(!process.env.DATABASE_URL)`). `find tmp_codex/salidas -maxdepth 1 -type d -name 'eval-*' | wc -l` dio 0 directorios (rc 0).

### Producto y limpieza

Cada orden se lanzó por separado mediante `sh tmp_codex/salidas/pb/lote.sh <nombre> [objetivo]` con límite de 282 s y 5 s adicionales de terminación, sin anidar colas manualmente. El auxiliar registra la orden en .orden, su salida en .txt y la observación administrativa en -pg.txt. `node …/monitor.cjs` consulta únicamente los nombres de bases temporales y, para producto, la creación y retirada de esquemas de coste en bases nuevas. Se comprobó el destino Docker 127.0.0.1:5433 y se usó la creación y retirada de `verif_*` por `entornoPostgres`, sin conexión a la base del proyecto ni exposición de conexiones.

| Orden | Log | rc | Pared | Resultado |
|---|---|---:|---:|---|
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | producto1 | 2 | 4 s | TypeScript detectó índices posiblemente indefinidos en la prueba nueva. Corregí el acceso al primer evento, la preparación de fetching y las comprobaciones de detalle y espía |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | producto2 | 0 | 24 s | 81 archivos, 1710 pasan y 4 omitidas de 1714. Vitest 18,92 s. CREATE y DROP de t20_eval_32aa2dad9d3a5f3726ff |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | producto3 | 0 | 13 s | Final. 81 archivos, 1710 pasan y 4 omitidas de 1714. Vitest 7,82 s. TypeScript estricto, ESLint, cobertura y duplicados pasan |

En producto3 se registraron CREATE y DROP de `t20_eval_e798aae61fe10f2230cd` en `verif_6905_179723520357657fb790266e123a3` y después la retirada de esa base. La prueba de coste ejecutó su esquema real. La salida resumida de producto no individualiza las cuatro omitidas. Duplicados encontró dos coincidencias fuera de estas rutas y terminó con rc 0.

Comprobación complementaria con `sh tmp_codex/salidas/pb/extra.sh` y `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test --reporter=verbose` (rc 0, pared 10 s, Vitest 7,91 s, 81 archivos, 1710 aprobadas, 4 omitidas de 1714). En detalle.txt consta aprobada la prueba de coste en 148 ms y en detalle-pg.txt la creación y retirada de `t20_eval_aa422ea174e21e04c6ed`. Las cuatro omisiones de esta repetición corresponden al llavero temporal de macOS (`security create-keychain`, rc 50), al caso exclusivo de plataformas fuera de Darwin y a las dos pruebas reales de aislamiento de Darwin sujetas a `sandboxAplicable`. No se modificaron las condiciones de ejecución.

### Mutación de B

`awk 'END { print NR }' "$archivo"` (rc 0 en cada fuente) dio 65, 283 y 759. Se dividieron las fuentes mayores entre declaraciones completas para acotar cada orden. Para cada objetivo se ejecutó exactamente la orden siguiente. Cada nombre identifica el log .txt, la muestra -pg.txt y la copia del informe nuevo .json tomada de reports/mutation/mutation.json antes de la orden siguiente.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "$objetivo"
```


**Intentos y bloqueos registrados**

- El tramo inicial `eval/run.ts:595-759` quedó bloqueado por tiempo. `eval-595-759-i1` dio rc 124 a los 282 s, con 224 de 254 procesados en el último mensaje. No generó un JSON nuevo. Se descartó por completo. Se cubrió de nuevo con 595–652 y 653–759, separando las funciones antes de `estimarDuracion`. Ambas órdenes terminaron con rc 0. No se incorporó el informe anterior que seguía en reports/.
- El corte impidió la limpieza automática de ese intento. `ps -p … -o pid,ppid,comm` no estaba permitido (rc 1). `node tmp_codex/salidas/pb/limpiar.cjs retirar` (rc 0) verificó localmente la base de esa orden por nombre, tiempo de creación (37 ms tras el inicio), PID ya inexistente y cero sesiones. Retiró exclusivamente `verif_59314_17972356656376f11d7c7d2a1aa59` sin forzar y confirmó su ausencia. La otra base aparecida 150 s después era ajena, no se tocó y desapareció durante 595–652. Se retiró solo el directorio temporal de Stryker `sandbox-CiKh78` (Node, rc 0) tras cotejar su creación y su evaluador instrumentado. Se conservó el log. El estado de ese intento está en limpieza.txt y eval-595-759-i1-pg.txt.
- Primera serie completa, con `pipeline-1-157-i1` (rc 0, 64 s, 163 mutantes, 102 Killed, 9 Survived, 11 Timeout, 41 CompileError). Para el pipeline completo dio 183/196 = 93,37 % sin agotados y 183/207 = 88,41 % conservador. Frente a los informes focales de A con el mismo código del pipeline, 13 supervivientes y 3 agotados mantuvieron estado, 7 muertos y un superviviente pasaron a agotados. Por esa variación se repitió el primer tramo. Queda el primer agregado documentado en validacion-i1.txt. Cada cálculo usa una sola ejecución por tramo.
- La repetición `pipeline-1-157-i2` quedó bloqueada por tiempo (rc 124, 282 s, 154/163 en el último mensaje). `node herramientas/pesado.mjs estado` (rc 0, cola.txt y cola2.txt) registró la espera tras dos tareas. El segundo intento tampoco generó JSON y se excluyó. `node tmp_codex/salidas/pb/limpiar2.cjs retirar` (rc 0) confirmó 58 ms de diferencia, PID retirado y cero sesiones antes de retirar solo `verif_92948_17972361827445b7af2ae9967f50d`. Se retiró el directorio propio `sandbox-xae4Vt` tras cotejar la creación y la instrumentación de src/pipeline/run.ts (Node, rc 0). No se tocó otra base ni la cola.
- La última repetición completa `pipeline-1-157-i3` es la utilizada. El contraste con i1 verificó el mismo conjunto de 163 mutantes por ubicación con columnas, código, mutador y sustitución. Los 9 supervivientes de ese tramo se repitieron. De los 11 agotados, seis pasaron a muertos (literales de líneas 32–34 y 41–43) y cinco volvieron a agotarse (líneas 38–40 y dos cambios en 85). En el evaluador quedaron cinco agotados en las líneas 601 y 737. Detalles en pipeline-repeticion.txt, pipeline-historico.txt, eval-historico.txt y pendientes.txt.

**Ejecuciones finales, sin solapes**

| Objetivo | Nombre | rc | Pared (s) | Total | Killed | Survived | NoCoverage | Timeout | CompileError | RuntimeError | Ignored |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| src/pipeline/contrato.ts | contrato-1-65-i1 | 0 | 16 | 4 | 1 | 0 | 0 | 0 | 3 | 0 | 0 |
| src/pipeline/run.ts:1-157 | pipeline-1-157-i3 | 0 | 76 | 163 | 108 | 9 | 0 | 5 | 41 | 0 | 0 |
| src/pipeline/run.ts:158-283 | pipeline-158-283-i1 | 0 | 67 | 190 | 81 | 4 | 0 | 0 | 105 | 0 | 0 |
| eval/run.ts:1-143 | eval-1-143-i1 | 0 | 69 | 133 | 79 | 8 | 2 | 0 | 44 | 0 | 0 |
| eval/run.ts:144-218 | eval-144-218-i1 | 0 | 39 | 78 | 60 | 2 | 0 | 0 | 16 | 0 | 0 |
| eval/run.ts:219-384 | eval-219-384-i1 | 0 | 79 | 273 | 154 | 23 | 1 | 0 | 95 | 0 | 0 |
| eval/run.ts:385-594 | eval-385-594-i1 | 0 | 101 | 316 | 151 | 22 | 1 | 0 | 142 | 0 | 0 |
| eval/run.ts:595-652 | eval-595-652-i1 | 0 | 71 | 82 | 42 | 4 | 0 | 1 | 35 | 0 | 0 |
| eval/run.ts:653-759 | eval-653-759-i1 | 0 | 115 | 172 | 95 | 15 | 0 | 4 | 58 | 0 | 0 |

**Resultado por fuente**

| Fuente | Únicos | Killed | Survived | NoCoverage | Timeout | CompileError | RuntimeError | Ignored | Sin agotados (corte del 85 %) | Cota conservadora | Puerta del repo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| src/pipeline/contrato.ts | 4 | 1 | 0 | 0 | 0 | 3 | 0 | 0 | 1/1 = 100,00 % | 1/1 = 100,00 % | 100,00 % |
| src/pipeline/run.ts | 353 | 189 | 13 | 0 | 5 | 146 | 0 | 0 | 189/202 = 93,56 % | 189/207 = 91,30 % | 93,72 % |
| eval/run.ts | 1054 | 581 | 74 | 4 | 5 | 390 | 0 | 0 | 581/659 = 88,16 % | 581/664 = 87,50 % | 88,25 % |

### Controles finales

- `node --check tmp_codex/salidas/pb/validar.mjs` (rc 0). `GIT_DIR=/nonexistent node --input-type=module - < tmp_codex/salidas/pb/validar.mjs` dio rc 1 como control parcial con solo el contrato disponible. Pasaba ese archivo y faltaban todavía las órdenes de pipeline. Dio rc 0 con la serie completa. La comprobación de la primera serie se conserva en validar-i1.mjs y validacion-i1.txt.
- Cada informe se archivó tras comprobar su novedad. La comprobación de Node en lote.sh y la final cotejan objetivo literal de `config.mutate`, ruta única, intervalo y bytes completos con la entrega. El control final verifica también orden, rc, tiempos, recuento frente al instrumentador, tramos contiguos desde 1 hasta el final y unicidad por ruta, posición inicial y final con columnas, mutador y sustitución. Hay 1.411 identidades únicas. Se guardan los casos Survived, Timeout y NoCoverage con sus posiciones en pendientes.txt.
- `node tmp_codex/salidas/pb/contrastar.mjs` (rc 0) coteja por posición, mutador, sustitución y texto exacto, con identificador e informe de cada lado. En el evaluador las 74 supervivencias y 5 esperas agotadas coinciden con las de los tramos focales de A al trasladar las posiciones por la importación y la sustitución. Los cotejos históricos no aportan sumandos. No se declararon equivalencias. El mutante que vacía el separador de la clave quedó muerto. También murieron los que quitan la rama de evidencia o una de las dos inserciones del evaluador.
- Se usaron `extraerPuntuaciones` y `comprobarPuntuaciones` del repositorio sobre los mutantes finales de cada archivo reunidos en memoria. Además se exigió puntuación finita, denominador positivo y al menos 85 % de Killed entre Killed + Survived + NoCoverage. La cota conservadora añade Timeout al denominador únicamente. La columna de la puerta refleja por separado el cálculo propio de la herramienta. Ningún agotado se sumó a Killed para los dos cocientes pedidos. Sin Stryker global ni ajustes de umbral.
- `git diff --check`, `git diff --check HEAD`, `git status --short`, `git diff --stat HEAD`, `git diff --numstat`, `git diff -U0 -- tests/pipeline/run.test.ts`, `git show :<ruta> | cmp - <ruta>` para run del pipeline y test de chat, `shasum -a 256` y `shasum -a 256 -c tmp_codex/salidas/pb/archivos.txt` (rc 0). Las seis rutas de la entrega mantienen los bytes comprobados. El índice conserva el SHA-256 de A.

- `node tmp_codex/salidas/pb/monitor.cjs sonda` confirmó al cierre cero bases verif temporales (rc 0). `ls -la .stryker-tmp` devolvió rc 1 por ausencia del directorio tras la última ejecución. Las sondas finales y `cmp` de fechas-final.txt con fechas-A.txt dieron rc 0.
- La preparación del recibo con cat, sed y Python y su comprobación de apartados, propuestas literales, huellas, cuentas y rutas con Python terminaron con rc 0. No se modificaron los históricos, las configuraciones ni el prerregistro.

Siguiente paso: coordinación debe auditar el acumulado y los nueve informes y los tres resultados por fuente antes de integrar, mantener F4-PALANCAS abierta y sellar cada ensayo por separado antes de medir con las autorizaciones pertinentes.
