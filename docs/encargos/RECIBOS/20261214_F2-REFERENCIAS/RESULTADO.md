# F2-REFERENCIAS

## Skills usadas

- superpowers:using-superpowers para elegir el flujo y comprobar el alcance de las skills del repositorio. encargo-codex e integrar-encargo son de coordinación. cierre-de-sesion reserva a Codex este recibo.
- superpowers:test-driven-development para los rojos y verdes sucesivos de detección, gramática, norma, contrato y elección.
- superpowers:systematic-debugging para aislar el ciclo de tipos entre el esquema y el lector de números, la complejidad de las funciones y las pruebas de borde.
- superpowers:verification-before-completion para revisar salidas, cobertura, mutación por fuente y limpieza de bases.

## Bloqueado

Sin bloqueos de aceptación. Stryker dejó su directorio ignorado `.stryker-tmp/sandbox-ZNP9Jv` al cortarse mut1. Se anota porque queda fuera de las rutas de edición. Las bases temporales propias quedaron eliminadas. Las cuatro pruebas omitidas por la suite de producto no se cuentan como superadas.

## Cambiado

- `src/comprobador/referencias.ts` define los tres contratos estrictos, el detector puro y la elección por rango y par.
- `tests/comprobador/referencias.test.ts` contrasta el XML de LAU y cinco metadatos locales, añade ejemplos sintéticos, instrumentación síncrona y tres propiedades con semilla 20261211.
- `tmp_codex/RESULTADO.md` recoge alcance, decisiones y evidencia local.

## Encontrado

- Se recorren indicadores completos artículo/articulo y art con o sin punto abreviado, sus plurales y siglas antepuestas. Se conserva el original. Los índices semiabiertos cuentan unidades UTF-16 y excluyen indicador y norma. El artículo pierde ceros iniciales y conserva como palabra el sufijo admitido por normalizeArticleNumber. El apartado decimal positivo se guarda por separado como cadena sin ceros iniciales. Un punto final queda fuera.
- En plural se admiten coma, y, e, o, u. Una designación contigua, con o sin de, de la o del, se aplica a esa lista. La comparación usa NFC, minúsculas y espacios reducidos. Gana el alias completo más largo antes de filtrar el artículo. Se comparan pares opacos, sin componer ids de bloque. La igualdad de localizadores admite distinto orden de alias y formas equivalentes del artículo. Un mismo par con artículo o conjunto de alias incompatible invalida la entrada.
- Sin designación se pide elección incluso con una candidata. También si el alias designa varias normas aunque solo una aporte ese artículo. Una sigla ajena pospuesta o una Ley [Orgánica] número/año desconocida deja cero candidatas. Para el orden inverso se exige alias del catálogo y forma de sigla en el escrito o el catálogo, para evitar tomar palabras sueltas seguidas de importes por referencias. El texto se valida como cadena, sin ejecutar ni aceptar instrucciones de estado.
- Los intervalos y las subdivisiones múltiples se conservan completos sin localizar. Se descartan 9.0 y 9a. No hay interpretación de ordinales, números en letras, remisiones implícitas, citas jurisprudenciales ni alias ausentes del catálogo. La selección se recalcula con la entrada suministrada. La vinculación con la revisión del escrito corresponde al consumidor.
- Solo se localizaron bloques de prueba con identificadores de la copia. Los bloques a9 y a9-2 proceden de la LAU. Los localizadores para explorar ambigüedad y las demás normas son sintéticos. Las cinco normas de prueba no acreditan cobertura estatal, detección del 95 % ni la batería ciega. Una lista vacía no expresa conformidad jurídica. No se comprueba tiempo, alcance, literalidad ni razonamiento, ni se añaden fecha o cita.

## Órdenes ejecutadas

Con `TMPDIR="$PWD/tmp_codex"`, TSX_DISABLE_CACHE=1 y salidas extensas en `tmp_codex/salidas/`. Se agrupan las consultas y repeticiones por orden. Códigos del programa, sin sustituirlos por el del lector del log.

