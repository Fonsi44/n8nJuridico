# F2-CATALOGO · Herramienta de catálogo estatal del BOE

Base `584f682`. Trabajo local con la instalación del worktree, sin commit ni operaciones de integración. Corte inicial acordado del 14 de diciembre de 2026.

## Skills usadas

- Superpowers `using-superpowers` para elegir las prácticas del encargo.
- Superpowers `test-driven-development` y su guía de pruebas para escribir primero la frontera, el recuento en Postgres y la CLI.
- Superpowers `systematic-debugging` para aislar fallos de los juegos sintéticos, la gramática, el tipado y la verificación.
- Superpowers `verification-before-completion` para cotejar órdenes, códigos de salida, cobertura e informes contra la fuente.
- `cierre-de-sesion` en la modalidad de ejecutor con este recibo. `encargo-codex` e `integrar-encargo` corresponden al coordinador.

## Bloqueado

El catálogo editorial queda pendiente de coordinación y revisión del propietario. El alcance del ejecutor excluye consultar la base de trabajo, generar un catálogo de producción, modificar el script compartido o medir una batería. No hay revisión ni acreditación jurídica automáticas.

## Cambiado

- `src/comprobador/catalogo.ts` contiene la gramática compartida, los esquemas estrictos, la incorporación de propuestas y la resolución por forma completa.
- `src/comprobador/contar-citas.ts` recorre una única instantánea de lectura, deriva la señal de ordenación y calcula su huella.
- `src/comprobador/catalogo-cli.ts` separa recuento con conexión explícita y generación sin BD, con publicación al terminar.
- `tests/comprobador/catalogo.test.ts` genera listas en los cuatro tamaños frontera, altera por separado los contratos y prueba colisiones y abstención.
- `tests/comprobador/contar-citas.db.test.ts` aísla los datos en un esquema de prueba y contrasta versiones, empates, exclusiones, huella y tamaños sintéticos.
- `tests/comprobador/catalogo-cli.test.ts` contrasta el hijo real y la función importada con archivos desechables y con una ficha de control.
- `tmp_codex/RESULTADO.md` reúne evidencias y pasos para reproducir el resultado.

## Encontrado

### Decisiones y procedencia

- En projectmem ya aparece `evt_0e53213e55994443b040` al buscar F2-CATALOGO. Destaca el destino antes del esquema, la excepción de la CI, las claves ajenas y la posición de GIT_DIR. Las otras dos búsquedas no dieron coincidencias.
- La política v1 considera fichas BOE con marcas no nulas iguales. La fecha del corte selecciona mediante `versionEnFecha` una sola versión por bloque de copia íntegra. La marca de copia identifica su revisión. Un bloque sin versión elegida suma en `sinRedaccion`. El id del modificador interviene en la selección de la versión y en la huella, nunca identifica por sí mismo el texto citado.
- Se cuentan apariciones completas de formas oficiales en el texto de bloques de todos los ámbitos. Sin destino estatal incrementan `sinDestino`, con varios estatales incrementan `ambiguas`. Una sola estatal puede recibir frecuencia aunque haya homónimos externos. Es una señal de ordenación. Cada frecuencia puede incluir apariciones que aludan a otra norma.
- Se reservan las cuatro obligatorias, se completan hasta 200 con frecuencia positiva y se ordena el conjunto por frecuencia descendente e id binario ascendente. Menos de 100 o una obligatoria ausente o contradictoria invalidan el resultado.
- La consulta agrupa todos los ids de la misma clave. Si solo hay uno y la clave es la designación numérica desnuda con homónimos externos, se abstiene. Con varios devuelve la ambigüedad incluso si existe ese riesgo. Ejemplos sintéticos usados en pruebas son `LEY 1/ 2000`, `Real Decre-\nto-ley 1/2000`, LEC y la fecha correcta de la LEC, 7 de enero, frente al 8 de enero.
- Las pruebas de BD comprueban la conexión antes de crear el esquema y el destino efectivo tras el montaje. El contador aísla la siembra limpiando solo las tablas del esquema aleatorio de la fixture. La CLI conserva la LAU y añade una marca exclusiva del esquema. La excepción de GitHub se limita al servicio declarado en los flujos. No se simuló la CI.

