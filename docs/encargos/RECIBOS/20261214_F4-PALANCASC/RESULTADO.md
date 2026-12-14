# F4-PALANCASC · Contraste local de orden de artículos

Base `f64c0a5112a3fd7ad88b071a49cbabf0327ec238`, worktree `palanca-articulo`. F4-PALANCAS sigue abierta. Construcción local desactivada por defecto. Sin commit, cambio de rama, lanzamiento habitual, peticiones externas, gasto, medición de desarrollo, apertura de v1.2, sellado ni adopción.

## Skills usadas

- `superpowers:using-superpowers` para identificar las habilidades de ejecución.
- `superpowers:test-driven-development` para reproducir la falta de inyección, escribir las pruebas en rojo y comprobar el verde por comportamiento.
- `superpowers:verification-before-completion` para repetir la sonda, verificar el producto y contrastar cada informe fresco por bytes y mutantes.
- Revisé la aplicabilidad de `encargo-codex`. Su descripción la reserva al coordinador y excluye expresamente a Codex ejecutor. No lancé, integré ni cerré la sesión del coordinador.

## Bloqueado

Sin bloqueo de construcción local. Quedan fuera el ensayo real y la decisión de adopción. Los cuatro casos omitidos en la suite general son de llavero y aislamiento de proceso. Los dos casos PostgreSQL nuevos y los seis del proveedor se ejecutaron íntegros. Los tiempos agotados de mutación se detallan abajo como pendientes.

## Cambiado

- `src/pipeline/run.ts` añade las dos dependencias opcionales, la huella del plan efectivo y una permutación validada de objetos originales antes del recorrido común.
- `eval/articulo.ts` limpia términos, reutiliza una consulta por intento, valida la respuesta v1 y coteja identidades y posiciones a fecha.
- `eval/par-articulo.ts` monta los dos brazos, registra una traza independiente y rechaza pares inválidos, incompletos o no comparables.
- `tests/pipeline/run.test.ts` comprueba el corte, las copias, omisiones, topes, fechas, errores y equivalencia del control.
- `tests/eval/articulo.test.ts` prueba el límite global, integridad de respuesta e intervalos y el aislamiento de la consulta.
- `tests/eval/articulo.db.test.ts` guarda el destino antes del fixture, comprueba el esquema y prueba la ruta local completa con PostgreSQL y datos sintéticos.
- `tests/eval/par-articulo.test.ts` recorre el evaluador con prerregistro temporal, comprueba ambas etapas y fuerza errores, reintentos, concurrencia y alteraciones de trazas.
- `tmp_codex/RESULTADO.md` recoge evidencia, decisiones y propuesta para auditoría.

## Encontrado

### Demostración sintética y decisiones

