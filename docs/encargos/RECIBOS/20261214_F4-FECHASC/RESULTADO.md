# F4-FECHASC · Una sola consulta temporal

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las pautas aplicables. El diseño y las rutas venían fijados. Las guías locales de encargo e integración son del coordinador. La de cierre remite al ejecutor a este recibo.
- `superpowers:systematic-debugging` para aislar los dos errores con el mismo acumulado, las mismas propuestas y ambos relojes.
- `superpowers:test-driven-development` para reproducir los dos P1 en Vitest antes de modificar el filtro, corregirlo y repetir tras simplificarlo.
- `superpowers:verification-before-completion` para repetir los controles externos, comprobar las pruebas, el informe de mutación, las huellas y el catálogo de temporales.

## Bloqueado

Ninguna comprobación obligatoria quedó bloqueada. Cuatro pruebas de adaptadores se omitieron por condiciones de la plataforma, detalladas abajo. No se hizo commit ni integración.

## Cambiado

- `src/pipeline/plan.ts` reconoce cada contexto por posición y exige una pregunta completa en ambos marcos.
- `tests/pipeline/plan.test.ts` añade pares por función, extremos largos, controles y propiedades reproducibles con semillas 104105 y 105104.
- `tests/pipeline/run.test.ts` amplía la tabla de recorridos con plan único, conector BOE vacío, asistente, historial y reformulación ajenos a la elección.
- `tests/eval/bateria.test.ts` añade sustituciones de cada núcleo por separado y en conjunto sobre copias en memoria de las preguntas 97 y 100, sin alterar el recuento.
- `tmp_codex/RESULTADO.md` recoge evidencia y límites. Las salidas c-* están en `tmp_codex/salidas/`.

## Encontrado

### Diagnóstico y decisiones

