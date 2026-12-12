# T61 · Búsqueda local de normas

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones. La ficha `encargo-codex` reserva el lanzamiento al coordinador.
- `superpowers:test-driven-development` para revisar los rojos conservados y ampliar la prueba de regresión.
- `superpowers:systematic-debugging` para aislar el fallo del catálogo al ejecutar dos archivos en paralelo.
- `superpowers:verification-before-completion` para contrastar salidas, alcance y estado de Postgres.

## Bloqueado

Queda una salvedad de aceptación. No puedo certificar que la base del proyecto entera quedara idéntica durante el intervalo. El inventario global final contiene cuatro esquemas de prueba adicionales, con nueve tablas cada uno, sin objetos de la 004. No se conoce su autor y no los borré. Las comprobaciones específicas de T61 y todas las órdenes finales pasan.

En `chat.public` coinciden tablas y columnas antes y después. Siguen solo 001–003 en schema_migrations, sin unaccent, boe_trozos, boe_trozos_marca ni titulo_tsv. No hay esquemas t61_ ni base t61_tmp. En la base del proyecto solo se consultó el catálogo y se leyeron las tres tablas de la copia para pg_dump. No se tocó el gasto de la base del proyecto. No se enviaron peticiones al BOE ni a Anthropic.

## Cambiado

- `db/migrations/004_busqueda_local.sql` fija unaccent en public, define es_unaccent y boe_vector inmutable, crea los dos vectores almacenados, sus GIN, los trozos y su marca única.
- `package.json` añade únicamente el script indice:cargar.
- `src/indice/cargar.ts` usa la fecha de Madrid y un cursor ordenado de 512 bloques por tanda. La sustitución y la marca comparten una transacción REPEATABLE READ.
- `src/sources/boe/local.ts` exige el título y todas las frases, filtra copias parciales, aplica rankNormas antes del límite y obtiene la copia con los esquemas del repositorio.
- `src/server/deps.ts` mantiene la firma pública, retira caché y TTL y configura PG_POOL_MAX entero positivo con 20 por defecto.
- `tests/indice/copia.ts` prepara y retira un esquema t61_ aleatorio por test con 001–004 y los fixtures de la LAU.
- `tests/indice/cargar.db.test.ts` comprueba la extensión, los GIN, los trozos, la repetición de la CLI y la reversión de datos y marca ante un fallo después del borrado.
- `tests/sources/local.db.test.ts` cubre el chat con proveedor falso, la búsqueda, los límites de frase, las lecturas, la abstención y el espía de red.
- `tests/server/deps.test.ts` reemplaza las pruebas de TTL por pruebas del cableado y la configuración.
- `tmp_codex/RESULTADO.md` recoge las comprobaciones y la medición.

## Encontrado

- Revisé el trabajo recuperado, incluidos los cambios ya preparados en Git. No modifiqué el índice de Git. Los archivos nuevos o cambios posteriores a la reanudación deben incluirse en la auditoría junto con lo que ya estaba preparado.
- Los registros previos en `tmp_codex/salidas/` conservan un primer fallo por fixture inválido (rojo.txt), el rojo correcto de una llamada interceptada a www.boe.es con términos nuevos (rojo2.txt), el fallo de importación antes de implementar el conector (rojo3.txt) y la CLI que no rechazaba la falta de conexión (rojoCli.txt). El primer Stryker guardado daba 74 % en deps y 85,71 % en local. Son antecedentes de la ejecución interrumpida.
- La configuración usa el diccionario `public.unaccent` antes de spanish_stem tanto para documentos como para consultas. La función SQL con RETURN resuelve la configuración del esquema al definirse. El bloqueo de migraciones existente serializa la instalación concurrente. La extensión queda fuera de los esquemas de prueba.
- Las frases usan la semántica de phraseto_tsquery en español, con raíces y palabras vacías. Cada frase ha de caber en un trozo. Frases distintas pueden encontrarse en trozos distintos. No hay unión de resultados parciales. La consulta vacía devuelve [] con marca válida.
- El fallo intermitente `could not open relation with OID 6244032` procedía de la aserción sobre pg_indexes. EXPLAIN mostró pg_get_indexdef antes de filtrar el esquema (plan_indices.txt). La prueba ahora consulta pg_class y pg_am sin abrir índices de otros esquemas.
- Se usó exclusivamente el servicio n8njuridico-db-1 de 127.0.0.1:5433. El modo GITHUB_ACTIONS=true de herramientas/lib/postgres.mjs conserva DATABASE_URL de t61_tmp. En modo local el verificador la sustituiría por la de .env.example y otras pruebas migrarían public en la base del proyecto.
- El primer banco mostró una consulta lenta con «seguridad social» e «incapacidad temporal». EXPLAIN ANALYZE midió 297 recorridos del GIN de trozos, uno por cada título candidato, y 2.254,673 ms para 93 normas (lenta.txt). La versión con ANY y un array de identificadores distintos hace un recorrido por frase y obtuvo las mismas 93 normas en 25,751 ms (array.txt). Los identificadores y su orden coinciden en las 1.020 búsquedas del banco antes y después del cambio, contrastados sin las duraciones.
- En la reanudación, Stryker dejó vivos cambios en el esquema Zod evaluado al importar el módulo, incluso con pruebas que exigían los mensajes literales y PG_POOL_MAX de 50. Se construye ahora al leer la configuración. La cláusula de la marca se define al construir el conector. No se excluyeron mutantes ni se redujo el umbral.

