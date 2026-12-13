# A10-AUDITORIA · D33 · Dictamen independiente

**NO CONFORME. No avanzar la marca.** Cubro los **299 pendientes** de `cb034e5727a43e1a00bb53c079d1dc72e4861ec7` exclusivo a **`8a8684618a37fa6b80d4baf4c05a2ffc602c6379` inclusive**. Hay ocho P2 y tres P3. No encontré un P1 nuevo que invalide la fusión para trabajo local. Los dos P1 ya documentados en D7 siguen bloqueando la exposición fuera del Mac y los datos reales. El residuo de A09 queda **corregido**.

El cambio de ESLint resuelve el fallo reproducido. El mecanismo incremental de T63 funciona en las pruebas con dobles. La evidencia disponible no acredita la aceptación integral de T63. El plan de empresa tiene cobertura formal, con contradicciones que afectarían al orden de ejecución, al gasto y al cierre de los requisitos de la web.

## Skills usadas

- `superpowers:using-superpowers` para delimitar el trabajo. Consulté `encargo-codex`, `integrar-encargo` y `cierre-de-sesion` para contrastar el ciclo D7 y el cierre mediante este recibo. La integración corresponde al coordinador.
- `superpowers:requesting-code-review` para fijar la comparación y pedir dos revisiones independientes, una de cifras y otra de trazabilidad. Contrasté los hallazgos con los objetos Git.
- `superpowers:verification-before-completion` para repetir las pruebas focales, comparar los recuentos con los informes y cotejar el inventario contra el clasificador D33. Auditoría de lectura, sin implementación ni TDD de producto.

## Bloqueado

- La instalación web en copia limpia con pnpm 12.8.1, lock congelado, sin red y sin scripts terminó con rc 1. Faltan metadatos locales para la comprobación de políticas de suministro, en el último intento de `@next/eslint-plugin-next` (`ERR_PNPM_NO_OFFLINE_META`). No desactivé la comprobación. Esto no demuestra un fallo en GitHub. Quedan sin repetición propia el typecheck y lint de la web, sus 206 pruebas, build y recorridos. No ejecuté Actions.
- No usé bases, servicios, red, secretos ni APIs. La web exige base y rol `web`. El verificador del núcleo de este corte todavía puede migrar la base del proyecto. No ejecuté `pnpm verificar`, Stryker global ni las pasadas de 924–1.040 s. No puedo certificar horas, RSS, efectos en el servidor ni tiempos por declaración. Los 207 tests de herramientas son del recibo anterior. Mis resultados son focales.
- Para la web contrasté el dictamen con los informes entregados, la identidad del árbol y la configuración, sin repetir el barrido ni probar ataques. Para las cifras externas contrasté los dossieres locales, sin actualizar tarifas o legislación en Internet. No doy por verificado el contenido de cada URL ni la reproducción gráfica del PDF.
- El checkout estaba en `5913e13`. Usé los objetos del corte incluso para las pruebas de herramientas. Comprobé igualdad de los informes de evaluación, evidencia, empresa, web y configuración de ESLint que se leyeron también desde disco. Quedan fuera T67 integrado en `b1b84f0` y todo cambio posterior al límite.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, delimitación, comprobaciones y correcciones que corresponden al autor.
- `tmp_codex/salidas/ordenes.txt` — órdenes exactas de las tandas R00–R61, retornos y reintentos.
- `tmp_codex/salidas/commits.txt` — un registro por objeto inspeccionado, con grupo, número de ficheros, tamaño del parche en caracteres, huella abreviada de la salida, asunto y restricciones de rutas.
- `tmp_codex/salidas/post.txt` — motivos y ficheros del tramo nuevo por el primer padre.
- `tmp_codex/salidas/eco-ordenes.txt` y `traza-ordenes.txt` — órdenes y retornos de las dos revisiones.
- Resto de `tmp_codex/salidas/*.txt` — extractos y pruebas locales. Retiré las copias temporales de dependencias, herramientas y árboles de ensayo. Sin cambios en archivos versionados, ramas ni marca.

## Encontrado

### Qué se cubrió