- La sonda inicial y la final usan el mismo fragmento del encargo, conservado en `tmp_codex/salidas/sonda.txt`. Inicialmente las cuatro pasadas seleccionaron `primero` y hubo cero llamadas. Al final las dos de control seleccionaron `primero` sin invocar el orden y las dos de variante seleccionaron `a1-2` con una llamada. La candidata fue siempre `BOE-A-2000-1`, la abstención completa `sin_evidencia` y el corte parcial `llm_no_disponible` con `etapa_busqueda`. La lista inicial excluye la firma. Este ejemplo fuerza la preferencia.
- La prueba de BD usa `crearConectorBoe` local, la carga de ambos índices y `buscarEnIndice` reales. Se comprueba el empate invirtiendo el orden de entrada al selector. Por proximidad el índice sitúa antes `a1-2` (parte 2 el 01/03/2020), con un homónimo de otra norma. Antes del cambio se obtiene la redacción anterior y en el cambio la ganadora del empate de vigencia. Con tope uno se comprueban en el verificador el literal íntegro y, en el evento previo, su SHA-256. El doble HTTP no recibió llamadas. Una fila atrasada excluida por el JOIN da cero resultados legítimos. Una marca divergente en la ficha leída frente a una intersección devuelta, la falta de carga y la caída de la tabla invalidan el intento.
- El control inyectado devuelve preferencias vacías sin consultar el índice. La ausencia de inyección evita la proyección adicional. La traza separa plan pendiente, fecha sin precisar y plan efectivo. Una consulta nula significa que no hubo consulta. Una consulta con total cero sí se ejecutó. Los puestos empiezan en uno y conservan huecos. Se cotejan pares estructurados y SHA-256 del JSON de entrada, plan, búsquedas y consulta. La huella de parte corresponde al pasaje indexado. El emparejamiento no acredita por sí solo ni la procedencia ni la inmovilidad de los datos.
- La observación de búsqueda delega en el conector local de cada intento y relanza el mismo fallo para preservar la lógica ordinaria. Si una búsqueda falla parcialmente o una candidata no llega a bolsa, la respuesta ordinaria puede seguir siendo válida para el chat, pero la traza queda inválida. El corte exige etapa de búsqueda y evidencia. La etapa es obligatoria, incluso sin llamada posterior al planificador. El llamante deberá pasar `etapa ?? 'completa'`. Los fallos del instrumento llegan a incidencias con mensaje fijo. Si guardar falla se invalida la copia retenida y no se repite la llamada. Un almacén externo tendrá que confirmar la escritura de forma atómica.
- En el ensayo sintético con respuesta, el verificador conserva las dos referencias y el redactor cita solo E2. Si el verificador conserva una sola, la renumera como E1. El informe habitual mantiene las dos versiones previas incluso ante rechazo. El orden, las guardas de gasto y el contenido de los eventos originales se mantienen. No se conectó el brazo a la CLI.
- Los prechecks advirtieron de cambios recientes. Se revisó el flujo de esta base y el conector de `src/server/deps.ts`. Los antecedentes `evt_ccfe215815624c029baa` y `evt_2756db132b5a43a4bfe7` sitúan esta prueba antes de redactor e híbrida. Los datos históricos no permiten afirmar mejora.

### Pruebas y depuración

- Rojo de la sonda con rc 1. En `rojo-run.txt` fallaron 20 y pasaron 100. El primer fallo pedía una llamada a ordenar y recibió cero. Tras la implementación, la segunda ficha del ejemplo estaba derogada y se corrigió el dato sintético para aislar el tope compartido. Pasaron 120.
- El primer rojo de artículo fue de importación, sin pruebas ejecutadas. Con la interfaz mínima se observaron 21 fallos y un pase. La implementación inicial pasó 22. En par, las 15 pruebas iniciales fallaron con el esqueleto. Tras implementar, tres fallaron porque el verificador renumera las referencias y la prueba pedía E2 tras enviar solo esa referencia. Se corrigió la prueba para que el redactor eligiera E2 entre ambas y pasaron 15. Tres rojos adicionales cubrieron la clave rota fuera de bolsa, el rechazo de guardar y la contradicción sin plan. Pasaron las 42 de esos dos archivos tras las correcciones.
- En la primera prueba real de BD, los bloques del fixture LAU añadían resultados al índice sintético. Se retiraron únicamente de la siembra temporal tras comprobar base y esquema. Después pasaron 2/2. Sin URL se omitieron ambas intencionalmente. Con un nombre local truncado se obtuvo rc 1, `Base ajena al verificador`, antes de registrar casos y de conectar. Sin simular CI. Cada montaje comprueba base, esquema propio y search_path. El fixture desmonta y el afterAll contrasta la retirada en pg_namespace.
- Primera focal 275/275. Primer producto 1.909 pasadas y 4 omitidas. Después de reforzar casos a partir de supervivientes, **focal 281/281 en 8 archivos, 0 omitidas**. Producto final **1.915 pasadas, 0 fallidas, 4 omitidas de 1.919 en 86 archivos**. Cobertura global V8 en orden sentencias, ramas, funciones y líneas de 99,73 %, 98,60 %, 99,69 % y 99,97 %. Tipos, lint y duplicados a cero de salida. El desglose JSON confirmó 122 pruebas de pipeline, 24 de artículo, 2 de artículo en BD, 22 de par y 6 del proveedor en BD. Omitidas una de llavero macOS y tres del trabajador aislado (fuera de Darwin y dos de sandbox real), ninguna por falta de Postgres.