- Partí de `codex/fechas-consulta`, HEAD `972b509a4dd92faa06db7a16fc27531b61421266`. Antes de editar, el parche de B y la fuente coincidieron con las dos huellas exigidas. El índice conserva B. El trabajo de C está sin añadir. El precheck de `run.test.ts` avisó de 20 cambios en 30 días. Conservé su montaje y sus casos. Los otros tres prechecks no dieron avisos.
- #0104 (`evt_27311c89895e4c548bdc`). En B la línea 98 solo admitía un complemento literal. Ahora el complemento largo requiere un antecedente completo, «qué» con objeto plural expreso, predicado de enumeración o exigencia, «el artículo», «de» más un núcleo en -ción, «de» más un plural y el corte de día completo. Por ejemplo, pasa «Para un ejercicio cerrado en 2007, ¿qué requisitos enumera el artículo de expedición de visados a 2021-04-12?». Añadir «emitidos» al objeto lo detiene. También se detienen «de presentación de solicitudes firmadas», «de plazos del 1 de marzo», «de autorización de pagos de enero» y «de su entrada en vigor».
- #0105 (`evt_7e3686fad50e4f12b42b`). En B la línea 128 vetaba algunas palabras y dejaba el resto del cuerpo sin comprobar. En `plan.ts:84–149` el marco inicial exige coma, una única interrogación y predicado, sujeto y complementos en sus puestos hasta el signo final. Comparaciones, citas, elipsis con coma y disyuntivas no caben. Ni repetir el día en el historial ni poner el reloj en ese día cambia el análisis. «Permite … posponer el cobro» admite el día inicial. Al final se podría estar fechando el cobro y se pide precisión.
- El estado y la aplicación comparten reglas entre ambos marcos. El contenido reconoce «fija» y «fijaba» como predicados directos con el mismo sujeto y objeto que «establecía». Al compartirlos se recupera también `final-sinonimo`. La aposición de ley admite número de 1 a 6 cifras y año de cuatro cifras tras la barra. El permiso lleva un infinitivo y un objeto con artículo. La pregunta de cuantía admite un núcleo con calificador normativo, una magnitud y una entidad independientes, por ejemplo «mínimo legal de aforo de una biblioteca». No se consultan datos del banco para decidir.
- Acotación deliberada. Se comprueba la forma, sin diccionario de materias ni análisis semántico. Los núcleos simples tienen de 2 a 48 letras minúsculas Unicode tras NFC. El plural tiene de 4 a 48 letras y acaba en vocal simple y s. La raíz anterior a -ción tiene de 2 a 48 letras. Un homógrafo puede encajar por forma. Los nombres compuestos, otros sufijos, los modificadores y los verbos fuera del repertorio pueden requerir precisión. En el marco inicial se admiten el mes intercalado y hasta dos contextos enlazados por «para el». En el cierre se exige un contexto. La doble marca inicial y final sigue sin admitirse.
- Coste O(n) en tiempo y espacio para la longitud total, con búsquedas de mapa y conjunto de coste esperado constante. Cada mensaje pasa una vez por NFC, minúsculas y compactación de blancos. Un mapa indexa el comienzo de las locuciones por posición del año. El único detector temporal recorre las menciones en orden. Los tramos disjuntos se intercalan con marcas mayúsculas de contexto, día, mes y año, imposibles de inyectar tras pasar a minúsculas. Se unen una vez y se prueban dos expresiones ancladas con un número fijo de puestos acotados. No se reexaminan prefijos o finales crecientes.
- T34 y T39 se mantienen fuera del contexto y para todas las restantes menciones de usuario, con su precisión. Solo se separan años desnudos de las dos locuciones reconocidas si encaja la consulta de ese mensaje. No se reconstruyen fechas ni se unen turnos. Una prueba propia inicial esperaba abstención con letras pegadas a «2007». El detector de T34 no reconoce ahí un año autónomo y solo queda el día. Corregí esa expectativa y añadí el negativo con espacio antes del sufijo largo.
- Las pruebas de búsqueda usan plan simulado y conector vacío. El filtro y la ruta de ejecución son reales. No se consultaron proveedores ni datos servidos. Sin cambios en casos, sellos, canarios, prerregistro, evaluador, juez, gastos, controles, ensayo, prompts, esquemas, respaldo ni rutas de ejecución. Las sondas no miden cobertura ni exactitud jurídica. Los dos brazos futuros deben partir de la misma revisión corregida.

### Reproducción y resultados

Los tiempos de la tabla son segundos de pared con resolución de un segundo. Las sondas comparten controles y sus denominadores se mantienen separados.

| Prueba | Antes rc / s | Después rc / s | Observado |
| --- | --- | --- | --- |
| neutral, 80 | 1 / 0 | 0 / 0 | De 12 omisiones a cero. Cero indebidas. Literal presente en B y ausente en C. |
| inicial, 80 | 1 / 0 | 0 / 0 | De 14 búsquedas indebidas a cero, sin omisiones. En B fallaban antes-y-ahora, diferencias, presente, pasado, pares, hoy-puntuado y mismo-historial-2 en dos relojes. |
| contraste-b, 80 | 0 / 0 | 0 / 1 | Cero diferencias. |
| matriz-c, 100 | 1 / 0 | 0 / 0 | B omitió 0, 4, 8 y 12 y aceptó 20–23 indebidamente en los dos relojes. C dio cero de ambas clases. |
| cortes, 64 | 0 / 1 | 0 / 0 | Cero diferencias. |
| rangos, 32 | 0 / 0 | 0 / 0 | Cero diferencias. |
| sintagmas, 20 | 0 / 0 | 0 / 1 | Cero diferencias. |
| contraste-funcion, 84 | 1 / 0 | 0 / 0 | B omitió dos veces final-sinonimo. C no omitió ninguna. Cero indebidas en ambas. |
| contraste-105 | 0 / 1 | 0 / 1 | Cuatro relojes sin discrepancias. |
| sonda-fechas | 0 / 0 | 0 / 0 | Cero rojos y cero otros. |
| A14 | 0 / 0 | 0 / 1 | Catorce reglas sin discrepancias en cada reloj. |
| A6 | 0 / 1 | 0 / 0 | Seis recorridos sin fallos. |
| B32 | 0 / 0 | 0 / 1 | Ninguna discrepancia. |
| Brev | 0 / 0 | 0 / 0 | Solo imprime. En ambos relojes B devolvió día, null, día para ahora, hoy, actualmente, y día, null, null para los complementos. C devolvió tres null y tres veces 2023-05-17 respectivamente. |