El clasificador de `herramientas/lib/auditoria.mjs` del propio corte devolvió 425 commits, 299 pendientes, 126 excluidos y cinco mixtos. La comparación estricta de hashes, orden y rutas con el ENCARGO pasó. R12 ejecutó `git show` para los 299, limitado en los mixtos a las rutas de `6597293`, `055053c`, `f8ee5c3`, `68868a3` y `15d7633`. También inspeccionó los 48 objetos adicionales del tramo nuevo como contexto. R06 y R56 separaron el cambio de la fusión frente al primer padre, que el diff combinado ocultaba.

- Hasta `46e4e20`, 270 pendientes cubiertos por continuidad con los tres dictámenes A09 en `101d387`, `d4cfe26` y `d3f0cec`. Conservo el alcance de su muestreo, 193 por inventario y recibos anteriores y 77 de examen profundo. No repetí esas auditorías. De las correcciones solo reabrí la atribución residual del punto 3.
- Después de `46e4e20`, 77 objetos. Son 30 del primer padre, de ellos 21 pendientes, y 47 de la rama web, de ellos ocho en la lista generada. Los 47 quedan cubiertos por remisión a A10-AUDITORIA-WEB y contraste D7. `git merge-base daf9142^1 daf9142^2` dio `c1acab9`, el segundo padre es `f6871cc` y `git diff --exit-code f6871cc 8a86846 -- web` dio 0. Coinciden los 394 archivos bajo el árbol `b133a8c7b62a586ce0be6cf3daa68558f05cfc02`.
- `4e08352` documenta el contraste T65 y el alcance A09. `f9b2869` plantea el aislamiento que faltaba. `101d387`, `5963b1e`, `fd17440`, `54a69dd` y `d3f0cec` constituyen la secuencia de corrección. `8e9dbb3`, `275395e` y `472c13b` pasan de v3 y su calendario a la revisión 3.1 sin fechas. `bef785c`, `5566b59` y `2b4259c` asignan responsables, tandas y decisiones delegadas.
- `4644a0f` y `2132256` distinguen el barrido previo de la auditoría de Claude. `577f376` separa la suscripción de las API del producto. `8c8ea1a` y `3964ea3` precisan la regla de pushes y la evidencia de T63. #0015 y #0016 existen y esta última reabre el cierre erróneo de #0014. `a874a4d`, `daf9142` y `8a86846` documentan D7, integran y modifican las instrucciones de aislamiento. Revisé también el cambio efectivo de T63 en `989d510` y sus recibos en `a79523e` y `c3af511`.

En las pruebas siguientes `H=8a86846`, `T=docs/encargos/RECIBOS/20261212_T63-STRYKER-RAPIDO`, `W=docs/encargos/RECIBOS/20261213_A10-AUDITORIA-WEB`, `E=docs/empresa/plan-de-empresa.md` y `P=docs/superpowers/plans/2026-12-13`. Las líneas corresponden a H. Cada orden de extracción se ejecuta desde la raíz con `git show "${H}:ruta" | nl -ba` y los filtros indicados. Rnn identifica la orden completa del anexo.

### 1 · P2 · T63 se integró sin cumplir la calibración ni acreditar la comparación

`T/ENCARGO.md:34-36,57-60,67-68`, `T/REVISION.md:11-27`, `herramientas/lib/pesado.mjs:26-36`, `herramientas/pesado.mjs:85-92`. La revisión mantiene 1.024 por proceso como seguro partiendo de 875. El margen nominal es 17,03 %, frente al 25 % pedido. Incluso interpretando 11,4 GB como decimales, 11,4 × 10⁹ / 2²⁰ / 13 × 1,25 da 1.045,37 MiB. El código calcula en MiB. La revisión habla de Node y no documenta el pico de todo el árbol ni el muestreo. El 15 % reservado para la máquina es otra condición.

**Prueba R19–21, R43 y R45.** `git show "${H}:$T/ENCARGO.md" | nl -ba | sed -n '34,36p;58,60p;67,68p'`. En la copia del módulo de H, `procesosOptimos({nucleos:16,cpuLibre:82,memLibreMB:24576*.36,reservaMB:24576*.15})` da **5**, y con `costeMB` de 1046 o 1094 da **4**. Ejemplo sintético con 5.160,96 MiB repartibles, repetido sin Git. No demuestra agotamiento real.