### Mutación focal

Se ejecutó cada ruta completa en menos de cinco minutos. Sin cortes ni mezcla de versiones. Cada JSON se copió tras comprobar que era posterior al marcador del intento y antes del siguiente lanzamiento, en `tmp_codex/salidas/<identificador>.json`. Los ficheros `*-cotejo.txt` contienen los recuentos y cada superviviente y agotado por id, posiciones, mutador y sustitución. Se contrastaron la ruta única, el origen byte a byte, los extremos inclusivos y la unicidad por posición inicial y final, mutador y sustitución. El intento 1, anterior al refuerzo de las pruebas, dio respectivamente 88/95, 179/202 y 233/248 (233/250 con dos agotados). Los resultados siguientes solo usan el intento 2.

P = 100 × Killed / (Killed + Survived + NoCoverage). En C se añaden Timeout y RuntimeError solo al denominador. CompileError se muestra aparte. No se computa ningún error ni agotado como eliminado.

| Fuente | Líneas | Killed | Survived | NoCoverage | CompileError | Timeout | RuntimeError | P | C |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `eval/articulo.ts` | 1–98 | 93 | 2 | 0 | 42 | 0 | 0 | 97,89 % | 97,89 % |
| `eval/par-articulo.ts` | 1–174 | 196 | 6 | 0 | 114 | 0 | 0 | 97,03 % | 97,03 % |
| `src/pipeline/run.ts` | 1–355 | 235 | 13 | 0 | 182 | 2 | 0 | 94,76 % | 94,00 % |

- `eval/articulo.ts` SHA-256 `659cd85f4429450fa54a529590eedbe4c8c6e8e08d563dc59bfb670462ef6e76`. 137 mutantes únicos. Sobrevivieron 65 (L51), 75 (L52). Agotados ninguno.
- `eval/par-articulo.ts` SHA-256 `335062cf1b50bacf16817094d6f4b5152bf820ecc48408c8a99672a61774bcb0`. 316 mutantes únicos. Sobrevivieron 42 (L37), 104 (L47), 130 (L76), 231 (L131), 255 (L136), 300 (L150). Agotados ninguno.
- `src/pipeline/run.ts` SHA-256 `60dcbe25499c5808f7585311b4e1a0b790e50f4410c79a537a8f4222d440ba30`. 432 mutantes únicos. Sobrevivieron 40 (L89), 8 (L56), 106 (L128), 146 (L150), 149 (L151), 162 (L167), 164 (L167), 165 (L167), 166 (L167), 167 (L167), 191 (L187), 343 (L284), 354 (L289). Agotados 83 (L107), 86 (L107).

Ambos intentos coinciden en los conjuntos de mutantes por código y posición. Pasaron de supervivientes a eliminados 5, 17 y 2 respectivamente. Ningún eliminado pasó a superviviente. Los dos agotados siguen en la relajación preexistente de `run.ts:107`, con cambio de comparación y de incremento. La rutina compartida de puntuaciones los suma a los detectados y da 94,80 % para el pipeline. En la tabla se han descontado. Los supervivientes son límites de las pruebas, sin presuponer equivalencia. La comparación adicional de las seis configuraciones `config.mutate` y de los seis informes por `extraerPuntuaciones` y `comprobarPuntuaciones` pasó. La consulta de catálogo en la base de administración `postgres` del Docker permitido contó 0 bases `verif_*` antes y 0 después. No se conectó a la base de trabajo.

### Propuesta de regla para auditoría previa, sin sellar