- El cambio concurrente del inventario se concentra en `chat_cd77288bcdad4992a9ff79d66eb03fa2`, `chat_eeabfcb1b1734a74b684e0af5bbb8a66`, `t20_eval_1a62c9f593baf223f2bb` y `t20_eval_f3f55aade060a057922f`. Los nombres coinciden con patrones de tests de conversaciones y evaluación. Había otra verificación en curso en la cola compartida. Esto no demuestra qué proceso los creó. Las pruebas de esta entrega apuntaron a t61_tmp.

### Medición en t61_tmp

Postgres 17.12 en n8njuridico-db-1, Colima con 14 CPU y 8 GB de RAM (nproc 14, MemTotal 8.111.468 kB). Misma máquina con otros trabajos en curso. Los tiempos son de pared, sin descontar su contención.

- Se copiaron 12.504 fichas completas, 578.791 bloques y una marca (2026-12-12 12:48:38.902 UTC). Se generaron 528.303 trozos de 12.436 normas con un máximo de 8.000 bytes. La marca coincide exactamente con la de la copia. Las fichas completas sin trozo siguen siendo localizables por título.
- La carga ordinaria con ambos GIN ya creados y las tablas de destino vacías tardó **224,80 s**. Dio la misma marca, el mismo total y la misma huella de control que la carga por separado (MD5 de los SHA-256 concatenados por id con orden C, `7cb7b315489d62055e4a2136dd66aec1`). El GIN de trozos ocupó 181 MB al mantenerlo durante la inserción.
- Para separar tiempos se retiraron únicamente los dos GIN de la base temporal vacía. La carga con generación de tsv y clave primaria tardó 180,56 s. Al reaplicar 004 con datos, el GIN de trozos se creó en 52.511,838 ms (140 MB) y el de títulos en 207,864 ms (1.520 kB). Al repetir 004 los dos CREATE INDEX IF NOT EXISTS tardaron 0,508 y 0,193 ms.
- Latencia del método search con límite 3, 50 conexiones previamente abiertas y una pasada de calentamiento. Se cronometró cada promesa con performance.now(). En serie se lanzó cada caso una vez. Con concurrencia 50 se ejecutaron 20 tandas de 50, rotando el primer caso, con 50 observaciones por caso. Mediana de los dos valores centrales y p95 por rango superior. Hubo cero resultados vacíos en ambas series.

| Construcción de los GIN | Simultáneas | Observaciones | Mediana | p95 | Máximo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Durante la carga ordinaria | 1 | 20 | **2,87 ms** | **29,43 ms** | 44,17 ms |
| Durante la carga ordinaria | 50 | 1.000 | **20,75 ms** | **44,62 ms** | 88,88 ms |
| Después de cargar | 1 | 20 | 3,39 ms | 22,99 ms | 159,63 ms |
| Después de cargar | 50 | 1.000 | 23,39 ms | 47,82 ms | 120,99 ms |

Consultas en orden de banco_con_gin.txt y banco_final.txt. Cada título se divide por espacios. Entre comillas va la frase adicional.