`git show "${H}:$T/REVISION.md" | nl -ba | sed -n '11,27p'` da completa de 924 s e incremental sin cambios de 102 s, ambas 88,70 %, con 5.432/5.889 reutilizados. Faltan control del producto con cuatro procesos, agotados y tablas por archivo. `T/RESULTADO.md:28-37` solo compara 13 mutantes de una función. Los 1.040 s y 126 s posteriores respaldan la narración del camino real, sin la tabla ni el log en el recibo. El 88,67 % posterior tampoco prueba una regresión. El autor debe aportar la comparación y la calibración o declarar qué aceptación sigue pendiente.

### 2 · P2 · La unidad de aislamiento web está mal descrita

`docs/README.md:52`, `P-ejecucion-en-paralelo.md:62-66`, `web/pruebas/clientes.test.ts:20-23,40,149,212`, `web/pruebas/aislamiento.ts:8-21`. Se promete un esquema por prueba. Hay archivos con varios casos que comparten el mismo esquema. El saldo de esquemas antes y después no demuestra independencia entre casos.

**Prueba R13, R16 y R60.** `git show "${H}:web/pruebas/clientes.test.ts" | grep -nE '^(beforeAll|afterAll|beforeEach|afterEach|test\()|prepararEsquema\('` devuelve una preparación en beforeAll, limpieza en afterAll y seis tests. `web/vitest.config.mts:4-6` fija un trabajador. `web/lib/bd/conexion.ts:34-40,50-57` comprueba base, rol y esquema. Corregir la granularidad al planificar los carriles. No observé contaminación de datos.

### 3 · P2 · D7 da por asignados más cierres de los que figuran en las tarjetas

`W/REVISION.md:8-23`, `W/RESULTADO.md:36-56`, `P-plataforma-y-lanzamiento.md:46-51`, `P-despacho.md:45-73`. P1-CUENTA sí recoge #0017 y #0018 y varios P2. El resumen de D7 incluye la enumeración de cuentas, pero la tarjeta no la nombra. El borrado remite a §22. No se localiza el paso específico del historial por defecto al opcional ni las dos pruebas pendientes de PDF y reenvío móvil en los planes a los que se atribuyen. La remisión genérica permite cerrar la tarjeta sin demostrar esos puntos.

**Prueba R19, R22, R53–54.** `git grep -niE 'P1-CUENTA|enumeración|historial|retención|PDF|reenvío' "$H" -- "$P-despacho.md" "$P-plataforma-y-lanzamiento.md"` solo devuelve la cabecera de P1-CUENTA en la línea 46. Comparar `E:508-512`, que propone historial opcional de 30 días y plazos por clase. Acreditar un responsable y comprobación por punto o declarar lo pendiente.

**Dictamen D7.** Se sostiene la fusión local con material ficticio o autorizado sin datos de terceros (`E:457`). Los informes `docs/empresa/fuentes/2026-12-13-seguridad-web-auth.md:3-18,33` y `-datos.md:3-16,23-34` son de lectura. El segundo limita su conclusión al ámbito inspeccionado. El primero clasifica dos P1 y D7 conserva la gravedad mayor. «Sin fugas» solo puede leerse como ausencia de hallazgos en esa revisión acotada. Los informes no acreditan una garantía general ni autorizan abrir el servicio.

### 4 · P2 · La secuencia de lanzamiento exige recursos antes del visto bueno y forma un ciclo

`docs/DECISIONES.md:9,37`, `E:546-560,665,677-679`, `P-plataforma-y-lanzamiento.md:71-85,89-91`, `P-ejecucion-en-paralelo.md:73-74,94-95`.

**Prueba R16–17.** `git show "${H}:$E" | nl -ba | sed -n '550p;559,560p;677,679p'` devuelve carga en el alojamiento elegido y prueba externa en 4, autorización remota en 4 bis y etapa 5 dependiente solo de 4. La tanda 5 es local y R pasa a apertura. En el Plan 8, `sed -n '72p;84,85p;91p'` exige P4 antes de fase 5, fase 6 al final y P4-ISO después de la apertura de fase 6. Separar ensayo local del de destino, exigir 4 bis para el segundo y excluir ISO posterior de los requisitos previos. No hay prueba aquí de que se haya desplegado o pagado.

### 5 · P2 · Las decisiones económicas no llegan a los encargos de firma, correo y alojamiento

