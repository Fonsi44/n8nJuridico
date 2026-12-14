# F4-PALANCAS · Instrumento previo al verificador

Base local `cf99203`. Primera entrega del plan 5. F4-PALANCAS queda abierta. Las tres propuestas son borradores independientes para coordinación. No hay sellado, ensayo, oro nuevo, acceso a reserva ciega, gasto, consulta a proveedores ni conclusión sobre calidad jurídica.

## Skills usadas

- `superpowers:using-superpowers` para identificar el flujo aplicable. Las tres skills del repositorio reservan encargo, integración y cierre de Claude al coordinador. Para Codex corresponde este recibo.
- `superpowers:systematic-debugging` para seguir la pérdida desde la selección hasta el informe y distinguir el rechazo del verificador, el recorte de citas y los reintentos.
- `superpowers:test-driven-development` para demostrar primero la ausencia en los dos JSON de la LAU y después cubrir los límites del evento y el aislamiento del chat.
- `superpowers:verification-before-completion` para cotejar sonda, pruebas, fuentes finales, informes de mutaciones y limpieza.

## Bloqueado

Ningún bloqueo de la entrega instrumental. Las últimas órdenes de aceptación dieron rc 0. Se conservan abajo los intentos fallidos y las omisiones. Los ensayos siguen pendientes de prerregistro y autorización por separado.

## Cambiado

- `src/pipeline/contrato.ts` exporta los ocho campos obligatorios de `VersionPrevia` y los exige solo en el evento interno de evidencia.
- `src/pipeline/run.ts` identifica la redacción recién incorporada y calcula el SHA-256 hexadecimal del texto UTF-8 exacto.
- `eval/run.ts` proyecta únicamente esos ocho campos por intento en el mismo orden y con las mismas repeticiones que `bloquesPrevios`.
- `tests/pipeline/run.test.ts` comprueba contrato, orden, fecha explícita, espacios, Unicode, vacíos, vigencia y tope.
- `tests/eval/run.test.ts` lee el JSON escrito para dos fechas, rechazo, cita única E2, búsqueda parcial, selección vacía, repetición, campo señuelo y reintento.
- `tests/server/chat.test.ts` comprueba SSE completo y ausencia de marca y huella internas en el flujo y la persistencia para ambos finales.
- `tmp_codex/RESULTADO.md` recoge decisiones, propuestas y comprobaciones.

## Encontrado

El evento anterior solo identificaba norma y bloque. `fetching` también ocurre antes de descartar bloques y la respuesta final puede omitir una evidencia incorporada. La nueva traza se forma tras cada incorporación y antes de verificar. El detalle conserva solo el intento publicado. El veredicto sigue siendo independiente y las ramas sin detalle siguen sin publicarlo. En el caso aceptado el verificador retiene E1 y E2 para evitar la renumeración de referencias y el borrador solo cita E2.

La sonda local sobre `BOE-A-1994-26003#a9` produjo exactamente un evento por fecha, ambos con `marcaFicha=20261113T084105Z` y final `abstention sin_evidencia`. Véase `salidas/sonda.txt`.

| Referencia | Disposición de la redacción | Publicación | Vigencia | SHA-256 del bloque |
|---|---|---|---|---|
| 2015-01-02 | BOE-A-2013-5941 | 2013-06-05 | 2013-06-06 | `0ca7de2bc4c081d9a4b3fd164326408962921a0b280130fabc842a6eb33f8fde` |
| 2024-03-01 | BOE-A-2019-3108 | 2019-03-05 | 2019-03-06 | `284a3636d3b33a28ddbfa8b6e71a3c8c1bb57196f432f920a70ea3b4e7f8fec2` |

