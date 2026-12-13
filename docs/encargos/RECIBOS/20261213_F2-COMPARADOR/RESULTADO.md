# F2-COMPARADOR · 14 de diciembre de 2026

Trabajo en `n8nJuridico-wt-comparador` sobre `0ad5ca65a740a6488dae9e4de3861f7d2ca6ceb8`, descendiente de `b92a01e`. Sin commit ni cambios en el índice de Git.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones aplicables. Se consultó la cabecera de `encargo-codex`, reservada a coordinación.
- `superpowers:test-driven-development` para los rechazos, el caso LAU y las funciones puras. Segundo ciclo para la validación de enlaces en la respuesta.
- `superpowers:systematic-debugging` para distinguir el almacén offline incompleto, la espera por CPU de la cola y la complejidad de la lectura.
- `superpowers:verification-before-completion` para revisar los resultados de Vitest, la cobertura por fuente, Stryker y la limpieza de Postgres.

## Bloqueado

Sin bloqueos de implementación. El patrón `txt.php?id=` no se ha comprobado en línea para 2013 ni 2019. Las URL se cotejaron como cadenas contra el patrón documentado. La verificación en línea corresponde a coordinación.

## Cambiado

- `src/comprobador/comparador.ts` exporta los dos esquemas y tipos, la consulta sobre una sola lectura local y las tres funciones puras de fechas y enlaces.
- `tests/comprobador/comparador.db.test.ts` contrasta el XML completo y ejercita las consultas, estados, marcas, empates, enlaces y errores en esquemas temporales.
- `tests/comprobador/comparador.test.ts` prueba contratos estrictos, calendario, etiquetas, límites, codificación, ambigüedad y fin exclusivo sin Postgres.
- `tmp_codex/RESULTADO.md` recoge evidencias y límites del encargo.

## Encontrado

El artículo 9 de `BOE-A-1994-26003` tiene nueve versiones en `tests/fixtures/boe/lau-texto.xml`. La revisión de fuente `20261113T084105Z` procede de la ficha. No indica la hora de sincronización.

| Consulta | Disposición | Publicación | Desde | Hasta exclusivo | Longitud JS |
|---|---|---|---|---|---:|
| 2015-01-01 | BOE-A-2013-5941 | 2013-06-05 | 2013-06-06 | 2018-12-19 | 3273 |
| 2024-01-01 | BOE-A-2019-3108 | 2019-03-05 | 2019-03-06 | 2026-10-01 | 3292 |

Las marcas permiten reconstruir cada literal completo al omitir las adiciones o las supresiones, respectivamente. Ambos lados son históricos en esta copia. La fecha privada original permanece en `original.fecha`. La ruta fijada usa la fecha de vigencia y la disposición. Los enlaces a la última disponible se prueban también con versiones desordenadas, futuras y empatadas.

- `vigenteHasta` toma la siguiente fecha de vigencia estrictamente posterior y la acota por la derogación conocida. `src/indice/trozos.ts:169-173` toma la versión siguiente por posición, que puede empatar. El índice sigue intacto.
- Se consideran vacías las marcas de copia compuestas solo de espacios. Los textos aplicables mantienen incluso los blancos iniciales y finales. Los fragmentos de diferencia pueden ser blancos significativos.
- El esquema contrasta los enlaces presentes con los datos públicos del lado. La unicidad y la condición de última disponible se determinan en la copia. Una revisión solicitada distinta impide reutilizar la copia.
- La consulta se valida antes de leer. El producto solo lee mediante `getCopiaNorma`. Los cambios de datos y la simulación de una clave duplicada se limitan a esquemas desechables de pruebas. Los fallos técnicos salen sin texto ni causa interna.
- Alcance limitado al núcleo. La interfaz de normas, la conexión P1-CONTRATOS, la batería ciega y la medición comercial de F2 quedan fuera. Este cotejo del fixture local no dictamina la aplicación de la LAU a un caso. No se consultaron servicios externos ni se llamó a Anthropic.

## Órdenes ejecutadas

Se usaron `TMPDIR="$PWD/tmp_codex"`, `TSX_DISABLE_CACHE=1` y la cola en `$TMPDIR/pesado`. Los registros citados están en `tmp_codex/salidas/`. Las comprobaciones con BD usaron `entornoPostgres` de `herramientas/lib/postgres.mjs`, sin modo GitHub, con Docker en `127.0.0.1:5433` y `N8N_LIVE=0`. El propio verificador crea su base. Para Vitest y Stryker se lanzó la orden en el entorno temporal desde Node y se dejó salir al proceso para ejecutar el borrado.

