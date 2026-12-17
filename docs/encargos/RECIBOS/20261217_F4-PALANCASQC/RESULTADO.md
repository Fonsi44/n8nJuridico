# F4-PALANCASQC · Reparación acumulativa

## Skills usadas

- `superpowers:test-driven-development` para reproducir la aceptación indebida en QB antes de modificar el clasificador, corregir los dobles y pasar a verde.
- `superpowers:verification-before-completion` para comprobar el focal, la verificación sin mutantes, el inventario de mutación y los diffs.

## Bloqueado

Sin bloqueos pendientes. La mutación completa agotó los 280 s. Se descartó esa ejecución y se completó el mismo focal por tres tramos con la cola compartida. No se instaló nada.

## Cambiado

- `eval/cribado-articulo.ts` valida intentos útiles, coherencia por norma y ruta común, y contrasta oro y ambas selecciones antes de calcular filas y grupos.
- `tests/eval/cribado-articulo.test.ts` conserva las regresiones de Q y QB, corrige los positivos imposibles y añade negativos y controles independientes en ambos brazos.
- `tmp_codex/RESULTADO.md` recoge decisiones, límites, comprobaciones y conciliación.

## Encontrado

- HEAD inicial `90dfa805`. El sello v4 de `5fffefac` coincide en principal, worktree y recibo QB, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. Se mantiene el universo de 105 y el denominador de 75 con la parada previa a la variante. Se leyó la aclaración #0180 en la v4. La consulta en projectmem no produjo coincidencias.
- SHA-256 del diff QB `dee7cb2f27d98ed092f5781acf346c3877978a187ff3b542a2f6b8b951b47bb4`. Los dos archivos ya estaban recuperados en el índice al empezar, blobs `f8bbf5bc` y `81b23ed7`. La aplicación inversa en modo comprobación pasó. No se reaplicó el diff ni se tocó el índice. Sin cambios entre la base QB y HEAD en los productores y contratos cotejados.
- QB aceptaba una inversión sin versión, elegibilidades incompatibles para el mismo texto y una inversión dentro de un empate. Los dobles usaban una sola huella incluso donde necesitaban textos distintos. Las correcciones sincronizan huella, oro, selecciones y posiciones y mantienen los casos imposibles como rechazos. La huella BOE de búsqueda vacía permanece en la traza y aporta cero al límite. Las repeticiones de las restantes cuentan por intento, sin inferir resultados.
- Por número basta la subsecuencia de cada bolsa. Si hay una inversión, toda la traza debe poder proceder de puntuación. Se exige versión con texto potencialmente puntuable incluso en miembros inelegibles. Se reconoce la huella SHA-256 de la cadena vacía sin adivinar otros textos. Cada adyacencia implica puntuación mayor o igual. Una inversión exige mayor estricta y se rechaza si hay un camino inverso entre las huellas, incluso por otras normas. El recorrido iterativo acumula los predecesores una vez por norma, sin comparar ordinales de normas distintas.
- La elegibilidad se coteja solo entre versiones presentes de la misma norma a la fecha común. Una versión ausente puede entrar por número como inelegible. Se mantiene la comprobación externa de copia y deduplicación del oro. No hubo ensayos, consultas a proveedores, uso de credenciales ni gasto. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición.
- Conciliación contra HEAD al terminar, dos altas y ningún otro cambio versionado. El índice conserva QB y el árbol de trabajo contiene QC. Para integrar hay que recoger los dos archivos completos contra HEAD. SHA-256 de la fuente de 306 líneas `1593b2e60f6ca708d70acecdf9375fb181c7464856e6457dae628587586a1598` y de las pruebas de 656 líneas `45d2c80e41a6cb1fd4485bcca59b5ffd01c0b3f7aa0c6624655379e60f986dd1`. Informes y salidas temporales en `tmp_codex/salidas/`.

## Órdenes ejecutadas

Cada shell empezó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. Sin modificar variables del gestor de cola. Postgres temporal solo por el verificador. Se guardó la salida de cada ejecución con el nombre de la tanda y extensión .txt. Tiempos de pared incluida la cola.