`E:169,550,553-554,623,710`, `docs/PLANES.md:76,80`, `P-despacho.md:41,72`, `P-integraciones.md:46-47`, `P-plataforma-y-lanzamiento.md:28-30`, `.projectmem/plan.md:31`.

**Prueba R16–17, R20, R53–54 y R59.** `git grep -ni AutoFirma "$H" -- docs/superpowers/plans/ .projectmem/plan.md docs/PLANES.md` da rc 1, sin coincidencias. D4-FIRMA y la condición de F20 requieren prestador, que §23 reserva a petición de un piloto. I2-CORREO menciona I0-GOOGLE, sin trasladar la petición de pilotos y aprobación de CASA. `git grep -n 'gmail.readonly' "$H" -- web/INTEGRACIONES.md web/lib/integraciones/servicios.ts` devuelve líneas 118 y 65. Consta apagado en la 121. P0 vuelve a abrir C, A o E cuando §23 ya elige C para empezar. Diferenciar la decisión tomada de la autorización que aún falta.

### 6 · P2 · Las tandas no respetan todas las dependencias de la beta

`P-ejecucion-en-paralelo.md:89-98`, `P-fuentes-y-comprobador.md:45-49,88-96`, `P-integraciones.md:44-47,55-61`, `P-plataforma-y-lanzamiento.md:38-39,63`, `docs/PLANES.md:58,89`.

**Prueba R20, R22, R45 y R54.** `git show "${H}:$P-ejecucion-en-paralelo.md" | nl -ba | sed -n '89,95p'` pone P1-CONTRATOS en 0 aunque consume F1-INDICE de 2. I3-PWA coincide con G en 2 e I2-WORD con el comprobador en 3, pese al «tras» del Plan 7. `git grep -nE 'F1-FUTURAS|P3-MEDICION|I3-NATIVA' "$H" -- "$P-ejecucion-en-paralelo.md"` da rc 1. La nativa es condicional. F1-FUTURAS y la publicación de la medición sí tienen dueño, pero carecen de turno explícito. Distinguir definición previa del contrato de su consumo probado y fijar las dependencias dentro de cada tanda.

### 7 · P2 · El mapa sigue enviando trabajo a una rama ya fusionada

`docs/PLANES.md:3-4,42-46`, `P-integraciones.md:3-4`, `P-plataforma-y-lanzamiento.md:38-39`, `.projectmem/plan.md:38,63-65`, `E:724`.

**Prueba R06, R16, R22, R53.** `git merge-base --is-ancestor daf9142 "$H"` y la misma orden con `989d510` dan 0. `git show "${H}:$P-ejecucion-en-paralelo.md" | nl -ba | sed -n '23,26p'` marca T63 integrado y web fusionada. El mapa dice «Construido sin integrar», Plan 7 prescribe la rama de escritorio y el plan de empresa pide medir T63 antes de integrarlo. Se podría duplicar trabajo o preparar la siguiente tarjeta en la rama incorrecta. Separar integración realizada de aceptación pendiente.

### 8 · P2 · Los recuentos de competencia se atribuyen a funciones más amplias

`E:41,61,144,155-156,171,173,175` y `docs/empresa/fuentes/2026-12-13-competencia-nativos.md:42,63,89,94,108,112-113,119,122,126`.

**Prueba R17, R22 y R58.** `git show "${H}:docs/empresa/fuentes/2026-12-13-competencia-nativos.md" | nl -ba | sed -n '108p;112,113p;119p;122p;126p'` devuelve 9/11 para contexto y documentos, 8/11 para biblioteca y búsqueda, 5/11 para colaboración y permisos, 5/11 para Outlook o correo y 4/11 para API **o** MCP. El plan añade chat, preguntas, MFA y SSO, sincronización o la coexistencia de ambas interfaces. El dossier incluso dice SSO «no publicado» para dos de los cinco. Kleos y Clio entran por búsqueda en el 9/11, pese a la definición de comprobación directa de la línea 108. Conservar los numeradores solo con la característica medida y distinguir la procedencia. No infiero ausencia de funciones.

### 9 · P3 · El presupuesto mezcla ubicaciones, proveedores y tarifas

`E:27,275,307,538-539,550,581,593-595`, `P-plataforma-y-lanzamiento.md:33`, `docs/empresa/fuentes/2026-12-13-plataformas.md:62,74-75` y `docs/empresa/fuentes/2026-12-13-competencia-nativos.md:43`.

