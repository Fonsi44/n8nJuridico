# F4-FECHASB · Fecha de consulta y vigencia

Rama `codex/fechas-consulta`, base `c770e23b37e33d5aa19ea2323bc1127bd2f7eaf2`. Conservé las cuatro rutas que ya estaban en el índice. Los cambios de B quedan en el árbol de trabajo. Sin commit ni operaciones de integración.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías. El encargo fija el diseño y las pruebas. Las guías locales de encargo e integración se reservan al coordinador. La de cierre remite a Codex a este recibo.
- `superpowers:systematic-debugging` para comparar el acumulado con las sondas, seguir la selección de fecha desde el plan hasta la búsqueda e identificar qué tramo no se estaba comprobando.
- `superpowers:test-driven-development` para reproducir los tres defectos con Vitest y fast-check antes de cambiar producción.
- `superpowers:verification-before-completion` para repetir los contrastes, verificar el producto y cotejar el alcance y las huellas.

## Bloqueado

El contraste de función termina con rc 1. Solo omite «¿Qué plazo fijaba el texto aprobado en 2007 a fecha de 12 de abril de 2021?» en ambos relojes. Es la observación admitida en el encargo. No amplié el léxico a «fijaba». La verificación general omite cuatro pruebas de plataforma o entorno, detalladas abajo.

## Cambiado

- `src/pipeline/plan.ts` conserva la posición de inicio de cada locución y comprueba la pregunta completa a ambos lados del contexto hasta el comienzo del corte.
- `tests/pipeline/plan.test.ts` añade pares de función, la matriz con NFD, propiedades con semilla y mensajes largos.
- `tests/pipeline/run.test.ts` amplía el recorrido con ambas propuestas y relojes, historial y un plan único. Exige exactamente una búsqueda al pasar el filtro.
- `tests/eval/bateria.test.ts` añade el reloj de 1991, comprueba los 80 casos de reloj y fija la posición de las dos referencias de #0089.
- `tmp_codex/RESULTADO.md` recoge decisiones, salidas y límites.

## Encontrado

El acumulado de A y su `codex.diff` coincidieron antes de editar. SHA-256 `e9fbb28a0b614466dfb4813e5b02b46718ab32a35f18b32a3d0bb8e51536b992`. Fuente inicial `526a3bba33ea0c873284f0ae381a1eaffa1ddca8a07500b5ba0f5da7c829667d`. El precheck de la fuente no avisó de incidencias. Projectmem confirmó #0089 y #0101–0103. Las 24 abstenciones de dos preguntas en doce réplicas son un antecedente del embudo tras T66.

### Diagnóstico y límites

- #0101. El predicado suelto «permite» bastaba para aceptar el vencimiento o la firma. Ahora, si el día cierra la pregunta, el tramo previo debe completar una consulta de contenido, aplicación o estado. Un complemento que deja abierta la posibilidad de fechar otro hecho impide buscar. El marco inicial permite preguntar por el aplazamiento.
- #0102. La enumeración de meses no cubría «de setiembre» ni «de su entrada en vigor». El encaje completo descarta esos intervalos por su posición, incluso con «a fecha de».
- #0103. El veto global a «de» o «del» descartaba «plazo de recurso», «artículo del» y «regla del». Se admiten en su función nominal. Para «Para el/un …,» se exige que el antecedente empiece en la primera posición y se comprueba por separado la interrogación posterior.
- Falsos negativos posibles ante verbos fuera del repertorio, otras materias, subordinadas o contextos múltiples en el cierre. Los dos contextos con marco inicial siguen admitidos. El marco inicial conserva los controles de A. Fuera de las locuciones de contexto se mantiene T34/T39. No hay análisis semántico general.
- En `plan.ts:121–162` cada mensaje se normaliza una vez. Un recorrido de locuciones indexa el inicio por posición del año. El detector temporal recorre el mismo texto y consulta el mapa por ocurrencia. El límite derecho del año mira como máximo dos unidades UTF-16. Solo se comprueban el primer marco y el último posible corte, una vez por mensaje. Los tramos anterior y posterior del contexto se cortan una vez, con alternativas ancladas y de longitud acotada. Los recorridos generales son lineales, con memoria O(n) y acceso medio constante al mapa y al conjunto. No se vuelven a normalizar prefijos ni se ensayan sufijos sucesivos. Las pruebas incluyen 4.000 locuciones, 4.000 cierres y 100.000 espacios.
- Se preservan reloj, precisión y conflictos entre turnos según T39. Las rutas de `run.ts`, prompts, esquemas, respaldo, batería, juez, ensayo de artículo y prerregistro quedan intactos. Las búsquedas usan un conector vacío con plan simulado. No hubo medición de cobertura o exactitud jurídica, consulta externa, llamada a modelos ni gasto. Ambos brazos futuros necesitan la misma revisión de este filtro.

