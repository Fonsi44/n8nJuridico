# F4-PALANCASD · Contraste del orden de artículos

14 de diciembre de 2026. Worktree `palanca-articulo`, rama `codex/palanca-articulo`, base `46339cb31d6e17443d8fe5281bdcf6bfbe2c60cb`. El SHA-256 del diff binario de las siete rutas de C era `601c807b00f13b752acd05d78948f916c21612aedddd96508ee5ab208a22c4a6` y sigue siendo el del índice. D queda en el árbol de trabajo. Para auditar el acumulado hay que comparar contra HEAD. Sin cambios de rama, commit, integración, activación ni modificaciones en el recibo de C.

## Skills usadas

- `superpowers:using-superpowers` para determinar las guías aplicables. Consulté `encargo-codex` y su cabecera la reserva al coordinador. Tampoco correspondía integrar ni cerrar la sesión de coordinación.
- `superpowers:systematic-debugging` para rastrear desde las tres sondas hasta la resolución de vigencia, la proyección de la copia y el receptor de la búsqueda.
- `superpowers:test-driven-development` para reproducir los tres defectos en Vitest antes de modificar las fuentes, incluido el rechazo ausente en la base temporal.
- `superpowers:verification-before-completion` para repetir las sondas, comprobar las puertas locales y contrastar los informes con los bytes finales.

## Bloqueado

Sin bloqueo para la construcción local. Quedan fuera el cotejo con una fotografía externa congelada, la observación de caché y el presupuesto del ensayo, el cribado, la parada temprana y la revisión D33 del sello. El brazo continúa apagado. No se usaron modelos remotos, HTTP al BOE, APIs de pago ni datos del proyecto para probar la reparación. Sin medición ni conclusión sobre mejora de cobertura.

## Cambiado

- `src/pipeline/run.ts` comparte la resolución por bloque en ensayo, proyecta las dos huellas y observa el fallo desde la búsqueda original.
- `eval/articulo.ts` exige la forma estricta y contrasta versión, impedimentos de la ficha y elegibilidad antes de consultar el índice.
- `eval/par-articulo.ts` captura las versiones previas y reconstruye independientemente la selección de cada brazo con un saldo global, conservando el conector.
- `tests/pipeline/run.test.ts` compara eventos, lecturas y resoluciones con y sin ensayo, impedimentos, marcadores, copia histórica, mutación y errores del observador.
- `tests/eval/articulo.test.ts` cubre el esquema obligatorio, los intervalos históricos y la correspondencia de posiciones incluso con la misma clave corta.
- `tests/eval/articulo.db.test.ts` contrasta el par y las huellas contra la siembra real en PostgreSQL y altera la URL en una lectura.
- `tests/eval/par-articulo.test.ts` reproduce las divergencias, falsificaciones, caché, prototipo, concurrencia y cortes en ambas etapas y retira la línea vacía final.
- `tmp_codex/RESULTADO.md` reúne las comprobaciones y los límites de la entrega.

## Encontrado

### Diagnóstico y decisiones

- **#0090.** Una redacción localizada a fecha puede ser inutilizable. Cada bloque conserva su identidad de versión en fecha aunque sea inadmisible. En ensayo se resuelve su vigencia una vez y el recorrido consulta esa misma resolución por objeto original. El criterio compartido exige vigencia y texto con contenido. La bolsa conserva blancos, marcadores, versiones futuras y miembros posteriores al límite. La anulación y la baja desde el día incluido impiden emitir. La copia derogada sin fecha conserva la interrupción y el aviso. Una baja posterior admite historia. La disposición que redacta una versión puede diferir de la norma del bloque.
- **#0091.** Se valida y resume la ficha leída con el texto, incluida la marca, y cada rúbrica con sus identificadores. Se usan las tuplas del encargo, JSON UTF-8 y SHA-256 íntegro, sin recortar ni normalizar. La clave corta solo sirve para el cruce del índice. Las proyecciones independientes del test del pipeline y del de BD comprueban los valores. La traza omite títulos, URL, texto, mensajes, consulta y términos en claro.
- **Selección.** Cada evento aporta los ocho campos de `proyectarEvidencia` antes de reenviarlo. El control carece de consulta y preferencias. Se validan los puestos de la variante antes de reconstruir su orden. Se comprueba cada prefijo admisible con el saldo pendiente, el tamaño, el reparto por candidata con ceros y la igualdad del contenido común. Una bolsa adicional tras agotar el saldo invalida el intento. Solo se reconoce un corte con evidencia en búsqueda. El caso sin evidencia puede terminar normalmente, sin acreditar el corte. En completa se admite una respuesta frente a una abstención ordinaria. La coincidencia de trazas no detectaría una falsificación coherente de todos los datos y sus huellas. El cotejo externo sigue pendiente.
- **#0092.** La copia superficial del conector cambiaba la clave del WeakMap y perdía el prototipo. Se mantiene la misma instancia en el array. El observador sin argumentos se espera en el catch original y solo marca el intento actual. Un fallo seguido de éxito permite la respuesta ordinaria e invalida la traza. Los errores del instrumento se reducen a `ErrorOrdenArticulo` con el mensaje fijo. Se probaron un rechazo asíncrono, una excepción síncrona y dos intentos solapados con reintento limpio.
- La regla de fechas permanece intacta. F4-FECHAS se refrescará tras la integración. Los límites de D9 y D12 quedan en coordinación. La construcción no consume presupuesto.

