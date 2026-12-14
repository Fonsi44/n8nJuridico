# F4-PALANCASFC · #0132 y #0133

## Skills usadas

- superpowers:test-driven-development para los rojos sintéticos, cambios mínimos y verdes.
- superpowers:verification-before-completion para revisar pruebas, informes, estados, integridad de claves y diff finales.

## Bloqueado

Ninguna puerta pendiente. Dos intentos iniciales no arrancaron Vitest por EPERM al crear el ticket de la cola compartida desde context-mode. Usé el directorio configurable N8N_PESADO_DIR=$TMPDIR/cola, local al worktree, con el mismo envoltorio y las tandas en serie. Esta cola no coordina plazas con los demás worktrees. No se desactivaron los controles de recursos.

El segundo intento completo de oro (mutO2) llegó a 280 s con 403/624 probados, 23 agotados provisionales y sin JSON nuevo. Lo sustituyen los tramos completos mutOA y mutOB. Tras SIGTERM comprobé que la base temporal de ese intento seguía inactiva. La retiré sin FORCE y verifiqué su ausencia en el mismo Docker local, acotando a su PID 34230 ya ausente, sello de creación exacto 42 ms tras mutO2.inicio, sufijo aleatorio reglado, cero conexiones y exclusión de la base protegida. No se tocaron otras bases. El resto de órdenes no reportó fallos de limpieza.

## Cambiado

- eval/copia-oro.ts — separa código, aperturas y cierres, reconoce límites ATX de nivel 1 y 2 y exige una única firma propia de la sección exacta.
- eval/oro-articulo.ts — comprueba ambas cabeceras antes del contenido con un único instante UTC inclusivo y conserva ambos motivos si procede.
- tests/eval/copia-oro.db.test.ts — pares sintéticos de límites, cercas, sangrías, listas, firmas y recuentos de consultas.
- tests/eval/oro-articulo.test.ts — reloj fijo, igualdad en el límite, diferencia de 1 µs y futuro por lado o en ambos.
- tmp_codex/RESULTADO.md — recibo y evidencias en tmp_codex/salidas.

## Encontrado

HEAD 94feb7ad7df6817372d137023df99fcb29f0cfdf. Las cuatro rutas no difieren entre 11ada24 y HEAD antes del acumulado. El índice conserva el SHA-256 4127721607165c5295a3a2a13d5a9001fd479f514b1319e4463e6f830e0ef227 de FB. Diff sin indexar e06bf7ec3aa949f47b76b9d6f79f895fb898319fcf498575dab338a30e5be339. Diff de las cuatro rutas contra 11ada24 060f88835a8083331b5240ebc4d192895b34ab599b563c14def172376ca5f122. Sin commit.

#0132. Rojo3 acreditaba una sección ajena. La corrección conserva el encabezado literal exigido en F. Variantes ambiguas de v1.1, posibles títulos Setext, bloques HTML, citas y marcas anidadas no admitidas se rechazan de forma conservadora. El lector es un subconjunto de Markdown. Una cerca de lista puede terminar al desangrar, por eso se rechaza si se puede confundir con una de primer nivel. Los positivos sintéticos hacen una consulta y los negativos devuelven sello_invalido antes de consultar. Se mantienen UTF-8 fatal, hash de bytes, SQL y corte de extracción. Sin leer baterías manualmente, medir oro ni usar APIs.

#0133. Rojo3 aceptaba dos cortes iguales un microsegundo futuros. Date.now se lee una vez, con resolución de milisegundos. El límite se amplía con tres ceros, sin tolerancia adicional. Se compara lexicográficamente tras validar UTC con seis decimales, sin redondear las marcas. El último microsegundo sigue produciendo oro.marcaCorte:diferencia. Los objetos puros siguen sin necesitar cabecera. Los dos futuros idénticos producen referencia:cabecera y observado:cabecera.

### Verificación final

- Focal, 5 archivos y 60/60 pruebas. General, 88 archivos, 1969 superadas y 3 omitidas. Tipos y lint correctos. Cobertura por líneas 100 % en ambas, ramas 98,50 % en copia y 99,48 % en oro. Dos clones fuera del encargo.
- Se cotejaron ruta única, bytes completos y claves únicas por inicio, fin, mutador y sustitución. mutC3 íntegro, líneas 1–172. mutOA 1–197 y mutOB 198–355, 288 + 336 claves disjuntas, exactamente las 624 de mutO sobre la misma fuente, incluidas 86 multilínea. Sin promediar ni combinar resultados de intentos distintos.
- Tasa F = 100 × Killed / (Killed + Survived + NoCoverage). El contraste añade Timeout y RuntimeError al denominador.

| Informe | Claves | Multilínea | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | F | Contraste |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mutC3 | 252 | 29 | 169 | 0 | 21 | 1 | 0 | 61 | 0 | 88,48 % | 88,48 % |
| mutOA + mutOB | 624 | 86 | 424 | 3 | 22 | 1 | 0 | 174 | 0 | 94,85 % | 94,22 % |

Agotados finales de mutOA, todos Killed en mutO. Se mantienen como Timeout en el cómputo final.

- 48:33–50 Regex sin ancla inicial.
- 48:33–50 Regex sin ancla final.
- 94:74–93 LogicalOperator n.derogada && false.