`marcaFicha` es la fecha de actualización de la ficha observada. La lectura de ficha y bloques puede atravesar dos instantáneas (`src/cache/cached-connector.ts:10-15`, `src/sources/boe/local.ts:15-21,70-75`). La marca sola no acredita atomicidad, índice ni identidad del corpus. El rótulo histórico `boe-vivo` depende del vigilante y tampoco identifica la copia. Siguen intactos conector, configuración, juez, prerregistro, informes históricos, SSE, registros generales y persistencia. Los prechecks de projectmem avisan de cambios frecuentes en las tres fuentes. El diagnóstico de salida inválida #0009 queda en F4-VERIFICADOR.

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

Se usó `TMPDIR="$PWD/tmp_codex"` y `TSX_DISABLE_CACHE=1`. Salidas extensas en `tmp_codex/salidas/`. Las consultas y lecturas se agrupan por finalidad. No se instalaron dependencias ni se hicieron operaciones de escritura con Git.

| Orden o familia de lecturas | rc | Evidencia |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `node -v`, `pnpm -v`, `mkdir -p tmp_codex/salidas` | 0 | Árbol inicialmente limpio, Node 24.22.2, pnpm 12.8.1 |
| `cat`, `rg`, `grep`, `sed`, `nl`, `head`, `tail`, `find` sobre reglas, guías, skills, proyecto, recibos, código y tests | 0 | Mapa, conocimiento, guía local Vitest de Next, fuentes y límites. La primera ruta tentativa de la guía no existía, localizada con `find`. |
| `cd /Users/fonsi/Documents/n8nJuridico` y `pjm search "F4-PALANCAS"`, `pjm search "palanca"`, `pjm precheck` individual de las tres fuentes | 0 cada una | Se recibió también el resumen de projectmem al inicio. Solo lectura. |
| `docker ps`, `docker-compose ... exec -T db ... psql` en la base administrativa del contenedor, `node herramientas/pesado.mjs estado` | 0 | Comprobación de puerto, temporales y cola sin imprimir conexiones. |
| `node --import tsx -` con sonda del encargo, consulta auxiliar de a1 y repetición final de a9 | 0 cada una | Valores de la LAU en el apartado anterior. |
| `python3 -` para editar los seis archivos, `cat` para el recibo, `git diff --stat`, `git diff --check` | 0 | Sin cambios en otros archivos versionados. |
| Consulta auxiliar con `node -e` de la caché Vitest | 1 | La caché actual usa `projects`. Se comprobó el formato con `head` (0). No se emplea como prueba del coste. |

**Focal** `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts tests/server/chat.test.ts`.

| Tanda | rc | Vitest |
|---|---:|---|
| `rojo1`, focal con `-t 'conserva la versión de a9'` antes de cambiar producción | 1 | 398 ms, dos fallos por `versionesPrevias` indefinido tras comprobar rechazo y bloque a ambas fechas |
| `rojo2`, focal | 1 | 2,09 s, seis fallos del evaluador y error al registrar propiedades con opciones de Vitest |
| `rojo3`, focal corregida, aún sin tocar producción | 1 | 2,09 s, ocho fallos esperados por los campos ausentes, 184 aprobadas y una omitida |
| `verde1`, focal tras instrumentar | 0 | 2,14 s, 192 aprobadas y una omitida |

Las pruebas asíncronas tocadas llevan 35 000 ms y las propiedades semilla 20261211. El adaptador instalado `@fast-check/vitest` admite el plazo como número en el tercer argumento de `prop`. El objeto como segundo argumento impidió registrar las propiedades en `rojo2`. Se usó la firma admitida y se repitió el rojo. Los registros sintéticos de error corresponden a pruebas de fallos. La focal omite por diseño el caso del coste en Postgres (`test.skipIf(!process.env.DATABASE_URL)`), que crea y elimina su esquema.

### Incidencias y reintentos