### Reproducción sintética sin red ni BD

Los SHA-256 de las tres sondas externas coincidieron antes y después. Se ejecutaron desde este árbol sin editarlas. Las otras dos se conservaron en `tmp_codex/salidas/` y ninguna se importa desde Vitest.

| Sonda | SHA-256 | rc antes → después | Resultado |
|---|---|---|---|
| `par-fijo.sh` | `ce14f1e8226b031e6458a189aab2786ce7deaa1da9ea679a7c39ca5e956c6603` | 1 → 0 | De 12 rojos y 0 otros a 0 y 0. En las dos etapas pasa el par idéntico y se rechazan anulación, baja, título, URL, rúbrica, contador y entrada distinta. |
| `dos-candidatas.sh` | `d2dda10b3cc392e73e3b7daaf50cc3c87032d8e496041567cb7bbc2e38ac4448` | 1 → 0 | En ambas etapas se rechaza el reparto 1+1 frente a 0+2 que antes pasaba. |
| `identidad.sh` | `71a2ed51d6c23aa555cf77b54db76db7db6b9ff60f851c15080003c989b60959` | 1 → 0 | Antes se perdían dos evidencias en los dos brazos de caché y clase. Ahora las nueve combinaciones devuelven primero y a1-2. Las tres rutas con caché usan getCopiaNorma. |
| `D-adicional.sh` | `ead4b936038ba2dec8544ea1544eb9e2eccf5512b5353971bb229d5af0418c4f` | 1 → 0 | El par intacto conserva b0 a b3 y emite b2. Alterar orden, pasaje o cuenta en ambos brazos pasa de ACEPTA a RECHAZA. |
| `D-C.sh` | `8221a1a02a711080f565410ddbb58fc8927ae7561a9128c3f3abcdac055ef18e` | 0 → 0 | Con tope uno, control primero con cero llamadas y variante a1-2 con una llamada en las dos etapas. |

### Pruebas y PostgreSQL

- Rojo propio sobre C en `D-rojo.txt`, 30 fallos y 274 aciertos. En ambas etapas #0090 admitía el par, #0091 aceptaba el cambio aislado de título y #0092 obtenía una lista vacía en vez de dos evidencias con clase. Parte de los otros fallos corresponde a campos aún ausentes o fixtures con el nuevo contrato. En `D-rojoBD.txt` falló únicamente el rechazo de la copia con URL cambiada. Primer verde de 304/304.
- Al ampliar la prueba de resolución, `D-foco2.txt` dio 305/306. La segunda llamada ordinaria venía de la auditoría de citas en `src/core/citas.ts:87`. Acoté el recuento al evento de redacción. Se comprueban un bloque en el chat y dos en la bolsa de ensayo, una resolución por objeto antes de redactar. No se modificó la auditoría.
- Verde final de los ocho archivos con GIT_DIR aislado, 310/310. En PostgreSQL Docker local, datos sintéticos en esquemas t61 propios de una base temporal verif_ del envoltorio. Se verifican base, esquema, search_path y limpieza en afterAll. Se usaron el conector local, el cargador y el proveedor reales. El control toma primero, la preferencia toma a1-2 y el cambio de fecha elige la versión anterior o la ganadora del empate. Se contrastan las versiones, las huellas de pasaje, ficha y rúbricas y el texto íntegro en el verificador. Se rechazan la URL alterada de una copia, la marca discordante, la falta de carga y la tabla ausente. El JOIN con marca atrasada permite cero resultados. Cero llamadas al doble HTTP.
- Verificación final sin mutantes con 86 archivos, 1.944 aprobados y cuatro omitidos de 1.948. TypeScript, ESLint, cobertura y duplicación dentro de los umbrales. Los dos bloques duplicados informados por jscpd están fuera del ámbito.