1. **Universo y par.** Solo desarrollo v1.1. Declarar el sesgo por reutilización de T66 y el diagnóstico de pérdidas conocidas. Las 89 abstenciones y 31 emitidas rechazadas sin artículo entre 393 pérdidas no técnicas son observaciones repetidas. La traza histórica no demuestra que esas 120 identidades estuvieran en bolsa. Antes de gastar, comprobar en frío que hay bolsas permutables y que cambia la selección previa. Separar control y variante con su propio manifiesto y SHA-256. Congelar por par caso, pregunta e historial, fecha y reloj, plan efectivo de Haiku idéntico, instrucciones, términos y búsquedas, conector, cinco candidatas como máximo en el mismo orden, bolsas, vigencia y límites (3 por búsqueda, 8 evidencias globales). Igualar revisión, instrumentación, dependencias, modelo y versión de API, esfuerzo, verificador, implicación, redactor Haiku, juez v3, controles, configuración, reintentos, concurrencia y orden de ejecución preasignado y contrabalanceado. Desactivar cachés o aislarlas por brazo y réplica. Emparejar además por etapa, réplica e intento que produjo el detalle. Registrar todos los intentos y conservar por identificador propio cada informe y traza, incluidos negativos e inválidos.
2. **Correspondencia.** Congelar una fotografía inmutable de copia e índices, con procedencia, cobertura temporal y manifiestos. Antes y después cotejar íntegramente filas y claves, identificadores, disposición, marcas, derogación, intervalos, versión y desempates, texto completo, trozos con cabecera, parte, orden, huellas SHA-256 de cada uno y de consulta y respuesta. Requerir el conector local de `src/server/deps.ts:59-62` y `consultasBoe` vacío aunque `eval/run.ts:621-632` etiquete la vía como `boe-vivo`. La igualdad entre dos lecturas no prueba inmovilidad. La clave truncada solo localiza. El literal viene del bloque íntegro resuelto a fecha.
3. **Única variable.** Control con la bolsa de `selectBlocks` intacta. Variante con una consulta por intento si hay términos y bolsa, limpieza del selector, deduplicación estable y límite global de 50. `plainto_tsquery` exige todos los términos significativos. Mejor rango por norma y bloque, desempate por parte e id, orden global por rango, norma y bloque. Adelantar solo intersecciones exactas y conservar el orden base de los demás, incluidos ausentes por el límite. Igualar en el par norma, orden y contenido de las bolsas completas, incluidos intervalos y huellas. Invalidar por falta de lectura o búsqueda, discrepancia, error del índice, deriva, hueco sin explicar, mezcla de cachés o contacto con BOE.
4. **Oro y recuperación.** Preparar y sellar aparte, con revisión independiente y sin mirar salidas, el mapa real de caso y fecha a norma, bloque, disposición, publicación, vigencia, referencia, marca y SHA-256 íntegro del texto exacto UTF-8. Nunca construir ids concatenando letra y número ni reemplazar la huella por la del fragmento. Por estrato fijar denominadores antes del ensayo. Medir pares caso-norma recuperados entre las primeras cinco sobre todos los esperados, identidades previas recuperadas sobre todas las requeridas y casos con conjunto completo sobre casos con conjunto requerido no vacío. Una identidad cuenta una vez por caso. Exigir todos los campos del oro incluso si el verificador rechaza. Ausentes, detalles perdidos y errores cuentan como fallos. Separar canarios y abstenciones esperadas. Diagnosticar por separado norma ausente, bloque fuera de bolsa y pérdida por orden o corte, sin reducir el universo a la bolsa.
5. **Márgenes propuestos, pendientes de decisión.** Tres réplicas emparejadas por brazo y etapa. Informar diferencias por par y peor de tres por criterio (mínimo beneficio, máximo daño). Exigir idéntica recuperación de normas por caso y estrato en todas. Cribado solo para descartar. Para pasar a completa exigir en cada réplica al menos una identidad adicional y un conjunto completo adicional netos, sin retroceso en ningún estrato en ambas métricas. Para proponer adopción tras auditar el informe exigir además en completa al menos un caso respondible aprobado adicional neto en cada réplica, cobertura sin retroceso por estrato, ninguna subida en abstenciones indebidas ni P0, precisión de citas al menos 95 % y no inferior al control. Sin citas emitidas no acreditar precisión. Proponer p95 y coste por caso y total como máximo 110 % del control en cada etapa, dentro de la reserva vigente. Informar citas correctas/emitidas, cobertura y abstenciones indebidas entre respondibles, vigencia falsa, errores técnicos por causa, 429, P0, p95 y costes. Cero vigencia falsa, canarios aprobados, errores inesperados, 429 y fallos técnicos admisibles, salvo el corte intencional de cribado. Detener la decisión ante réplica inválida, rotura de par o guarda, sin sustituir ni promediar réplicas. Repetir solo bajo nueva regla auditada. D20, reserva v1.2 y adopción en el chat siguen separadas.
6. **Pendientes.** Coordinación debe cerrar y congelar los planes, asociación de intentos a informes, datos y oro, cotejos de copia e índices, batería, métricas y márgenes, revisar tarifas, cotas del lote íntegro y saldo neto de reservas por `eval/cli.ts:75-95` y `eval/run.ts:466-509`, sellar en `eval/PRERREGISTRO.md` y obtener D33 antes de gastar. Los importes históricos de 1,293778 € y cotas de 27,178020 € no acreditan saldo ni autorización. D3 exige reserva previa. El tope de Sonnet no aplica. Corresponden al propietario las cuentas, cambios de modelo, salidas de datos y todo gasto que exceda sus autorizaciones. F4-PALANCAS queda abierta para los ensayos independientes.