1. arrendamientos urbanos
2. arrendamientos urbanos «arrendatario podrá desistir del contrato»
3. estatuto trabajadores
4. estatuto trabajadores «despido improcedente»
5. código civil
6. código penal «pena de prisión»
7. enjuiciamiento civil
8. enjuiciamiento criminal «prisión provisional»
9. propiedad horizontal
10. propiedad intelectual
11. protección datos personales
12. procedimiento administrativo común
13. seguridad social «incapacidad temporal»
14. contratos sector público
15. general tributaria
16. prevención riesgos laborales
17. registro civil
18. hipotecaria «registro de la propiedad»
19. «interés superior del menor»
20. «derecho a la tutela judicial efectiva»

## Órdenes ejecutadas

Salidas completas de comprobación en `tmp_codex/salidas/`. Se exportó TMPDIR="$PWD/tmp_codex" y N8N_LIVE=0. DATABASE_URL se obtuvo del entorno local del repo principal validando 127.0.0.1:5433 y sustituyendo únicamente la base por t61_tmp. En las órdenes de Docker se usaron psql -X -v ON_ERROR_STOP=1 -U chat y la base indicada. Los límites de ejecución incluyen la espera en la cola.

| Orden o grupo de inspecciones | rc | Salida resumida |
| --- | ---: | --- |
| git status --short, git diff HEAD, git diff --check HEAD, lectura de AGENTS.md, docs/README.md, guía local de Next, skills, fuentes y registros | 0 | Cambios recuperados revisados. Sin errores de espacios. |
| pjm brief, pjm search "búsqueda local", pjm precheck src/server/deps.ts desde el principal | 0 cada una | Sin coincidencias de búsqueda. Aviso de 8 cambios en deps en 30 días. |
| Inspecciones exploratorias con ls, glob, which y grep | 1 en rutas o patrones ausentes | El worktree carece de .env.local. La guía está en node_modules/next/dist/docs/app/guides/environment-variables.md. |
| ps -p 9893 -o pid,etime,comm | 1 | Operación no permitida. El estado se consultó con node herramientas/pesado.mjs estado (0). |
| docker ps, docker port n8njuridico-db-1, nproc, head -1 /proc/meminfo y consultas de catálogo | 0 | Servicio y recursos comprobados. Estado inicial en antes.txt. |
| CREATE DATABASE t61_tmp | 0 | Base nueva en el mismo contenedor. |
| pnpm exec tsx src/cache/migrate.ts | 0 | 001–004 y registro de migraciones en t61_tmp. |
| psql -d t61_tmp -f - < db/migrations/004_busqueda_local.sql, dos veces | 0, 0 | migrar1.txt y migrar2.txt. Objetos existentes omitidos. |
| pg_dump -U chat -a -t source_docs -t source_blocks -t boe_copy_checkpoint chat \| psql -U chat -d t61_tmp | 0 | COPY 1, COPY 578791, COPY 12504. Recuentos comprobados en destino. |
| timeout -k 3 287 pnpm indice:cargar | 124 | Primera tanda con GIN interrumpida por el tope. PostgreSQL dejó 0 trozos visibles tras revertir. |
| TRUNCATE boe_trozos y DROP INDEX boe_trozos_tsv_gin, source_docs_titulo_gin en t61_tmp | 0 | Preparación de la medición por separado. |
| timeout -k 3 285 pnpm indice:cargar | 0 | Trozos cargados: 528303. Tiempo 3:00,56 en carga_sin_gin.txt. |
| psql -d t61_tmp -c '\timing' -f - < db/migrations/004_busqueda_local.sql, dos veces y ANALYZE de ambas tablas | 0 cada una | Creación y repetición documentadas en indices1.txt e indices2.txt. |
| EXPLAIN y EXPLAIN ANALYZE sobre el catálogo y las variantes de búsqueda | 0 | plan_indices.txt, plan.txt, lenta.txt, distinta.txt y array.txt. |
| node --import tsx --input-type=module con el banco de 20 consultas, antes y después, y diff de identificadores | 0, 0, 0 | banco.txt, banco_final.txt y comparacion.txt. |
| pnpm exec vitest run --maxWorkers=2 tests/sources/local.db.test.ts tests/indice/cargar.db.test.ts tests/server/deps.test.ts | 0 | 37/37 en 3 archivos. Repetición final en paralelo_cierre.txt. |
| Misma orden con GIT_DIR=/nonexistent | 0, 1, 0, 0, 0, 0 | Una carrera del catálogo en sin_git2.txt. Corregida y verificada tres veces seguidas y tras optimizar la búsqueda. |
| pnpm typecheck | 0 | tsc --noEmit, sin diagnósticos. typecierre.txt. |
| pnpm lint | 0 | eslint --max-warnings 0, sin avisos. lintcierre.txt. |
| pnpm mutar focal en deps y GITHUB_ACTIONS=true pnpm verificar --sin-mutantes en la cola compartida | 124 cada una | Se agotó el límite en espera, antes de arrancar las pruebas. Se usó después la cola aislada documentada con N8N_PESADO_DIR="$TMPDIR/pesado", conservando el control de recursos. |
| GITHUB_ACTIONS=true pnpm verificar --sin-mutantes | 0 | 49 archivos, 1.005 pruebas aprobadas, 49,85 s de Vitest. Cobertura global de líneas 99,95 %. jscpd señaló 7 líneas comunes al arranque de las CLI de migrate y cargar (0,11 %). ver2.txt. |
| pnpm mutar --mutate src/server/deps.ts,src/sources/boe/local.ts --testFiles tests/server/deps.test.ts,tests/sources/local.db.test.ts --tempDirName tmp_codex/stryker-stry2 --reporters clear-text | 1 | deps 76 %, local 96,43 %, global 83,33 %. stry2.txt. |
| pnpm mutar --mutate src/indice/cargar.ts --testFiles tests/indice/cargar.db.test.ts --tempDirName tmp_codex/stryker-stry3 --reporters clear-text | 0 | cargar 90,91 %. 27 muertos, 3 por tiempo, 3 supervivientes, 0 sin cobertura, 3 errores. stry3.txt. |
| pnpm mutar --mutate src/server/deps.ts,src/sources/boe/local.ts --testFiles tests/server/deps.test.ts,tests/sources/local.db.test.ts --tempDirName tmp_codex/stryker-stry4 --reporters clear-text | 0 | deps 98 % (49 muertos, 1 superviviente, 29 errores), local 100 % (28 muertos, 28 errores). Global 98,72 %, umbral 85 %. stry4.txt. |
| TRUNCATE boe_trozos,boe_trozos_marca en t61_tmp y timeout -k 3 287 pnpm indice:cargar | 0, 0 | Trozos cargados: 528303. Tiempo 3:44,80 con GIN. carga_con_gin.txt. |
| SELECT de recuentos, marca y huellas, repetición del banco con node --import tsx --input-type=module y diff de ids | 0 cada una | huella1.txt, huella2.txt, banco_con_gin.txt. comparacion2.txt vacío. |
| DROP DATABASE t61_tmp, CREATE DATABASE t61_tmp y consulta de extensiones | 0 cada una | Base vacía para reproducir CI, con plpgsql únicamente. |
| GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=2 tests/indice/cargar.db.test.ts tests/sources/local.db.test.ts | 0 | 2 archivos y 6 pruebas aprobadas en 1,72 s. Tras borrar los esquemas quedó unaccent en public, 0 esquemas t61_ y 0 tablas en public. paralelo_vacia.txt. |
| GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=2 | 0 | 49 archivos y 1.005 pruebas aprobadas en 15,79 s. suite_sin_git.txt. |
| DROP DATABASE t61_tmp y consultas de catálogos | 0 cada una | Sin base temporal, sin 004 y sin objetos T61 en el proyecto. |
| diff de antes.txt y despues.txt completos, diff de public y diff de despues.txt y cierre.txt | 1, 0, 0 | Cuatro esquemas adicionales fuera de public. Inventario estable al repetir. diferencias.txt, esquemas.txt y difpublic.txt. |
| git diff --cached --check, git diff --check HEAD y git status --short | 0 cada una | Nueve rutas del encargo además del recibo ignorado. Sin commit ni cambios de rama. |

Siguiente paso: el coordinador debe contrastar los cuatro esquemas ajenos al alcance, auditar todos los cambios del worktree y, tras aprobarlos, aplicar 004 y ejecutar pnpm indice:cargar antes de activar el conector. Repetir la carga tras cada sincronización.