Desglose de la repetición con el reportero JSON, guardado en `D-suite.json` y comprobado con `D-desglose.mjs`.

```text
eval/articulo.db.test.ts 2 correctas
indice/proveedor.db.test.ts 6 correctas
expediente/adaptadores/llavero.test.ts skipped aísla el ciclo real en un llavero temporal de macOS
expediente/adaptadores/trabajador-aislado.test.ts skipped la función pública rechaza fuera de Darwin
expediente/adaptadores/trabajador-aislado.test.ts skipped Darwin real transforma bytes sin heredar la centinela
expediente/adaptadores/trabajador-aislado.test.ts skipped Darwin real permite el control y deniega con EPERM al aislado
1944 aprobadas 0 fallidas 4 omitidas
```

Antes y después se consultó solo el catálogo de bases temporales a través del servicio Docker de desarrollo. Censos vacíos e idénticos. No quedaron bases ni esquemas propios. Los esquemas del fixture se eliminan en finally y el test de artículo verifica la ausencia de los suyos. Las bases se retiran al salir del envoltorio.

### Mutación focal

Cada ejecución cubre un archivo completo, incluidas las declaraciones de tipos y el módulo. Se copió cada JSON fresco antes del siguiente intento en `tmp_codex/salidas/`. Se usó un marcador de inicio por archivo e intento. El cotejo comprueba la única ruta, los bytes frente al árbol final, los extremos 1 a NR, las coordenadas y el total instrumentado del log. La clave de unicidad lleva línea y columna inicial y final, mutador y sustitución. Los dos intentos de cada fuente de eval tienen el mismo conjunto de claves. El segundo incorpora las pruebas adicionales de integridad. Se usa solo el último informe de cada archivo.

P = 100 × Killed / (Killed + Survived + NoCoverage). Para el contraste se añaden Timeout y RuntimeError solo al denominador. Ningún agotado se cuenta como muerto.

| Fuente | Líneas | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | P | Contraste |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `eval/articulo.ts` | 1–101 | 108 | 0 | 0 | 0 | 0 | 45 | 0 | 108/108 (100,00 %) | 108/108 (100,00 %) |
| `eval/par-articulo.ts` | 1–196 | 204 | 0 | 12 | 0 | 0 | 125 | 0 | 204/216 (94,44 %) | 204/216 (94,44 %) |
| `src/pipeline/run.ts` | 1–393 | 246 | 6 | 12 | 0 | 0 | 191 | 0 | 246/258 (95,35 %) | 246/264 (93,18 %) |

- `D-eval-articulo-1-1-101.json` SHA-256 `2eb762f6c1a31af52837b29e5c967bf75e6683f2d1b88b5a352676ffb7fa8a81`. 153 únicos. 106 eliminados, 2 supervivientes, 45 errores de compilación y 0 agotados.
- `D-eval-articulo-2-1-101.json` SHA-256 `0a7760b98a7f361d107f1d145052fb52773a9cee406ced5798d1c504e9ac70ed`. 153 únicos. 108 eliminados, 0 supervivientes, 45 errores de compilación y 0 agotados.
- Último informe de `eval/articulo.ts`. Supervivientes ninguno. Agotados ninguno.
- `D-eval-par-articulo-1-1-196.json` SHA-256 `2247d6b83e54f57ed0d5914d3740f5d5f0e8c4d68cb681945f46ee35418709a0`. 341 únicos. 194 eliminados, 22 supervivientes, 125 errores de compilación y 0 agotados.
- `D-eval-par-articulo-2-1-196.json` SHA-256 `fceb3d6c79cec90d35f2cd4bb3878d1d51db10b13d60034c2f15a1accb8c8b6b`. 341 únicos. 204 eliminados, 12 supervivientes, 125 errores de compilación y 0 agotados.
- Último informe de `eval/par-articulo.ts`. Supervivientes 43 (L43), 105 (L53), 124 (L65), 286 (L142), 322 (L172), 348 (L189), 350 (L189), 351 (L189), 354 (L192), 355 (L192), 359 (L192), 356 (L192). Agotados ninguno.
- `D-src-pipeline-run-1-1-393.json` SHA-256 `968e745885828b77a2456655ceae5f1a0d7518a381fde840ad136656b3c70736`. 455 únicos. 246 eliminados, 12 supervivientes, 191 errores de compilación y 6 agotados.
- Último informe de `src/pipeline/run.ts`. Supervivientes 40 (L94), 108 (L134), 148 (L156), 151 (L157), 164 (L173), 166 (L173), 167 (L173), 168 (L173), 169 (L173), 193 (L193), 366 (L321), 377 (L326). Agotados 5 (L55), 3 (L53), 4 (L54), 8 (L60), 83 (L112), 86 (L112).