| Orden o tanda | rc | Evidencia |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse HEAD`, `git log -1 --oneline`, `git merge-base --is-ancestor b92a01e HEAD` | 0 | Worktree inicialmente limpio. |
| `mkdir -p tmp_codex/salidas`, `rg`, `sed`, `head`, `tail`, `grep`, `wc` sobre reglas, skills, documentación, contratos y herramientas | 0 | Plan 5, empresa, D5/D7/D33/D34, spec, BOE, trampas, guías locales Next, código y configuración. |
| `pjm brief`, `pjm search "comparador"`, `pjm precheck src/comprobador/comparador.ts` en el principal | 0 cada una | Sin coincidencias ni avisos para el archivo. Primer bucle con argumentos agrupados incorrectamente dio 2 en búsqueda y 1 en redirección de precheck. Se repitieron por separado. |
| `node -v`, `pnpm -v`, `pnpm store path`, `docker ps` | 0 | Node 24.22.2, pnpm 12.8.1 y contenedor db publicado en 5433. |
| `ls node_modules/next/dist/docs`, `timeout 180 pnpm install --offline --frozen-lockfile` | 1 cada una | Sin instalación inicial. Faltaba @commitlint/to-lines en el almacén offline. |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` y `timeout 130 rsync -a --exclude .cache --exclude '.vite*' ../n8nJuridico/node_modules/ node_modules/` | 0 cada una | Lock idéntico. Dependencias locales copiadas al worktree sin tocar manifiestos ni descargar paquetes. |
| `node --import tsx -e …` con parseMetadata y parseFullText | 0 | Identificación de las nueve versiones del XML y sus longitudes. |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/comparador.db.test.ts tests/comprobador/comparador.test.ts` | 1, 1, 0 | rojo1 sin módulo, rojo2 con 10 fallos funcionales y 2 controles verdes, verde1 con 12 de 12. |
| `node herramientas/pesado.mjs estado` | 0 | Espera por CPU antes de la admisión. `ps -p 34807 -o etime,comm` denegado con rc 1. La cola avanzó por sí sola. |
| `pnpm typecheck` y `pnpm exec eslint src/comprobador/comparador.ts tests/comprobador/comparador*.ts` | 0 y 1 | Complejidad 11 en leer. Se separó la selección de bloque único. |
| Misma orden de los dos ficheros de Vitest | 1 | rojo3 con 1 fallo y 14 pases. Se aceptaba un enlace ajeno. |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/comparador.db.test.ts tests/comprobador/comparador.test.ts tests/comprobador/marcas.test.ts tests/indice/proveedor.db.test.ts` | 0 | focal.txt con 4 archivos y 38 de 38 pruebas, incluidas las de Postgres. |
| `pnpm verificar --sin-mutantes` | 0 | verificar.txt con tipos, lint, 79 archivos, 1668 pases y 4 omisiones. Duplicación global del 0,13 %. |
| Lectura de `coverage/coverage-final.json` con Node y de `coverage/clover.xml` con grep | 0 | Comparador con 73/73 sentencias V8, 59/59 ramas y 17/17 funciones. |
| `pnpm mutar --mutate src/comprobador/comparador.ts` inicial | 0 | mutar1.txt con 93,71 %. El mutante que tomaba siempre la primera fecha y el que omitía limpiar la revisión revelaron dos huecos de prueba. |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/comparador.db.test.ts tests/comprobador/comparador.test.ts tests/comprobador/marcas.test.ts tests/indice/proveedor.db.test.ts` tras reforzar ambos casos | 0 | 38 de 38. La ganadora futura queda en medio de la lista y una revisión de espacios se trata como dato defectuoso incluso con marca solicitada distinta. |
| `pnpm verificar --sin-mutantes` repetido | 0 | 1668 pases, 4 omisiones, misma cobertura del comparador. |
| `pnpm mutar --mutate src/comprobador/comparador.ts` final | 0 | mutar.txt con una sola fuente, 95,10 % frente al 85 % exigido en 4 min 18 s. |
| Lectura de `reports/mutation/mutation.json` con Node | 0 | 247 mutantes, 136 muertos, 7 supervivientes, 101 errores de compilación y 3 de ejecución. Sin tiempos agotados ni mutantes sin cobertura. |
| `node --input-type=module -e …` con pg y `SELECT datname FROM pg_database WHERE datname = ANY($1::text[])` en postgres del contenedor | 0 | `limpieza-final.txt` recoge los 10 nombres distintos de las tandas. Restantes 0. No se tocó la base del proyecto. |
| `git diff --check`, `git status --short`, `git ls-files --others --exclude-standard` | 0 | Tres altas sin preparar. El recibo está ignorado. La revisión de espacios con `rg -n ' +$'` dio 1, sin coincidencias. |

De los siete supervivientes, dos permiten reasignar una fecha idéntica en empates. Los otros cinco afectan a comprobaciones de identidad que el repositorio ya restringe al validar la fuente y construir los bloques con la norma solicitada. No se sustituyó el repositorio por un doble para forzar esos valores.

Siguiente paso: coordinación debe auditar el contrato del núcleo, comprobar en línea los enlaces oficiales de 2013 y 2019 y decidir su conexión a la interfaz de normas existente mediante P1-CONTRATOS.