### Evidencia

Tiempos de pared en segundos enteros, incluida la cola. Cero indica que inicio y fin cayeron en el mismo segundo. Las sondas comparten controles y sus denominadores no se suman.

| Prueba | Acumulado de A, rc y s | Entrega B, rc y s |
| --- | --- | --- |
| cortes | 1, 0 s, 18/64 búsquedas indebidas | 0, 0 s, 0/64 |
| rangos | 1, 0 s, 6/32 búsquedas indebidas | 0, 1 s, 0/32 |
| sintagmas | 1, 1 s, 6/20 omisiones | 0, 0 s, 0/20 |
| contraste-funcion | 1, 0 s, 6/84 omisiones | **1**, 0 s, 0 aceptaciones indebidas, 2/84 omisiones de final-sinonimo |
| contraste-105 | 0, 0 s, sin diferencias | 0, 0 s, sin diferencias |
| sonda-fechas | 0, 0 s, rojos 0 y otros 0 | 0, 1 s, rojos 0 y otros 0 |
| A, líneas 39–67 | 0, 1 s, 14 por reloj sin diferencias | 0, 0 s, 14 por reloj sin diferencias |
| A, líneas 84–108 | 0, 0 s, 0/6 fallos | 0, 0 s, 0/6 fallos |
| Matriz B | 1, 0 s, 10/32 diferencias en filas 0, 3, 5, 6, 7 | 0, 1 s, 0/32 |
| Vitest focal sin BD | 1, 2 s, 33 fallos y 311 aciertos | 0, 2 s, 344/344 en tres archivos |
| Pipeline y evaluación | — | 0, 6 s, 743/743 en 21 archivos |
| Verificación sin mutantes | — | 0, 26 s, 2.125 correctas y 4 omitidas de 2.129 en 86 archivos |

En el rojo propio fallaron 23 pruebas del filtro y 10 de ejecución. Se aceptó 2021-04-12 con búsqueda y `sin_evidencia` en el vencimiento y el rango. El complemento nominal acabó en `null` y `fecha_por_precisar`. Fast-check redujo el intervalo de publicación al año 1900 tanto para contexto como para consulta. La batería ya pasaba sobre A. En B el contraste adicional de estado, cita indirecta, saldo y publicación dio 0 diferencias de 144 combinaciones con 29 de febrero de 2016, año incidental 1998, tres formatos de corte y dos relojes.

En las 105 filas de v1.1, incluidos los cinco canarios, se conservan todas las fechas con el reloj de evaluación. Con 1991-04-25, 2065-01-02 y el reloj de Madrid (2026-12-14) corresponden 25 referencias por línea y 80 fechas del reloj. Las líneas 97 y 100 llegan a una búsqueda con 2012-02-01 y 2017-03-02. Las incidentales de 2010 y 2016 no llegan a buscar. Tipos, lint, cobertura y duplicados terminaron con rc 0. Cobertura de ejecución de `plan.ts` en el JSON de Vitest, 94/94 sentencias, 64/64 ramas y 12/12 funciones.

### Huellas SHA-256

Parche acumulado de trabajo frente a HEAD, `5b562dff776bafb871052e8752230c30a63a500914cfe702571742804a83ad0d`. Las seis sondas y el encargo A se cotejaron antes de ejecutar cada prueba, sin modificarlos.