Intentos excluidos del cómputo final, en el mismo orden de siete estados de la tabla. mutO íntegro anterior a las ampliaciones de las pruebas DB, 427/0/22/1/0/174/0, 94,89 % ambas. mutC falló al instrumentar un encadenamiento opcional con aserción no nula, sustituido por guarda explícita. mutC2 sobre versión intermedia de copia, 151/10/13/1/0/55/0, 91,52 % y 86,29 %. Agotados por id 76, 78, 79, 97, 148, 151, 152, 153, 155 y 166. mutO2 solo log parcial. Se exigió JSON posterior al marcador de cada intento.

### SHA-256 de archivos finales e informes

- eval/copia-oro.ts 95dd6a71963b81bbc85b16049dedea23c00b720d289f2584c9b938177c861b8d
- eval/oro-articulo.ts e81b0162762506a8dc361accab0626385a445abd71d89562999b7ec8f76c3693
- tests/eval/copia-oro.db.test.ts 303bbb8efbb9b1723b8b1323f3af4cad4ab2fa6d603b2dbd7383cfce03b3e4c9
- tests/eval/oro-articulo.test.ts a99ede80f0c0435d367929292717692368409d19ed778806c724fcaba837a6c4
- tmp_codex/salidas/mutC2.json 35ba5e61f61e16086cf7bfa1505f2f67f210a0592031e2d3046b08b4c5144862
- tmp_codex/salidas/mutC3.json d2002bfe0528bebdae345725961d6586441fbf63e0b3fd7278576e225ca37312
- tmp_codex/salidas/mutO.json e68e443816dab647d2a8a350477c282a1c964c789e7925bce4f5d8746e2adb7d
- tmp_codex/salidas/mutOA.json 17c4db3adb21327bb40ecc6e71a1d6b417a5bfe362892ba1d7319adaeef3d721
- tmp_codex/salidas/mutOB.json 6da2d3dec6fa9f2941a980c791d91d4bb5490a1b740b997be0e2bc3371603951

## Órdenes ejecutadas

Órdenes agrupadas de lectura y preparación, rc 0 salvo donde se indica. Se usó context-mode para filtrar salidas, con TMPDIR=$PWD/tmp_codex. Las duraciones de las tandas incluyen cola y envoltorio. Los logs se nombran por intento con extensión .txt en tmp_codex/salidas.

- ctx_resume, mkdir -p tmp_codex/salidas, pwd, git status --short, git rev-parse HEAD, git log -1, git diff --stat y --numstat, git diff --cached | shasum -a 256, git diff | shasum -a 256 y git diff 11ada24 limitado a las cuatro rutas | shasum -a 256.
- awk, grep, rg, sed, head, tail, wc, cut, ls, which y date sobre reglas, skills, documentación, contrato F, revisión FB, dictamen independiente, estructura Markdown, configuración, código, guiones y logs. Sin coincidencias en las búsquedas de dependencias Markdown y de bloques incompatibles del registro. Ediciones locales con python3 y pathlib. node herramientas/pesado.mjs estado.
- Guarda test ! -e y test ! -L para .env.local y web/.env.local antes de las tandas. GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent. El envoltorio valida 127.0.0.1:5433 y crea verif_* en Postgres Docker local.
- rojo y rojo2 fallaron antes de ejecutar pruebas. rojo3, 58 verdes y dos fallos esperados. rojo4 reprodujo una apertura oculta por separador Unicode. rojo5 detectó rechazo indebido de una comparación en prosa. rojo6 reprodujo la confusión de una cerca en lista. Cada uno de estos tres tuvo 59 verdes y un fallo. Los verdes posteriores tuvieron 60 aciertos. general1 falló por cuatro avisos de variables no usadas y general2 por complejidad 11. Ambos corregidos. general3 y general4 superaron la puerta.
- shasum -a 256 de los dos guiones del principal y sed "1d" de cada uno canalizado a /bin/zsh -e, rc 0 ambos, menos de 1 s. fb-sello.sh 30d6d6b654613ce220c5f600913c8fb33327a139f112ceedac7f7eff428ef020, fb-sello-codigo.sh b8c770a987e0ab236b507dc4ebc0f1542f0b51c447cdd05a69a0dd217c9d17ec. Positivo 1 true, negativos 0 sello_invalido, año 9999 rechazado en ambos lados.
- python3 para cotejar JSON, fuentes, claves y SHA-256. docker-compose exec -T db psql para metadatos de temporales, ps -p 34230 rc 1 esperado por PID ausente y node --input-type=module para la limpieza acotada descrita arriba, rc 0.
- git diff --check rc 0 y git diff --cached --check rc 0, sin salida.

~~~sh
rojo rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
rojo2 rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
rojo3 rc=1 4s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
verde1 rc=0 4s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
general1 rc=1 9s timeout -k 8 280 pnpm verificar --sin-mutantes
mutO rc=0 232s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts
rojo4 rc=1 5s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
verde2 rc=0 5s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
rojo5 rc=1 5s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
verde3 rc=0 5s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
general2 rc=1 8s timeout -k 8 280 pnpm verificar --sin-mutantes
general3 rc=0 22s timeout -k 8 280 pnpm verificar --sin-mutantes
mutC rc=1 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-oro.ts
mutC2 rc=0 186s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-oro.ts
rojo6 rc=1 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
verde4 rc=0 33s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
general4 rc=0 14s timeout -k 8 280 pnpm verificar --sin-mutantes
mutC3 rc=0 180s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-oro.ts
focal rc=0 4s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
mutO2 rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts
mutOA rc=0 180s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts:1-197
mutOB rc=0 82s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts:198-355
~~~

Siguiente paso: auditar los cuatro archivos y cotejar mutC3, mutOA y mutOB antes de integrar.