### Reproducción de la huella

SHA-256 de la concatenación de registros. Cada registro es una matriz serializada por JSON.stringify sin sangrado, UTF-8 y un LF. En orden se añaden

1. `["politica",1,fecha,"BOE fresco, una redacción por bloque, forma con destino estatal único"]`.
2. Por ficha fresca, en orden C de doc_id, `["ficha",normaId,ambito,rango,tituloOficial,marcaCopia]`.
3. Por bloque, en orden C de doc_id, posición numérica e id de bloque en orden C, `["bloque",doc_id,copy_position,block_id,copy_updated_at,version]`. La versión es `[idNorma,fechaPublicacion,fechaVigencia,text]` o `null`.

Los cuerpos se procesan y no se publican. El JSON aislado solo acredita estructura y coherencia local. Para contrastar la fuente, frecuencias, homónimos externos y exclusividad de los prefijos se repite el recuento en la misma copia y al mismo corte, cotejando íntegro el resultado, incluida la huella. La identidad editorial requiere conservar además las propuestas y la huella propia del fichero generado.

### Coordinación pendiente

Añadir en `package.json` el script `"comprobador:catalogo": "tsx src/comprobador/catalogo-cli.ts"`. Proveer DATABASE_URL por el mecanismo autorizado sin publicarla. Reservar rutas temporales libres para cada ejecución. Órdenes pendientes, sin ejecutar aquí

```sh
pnpm --silent comprobador:catalogo --fecha 2026-12-14 > tmp_codex/recuento.json
pnpm --silent comprobador:catalogo --recuento tmp_codex/recuento.json --propuestas tmp_codex/propuestas.json > tmp_codex/catalogo-candidato.json
```

Coordinar con Claude las propuestas editoriales para cada id, incluidas las formas largas literales o null del recuento. Comprobar ambos rc, repetir ambos pasos en rutas nuevas sobre la misma copia y fecha y cotejar bytes. Validar el candidato con `cargarCatalogo`, examinar homónimos, cobertura de los cuatro textos y correspondencia editorial. Conservar recuento y propuestas junto con sus huellas. Solo entonces copiar el candidato probado a un temporal del mismo directorio y renombrarlo atómicamente a `src/comprobador/catalogo.json`. Nunca redirigir directamente al destino. El propietario revisa la lista antes de la medición. El estado sigue siendo provisional.

### Pruebas y fallos reproducidos

- Los primeros rojos fallaron en la importación de los tres módulos ausentes. No llegaron a ejecutar aserciones. Tras implementarlos, corregí dos defectos del juego de prueba, un id que ya existía y una mutación accidental del catálogo original de la prueba. En los rojos posteriores sí fallaron aserciones funcionales.
- `Ley 1/2000 /2` aportaba una aparición y se podía introducir `LEC, de 8 de enero` por una variante. La prueba focal lo reprodujo con 2 fallos de 30. Se rechazan barras sucesivas con espacios, y en los campos editoriales se contrasta la forma completa cuando hay numeración con barra o fecha escrita.
- Encontré un segundo problema al revisar los prefijos largos. Dos títulos con la misma clave pero con un espacio duro en la fecha daban resultados distintos. La focal reprodujo 2 fallos de 34. Ahora se conserva literalmente el prefijo del título y se contrasta la clave normalizada antes de aceptar su unicidad.
- Las pruebas puras cierran el acceso al constructor de pg con una guarda que lanza ante cualquier intento, también durante mutación. La prueba con BD usa el Pool real, observa el cierre sin sustituir su comportamiento y exige igualdad por bytes entre el hijo y el recuento en su esquema.
- `verificar1` detectó la falta de NODE_ENV en el entorno mínimo del hijo y un spread sin tupla fija. `verificar2` detectó complejidad 12 y 11. Separé el contraste de fichas y simplifiqué la extracción del prefijo. `verificar3` dio 85,71 % de líneas en la CLI porque V8 no sumaba la publicación del hijo. Probé también la publicación en flujos locales y mantuve la ejecución del hijo. `verificar4` pasó antes de la última mejora.
- En `verificar5` Postgres devolvió `out of shared memory` en la prueba previa del proyecto `tests/cache/boe-copia.test.ts:85`, llamada desde `src/cache/repo.ts:211`. No atribuyo causa a la concurrencia sin una reproducción controlada. Sin tocar controles ni código entre ambas órdenes, `verificar6` pasó.