## Órdenes ejecutadas

Directorio raíz del worktree, salvo las consultas a projectmem en el principal. Para pruebas y mediciones exporté `TMPDIR="$PWD/tmp_codex"` y usé `timeout -k 3 285` como límite externo. Las duraciones de la tabla son segundos de pared redondeados, incluida la cola. Las salidas están en `tmp_codex/salidas/<identificador>.txt`. El valor de URL truncada del registro se sustituye aquí por una etiqueta.

- Rc 0 en `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse HEAD`, `git diff --stat`, `git diff --check` y `git ls-files -o --exclude-standard`. Lecturas y filtros locales mediante `rg`, `head`, `tail`, `grep`, `sed`, `cat`, `nl`, `wc`, `find`, `ls`, `which` y `node -e`, rc 0 en las lecturas efectivas. Un glob inicial en `docs/encargos/*PALANCAS*` no encontró coincidencias en zsh. Se localizó el recibo bajo `docs/encargos/RECIBOS/`. Lectura de AGENTS, mapa, decisiones, páginas citadas, plan, embudo, recibo B, guía local Vitest y código. Ediciones mediante redirecciones locales y Python, rc 0.
- Rc 0 en `pjm search "F4-PALANCASC"`, `pjm precheck src/pipeline/run.ts`, `pjm precheck tests/pipeline/run.test.ts` y `rg -i 'F4-PALANCAS|embudo.*T66|palanca de artículo' docs/`. Alertas de 17 y 19 cambios recientes respectivamente. Rc 0 en `node -v`, `pnpm -v`, `docker ps --format '{{.Names}}'` filtrado por proyecto y `node herramientas/pesado.mjs estado`.
- El rojo inicial se repitió al registrar las dos primeras órdenes por sustitución de shell. Los dos fallos se reprodujeron y se corrigió el registro para que cada orden posterior se ejecute una sola vez. `sonda.txt` contiene la orden literal extraída con `sed` del encargo de coordinación. Rc 1 también en la ejecución manual inicial.
- Rc 0 al copiar cada JSON fresco con `cp`, obtener las longitudes con `awk 'END { print NR }' "$archivo"`, calcular las huellas con `shasum -a 256` y cotejar cada informe con Node. El primer cotejo conjunto tuvo rc 1 por una lista de rutas indefinida en el auxiliar. Repetición con las rutas explícitas rc 0. Cotejo reproducible completo con `node --input-type=module <tmp_codex/salidas/comprobar.txt`, rc 0. Inspección agregada de `pruebas.json` con Node, rc 0.
- Rc 0 antes y después en `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U chat -d postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'verif_%' ORDER BY 1"`. Rc 0 en `diff -u tmp_codex/salidas/antes.txt tmp_codex/salidas/despues.txt`.