| Tanda | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| rojo | 1 | 4 s | 21 fallos, 239 pasan. QB no lanzó el error esperado |
| rojo2 | 1 | 23 s | 23 fallos, 239 pasan. Incluye las dos divergencias fuera de selección y sin oro |
| verde | 0 | 63 s | 262 de 262, tres archivos |
| verificar | 0 | 108 s | Tipos y lint correctos, 94 archivos, 3741 pasan y 4 omitidas. Dos clones ajenos al encargo |
| mutar | 124 | 280 s | 198 de 444 procesados, informe parcial descartado |
| tramo1 | 0 | 213 s | 178 registros, 131 muertes, 45 errores de compilación, 1 error de ejecución y 1 superviviente |
| tramo2 | 0 | 162 s | 99 registros, 64 muertes, 29 errores de compilación, 3 agotados y 3 supervivientes |
| tramo3 | 0 | 256 s | 167 registros, 111 muertes y 56 errores de compilación |
| inventario | 0 | 115 s | 444 de 444 coinciden con la instrumentación completa independiente |

Órdenes por separado. El focal se ejecutó en rojo, rojo2 y verde. La guarda de entorno pasó con rc 0 antes de cada tanda.

```sh
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/cribado-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:1-127
cp reports/mutation/mutation.json tmp_codex/salidas/tramo1.json
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:127-217
cp reports/mutation/mutation.json tmp_codex/salidas/tramo2.json
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:217-306
cp reports/mutation/mutation.json tmp_codex/salidas/tramo3.json
timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module - "$I" "$F" "$O/tramo1.json" "$O/tramo2.json" "$O/tramo3.json"
git diff --check
git diff --cached --check
git diff --check HEAD
```

- rc 0 en las tres copias de informes y los tres controles de diff. Cada tramo ejecutó las mismas 134 pruebas focales. Los límites compartidos 127 y 217 son líneas vacías.
- El cotejo por entrada estándar de Node cargó Instrumenter del Stryker local en I, con F la única fuente y O el directorio de salidas. Comprobó una sola ruta y contenido idéntico en cada JSON. Ordenó las tuplas JSON de línea y columna inicial y final en base 1, operador y reemplazo, y comparó las listas completas con multiplicidad. Las 444 claves fueron distintas. SHA-256 de las tuplas separadas por salto de línea `0d1d634b8bb461d6f5bd6a0325f4f22c784bcb529874965744fe7be41d99b432`.
- Mutación neta **306 / (306 + 4 + 3) = 97,76 %**. Los tres agotados cuentan solo en el denominador. Se excluyen 130 CompileError y un RuntimeError al mutar el algoritmo hash de la línea 25. Incluso incluyendo ese error en el denominador serían 306/314, 97,45 %. Sobreviven las condiciones de las líneas 95 y 164 y dos cambios de < a <= en 142 y 188. Los ordinales no pueden repetirse. El rechazo de texto vacío al puntuar queda también cubierto por un empate en el doble invertido, por lo que esa prueba no aísla el mutante de 164.
- Inspección y edición, rc 0 salvo donde se indica. Se usaron ctx_resume y ctx_execute, pwd, mkdir -p tmp_codex/salidas, git status --short, git log -1, git rev-parse --short HEAD, git ls-files -s, git apply --reverse --check sobre codex.diff, git diff --stat y --numstat y --name-status, git hash-object, shasum -a 256, wc, ls, command -v, node -v, date, find, dirname, grep, awk, sed, head, tail, cut, sort, uniq, tr, cat, tee, Python y Node por entrada estándar y node -e para lectura, cambios y análisis. pjm search "0180" desde el principal sin coincidencias. La consulta de nombres de variables env | grep de N8N_PESADO_ devolvió 1 al no haber coincidencias. Se mantuvo la cola predeterminada. Se retiró de inmediato la copia .bak temporal de sed de la prueba con rm, rc 0. Escritura del recibo con cat, rc 0. Sin commit ni cambios de rama.

Siguiente paso: auditar en coordinación la entrega acumulada contra HEAD y los tres informes de mutación antes de integrar.
