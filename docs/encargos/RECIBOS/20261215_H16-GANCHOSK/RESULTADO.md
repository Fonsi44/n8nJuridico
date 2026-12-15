# H16-GANCHOSK · Pruebas de normas.mjs

## Skills usadas

- encargo-codex para identificar el flujo de D7, D22 y D24. El lanzamiento y la integración corresponden a coordinación.
- superpowers:test-driven-development para reproducir el positivo imposible del doble de H antes de sustituirlo.
- superpowers:verification-before-completion para contrastar el archivo final con las suites, el lint, el informe de mutación, las huellas y el estado de Git.

## Bloqueado

Pendiente la puerta general. El límite de 284 s terminó con código 124 sin JSON general. El último progreso marcó 2/1201. La focal supera el 85 % de eliminados reales.

## Cambiado

- `herramientas/lib/normas-cobertura.test.mjs` incorpora la suite de H corregida, 26 pruebas y 625 líneas nuevas. Las órdenes son datos inertes.
- `tmp_codex/RESULTADO.md` documenta el contraste de oráculos y las mediciones. Evidencias temporales en `tmp_codex/salidas/`.

## Encontrado

### Base y verificación

Se verificaron el dictamen `resto-h-revision.md` (8bb8933117698c9dec3a53995035e6c4975eef0a52257d9669df11eccc269712) y el parche de H (bd887eb20d378471092881760823697638bb3fb0f60cc023beb8e9ac869757bd). El parche se aplicó sin adaptar rutas en 0b47f6d, posterior a la comprobación en 0497659. Desde a2fb835, base indicada por H, no hay diferencias en normas.mjs, gancho.mjs, pesado.mjs, stryker.herramientas.json ni las suites versionadas de herramientas/lib. SHA256 de normas.mjs en ambos cortes, e0a8ae8801ddcd8338d3cb95b60e137dda68a535b3a79d9784be84ce3c185514. El inventario sigue siendo de 1201 mutantes. Se conservan producción, D18, D19 y recibo de H. Sin cambios en pruebas existentes ni segundo archivo.

| Comprobación | Resultado |
| --- | --- |
| normas*.test.mjs | 62/62 en 60 ms, H 61/61 |
| Todas las 25 suites *.test.mjs de herramientas/lib | 392/392 en 79,33 s, cero omitidas y canceladas, H 391/391 |
| saber lint | 28 páginas, avisos de tope en CLAUDE.md y docs/DECISIONES.md |

| Mutación de normas.mjs | Eliminados reales | Supervivientes | Sin cobertura | Agotados | Fracción real | Duración con cola |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| H focal según recibo | 1070 | 125 | 0 | 6 | 89,09 % | 13 s |
| K focal final | 1044 | 151 | 0 | 6 | 86,93 % | 41 s |
| K general | n/d | 0 parciales | n/d | 0 parciales | pendiente | límite 284 s, reloj 876 s |

La focal reúne normas.test.mjs y normas-cobertura.test.mjs con aislamiento desactivado, nueve procesos asignados y 14 s de Stryker. Se comprobó que `mutacion-h16k-focal.json` contiene solo el fuente completo de normas.mjs, idéntico al del disco, y 1201 identificadores distintos. En los 1044 Killed se revisó statusReason. Hay 1016 con aserción y otros 28 con TypeError, ninguno cuyo único fallo sea timeout del ejecutor. Los seis Timeout (369, 471, 496, 522, 642 y 654) siguen en el denominador. Se superan los 1021 exigidos por 23. Respecto a H hay 26 eliminados menos y 26 supervivientes más tras depurar las matrices. Comparación agregada con el recibo, sin atribuir identidades concretas a H. Evidencia en `auditoria-k.txt` y `focal-final-k.txt`.