### Verificación de la entrega

- Focal con GIT_DIR pasado después de producto, 34/34 en 3 archivos, 1,75 s de Vitest en `focal5.txt`. Incluye los casos de Postgres del encargo, sin omisiones.
- `verificar7.txt` recoge 84 archivos, 1.738 pruebas pasadas y 4 omitidas en el conjunto global, 7,53 s de Vitest. TypeScript, lint, cobertura por archivo y duplicados a cero de salida. `verificar7-cobertura.json` conserva la cobertura. La suite y Stryker pasan por el filtrado de variables Git del verificador, por lo que la prueba de independencia de .git es la focal.
- V8 en orden de líneas, sentencias, funciones y ramas. Catálogo 81/81, 103/103, 29/29 y 66/66. Contador 66/66, 80/80, 11/11 y 26/26. CLI 29/30, 33/34, 8/8 y 24/25. El punto de entrada solo se ejecuta en el hijo real.

### Ensayo de tamaño

Una página sintética repite 40 veces una frase de prueba con Ley 1/2002 y Ley Orgánica 10/1995. En cada fila se cronometra la llamada completa al contador sobre una siembra fija y un bloque con las páginas, excluyendo la inserción. No son mediciones de precisión ni garantías generales de rendimiento.

| Páginas | Bytes UTF-8 del bloque | Tiempo en ms |
| ---: | ---: | ---: |
| 1 | 2.960 | 5,25 |
| 10 | 29.600 | 6,86 |
| 25 | 74.000 | 6,69 |
| 50 | 148.000 | 7,21 |
| 100 | 296.000 | 10,75 |

Una pasada de `muestra-final.txt`, con 34/34. Límite ensayado de cien páginas, 4.000 repeticiones de la frase y 8.000 apariciones en el bloque. La fluctuación de las muestras pequeñas desaconseja extrapolar.

### Mutación

Cada intento escribe su salida en `tmp_codex/salidas/<intento>.txt`. Antes de ejecutar la siguiente orden se copió cada JSON nuevo del informe de Stryker con el mismo nombre de intento y sufijo `.json`. Los cotejos contrastan ruta única, bytes de la fuente, líneas inclusivas, estados y ausencia de duplicados por archivo, inicio, fin, mutador y sustitución. La puntuación se calcula como eliminados divididos por eliminados más supervivientes más mutantes sin cobertura. Errores de compilación o ejecución y tiempos agotados se desglosan aparte.

- `catalogo-completa-1` quedó incompleto por el tope de 285 s, rc 124. Último avance 210/320, 7 esperas agotadas, sin JSON nuevo. La interrupción dejó una base temporal propia. Comprobé que no existía al inicio, que su marca coincidía con el segundo de inicio de la orden, que el PID ya no existía y que tenía cero conexiones. Eliminé exclusivamente esa temporal sin FORCE y el directorio desechable de Stryker del mismo intento.
- Para esos primeros bytes, `awk` dio 186 líneas. `catalogo-1-71-1`, `catalogo-72-114-1` y `catalogo-115-186-1` finalizaron con rc 0, respectivamente en 44, 28 y 29 s de Stryker. Los límites incluyen código de módulo y funciones completas. `catalogo-1-cotejo.txt` confirmó los 320 mutantes únicos, 227 eliminados, 15 supervivientes, uno sin cobertura, 71 errores de compilación, 6 de ejecución y cero agotados. Esos bytes cambiaron al resolver el caso de espacios duros. Los tramos quedan como evidencia histórica y se excluyen del cálculo de entrega.
- La fuente final de catálogo cupo completa en el segundo intento. El mutante sin cobertura afecta a la ruta predeterminada de `catalogo.json`, fichero reservado a coordinación. Se prueba la carga desde URL temporal. Tras esa ejecución se ampliaron pruebas de la CLI y el contador, sin cambios de fuente ni del archivo de pruebas de catálogo.
- En `contar-citas-completa-1`, 64 eliminados, 7 supervivientes y 3 agotados sobre 110 generados, con 36 errores de compilación. Se añadieron casos de id con prefijo o sufijo y de una ley que entra por frecuencia pese al desempate desfavorable por id. En `catalogo-cli-completa-1` quedaron 42 eliminados, 9 supervivientes, 2 sin cobertura y 25 errores de compilación, 79,25 % y rc 1. Para evitar falsos verdes por errores posteriores de lectura se probaron opciones repetidas con rutas válidas y el motivo de rechazo antes de la lectura. Se contrastaron ambos protocolos sobre la misma base efímera.