- `pwd`, `git status --short`, `git rev-parse --short HEAD` (76d9e67), `ls`, `which`, `command -v timeout`, `node -v` (24.22.2) y `pnpm -v` (12.8.1) dieron 0.
- `cat`, `head`, `tail`, `sed`, `wc`, `find`, `grep` y `rg` sobre reglas, skills, guía Vitest de Next, planes, decisiones, conocimiento, recibo de dimensiones, código, configuración y logs dieron 0 en las lecturas. Búsquedas sin coincidencia dieron 1 (cabeceras D, marca NUEVO-PORQUE en embeber.test.ts, patrón de timeout de propiedades y señales de verificar.mjs). El glob *stryker* sin coincidencia dio 1, se consultó mutantes.md.
- En el principal, `pjm brief` dio 0. Un primer bucle zsh pasó los argumentos juntos (2 para las tres consultas). Repetidas literalmente `pjm search referencias`, `pjm search abreviaturas` y `pjm precheck src/comprobador/referencias.ts` dieron 0, 0 y 0. Tabla de tarjetas y revisión del encargo, sin coincidencias sobre abreviaturas ni avisos del precheck.
- `node --import tsx` sobre metadatos, XML y ejemplos de bordes, `node -e` para índices y destino local, y ediciones con `cat` y `python3` dieron 0.
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts` dio 1 en r1 por módulo ausente y 0 en v1 (1). En r2 dio 1 (38 fallos de gramática) y en v2 dio 0 (42). En r3 dio 1 (14 fallos de alias y alternativas) y en v3 dio 0 (57). En r4 dio 1 (4 fallos de validación y elección) y en v4 dio 0 (61). Con pureza y propiedades dio 0 (65). En r5 dio 1 (5 casos de sigla, repetición e intervalos o listas).
- `pnpm verificar --sin-mutantes` dio 2 en ver1 por TS7022/TS2456 y derivados. Se separó el tipo interno del esquema. `pnpm exec eslint src/comprobador/referencias.ts tests/comprobador/referencias.test.ts` dio 1 en lint1, lint2 y lint3 por complejidad. Se extrajeron la ventana del alias y la comprobación de sigla. Ver2 intermedia dio 0 (81 archivos, 1768 pruebas, 4 omitidas, 99,09 % de ramas en referencias).
- `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps -q db` y las consultas de solo lectura con `exec -T db` a pg_database desde postgres dieron 0. El control de destino confirmó 127.0.0.1:5433 y ejecución local. El verificador usa verif_* y borra al salir. Los nombres observados durante ver1 y ver2 ya no estaban tras la salida. El sandbox denegó ps en ver1 (1), se siguió con observación SQL sin exponer conexión.
- La repetición v5 dio 0 (73). Se conserva una enumeración con elementos descartables, se consumen intervalos con apartados y se distingue la sigla de la siguiente abreviatura de artículo.
- `pnpm verificar --sin-mutantes` en ver3 dio 0. Tipos y lint a cero. Pasaron 1776 pruebas en 81 archivos, con 4 omitidas. En referencias.ts, 100 % de líneas, sentencias y funciones, 99,13 % de ramas. Duplicados globales del 0,13 % de líneas. La base verif_77860_* observada durante el proceso ya no figuraba en ver3-fin.txt.
- `node herramientas/pesado.mjs estado` dio 0. La primera ejecución de `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts` (mut1, versión intermedia) solo obtuvo un proceso de pruebas. El sandbox denegó `kill -TERM 50273` (1) al intentar terminar antes el turno de mutación propio. El límite de 275 s cortó esa orden (124, 195/421 en el último avance). No se usa para la puntuación.
- El corte de mut1 dejó su base temporal. `stat -f` y `node` dieron 0 al verificar la hora de creación del registro y la única base simultánea (46 ms de diferencia). En el Docker del proyecto `psql` confirmó cero conexiones. Se eliminó solo esa temporal con `DROP DATABASE verif_50081_17972058622111cbaa79aabb2b02a` sin FORCE (0). La consulta posterior dio 0 y confirmó su ausencia en limpieza.txt. No se modificaron las bases concurrentes.
- La repetición mut2 con la misma orden dio 0. Solo se instrumentó referencias.ts. El JSON coincidía con la fuente. Hubo 312 eliminados, 47 supervivientes, 0 sin cobertura, 1 timeout y 82 descartados por compilación. Sin dar crédito al timeout, 312/360 = 86,67 %. El PID 85379 coincidió con la base temporal, ausente tras la orden. El informe mostró mutantes vivos en la comprobación de ambos ids, elección dentro de una norma, separadores y límites de designación. Añadí tres pruebas de regresión sin cambiar producción.
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts` dio 0 (118/118 en focal y 121/121 en focal2, tres archivos).
- `pnpm verificar --sin-mutantes` en ver4 dio 0 con los tests definitivos. Pasaron 1779 en 81 archivos y se omitieron 4. Tipos y lint correctos. `node` sobre coverage/coverage-final.json dio 0 y confirmó 135/135 sentencias, 23/23 funciones y 115/115 ramas en referencias.ts. Duplicados globales del 0,13 % de líneas. La base verif_95952_* ya no figuraba tras el proceso.
- `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts` en mut3 dio 0 en 1 min 30 s de Stryker. Se ejecutaron 76 pruebas focales al inicio. `node` sobre reports/mutation/mutation.json dio 0 y confirmó una única fuente idéntica al archivo entregado. De 442 mutantes, 82 no compilaron, 341 eliminados, 18 supervivientes, 0 sin cobertura y 1 tiempo agotado (cuerpo vacío del bucle de la línea 70). Stryker indica 95,00 %. Sin dar crédito al tiempo agotado y manteniéndolo en el denominador, 341/360 = 94,72 %, superior al 85 % exigido por fuente.
- El PID 98434 de mut3 coincidió con la temporal observada en mut3-bases.txt y ausente en mut3-fin.txt. Consulta final de pg_database y cotejo de las siete temporales de estas tandas con `node` dieron 0, ninguna propia restante. Las consultas de control solo solicitaron nombres verif_* y en la limpieza también el contador de conexiones. No se imprimió la conexión.
- `git diff --check` y `git status --short` dieron 0. Solo se ven como nuevos los dos archivos TypeScript. El recibo y los registros están ignorados. No se hizo commit.

Siguiente paso: auditar el detector y proyectar las menciones a F2-DIMENSIONES en la integración, conservando las pendientes y las no localizadas.