Las sustituciones exactas y sus extremos se recogen en `D-cotejo-final.txt`. Los seis agotados de run.ts corresponden a cuatro cambios de literales en avisos y mensajes y dos cambios en el bucle de relajaciones. No se presupone que una repetición los eliminaría. Los supervivientes limitan la fuerza de las pruebas. Las comprobaciones redundantes de recuento y corte también pueden quedar cubiertas por otras validaciones del par.

### Integridad

SHA-256 de `git diff --binary HEAD` final `0354d47f8b6054fc2d613b758a721f98db4d0e50a812a467320dbb231bfb0d45`. Las siete rutas dan estas huellas.

```text
5dd23be235fdea2c6d63fbad83e4b3d1bcb13d3087b17aae7bd7acfacd70248f  eval/articulo.ts
e9502969a32c25f55b596a570b3d2d1b6be3f3cb66bbb7bd9f6e557afe0db628  eval/par-articulo.ts
dc543cc4118b3b60f72e419a0a9753b347ed56015185d69c0a58b618d446a8c7  src/pipeline/run.ts
9bfdcb5cba77f48fc9fe8db8f2d5db270002b9d50499fbe974513fce593c4e63  tests/eval/articulo.db.test.ts
f06cbf17df71704290b1ba3877d7a6d861b4cdba27aae1a538eb5e9463885736  tests/eval/articulo.test.ts
3589c1e00281975b030db4594034d01ecec398c2f5adffbfce7c347a7f95d558  tests/eval/par-articulo.test.ts
66e0dda87f5e6fad4e42dfd642333eeea6e4d56ce0a298d25591b0cfc3cbc019  tests/pipeline/run.test.ts
```

## Órdenes ejecutadas

Desde la raíz asignada, con `TMPDIR="$PWD/tmp_codex"`. El directorio de salidas es `tmp_codex/salidas`. Las pruebas se limitaron con `timeout -k 6s 282s` y se cronometraron en segundos enteros. Cada nombre del registro identifica el log .txt. Un tiempo de 0 s indica ejecución dentro del mismo segundo.

- Rc 0 en `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse HEAD`, `git diff HEAD --stat`, `git diff --binary HEAD | shasum -a 256` y `git diff --cached --binary HEAD | shasum -a 256`. El primer `git diff HEAD --check` dio 2 por la línea 420. El final dio 0.
- Rc 0 en las consultas de lectura `pjm brief`, `pjm search F4-PALANCASC`, `pjm precheck src/pipeline/run.ts` y `pjm precheck tests/pipeline/run.test.ts` desde el principal. Confirmé #0090, #0091 y #0092 y los avisos de 17 y 19 cambios. Rc 0 en `rg -i 'F4-PALANCASC|cambio de elegibilidad|#009[012]' docs/`.
- Rc 0 en las lecturas locales con `cat`, `head`, `tail`, `sed`, `grep`, `rg` y `git show 193e8dc:docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md`. Incluyen AGENTS, mapa, trampas, método, plataforma, decisiones D7, D9, D12, D22, D27, D30 y D33, recibo C, guía local Vitest de Next, fuentes, pruebas y guardas. Rc 0 en las ediciones con Python y heredocs y en la validación local de la sintaxis de los auxiliares.
- Rc 0 antes y después en `shasum -a 256 "$d/par-fijo.sh" "$d/dos-candidatas.sh" "$d/identidad.sh"` con d en el directorio de coordinación indicado. Rc 0 en `sed -n '36,69p' docs/encargos/RECIBOS/20261214_F4-PALANCASC/ENCARGO.md` para extraer D-C.sh y al copiar la sonda adicional a D-adicional.sh. Rc 0 en las huellas SHA-256 de ambos.
- Rc 0 por fuente e intento en `awk 'END { print NR }' "$archivo"`, `touch "$s/$nombre.inicio.txt"`, `cp reports/mutation/mutation.json "$s/$nombre.json"` y `shasum -a 256 "$s/$nombre.json"`. Rc 0 en `shasum -a 256 $(git diff HEAD --name-only)` y en la generación y comprobación del recibo.