- Vitest en rojo con producción intacta dio 31 fallos y 407 aciertos en tres archivos. Entre ellos, el complemento nuevo dio null y `fecha_por_precisar` en lugar de búsqueda. «Entonces y qué dice ahora» dio el día y `sin_evidencia` en lugar de abstenerse antes de buscar. Falló también la prueba independiente de sustituciones de v1.1. El primer intento tras el cambio dejó solo la expectativa de T34 indicada arriba. Tras corregirla pasaron 438/438. ESLint señaló complejidad 11 en `referencias`. Sustituí la selección condicional anidada por una tabla de marcas. Lint y focos pasaron otra vez.
- Focos finales sin BD 438/438 en 3 archivos. Pipeline y evaluación 837/837 en 21 archivos. Ambas órdenes con `GIT_DIR=/nonexistent`. La verificación general limpia Git antes de lanzar el hijo. Pasaron tipos, lint, comprobación con cobertura y duplicados. 2.219 correctas, 4 omitidas de 2.223 en 86 archivos. Los dos duplicados informados se encuentran fuera del cambio.
- Repetición detallada de los dos adaptadores, 43 correctas y 4 omitidas de 47. En `trabajador-aislado.test.ts` se omitieron una prueba exclusiva de sistemas ajenos a Darwin y dos sujetas a la disponibilidad de `sandbox-exec`. En `llavero.test.ts` la creación de un llavero temporal con `security` dio rc 50.
- v1.1 conserva las 105 referencias con reloj de evaluación, incluidos los cinco canarios. Con 1991-04-25, 2065-01-02 y el día de Madrid (2026-12-14), 25 referencias y 80 fechas del reloj en cada pasada, sin discrepancias. Las líneas 97 y 100 conservan 2012-02-01 y 2017-03-02. Cada una llega a una búsqueda y `sin_evidencia`. Las propuestas incidentales 2010-01-01 y 2016-01-01 se detienen sin buscar. Las variantes no entran en las 105.

### Huellas SHA-256

```text
5b562dff776bafb871052e8752230c30a63a500914cfe702571742804a83ad0d  git diff --binary HEAD inicial e índice final
3aadb3a1f376ce6b8175c5d2543ba609a73725cc1c38ee30ffce64c39a80b243  src/pipeline/plan.ts inicial
ad87c01298e0a54f884ecaca6b61f0b08f705094e13e2acd1b47817a32403873  git diff --binary HEAD final
4eea6578ca2296ff6542ec1e4467a9664917c021437979fb0efefa70eaf73753  git diff --binary sobre B
62b530390a03e0c08c2b812c924a1198124d4ab6da2e6bdd4b78cef5d4a486f8  tests/pipeline/plan.test.ts
3e91341f979b84ea36418bc1cf9dbc88e8b6317855b0f3380a6c373eb3a5a780  tests/pipeline/run.test.ts
d7777eee985b3c6de2970011646c588745b8e1a9653563f84812846b6607abd6  tests/eval/bateria.test.ts
d7a6a1b83c03e7e74f9b4cb68e69704c7b0aa8f71b8ecf0693d04edbe0ad58de  neutral.sh
a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d  inicial.sh
6870c962dea687634cce0c46bfae2227699ce882d96456be2c39b87b2697f5c0  contraste-b.sh
c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4  cortes.sh
f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131  rangos.sh
b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91  sintagmas.sh
4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f  contraste-funcion.sh
a01aec4e69aeeb848e27934a304d346c38c57b071b0db29e9aa5dde6b7191bb7  contraste-105.sh
fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56  sonda-fechas.sh
349810a9cc180085ddc2e0789a75fd202ede133d487d010db1bd8107969c4af5  matriz-c.sh
576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9  docs/encargos/RECIBOS/20261214_F4-FECHAS/ENCARGO.md
6a97f39ab3b2214c68a065800c29aabf355ceb426c8200b643ba63c5541b290a  docs/encargos/RECIBOS/20261214_F4-FECHASB/ENCARGO.md
2aea4b23c9a1e6bc73c2d4400e5c8a0adade7748b9c3bb4921a450cbe7b3b458  docs/encargos/RECIBOS/20261214_F4-FECHASB/REVISION.md
7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f  eval/cases/v1.1.jsonl
132556d7671fe3c9cce749002c5731a12492c4a135b1e9aaedcdea2bd62cb81d  src/pipeline/plan.ts
```