```text
3aadb3a1f376ce6b8175c5d2543ba609a73725cc1c38ee30ffce64c39a80b243  src/pipeline/plan.ts
797188ff1a606e229ba5d53bc73bea58f912ddd9b4de5ec46e09d31860ef0e4c  tests/pipeline/plan.test.ts
a7dc4d75598fe3c4d417be5c57e6b7ed5d8f7bf2e368cf2c6d7d6784844e046b  tests/pipeline/run.test.ts
5953c17cb3fbfb17ecd0acb4d5c971308aa801aa224a38647ad3995ccebc20bf  tests/eval/bateria.test.ts
7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f  eval/cases/v1.1.jsonl
576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9  docs/encargos/RECIBOS/20261214_F4-FECHAS/ENCARGO.md
c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4  cortes.sh
f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131  rangos.sh
b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91  sintagmas.sh
4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f  contraste-funcion.sh
a01aec4e69aeeb848e27934a304d346c38c57b071b0db29e9aa5dde6b7191bb7  contraste-105.sh
fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56  sonda-fechas.sh
```

### Mutación y limpieza

Stryker completo sobre `src/pipeline/plan.ts`, líneas 1–188, un intento, rc 0 en 233 s. Informe `tmp_codex/salidas/b-mutation-1.json`, SHA-256 `fd6a8c9b29e50e05b7dab53e37eef1f84b4d4cc0dc11f473a432d679ef478854`. Se cotejaron ruta única, igualdad exacta de los 8.803 bytes de la fuente y 363 claves diferentes formadas por línea y columna de inicio y fin, mutador y sustitución. Sin tramos ni promedios.

- 262 eliminados, 13 supervivientes, 13 agotados, 75 errores de compilación, 0 sin cobertura y 0 errores en ejecución. Resultado conservador **262/288 = 90,97 %**, dejando todos los agotados en el denominador. Si se excluyen también del denominador, 262/275 = 95,27 %. El 95,49 % que imprime Stryker acredita los agotados y no se usó para decidir.
- Supervivientes por id y línea. 19 y 20 en L41 quitan anclas de la valla JSON. 29 y 31 en L43 anulan controles de tipo. 78–81 en L63–64 alteran valores por defecto de capturas. 166 en L116 quita el ancla final del prefijo de antecedente. 169 y 170 en L117 quitan el inicio o fin de «¿qué regla del». 214 en L128 quita la alternativa de comienzo en el control del marco inicial. 244 en L142 desplaza la comprobación de marca o guion bajo.
- Tras ver 166, 169 y 170, comprobé por CLI el código entregado con «Para el acuerdo firmado según el texto aprobado en 2007, ¿qué regía a 2021-04-12?», «La letrada preguntó, ¿qué regla del texto aprobado en 2007 regía a 2021-04-12?» y «¿Qué regla del acuerdo firmado según el texto aprobado en 2007 regía a 2021-04-12?». Resultado `null` en 12/12 combinaciones. Estas comprobaciones adicionales no alteran el recuento de Stryker.
- Agotados 8–11 en L29, 41, 42, 57, 59, 61 y 63 en L51, 155, 157 y 159 en L105, 107 y 109. Los detalles de cada clave y estado constan en `b-recuento.txt`.
- Omitidas confirmadas con salida detallada en dos archivos de adaptadores, 43 correctas de 47. En `trabajador-aislado.test.ts` una es para sistemas distintos de Darwin y dos requieren que funcione el aislamiento de Darwin. En `llavero.test.ts` falló la disponibilidad de `security create-keychain` con rc 50.
- Docker local `n8njuridico-db-1`, PostgreSQL 17, puerto 5433. Comprobé la guarda local de `entornoPostgres`, fuera de GitHub Actions, con destino 127.0.0.1:5433 y nombre nuevo `verif_*`. Catálogo de mantenimiento inicialmente vacío de temporales y vacío tras pipeline y verificación. Durante Stryker observé `verif_99651_17972525711971fc5eeb652df381e`, creada en el segundo de inicio. Tenía dos esquemas t20 y tres t61 al consultar. La base desapareció con sus esquemas al terminar. Apareció otra base `verif_3127_1797252628000e847f699f0d33aa3` durante el trabajo, ajena a la orden en curso. Era la misma antes y después del contraste de omitidas. No entré en ella ni en la base del proyecto. Ninguna orden informó de fallos de limpieza.

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex"`, sin instalar dependencias. El registro `tmp_codex/salidas/b-ordenes.txt` recoge las órdenes de prueba y de consulta con rc y segundos, con salida en `b-<nombre>.txt`. Las órdenes largas se limitaron con `timeout -k 6s 285s`. Las asignaciones de entorno se pasaron con `env`. Las dos pruebas focales conservan `GIT_DIR=/nonexistent`. El verificador general limpia el entorno Git antes del hijo.