```text
D-antes-par-fijo rc=1 0s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/par-fijo.sh
D-antes-dos-candidatas rc=1 1s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/dos-candidatas.sh
D-antes-identidad rc=1 0s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/identidad.sh
D-antes-C rc=0 0s /bin/zsh tmp_codex/salidas/D-C.sh
D-antes-adicional rc=1 0s /bin/zsh tmp_codex/salidas/D-adicional.sh
D-censo-inicio rc=0 0s docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U chat -d postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'verif_%' ORDER BY 1"
D-rojo rc=1 5s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-rojoBD rc=1 3s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/articulo.db.test.ts
D-verde1 rc=0 5s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-tipos rc=0 2s pnpm exec tsc --noEmit --incremental false
D-lint rc=0 2s pnpm exec eslint eval/articulo.ts eval/par-articulo.ts src/pipeline/run.ts tests/eval/articulo.db.test.ts tests/eval/articulo.test.ts tests/eval/par-articulo.test.ts tests/pipeline/run.test.ts
D-eval-articulo-1-1-101 rc=0 45s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts
D-foco2 rc=1 5s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-tipos2 rc=0 2s pnpm exec tsc --noEmit --incremental false
D-foco3 rc=0 4s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-verificar1 rc=0 13s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
D-despues-par-fijo rc=0 0s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/par-fijo.sh
D-despues-dos-candidatas rc=0 0s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/dos-candidatas.sh
D-despues-identidad rc=0 1s /bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/articulo/identidad.sh
D-despues-C rc=0 0s /bin/zsh tmp_codex/salidas/D-C.sh
D-despues-adicional rc=0 0s /bin/zsh tmp_codex/salidas/D-adicional.sh
D-cotejo1 rc=0 0s node tmp_codex/salidas/D-cotejar.mjs eval/articulo.ts
D-tipos3 rc=0 5s pnpm exec tsc --noEmit --incremental false
D-eval-par-articulo-1-1-196 rc=0 90s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts
D-cotejo2 rc=0 0s node tmp_codex/salidas/D-cotejar.mjs eval/par-articulo.ts
D-foco4 rc=0 5s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-foco5 rc=0 4s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts tests/eval/articulo.test.ts tests/eval/articulo.db.test.ts tests/eval/par-articulo.test.ts tests/eval/run.test.ts tests/indice/proveedor.db.test.ts tests/server/chat.test.ts
D-verificar2 rc=0 13s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
D-src-pipeline-run-1-1-393 rc=0 124s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
D-cotejo3 rc=0 0s node tmp_codex/salidas/D-cotejar.mjs src/pipeline/run.ts
D-eval-articulo-2-1-101 rc=0 44s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/articulo.ts
D-eval-par-articulo-2-1-196 rc=0 89s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/par-articulo.ts
D-cotejo-final rc=0 0s node tmp_codex/salidas/D-cotejar.mjs eval/articulo.ts eval/par-articulo.ts src/pipeline/run.ts
D-suite rc=0 10s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test --reporter=json --outputFile=tmp_codex/salidas/D-suite.json
D-desglose rc=0 0s node tmp_codex/salidas/D-desglose.mjs
D-censo-fin rc=0 0s docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U chat -d postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'verif_%' ORDER BY 1"
D-censos rc=0 0s diff -u tmp_codex/salidas/D-censo-inicio.txt tmp_codex/salidas/D-censo-fin.txt
D-diff rc=0 0s git diff HEAD --check
```

Siguiente paso: auditar el diff acumulado contra HEAD y los informes focalizados antes de integrar D y refrescar F4-FECHAS.