| Fuente final | Generados | Eliminados | Supervivientes | Sin cobertura | Error compilación | Error ejecución | Agotados | Puntuación sin agotados | Tiempo Stryker |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 328 | 237 | 13 | 1 | 71 | 6 | 0 | 237/251 = 94,42 % | 166 s |
| contar-citas.ts | 110 | 67 | 4 | 0 | 36 | 0 | 3 | 67/71 = 94,37 % | 45 s |
| catalogo-cli.ts | 78 | 49 | 2 | 2 | 25 | 0 | 0 | 49/53 = 92,45 % | 33 s |

Se han usado exclusivamente los tres informes `*-completa-2.json`. Los ficheros `*-final-cotejo.txt` contienen los controles sobre los bytes y los recuentos. Los tres mutantes del contador con tiempo agotado se repitieron con el mismo id, ubicación y sustitución en los dos intentos. El 56 altera el fin del cursor en línea 80. Los 110 y 113 retiran bloques de limpieza de las líneas 126 y 130. Se excluyen del porcentaje. Incluso manteniéndolos en el denominador como no eliminados, el resultado es 67/74 = 90,54 %. En `contar-citas-repeticion.txt` constan los 3 supervivientes eliminados al repetir y en `catalogo-cli-repeticion.txt` los 7 de la CLI. Las mutaciones del punto de entrada en el hijo quedan fuera de la instrumentación de Vitest del proceso principal. La salida del hijo se verifica por bytes y rc.

## Órdenes ejecutadas

Las verificaciones se lanzaron una por una con `TMPDIR="$PWD/tmp_codex"`, `TSX_DISABLE_CACHE=1` y límite externo `timeout -k 5s 285s`. El registro siguiente incluye rc, tiempo de pared con cola, nombre de la evidencia en `tmp_codex/salidas/` y orden. Las sondas de barra usan el mismo programa antes y después del cambio. Los fallos de los rojos se conservan.

```text
1 11s rojo-frontera node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts
1 28s rojo-cli env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo-cli.test.ts
1 2s puro1 env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts
0 2s puro2 env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts
0 42s db1 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts
0 8s focal1 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
2 31s verificar1 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1 0s barra-rojo GIT_DIR=/nonexistent node --import tsx --input-type=module -e '
import {designaciones} from "./src/comprobador/catalogo.ts";
import assert from "node:assert/strict";
assert.deepEqual([...designaciones("Ley 1/2000 /2")],[])'
1 115s verificar2 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1 110s focal-rojo2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts --reporter=verbose --silent=false
0 0s barra-verde GIT_DIR=/nonexistent node --import tsx --input-type=module -e '
import {designaciones} from "./src/comprobador/catalogo.ts";
import assert from "node:assert/strict";
assert.deepEqual([...designaciones("Ley 1/2000 /2")],[])'
0 9s focal2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
1 37s verificar3 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1 2s publicar-rojo env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo-cli.test.ts
0 5s focal3 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
0 18s verificar4 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
124 285s catalogo-completa-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo.ts
0 47s catalogo-1-71-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo.ts:1-71
0 31s catalogo-72-114-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo.ts:72-114
0 33s catalogo-115-186-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo.ts:115-186
1 4s rojo-espacios node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
0 4s focal4 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
1 76s verificar5 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 20s verificar6 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 169s catalogo-completa-2 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo.ts
0 44s contar-citas-completa-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/contar-citas.ts
1 28s catalogo-cli-completa-1 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo-cli.ts
0 6s focal5 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
0 4s muestra-final node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts --reporter=verbose --silent=false
0 35s verificar7 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 76s contar-citas-completa-2 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/contar-citas.ts
0 38s catalogo-cli-completa-2 GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/catalogo-cli.ts
0 3s sin-conexion env -u DATABASE_URL -u N8N_VERIFICAR GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/catalogo-cli.test.ts
```