- `pnpm verificar --sin-mutantes` (producto1) y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/contrato.ts` (i1) tuvieron un observador auxiliar que intentó consultar `ps` y salió con rc 1 por falta de permiso. Se sustituyó por observación de nombres temporales desde la base administrativa del Docker. El primer producto llegó a 1706 aprobadas, 4 omitidas, 18,07 s y duplicados, sin rc propio recuperable. No se usa para la aceptación. El primer contrato registró rc 1 de pnpm, cero mutantes y cero pruebas relacionadas, sin JSON. Ambas bases desaparecieron.
- El vínculo de tipos se borra al compilar. Se añadió una prueba directa que verifica que el módulo no expone valores en ejecución y comprueba con `expectTypeOf` la forma exacta, la separación de progreso y el tipo de la evidencia. La repetición de contrato dio rc 0 sin cambiar configuración. `files` del JSON está vacío al no existir mutantes. El log identifica un archivo instrumentado y cero mutantes y la configuración JSON identifica la ruta. No se atribuye porcentaje ni se afirma que ese JSON contenga el texto de un archivo sin mutantes.
- `node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/run.ts` (1-283, i1) instrumentó 353 mutantes, Vitest inicial 282 pruebas en 11,908 s. El control de tiempo interrumpió el proceso a los 279,50 s de pared, con una ejecución parcial de Stryker sin informe. El intento auxiliar de enviar señal desde otro proceso recibió permiso denegado (Python rc 1). El supervisor propio terminó el grupo por SIGTERM (subproceso −15, envoltorio rc 241). Se comprobó que la temporal con prefijo `verif_12362_` de esa orden seguía vacía de conexiones. Se eliminó únicamente ese nombre exacto con condición de cero conexiones desde `postgres` en el contenedor (rc 0) y se comprobó su ausencia. No se reutilizó el JSON anterior. Los dos rangos sustitutos contiguos suman los mismos 353 mutantes.

### Comprobación final de producto

| Orden | rc | Resultado |
|---|---:|---|
| `pnpm verificar --sin-mutantes` (producto2) | 0 | TypeScript estricto, ESLint, cobertura y duplicados. Vitest 7,60 s, 80 archivos, 1707 aprobadas y 4 omitidas de 1711. Pared 14,15 s. |
| Focal exacta de arriba, `verde-final` tras probar el contrato directamente | 0 | 3 archivos, 193 aprobadas y una omitida de 194. Vitest 2,12 s, pared 3,35 s. |
| `sort salidas/producto2-coste.txt \| uniq -c` desde el directorio de resultados y consulta administrativa de temporales | 0 | Cinco observaciones de CREATE y una de DROP del esquema `t20_eval_*` en la temporal propia de producto. Son muestras de actividad, no cinco creaciones. |
| `git diff --check`, `git status --short`, `shasum -a 256 -c` de las fuentes y verificación Python de los JSON | 0 | Solo las seis rutas versionadas permitidas. Las tres huellas de fuente coinciden. |

`herramientas/lib/postgres.mjs` comprobó el destino local 127.0.0.1:5433 y creó la base efímera. Se observó el esquema exclusivo de `tests/eval/run.test.ts:470-516` durante producto2 con una consulta de solo lectura en `pg_stat_activity`, limitada a esa base y sin registrar SQL ni conexiones. Se identificó por el único prefijo de ese test, que usa un proveedor determinista. La focal sin BD no lo ejecuta. Los nombres, tiempos y comprobación posterior de ausencia de las temporales constan en `salidas/ordenes.txt` y la incidencia ya indicada. En la lectura final solo quedaba la temporal ajena observada antes de empezar. No se usó la base de trabajo.

### Mutación por fuente

Para cada fila se ejecutó `node herramientas/verificar.mjs producto pnpm mutar --mutate <objetivo>` con la cola propia del núcleo y sin cambiar opciones. Se guardó el JSON nuevo antes de la orden siguiente en `salidas/<nombre>.json` y el registro en `salidas/<nombre>.txt`. Vitest inicial incluye ejecución y sobrecarga. Stryker informa su duración total. La pared incluye turno y gestión de Postgres.

| Objetivo | Nombre | rc | Vitest inicial | Stryker | Pared | Killed | Survived | NoCoverage | Timeout | CompileError |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `src/pipeline/contrato.ts` | contrato-1-55-i2 | 0 | 0,816 s | 7 s | 21,10 s | 0 | 0 | 0 | 0 | 0 |
| `src/pipeline/run.ts:1-157` | pipeline-1-157-i1 | 0 | 9,323 s | 109 s | 185,45 s | 109 | 10 | 0 | 3 | 41 |
| `src/pipeline/run.ts:158-283` | pipeline-158-283-i1 | 0 | 9,639 s | 92 s | 111,25 s | 81 | 4 | 0 | 0 | 105 |
| `eval/run.ts:1-217` | eval-1-217-i1 | 0 | 3,120 s | 227 s | 257,49 s | 139 | 10 | 2 | 0 | 60 |
| `eval/run.ts:218-383` | eval-218-383-i1 | 0 | 5,178 s | 141 s | 147,32 s | 154 | 23 | 1 | 0 | 95 |
| `eval/run.ts:384-508` | eval-384-508-i1 | 0 | 3,536 s | 62 s | 67,20 s | 95 | 9 | 1 | 0 | 69 |
| `eval/run.ts:509-653` | eval-509-653-i1 | 0 | 3,130 s | 78 s | 83,18 s | 97 | 17 | 0 | 1 | 109 |
| `eval/run.ts:654-760` | eval-654-760-i1 | 0 | 3,169 s | 61 s | 65,18 s | 95 | 15 | 0 | 4 | 58 |

Se sumaron los recuentos por estado. La tasa conservadora divide Killed por Killed + Survived + NoCoverage + Timeout. Los agotados permanecen en el denominador y solo se excluyen los errores de compilación. No hubo otros estados. El corte del 85 % se aplica a la fuente completa. En particular, 509-653 y 654-760 de eval dan 97/115 y 95/114 con este cálculo, aunque el porcentaje de Stryker incluye los agotados en el numerador. No se han promediado porcentajes ni se ha seleccionado el mejor intento de un mutante.

| Fuente | Únicos | Killed | Survived | NoCoverage | Timeout | CompileError | Tasa conservadora |
|---|---:|---:|---:|---:|---:|---:|---|
| `src/pipeline/contrato.ts` | 0 | 0 | 0 | 0 | 0 | 0 | Sin porcentaje, solo tipos |
| `src/pipeline/run.ts` | 353 | 190 | 14 | 0 | 3 | 146 | 190/207 = **91,79 %** |
| `eval/run.ts` | 1054 | 580 | 74 | 4 | 5 | 391 | 580/663 = **87,48 %** |

`awk 'END { print NR }'` dio 55, 283 y 760 líneas respectivamente (rc 0). Los cortes están entre declaraciones completas. La validación en Python (rc 0, `salidas/agregado.txt`) cotejó la ruta y el intervalo de `config.mutate`, el corte 85, la fuente completa byte a byte contra cada JSON con mutantes y la suma instrumentada de cada log. Se exigió inicio en 1, continuidad hasta NR, ubicación dentro del rango y unicidad de la tupla archivo, línea y columna inicial, línea y columna final, mutador y sustitución. Sin huecos ni duplicados. Huellas en `salidas/fuentes.txt` y `salidas/huellas-json.txt`.

Se revisaron las dos carpetas temporales de Stryker que quedaron de los intentos interrumpidos. `cmp` directo del contrato instrumentado dio rc 1 en ambas por la cabecera de Stryker y, en el primer intento, por su reformateo. La copia auxiliar de contrato del intento de pipeline coincidió byte a byte después de retirar solo la cabecera `// @ts-nocheck` de la comparación en memoria (Python rc 0). Se eliminaron solo esas dos carpetas propias tras comprobar sus rutas y enlaces (rc 0). Se conservan informes y evidencias en `tmp_codex/salidas/`.

Siguiente paso: coordinación audita el instrumento y prepara el sellado independiente de cada ensayo con sus requisitos y autorizaciones pendientes.