1. `pwd`, `ls`, `which`, `uname`, `node -v`, `pnpm -v`, `git status --short --branch`, `git rev-parse HEAD`, `git diff --binary HEAD | shasum -a 256`, `shasum -a 256` sobre el acumulado, encargo, fuente, batería y sondas, rc 0. Consultas de lectura con `rg`, `grep`, `head`, `tail`, `sed -n`, `cat -n` y `wc` sobre reglas, guías, decisiones, recibos A/T34/T39, Plan 5, evidencia, código, tests y resultados, rc 0 con coincidencias. Sin coincidencia en búsquedas auxiliares de cobertura y variables, rc 1. El patrón auxiliar de nombres `*calidad*` no expandió en zsh, rc 1. Se localizó el Plan 5 en `docs/PLANES.md`. El primer `ls -l tmp_codex/RESULTADO.md` dio 1 porque aún no existía.
2. En el principal, `pjm brief`, `pjm search "F4-FECHAS"`, `pjm precheck src/pipeline/plan.ts`, rc 0 cada una. En el worktree `rg -i 'F4-FECHAS|T39-FECHAS|fecha_por_precisar' docs/`, rc 0.
3. Antes y después, con `d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas`, `shasum -a 256 "$d"/{cortes,rangos,sintagmas,contraste-funcion,contraste-105,sonda-fechas}.sh` y cotejo individual rc 0. Por separado `/bin/zsh -e "$d/cortes.sh"` 1→0, `/bin/zsh -e "$d/rangos.sh"` 1→0, `/bin/zsh -e "$d/sintagmas.sh"` 1→0, `/bin/zsh -e "$d/contraste-funcion.sh"` 1→1, `/bin/zsh -e "$d/contraste-105.sh"` 0→0 y `/bin/zsh -e "$d/sonda-fechas.sh"` 0→0.
4. Con `a=docs/encargos/RECIBOS/20261214_F4-FECHAS`, `sed -n '39,67p' "$a/ENCARGO.md" | /bin/zsh -e` 0→0 y `sed -n '84,108p' "$a/ENCARGO.md" | /bin/zsh -e` 0→0. Matriz literal de B con `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module` 1→0. Con esa misma orden, contrastes propios adicional y de anclas rc 0 cada uno en 1 s.
5. Ediciones mediante `python3` y `cat` rc 0. `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts` rc 1 en rojo y 0 en verde.
6. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval` rc 0. `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` rc 0. Recuento de `coverage/coverage-final.json` con `node --input-type=module` rc 0.
7. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts` rc 0. `awk 'END { print NR }' src/pipeline/plan.ts`, `stat -f '%m' reports/mutation/mutation.json`, `cp reports/mutation/mutation.json tmp_codex/salidas/b-mutation-1.json`, cotejo de SHA-256 y recuento con `node --input-type=module - tmp_codex/salidas/b-mutation-1.json`, rc 0 cada uno.
8. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose` rc 0 en 2 s.
9. `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db` rc 0. Con el mismo prefijo, `exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c "select datname from pg_database where datname ~ '^verif_' order by 1"` rc 0 por consulta. En la temporal de mutación, `select nspname from pg_namespace where nspname !~ '^pg_' order by 1` rc 0. `ps -p 99651 -o pid,ppid,command` denegado por el entorno, rc 1. `date -r 1797252571` rc 0. La atribución de la temporal se basa en el catálogo, el instante de creación y su retirada, sin confirmación por tabla de procesos.
10. `git diff --stat HEAD`, `git diff HEAD --check`, `git diff --check`, `git status -sb`, `shasum -a 256 -c tmp_codex/salidas/b-finales.txt` y escritura del recibo rc 0.

Siguiente paso: auditar el acumulado B y, tras su aprobación, integrar la misma corrección para los dos brazos de F4-PALANCAS.