La pasada adicional `sin-conexion` dio 24 pruebas puras correctas y una omisión esperada por falta expresa de BD. Ese caso del hijo con BD sí se ejecutó en la focal. Las cinco órdenes de aceptación terminaron con rc 0 en `focal5`, `verificar7`, `catalogo-completa-2`, `contar-citas-completa-2` y `catalogo-cli-completa-2`.

### Consultas y controles auxiliares

| Orden o grupo de lecturas equivalentes | rc y resultado |
| --- | --- |
| `pwd`, `mkdir -p tmp_codex/salidas`, `git rev-parse --short HEAD`, `git status --short`, `git diff --check` | 0. HEAD 584f682. Solo seis archivos nuevos sin seguimiento. El diff de git por sí solo no cubre archivos nuevos. |
| `rg`, `head`, `grep`, `sed`, `cat`, `wc` y `nl` sobre reglas, skills, documentación citada, código, pruebas, flujos y configuración | 0 al leer. Búsquedas sin coincidencia con rc 1, entre ellas la del id constitucional en las fixtures. Se usaron los datos del encargo, sin consultar la copia de trabajo. |
| `cd /Users/fonsi/Documents/n8nJuridico` y consultas `pjm search "F2-CATALOGO"`, `pjm search "source_blocks"`, `pjm search "catálogo de normas"` | 0 en las tres búsquedas. El brief procedía del gancho inicial. |
| `node -v`, `pnpm -v`, `node -p "require('vitest/package.json').version"` | 0. Node 24.22.2, pnpm 12.8.1 y Vitest 5.1.2. La localización conjunta de timeout y gtimeout dio 1 porque solo está el primero. |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db` | 0. Servicio local sano en el puerto 5433. |
| `node herramientas/pesado.mjs estado` | 0 en las consultas de la cola compartida. No se modificaron sus límites. |
| `node --import tsx --input-type=module` para sondas de fronteras, prefijos largos y espacios de 1.000 a 10.000 caracteres | 0 en las lecturas. El fallo de aserción inicial figura en barra-rojo. |
| `node --import tsx src/comprobador/catalogo-cli.ts --no-valida` y `env -u DATABASE_URL GIT_DIR=/nonexistent node_modules/.bin/tsx src/comprobador/catalogo-cli.ts --fecha 2026-12-14` | 1 esperado en ambas. Mensaje neutro. Cero bytes por stdout en el control sin conexión. |
| `node herramientas/saber.mjs lint` | 0, 25 páginas. Avisos previos de CLAUDE.md 40/40 y DECISIONES.md 30/30. |
| `awk 'END { print NR }' "$archivo"`, `shasum -a 256`, `shasum -a 256 -c tmp_codex/salidas/fuentes2.sha256`, copias de informes con `cp` | 0. 186, 134 y 66 líneas respectivamente. Las tres huellas de fuente concuerdan. |
| `node --input-type=module` para leer cobertura, agrupar estados, comparar mutantes, intervalos y bytes | 0 en los cotejos guardados. Un primer cotejo auxiliar dio 1 por el escape del salto de línea en la sonda. Se corrigió y repitió sin modificar informes. |
| Consulta administrativa `docker-compose … exec -T db psql -XAtq -U chat -d postgres` para listar solo nombres verif_* y conexiones | 0 antes, durante y después. El sistema denegó `ps -p 89129`, sin rc individual conservado. El control local de existencia por señal 0 devolvió ESRCH. |
| `DROP DATABASE verif_89129_17972320942312ae0fa47eb18ca2a` desde postgres para limpiar exclusivamente el intento interrumpido y eliminación de su sandbox propio con `node` | 0 en ambos. El directorio correspondía al segundo de arranque de Stryker. |
| `diff -u tmp_codex/salidas/antes.txt tmp_codex/salidas/despues.txt` | 0. Mismo inventario de verif_* que al inicio, incluida una base ajena que ya existía. No queda ninguna base de este encargo. |

Siguiente paso: coordinación audita la herramienta, añade el script compartido y genera la lista provisional sobre la copia pública al corte indicado para la revisión del propietario.