La general usó node --test herramientas/lib/*.test.mjs y un proceso asignado por la cola, frente a ocho en H. La ejecución inicial pasó en 78,4 s. El último progreso registró 2/1201 frente a 16/1201 de H. Sin JSON no se puede comprobar la causa de los dos resultados ni acreditar eliminados reales o sin cobertura. El reloj de pared avanzó 876 s entre inicio y salida pese al timeout de 284 s. El registro salta de unos 2 a unos 12 minutos sin avanzar de 2/1201. pmset registró Sleep a las 05:33:13 y DarkWake a las 05:43:08, seguido del fin por SIGTERM a las 05:43:09. No se amplió el límite. Véanse general-final-k.txt y general-final-k-rc.txt.

### Oráculos por familia

- **Escrituras de Bash y emergencia** (41–131). Se mantienen destinos de redirección, tee, cambios de directorio, heredocs, vecinos, lectura y texto citado, según gancho-advisor y ganchos. Se sustituyeron ramas inalcanzables tras éxito a la izquierda de ||, variables o usuarios indeterminados y nombres de comandos inventados. dd recibe una ruta absoluta en of= sin depender de expandir la tilde. Se explicitan importaciones de pathlib, os y shutil. Para open se usan formas de Python 3, con los 14 modos contrastados localmente en archivos sintéticos. Se retiraron los ejemplos de Python 2 con file= y llamadas sin definir.
- **Índice, add y commit** (132–253). El rojo sobre H en `rojo-k.txt` mostró true en vez de false para add -f uno dos desde docs. Se reemplazaron respuestas constantes y ecos de argumentos por una instantánea del índice, cambios rastreados y archivos nuevos. El doble sigue gancho.mjs 170–175 para rutas literales, sin ignorados, renombres ni comodines. Filtra por directorio de add, devuelve rutas desde la raíz y excluye otro repositorio. En el repositorio sintético status desde docs sin rutas incluyó herramientas/c, con evidencia solo docs/evidencia/a, con notas solo docs/notas y con -- -n solo docs/-n. Con --untracked-files=no y diff --cached aparecieron docs/notas y herramientas/c. Se comparan argumentos de ambas consultas y resultados con límites de directorio, archivos hermanos, rutas ascendentes y repositorios distintos. Se retiró commit -a -- docs (128 según coordinación). Quedan -a, -am, -vam y --all sin rutas, cambios fuera del subdirectorio, add previo, índice independiente, simulaciones y contrapruebas de nuevos frente a rastreados. Los mutantes 822 y 853 rompen las dos pruebas de filtrado. El 897 rompe el caso del separador de commit y el 907 el de cambios rastreados.
- **Código en ctx_execute** (254–334). Se mantienen los literales, alias, reasignaciones y receptores de gancho-advisor y normas.test.mjs. El contexto declara Path y la raíz, fs y los datos. Se corrigen llamadas asíncronas con callback, se cierran los streams con end y se separan opciones de contenido. Se retiran receptores inexistentes. Para órdenes críticas se usa subprocess.run con shell=True y los nombres parecidos van en texto de echo.
- **sed** (335–362). Las combinaciones de -e, -f, sus formas largas y -- se interpretan con GNU sed. Se suponen guiones de sed válidos en los ficheros de instrucciones. La extensión vacía separada se comprueba solo con sintaxis BSD y -e, contrastada con el sed local en una copia sintética. Se evita mezclar dialectos y se sitúa -- antes de los archivos. Se mantienen lectura frente a edición y redirecciones.
- **Resultados, claves y consultas D32** (363–436 y 518–546). Se cotejaron gancho-advisor, advisor.test.mjs, normas.test.mjs y las acciones reales de pesado.mjs, verificar.mjs y codex.mjs. Se conservan tareas directas, run y cola, filtros, rutas, redirecciones y grep final con salida 1. Se retiraron lanzamientos sin tarjeta, comandos incompletos de la cola y selectores sin valor. Node usa sus dos patrones de --test y Vitest usa --testNamePattern y -t (definición local en cac, opción corta con valor separado). Se retiraron --grep y -g de Node. commitEncargoLimpio comprueba cwd y tarjeta, devuelve fecha para T01 y null para T02 pendiente según gancho.mjs 139–154. Se prueba el límite estricto, ausencia de fecha válida y otra acción protegida tras el lanzamiento.
- **Salidas, cola, heredocs y D18** (437–494). Según ganchos, ganchos-codex y normas.test.mjs, se conservan curl con -o, --output separado y -O con nombre remoto, y sin salida explícita con sufijos de URL engañosos. Se retiran -only, -9o y --output= dependiente de versión. Las rutas que parecen opciones de log o grep se sitúan tras --. Se elimina --exit-code como justificación de salida acotada. Las entradas de Stryker y Vitest indican run, se descartan nombres inexistentes y -C=web, se mantiene la distinción de tuberías, cola explícita y bloqueo compartido por Bash y Codex.
- **Herramientas, avisos y secretos** (495–517 y 547–625). Se conservan los campos de archivo y cuaderno, rutas protegidas y externas, reconocimiento exacto de herramientas y avisos web, D23 y D29 conforme a ganchos. Cada rechazo de agente comprueba decisión y motivo. Se separó el código shell del JavaScript y se usa un lote de cadenas para la decisión. Los objetos antiguos se limitan a extracción (normas.mjs 73–75). Las entradas ausentes o mal tipadas se prueban como extracción, sin convertirlas en órdenes. Las tres vías de escritura usan rutas y muestras sintéticas, con contrapruebas de longitud, alfabeto y nombre exacto de .env.local.

### Posibles defectos para coordinación

- normas.mjs 25. La forma -only da destino nly según la reproducción local de coordinación. evaluarBash la deniega por salida grande. La expresión exige o/O final en la opción corta. No se fija esa denegación.
- normas.mjs 303–306. Para commit -a -- docs se pueden consultar cambios rastreados fuera de docs pese a la incompatibilidad que Git rechaza. No se establece una decisión para esa entrada.
- normas.mjs 206–216. pasosBash avanza el directorio incluso para un cd omitido por cortocircuito. La consulta en memoria con `true || cd docs; echo x >DECISIONES.md` desde la raíz devolvió true. Bash conserva la raíz en ese caso. Se retiró esa suposición de ambas matrices.
- El doble sin filtro de la antigua línea 151 era un defecto de prueba. El adaptador real sí filtra.

## Órdenes ejecutadas

Códigos entre paréntesis. TMPDIR apuntó a tmp_codex. Registros en tmp_codex/salidas. Agrupo las consultas de lectura repetidas. Para pnpm se desactivó la reinstalación automática con pnpm_config_verify_deps_before_run=false, como en H. Se conservó la cola compartida predeterminada. No se usó Postgres ni la verificación de producto que lo inicializa, fuera de este encargo Node.

- (0) ctx_resume y consultas agrupadas de pwd, which, ls, find, mkdir -p, wc, grep, awk, sed, head, tail, paste, git status --short, git rev-parse, git log, git diff --stat y --name-only, git show, shasum -a 256, node -v, pnpm -v, git --version, curl --version, curl --help all, node --help, node -p y node -e. Se revisaron las instrucciones, mapa, páginas citadas, D18, D19, D32, recibo y dictamen H, suites, adaptadores, configuración y skills. (0) pjm precheck herramientas/lib/normas-cobertura.test.mjs desde el repo principal.
- (0) git apply --check y git apply del codex.diff de H. (1) require.resolve de next/package.json inicialmente sin dependencias. (0) cmp pnpm-lock.yaml con principal, df, du, timeout -k 4 200 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules y require.resolve de fast-check y Stryker 10.1.1. Dependencias locales ignoradas.
- (0) mktemp -d, git init -q, mkdir, touch, git -C add, status --porcelain=v1 -z --no-renames con --untracked-files=all y no, diff --cached --no-renames --name-only -z, add -n -vAf y -n -vuf en repositorio temporal. git log --max-count 2 HEAD --format=%h. (0) sed -i con extensión vacía en archivo sintético, grep -qx, python3 con tempfile y open. node --test con ambos patrones y --test-isolation=none sobre la suite. Las consultas informativas de sed --version y --help mostraron la variante BSD, sin gsed.
- (0) Ediciones locales con python3. (1, rojo esperado, después 0 y 0) GIT_DIR=/nonexistent node --test herramientas/lib/normas-cobertura.test.mjs. (0 dos veces) GIT_DIR=/nonexistent node --test herramientas/lib/normas*.test.mjs. (0 dos veces) GIT_DIR=/nonexistent timeout -k 4 284 node --test herramientas/lib/*.test.mjs. (0 dos veces) node herramientas/saber.mjs lint.
- (0) node herramientas/pesado.mjs estado al inicio, durante las mediciones y tras la salida. (1) La focal y la general en context-mode recibieron EPERM al abrir el temporal de la cola. Se repitieron en terminal ordinaria sin cambiar permisos ni directorio de cola.
- (0, 64 s) Focal previa, 1030 Killed, 165 supervivientes y 6 agotados. (0) cp del JSON a focal-previa-k.json. Tras añadir casos válidos de límites y argumentos, (0, 41 s) focal definitiva con la misma orden de K.

```sh
GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e 'import("@stryker-mutator/core").then(({ Stryker }) => new Stryker({ configFile: "stryker.herramientas.json", mutate: ["herramientas/lib/normas.mjs"], thresholds: { break: 85 }, concurrency: Number(process.env.N8N_PESADO_PROCESOS), tempDirName: "tmp_codex/salidas/stryker-h16k-focal", jsonReporter: { fileName: "tmp_codex/salidas/mutacion-h16k-focal.json" }, commandRunner: { command: "node --test --test-isolation=none herramientas/lib/normas*.test.mjs" } }).runMutationTest())'
```

- (124) `GIT_DIR=/nonexistent timeout -k 4 284 pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs`. (0) Consulta filtrada de timeout 8 pmset -g log y fechas de los registros.
- (1) Una consulta Python de JSON falló al unir el terminador del heredoc y la siguiente orden. (0) Repetida y comprobada sobre ambos informes focales. El primer filtro de cancelaciones también capturaba «cancelled 0». Se corrigió para exigir recuentos positivos y se contrastaron los errores reales. (0) git diff --check, git status --short, shasum -a 256, comprobación del recibo y escritura local de RESULTADO.md. (1) git diff --no-index --stat y --check /dev/null herramientas/lib/normas-cobertura.test.mjs por archivo nuevo, sin errores de espacios.

Siguiente paso: auditar K y conservar abierta #0154 hasta H16-GANCHOSI, con la medición general pendiente.