| Orden | Identificador | rc | Tiempo |
|---|---|---:|---:|
| `sh tmp_codex/salidas/sonda.txt` | sonda-rojo | 1 | 1 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/run.test.ts` | rojo-run | 1 | 4 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/run.test.ts` | verde-run | 1 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/run.test.ts` | verde-run2 | 0 | 2 s |
| `pnpm exec tsc --noEmit --incremental false` | tipos1 | 0 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.test.ts` | rojo-art | 1 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.test.ts` | rojo-art2 | 1 | 38 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.test.ts` | verde-art | 0 | 1 s |
| `pnpm exec eslint src/pipeline/run.ts eval/articulo.ts tests/eval/articulo.test.ts tests/pipeline/run.test.ts` | lint1 | 1 | 1 s |
| `pnpm exec tsc --noEmit --incremental false` | tipos2 | 0 | 3 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.db.test.ts` | bd1 | 1 | 24 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.db.test.ts` | bd2 | 0 | 3 s |
| `pnpm exec tsc --noEmit --incremental false` | tipos3 | 0 | 2 s |
| `pnpm exec eslint src/pipeline/run.ts eval/articulo.ts tests/eval/articulo*.ts tests/pipeline/run.test.ts` | lint2 | 1 | 1 s |
| `pnpm exec eslint src/pipeline/run.ts eval/articulo.ts tests/eval/articulo*.ts tests/pipeline/run.test.ts` | lint3 | 0 | 1 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/par-articulo.test.ts` | rojo-par | 1 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/par-articulo.test.ts` | verde-par | 1 | 2 s |
| `pnpm exec tsc --noEmit --incremental false` | tipos4 | 0 | 2 s |
| `pnpm exec eslint eval/par-articulo.ts tests/eval/par-articulo.test.ts` | lint4 | 0 | 1 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/par-articulo.test.ts` | verde-par2 | 0 | 1 s |
| `env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.db.test.ts` | sin-url | 0 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 N8N_VERIFICAR=1 DATABASE_URL=<base-temporal-truncada> pnpm test tests/eval/articulo.db.test.ts` | url-ajena | 1 | 1 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.test.ts tests/eval/par-articulo.test.ts` | rojo-limites | 1 | 2 s |
| `GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.test.ts tests/eval/par-articulo.test.ts` | verde-limites | 0 | 1 s |
| `pnpm exec tsc --noEmit --incremental false` | tipos5 | 0 | 2 s |
| `pnpm exec eslint eval/articulo.ts eval/par-articulo.ts tests/eval/*articulo*.ts` | lint5 | 0 | 1 s |
| `sh tmp_codex/salidas/sonda.txt` | sonda-final | 0 | 0 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts` | focal | 0 | 5 s |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | producto | 0 | 15 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts` | eval-articulo-1-1-98 | 0 | 39 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts` | eval-par-articulo-1-1-174 | 0 | 77 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts` | src-pipeline-run-1-1-355 | 0 | 112 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts` | focal2 | 0 | 4 s |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | producto2 | 0 | 13 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test --reporter=json --outputFile=tmp_codex/salidas/pruebas.json` | desglose | 0 | 9 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts` | eval-articulo-2-1-98 | 0 | 38 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts` | eval-par-articulo-2-1-174 | 0 | 87 s |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts` | src-pipeline-run-2-1-355 | 0 | 188 s |

Siguiente paso: coordinación debe auditar el instrumento y cerrar el plan emparejado, oro, fotografía, márgenes y presupuesto antes de sellar y someter la regla a D33.