**Prueba R19–20, R49, R60.** `git show "${H}:$E" | nl -ba | sed -n '538,539p;550p;581p;593,595p'` atribuye a Alemania un intervalo que empieza en Helsinki. `19,99 + 69,99 + 35,99 + 6,49 = 132,46 €` en Núremberg, 19 € por encima de Helsinki. Los 350–450 USD de AWS «un solo contrato» incluyen Vercel y Sentry en el cálculo citado. Falta valorar su alternativa. La tarifa de Stripe está acotada a tarjetas estándar del EEE en 307 y pierde el calificativo en 595. Prudencia figura sin IVA en 27, con otra descripción de plazas en 275. El dossier deja el IVA sin verificar. La frase de 27 ya existía al arrancar este tramo.

### 10 · P3 · El reparto territorial del BOE carece de respaldo reproducible localizado

`E:60,711`, `docs/encargos/RECIBOS/20261212_T61-BUSQUEDA-LOCAL/RESULTADO.md:46,95`. El total de 12.504 fichas tiene recibo. Sumar 8.875 y 3.629 lo reproduce, sin demostrar la clasificación.

**Prueba R48–49 y R59.** `git grep -nE '8[.]?875|3[.]?629' "$H" -- '*.md' | grep -wE '8[.]?875|3[.]?629'` solo devuelve la línea 60. `pjm search 8.875` y `pjm search 3.629` dieron «No matches». Falta enlazar recuento fechado con campo y criterio. No califico las dos cifras de falsas.

### 11 · P3 · El plan atribuye una causa que el recibo deja abierta

`.projectmem/plan.md:66-68` y `docs/encargos/RECIBOS/20261213_T67-VERIFICAR-AISLADO/REVISION.md:6-8`.

**Prueba R27 y R58.** `git show "${H}:.projectmem/plan.md" | sed -n '66,68p'` afirma «La lentitud la introduce T67». La revisión en H registra corte a 5.449 s frente a 1.004 s y «Causa sin reproducir». La diferencia acredita el corte y justifica no integrar entonces. La causalidad era una sospecha en este rango. No usé el diagnóstico posterior para resolverla.

### Comprobaciones favorables y límites de la conclusión

- **T63.** R14 pasó 10/10 en ambos modos. El sello vencido obliga a verificar incluso con huella previa, un fallo no renueva el sello y se conserva la comprobación por archivo de 85 % en `herramientas/codex.mjs:448`. La completa se exige en el siguiente push o integración cuando toca, sin garantía de ejecución por reloj. Con huella ya verificada y sello vigente puede omitirse el producto. Las limitaciones del incremental constan en `T/REVISION.md:31-34`.
- **Web.** R57 reprodujo en copia limpia el rc 2 anterior por `@next/eslint-plugin-next` y rc 0 posterior, también sin Git. R42 contó 109 archivos, ninguno bajo web, cero errores y avisos de lint. La sonda por API avisó aparte de detección de React. El CLI limpio no emitió avisos. `.github/workflows/verificar.yml:74-91` separa instalación, tipos y lint. `actionlint` pasó. La CI web aún omite las pruebas con Postgres que el barrido pidió en `W/RESULTADO.md:34` y D27 exige en CI. El propio workflow lo reconoce y las reserva a H-CARRILES. Es una deuda declarada, sin equivalencia entre CI y las pruebas locales.
- **A09.** `docs/evidencia/2026-12-12-brazos.md:98-99,150-156` ya atribuye al coordinador el agregado mixto y al script la fracción por fichero. R15 reprodujo para el primer T44B 0/100, 0/100 y 3/100 con rc 1, sin salida agregada de 300. R43 contó técnicas totales y ordinarias en los cuatro brazos, en orden base, T44, T44B y repetición. Salieron 2/315 y 2/300, 2/315 y 2/300, 3/315 y 2/300, 2/315 y 1/300. Un canario explica cada diferencia. La validez sigue siendo por réplica de 105.
- **Empresa.** Sobre los doce informes de carga, R43 dio 1.260 casos, 4 técnicas, 17 P0, diez de `sin-lsc-firma`, mínimo de citas 1, máximo de vigencia falsa 0 y 2,323236 € en total. Las doce salidas son 1, válidas para la medición, sin acreditar aprobación comercial. En la repetición T44B obtuve cobertura mínima 42,67 %, 2 P0 y 0,712625 €. Cuadran `E:98-100,305,594`. Los 528.303 trozos y 528.210 huellas únicas son compatibles con 93 repetidas según A08:167. El cálculo de almacenamiento da 6,49064448 GB. También cuadran los márgenes y umbrales de 103 y 51 cuentas de §10, Neon 105,38 USD y la tasa de marca de 127,88 € con el dossier legal, línea 123.
- **D34.** La revisión cruzada contó 29 filas funcionales en §5 y 29 F más diez X en `docs/PLANES.md:57-95`. Encontró en los planes los 69 identificadores explícitos cotejados. Es cobertura documental. El desarrollo y la apertura siguen condicionados por los diseños, la evidencia y el visto bueno.