### Mutación y limpieza

- Archivo completo `src/pipeline/plan.ts`, líneas 1–188, 9.063 bytes. Un intento. `c-mutacion1.json` coincide con el informe nuevo de Stryker, SHA-256 `fba4aa7ccc0ec3bee5819295d329b17c637d9cf6e8e26aac83da546c13c64c6a`. El informe anterior de B quedó aparte en `c-anterior-B.json`.
- Cotejo de la ruta única y de los bytes de la fuente con el árbol final. 299 claves distintas por línea y columna de inicio y fin, mutador y sustitución. 228 eliminados, 11 supervivientes, 11 agotados, 49 errores de compilación de mutantes, cero sin cobertura y cero errores de ejecución. **228/250 = 91,20 %** incluyendo agotados en el denominador. Excluyéndolos, 228/239 = 95,40 %. La cifra automática de 95,60 % de Stryker acredita los agotados y no se usa como criterio.
- Supervivientes en `c-recuento.txt`. Los ids 19 y 20 quitan anclas del bloque JSON en L41. El 29 y 31 anulan guardas de parseo de L43. El 78–81 modifica valores por defecto de capturas alternativas en L63–64. El 173 elimina el ancla de inicio al comprobar el límite del año en L137, el 176 comprueba el texto entero y el 177 resta dos al extremo del recorte. La suite no distinguió esas variantes. Agotados 8–11 en L29, 36, 41, 57, 59, 61 y 63 en L51 y 118 en L86.

PostgreSQL 17 de Docker, servicio `n8njuridico-db-1` sano en 127.0.0.1:5433. Se comprobó la guarda de `entornoPostgres` y la ausencia de GitHub Actions. El catálogo de mantenimiento no registró bases `verif_*` al inicio, después de pipeline, después de la general, antes y después de Stryker ni al finalizar el contraste de omitidas. Durante la mutación, el PID del verificador 37159 coincidió con `verif_37159_179725428700096fdf77023ddfae2`. En esa temporal observé `information_schema`, `public` y `t61_cbd1fde9307a41b9bc06e7cfb95b069c`. La retirada de la base eliminó sus esquemas. No entré en la base del proyecto ni en bases ajenas.

## Órdenes ejecutadas

Desde la raíz asignada con `export TMPDIR="$PWD/tmp_codex"`, `s="$TMPDIR/salidas"`, `d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas`, `a=docs/encargos/RECIBOS/20261214_F4-FECHAS` y `b=${a}B`. Cada ejecución de pruebas se limitó por separado con `timeout -k 3s 285s`. Las salidas individuales llevan el nombre de la tanda y extensión .txt y los tiempos y rc están en `c-ordenes.txt`.