## Órdenes ejecutadas

Órdenes completas por tanda y códigos en `tmp_codex/salidas/ordenes.txt`, `eco-ordenes.txt` y `traza-ordenes.txt`. Los bloques R son los de esta auditoría. Los retornos no nulos interiores se distinguen del resultado de la shell. Las copias de ensayo y los logs se guardaron en salidas. Node creó automáticamente una caché de compilación en `tmp_codex/node-compile-cache`, fuera de salidas. La retiré al detectarla y desactivé la caché para el cierre. En todos los casos `TMPDIR="$PWD/tmp_codex"`.

| Prueba | Orden o serie reproducible | rc y resultado |
|---|---|---|
| R00–04 | `git rev-parse HEAD`, lecturas, `pjm brief`, `pjm search A10`, `pjm precheck docs/PLANES.md` desde el principal | 0 al repetir la redirección de precheck que falló con 1 |
| R05–13, R56 | `git rev-list`, `git show --format=%B --no-ext-diff --no-color <sha> -- <rutas>`, `git show --first-parent daf9142`, clasificador del corte | 347 lecturas a 0 y cotejo 0, 299 pendientes exactos |
| R14 | `git archive "$H" herramientas package.json lefthook.yml` a una copia. En ella `node --test --test-name-pattern='CI y mutaciones|script de verificar|push comparte|pre-push comprueba|huella conserva|reutiliza un éxito|forzar ignora|pendiente de verificar' herramientas/lib/{verificar,verificar-producto,frontera}.test.mjs` | 0 y 0 con `GIT_DIR=/nonexistent`, 10/10 en cada modo |
| R15, R35, R43 | `python3 -I docs/evidencia/2026-12-12-validez.py eval/resultados/*<lote>*.json` con e5031d58, 96f79f5a, 823301d9, 0b6691bb. Recuento JSON independiente con y sin Git | 0, 0, 1 esperado, 0. Recuentos 0 y 0 |
| R16–22, R25–28, R46–55, R58–60 | `git show`, `git grep -n`, `git diff`, `git merge-base`, `pjm search` y cálculos locales | Tandas a 0. Búsquedas sin coincidencia y errores de expansión subsanados en el anexo |
| R23–24, R41–42, R44, R57 | `node node_modules/eslint/bin/eslint.js --max-warnings 0` en copia, módulos raíz ya instalados, sin módulos web, antes y después de la exclusión | CLI 2, 0, 0 aislado. Las sondas por API con carga explícita fallaron con 1 antes del ensayo correcto |
| R29–40 | Inventario y copia local del almacén. `pnpm -C web install --offline --frozen-lockfile --ignore-scripts` con almacén, HOME y temporales de ensayo | 1 en los tres intentos, metadatos incompletos, última salida en `instala3.txt` |
| R43, R45 | `node --input-type=module` con `procesosOptimos` de H y dos escenarios de memoria | 0 en ambos modos, 4/4 en el primero y 5/4/4 en el segundo |
| R53 | `git show "${H}:.github/workflows/verificar.yml" \| actionlint -` y comparación de árboles | 0 y 0 |
| R61 y cierre | Retirada de copias propias, `git status --short`, validación de estructura e inventario | 0, sin cambios versionados |

Siguiente paso: el autor corrige en una ronda con barrido de las referencias afectadas y aporta la evidencia pendiente de T63, y el auditor verifica los once puntos en la única reapertura antes de avanzar D33.