1. `pwd`, `git status --short --branch`, `git rev-parse HEAD`, `git diff --binary HEAD | shasum -a 256`, `mkdir -p "$s"` y `shasum -a 256 src/pipeline/plan.ts "$a/ENCARGO.md" "$b/ENCARGO.md" eval/cases/v1.1.jsonl`, rc 0 cada una. Lectura local con `head`, `tail`, `grep`, `rg`, `sed -n`, `wc` y `nl` de reglas, guías, planes, decisiones, recibos A/B y T34/T39, código, tests, configuración y sondas, rc 0 en las lecturas. El patrón exploratorio `ls docs/encargos/*FECHAS*` no expandió en zsh (1). Los recibos están bajo RECIBOS. `ls tmp_codex/RESULTADO.md` antes de crearlo dio 1. Las búsquedas sin coincidencias de encabezados o tipos se resolvieron leyendo las filas de D7/D22/D27/D30/D33 y usando inferencia en fast-check.
2. En `/Users/fonsi/Documents/n8nJuridico`, `pjm brief`, `pjm search "F4-FECHAS"` y `pjm precheck` por separado para cada una de las cuatro rutas de producto y pruebas, rc 0 cada una. Desde el worktree `rg -i 'F4-FECHASB|formulación de cuentas|marco inicial' docs/`, rc 0. Sin escritura en projectmem.
3. `shasum -a 256 "$d"/{neutral,inicial,contraste-b,cortes,rangos,sintagmas,contraste-funcion,contraste-105,sonda-fechas,matriz-c}.sh`, rc 0. Antes y después se lanzó `/bin/zsh -e "$d/<sonda>.sh"` individualmente por cada nombre. La matriz adicional coincide con el bloque de C. Para A14 y A6, `sed -n '39,67p' "$a/ENCARGO.md"` y `sed -n '84,108p' "$a/ENCARGO.md"`. Para B32 y Brev, `sed -n '51,73p' "$b/ENCARGO.md"` y `sed -n '50,59p' "$b/REVISION.md"`. En cada caso se entregó el bloque literal a `/bin/zsh -e` por entrada estándar. Los rc de cada orden constan en la tabla. El cotejo `diff -u` de los dos archivos de huellas mostró solo la fuente cambiada (1 por la diferencia prevista).
4. Ediciones con `python3 -` en los tres tests y después en la fuente, rc 0 por edición. `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts` en orden, rojo 1 en 2 s, primer intento 1 en 2 s, segundo 0 en 2 s y final 0 en 2 s. `pnpm exec eslint src/pipeline/plan.ts tests/pipeline/{plan,run}.test.ts tests/eval/bateria.test.ts` dio 1 en 1 s y luego 0 en menos de 1 s. `pnpm typecheck` dio 0 en 1 s.
5. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval`, rc 0 en 4 s. `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0 en 13 s.
6. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts`, rc 0 en 169 s. `awk 'END { print NR }' src/pipeline/plan.ts`, `stat -f '%m' reports/mutation/mutation.json`, `cp reports/mutation/mutation.json "$s/c-anterior-B.json"` antes y `cp reports/mutation/mutation.json "$s/c-mutacion1.json"` después, `shasum -a 256` de los informes y recuento por `node --input-type=module - "$s/c-mutacion1.json"`, rc 0 en cada caso.
7. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose`, rc 0 en 2 s.
8. `docker ps --format '{{.Names}} {{.Ports}}'`, `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db`, rc 0. Con el mismo prefijo de Compose, `exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c "select datname from pg_database where datname ~ '^verif_' order by 1"` y solo en la temporal propia `-d "$propia" -c "select nspname from pg_namespace where nspname !~ '^pg_' order by 1"`, rc 0 por consulta. `printenv GITHUB_ACTIONS` sin valor (1).
9. `git diff --check HEAD`, `git diff --check`, `git diff --cached --check`, `git diff --stat HEAD`, `git diff --binary HEAD | shasum -a 256`, `git diff --cached --binary HEAD | shasum -a 256`, `git diff --binary | shasum -a 256`, `shasum -a 256` sobre las cuatro rutas y la batería y `git status --short`, rc 0 por orden.

Siguiente paso: entregar el acumulado al coordinador para revisión independiente de #0089 y #0101–0105 antes de integrar.
