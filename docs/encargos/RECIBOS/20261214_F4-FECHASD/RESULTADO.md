# F4-FECHASD · Fecha de consulta antes de buscar

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. Consulté `encargo-codex` y descarté su flujo de lanzamiento porque su cabecera lo reserva al coordinador.
- `superpowers:systematic-debugging` para reproducir los fallos en C, distinguir filtro, búsqueda y redacción y localizar las dos posiciones nominales.
- `superpowers:test-driven-development` para las tres rutas de prueba y un segundo ciclo de límites gramaticales.
- `superpowers:verification-before-completion` para cotejar fuentes, contrastes, pruebas, bases e informes.

## Bloqueado

En curso la mutación de la fuente completa.

## Cambiado

- `src/pipeline/plan.ts` separa la apertura y el cierre, identifica el predicado y valida el objeto, el sujeto y los complementos antes de retirar una ocurrencia contextual.
- `tests/pipeline/plan.test.ts` incorpora pares para #0101, #0102 y #0107, sustituciones, extremos Unicode, entradas largas y una propiedad de 120 ejemplos con semilla 101102107.
- `tests/pipeline/run.test.ts` reutiliza setup con búsqueda vacía o tres versiones de registro y observa desde el plan hasta el mensaje que recibe el redactor.
- `tests/eval/bateria.test.ts` altera en memoria la función temporal del cierre de la línea 100 en una prueba separada del recuento de v1.1.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y evidencia de ejecución.

## Encontrado

### Diagnóstico y límites

- Partí de `e46a692947063bddaa5a5a98d211242260ed69e9`. El índice contenía C y no había diferencias sin preparar. El SHA-256 del acumulado preparado y del `codex.diff` de C era `ad87c01298e0a54f884ecaca6b61f0b08f705094e13e2acd1b47817a32403873`. La fuente inicial daba `132556d7671fe3c9cce749002c5731a12492c4a135b1e9aaedcdea2bd62cb81d`. La revisión de C daba `ba92677cd9e88e4814a5c3648e98cfb14af393320bcb6ba1b3965ae0d46b83e3`. El índice se ha conservado.
- `pjm search "F4-FECHAS"` confirmó #0089, #0101, #0102 y #0107, incluidos `evt_f34049eb0b7f40e8ae55` y `evt_b3273bea48ca42e58c7b`. El precheck de run.test.ts avisó de 20 cambios en 30 días. Los demás no dieron avisos. El embudo registra dos consultas en doce réplicas, antecedente histórico. D no mide el efecto de ninguna palanca. La revisión auditada debe ser común a ambos brazos futuros.
- En C, `plan.ts:87-92,105-112,121-123,149` admitía un sufijo de acción y un aparente plural aunque el día cerrara un intervalo o fechara un resultado. A la izquierda del verbo sí se exigían voces concretas. `run.ts:84-98` consume ya el fallo antes de buscar. Basta corregir la decisión en el filtro. Se conservaron detector, esquemas, prompts, fallback, defaultPlan, orquestador, selección de artículo y pruebas anteriores.
- El marco inicial consume día o mes y coma. El marco final consume un día y su introductor con o sin «fecha de». Un antecedente exige «para el/un» y contexto completo. Un solo recorrido localiza el primer verbo de contenido. El análisis se compromete con esa rama. Un sujeto inválido no se reinterpreta como aplicación. Se conservan estado, aplicación con concordancia, regla, cuantía, permiso con infinitivo inicial, identificador legal, contexto doble y mes repetido. Una cita, otra pregunta, una comparación o un segundo periodo dejan material sin consumir y la consulta contextual se detiene.
- El puesto de «tipo(s) de» o «plazo(s) de» admite un solo núcleo de 2 a 48 letras Unicode tras NFC. El predicado y el sujeto que lo siguen lo separan del día. Así cambian aval, canje, queja o reclamación sin codificar materias. Se distinguen palabras gramaticales, deícticos y calendario. El extremo anclado, aun siendo «lunes» o «entonces», no puede ser el argumento de un procedimiento. Los acontecimientos con determinante o modificador y las fechas explícitas tampoco ocupan ese único puesto. «Meses», «años» y «semanas» sin ancla sí pueden ser objetos plurales.
- El cierre largo requiere enumeración o exigencia con objeto plural expreso, artículo y dos núcleos completos. La forma plural regular es solo una condición morfológica. El predicado nominal debe identificar preparación o constancia documental, registro o acreditación, o tramitación administrativa o tributaria. Lo acreditan, por ejemplo, protocolización de actas, archivo de expedientes y formalización de convenios. Se prueban cambios independientes de núcleo, incluida certificación de copias frente a la lectura de saldo en certificación de saldos. Se comprueba el riesgo de una magnitud a fecha o de una obligación con fecha propia de forma común a todos los procedimientos. Desplazamientos, valoración y acciones sin clasificar quedan fuera. Liquidación tiene aquí lectura de trámite solo en el marco acotado y con argumento genérico. Se detienen deudas pendientes, ventanas y saldos. No se elige por lo que encontraría la búsqueda.
- Es un reconocimiento acotado. Una rúbrica legítima fuera del repertorio, una flexión irregular o un nombre compuesto pueden pedir precisión. El puesto abierto no es un etiquetador gramatical y quedan homógrafos posibles. No he encontrado dos expectativas incompatibles en los cruces comprobados. Las sondas no acreditan exactitud jurídica ni cobertura general del español.
- Cada mensaje se normaliza una vez. Se indexan las locuciones por inicio del año y el único detector recorre las menciones con valor, precisión y posiciones. Se intercalan marcas en tramos disjuntos conservando signos y orden. Solo se retiran los años desnudos de las dos locuciones completas tras acreditar el marco en ese mensaje. Una ambigüedad invalida el turno antes de deduplicar. Los demás valores conservan T34 y T39, incluso el mismo año en otro turno. Un valor distinto a su precisión impide buscar. Sin fecha rige hoy. La propuesta solo se contrasta al final.
- Tiempo y memoria O(n) en el total de caracteres con accesos medios constantes a Map y Set. No se vuelven a analizar prefijos crecientes. La localización del verbo y los cortes de cadenas tienen una cantidad constante de recorridos, los núcleos son acotados y las funciones de complemento están ancladas.

### Reproducción

- En la revisión histórica de C, D32 observó seis selecciones de 2020 entre 2013, 2020 y 2025, deteniéndose antes de redactar. Aquí ejecuté el bloque con 2010, 2020 y 2025. En C los doce accesos indebidos del 30 de junio de 2024 emitieron la versión v2020 y solo su texto llegó al redactor. Faltaron ocho consultas. En D el bloque exige el evento de selección y texto exclusivo también en las doce consultas admitidas de las 48. En las otras 36 exige precisar sin selección ni redacción.
- El test propio cruza siete preguntas, cinco historiales, dos propuestas, dos relojes y dos conectores. Las tres versiones sintéticas empiezan el 01-01-2010, 14-07-2028 y 15-07-2028. El día del cambio se exige a7, serie-1, vigencia y referencia 2028-07-14 y el texto exclusivo de la serie en la llamada al redactor. Solo hay una planificación. En el vacío la búsqueda correcta devuelve sin_evidencia. La duda exige fecha_por_precisar, tried vacío y cero búsquedas, lecturas, evidencias, verificaciones y redacciones. Se contrastan la repetición, el conflicto, el historial sin fecha, el turno del asistente y una reformulación fechada por el plan.
- En v1.1 los 105 casos, incluidos los cinco canarios, conservan su fecha en evaluación. En Madrid (2026-12-14), 1991-04-25 y 2065-01-02 conservan su referencia las líneas 1, 71, 81–86, 88 y 90–105. Las otras 80 toman el reloj en cada pasada. Las líneas 97 y 100 conservan 2012-02-01 y 2017-03-02. Las sustituciones positivas y las desviaciones de función se ensayan aparte. Sin cambios en casos, evaluador, juez, sellos ni prerregistro.

### Pruebas y omisiones

- Producción C intacta, primer rojo de 41 fallos y 464 aciertos en los tres archivos. Entre otros, el filtro aceptó «posposición de contratos» y «de entonces», y rechazó el corte inicial con «tipo de licencia». En pipeline hubo una búsqueda en vez de cero para hechos e intervalos y cero en vez de una para aval y reclamación. Falló la transformación de la línea 100. Primer verde de 505/505.
- Segundo ciclo de dos rojos y 505 aciertos. «Qué copias requiere» no abría la pregunta de exigencia y «de cuándo» ocupaba el núcleo nominal. Un contraste auxiliar detectó también demostrativos, interrogativos y la partícula «se». Se acotaron los elementos gramaticales y se admitió el verbo requerir dentro de las mismas construcciones. Verde final de 507/507 sin BD y 906/906 en 21 archivos de pipeline y evaluación.
- General de D con 86 archivos y 2.288 correctas, cuatro omitidas de 2.292. Pasaron tipos, lint, cobertura y duplicados. V8 registró en plan.ts 159/159 sentencias, 18/18 funciones y 105/105 ramas. Los dos duplicados que informa jscpd están en cache/indice y salida, fuera del cambio. La repetición detallada de los adaptadores dio 43 correctas y cuatro omitidas de 47. Una solo se ejecuta fuera de Darwin, dos están condicionadas por la disponibilidad del aislamiento real y la creación del llavero temporal devolvió rc 50. En la revisión histórica de C el coordinador tuvo 2.222 correctas y una omisión, y el ejecutor 2.219 correctas y cuatro omisiones de 2.223.

### Mutación

Se inició la ejecución focal. Hay 510 mutantes en la instrumentación completa.

### PostgreSQL

El contenedor `n8njuridico-db-1` publicaba el puerto 5433. Leí la guarda de `entornoPostgres`, que limita el destino local a 127.0.0.1:5433 y genera `verif_<pid>_<sufijo>`. Consulté el catálogo de mantenimiento y los esquemas solo con identidad propia comprobada. Pipeline usó `verif_53224_1797260082892180900941283857e`. La repetición de los adaptadores usó `verif_67938_1797260329577ea161228b4ce31b7`. En ambas observé information_schema y public. En la general apareció y desapareció `verif_63924_17972602928985a82bde274d44237`, sin asociarle una inspección interna porque el PID del lanzador correspondía a pnpm. El catálogo también mostró bases de otras tareas. No las abrí ni las retiré. Pendiente de cotejo al fin de la mutación.

### Huellas SHA-256

```text
576c30ff1da715182353d9ff517a761259e6ffabf3fb0a7052929e42373c41e9  ENCARGO A
6a97f39ab3b2214c68a065800c29aabf355ceb426c8200b643ba63c5541b290a  ENCARGO B
00744190a11cde223339c9ef903e6e21655564731b04b6ad3a9cb408f6a7dce5  ENCARGO C
9c38507731184733ae3f3059c5b21792b52e6f217c5771127744dbf388b4e388  git diff --binary HEAD
2e8d955de14a0dde00cafaffaaa4524cdb994c41fcc24385b17acef7500d5aa3  git diff --binary
e16378ad3c3b6bd2c14689f5714f2bd49f34a764a2ebcecf85f17a2983f4cc33  src/pipeline/plan.ts
3ea5699d8082a5708c5cd2e18a672ed46f0038ce080893052fc20090883d7a25  tests/pipeline/plan.test.ts
74b708d17da7bbc87e2f43d761378d2b7dea9ac0e76b12f9ddc4c163e7a83dcc  tests/pipeline/run.test.ts
c2a6c8b1960afb052c1aa149f8a00413a377871ab1bb85b228c6fd140255f5c7  tests/eval/bateria.test.ts
7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f  eval/cases/v1.1.jsonl
a01aec4e69aeeb848e27934a304d346c38c57b071b0db29e9aa5dde6b7191bb7  contraste-105.sh
6870c962dea687634cce0c46bfae2227699ce882d96456be2c39b87b2697f5c0  contraste-b.sh
7ef6d57633829c62421358f5cab3aed6db8794ff7f0d6d2a28e49383cfeffca7  contraste-c.sh
4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f  contraste-funcion.sh
e50f7375f480abf68f63b613dd379c05b841f3f86f6c794a2ffa8431dd67ba61  contraste-relevo-c.sh
c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4  cortes.sh
a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d  inicial.sh
c17317b76d14851fa38963d2c49c7f8d2817508ba7c6ca1befbee358f2d5fbc5  matriz-b.sh
349810a9cc180085ddc2e0789a75fd202ede133d487d010db1bd8107969c4af5  matriz-c.sh
d7a6a1b83c03e7e74f9b4cb68e69704c7b0aa8f71b8ecf0693d04edbe0ad58de  neutral.sh
0fe33371b0de81a030f841cce4fe19b896e0d457766e855a56e5b3f09dd2ad54  periodos.sh
f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131  rangos.sh
b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91  sintagmas.sh
fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56  sonda-fechas.sh
174c211c7702fb6acf3981f34fb3832d53292fd1e4ad2314b1397e2754b6aad5  sonda-pipeline.sh
9ccd5aa18624b4d8c107b9497e9eea09b92b1c0402b3094df8efee63b2f41867  sonda-reglas.sh
```

## Órdenes ejecutadas

Desde la raíz asignada en zsh con `export TMPDIR="$PWD/tmp_codex"`, `s="$TMPDIR/salidas"`, `p=/Users/fonsi/Documents/n8nJuridico`, `d="$p/tmp_codex/salidas/coord-relevo/fechas"`, `r="$p/docs/encargos/RECIBOS"`, cachés de TSX y compilación de Node desactivadas y N8N_LIVE=0. Salidas completas de D bajo `tmp_codex/salidas/D-*`. Los tiempos incluyen la espera en la cola compartida.

1. `pwd`, `git status --short`, `git rev-parse HEAD`, `git diff --stat`, `git diff --quiet`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256 src/pipeline/plan.ts eval/cases/v1.1.jsonl`, `shasum -a 256 "$r"/20261214_F4-FECHAS{,B,C}/ENCARGO.md "$r"/20261214_F4-FECHASC/{codex.diff,REVISION.md}`, rc 0 cada una.
2. Lecturas locales con `ls`, `wc -l`, `cp`, `nl -ba`, `head`, `tail`, `sed -n`, `grep` y `rg` sobre AGENTS, mapa, decisiones, Plan 5, embudo, páginas de conocimiento, guía de Vitest, skills, recibos T34/T39 y A–C, devolución, registro, guiones, fuentes, pruebas y configuración, rc 0 en las lecturas. `rg -i 'F4-FECHASC|reprogramación de pagos|fecha_por_precisar' docs/`, rc 0. En el principal, `pjm brief`, `pjm search "F4-FECHAS"`, `pjm precheck src/pipeline/plan.ts`, `pjm precheck tests/pipeline/plan.test.ts`, `pjm precheck tests/pipeline/run.test.ts` y `pjm precheck tests/eval/bateria.test.ts`, rc 0 cada una.
3. `shasum -a 256 "$d"/{contraste-105,contraste-b,contraste-c,contraste-funcion,contraste-relevo-c,cortes,inicial,matriz-b,matriz-c,neutral,periodos,rangos,sintagmas,sonda-fechas,sonda-pipeline,sonda-reglas}.sh` y `shasum -a 256 -c "$s/D-huellas.txt"`, rc 0 inicial, intermedio y final del cotejo. Los dos bloques propios se extrajeron literalmente de `$r/20261214_F4-FECHASD/ENCARGO.md` con `sed -n '76,129p'` y `sed -n '137,155p'`, rc 0. Una invocación separada `/bin/zsh -e "$d/<nombre>.sh"` por fila del cuadro, sin interrumpir por rojos. Para los dos bloques, `/bin/zsh -e "$s/D-versiones.txt"` y `/bin/zsh -e "$s/D-acuerdo.txt"`. Contienen las órdenes del encargo con `env -i`, `GIT_DIR=/nonexistent` y `node --import tsx --input-type=module`. Las columnas de rc y segundos corresponden a C, primera implementación y D final, respectivamente. Cada denominador se conserva por separado.

| Control | Casos | C rc / tiempo | Intermedio | D rc / tiempo | Diferencias en C | Diferencias en D |
|---|---|---|---|---|---|---|
| contraste-105 | 105 × 4 relojes | 0 / 0.515s | 0 / 1.939s | 0 / 0.745s | 0 | 0 |
| contraste-b | 80 | 0 / 0.453s | 0 / 1.239s | 0 / 0.621s | 0 | 0 |
| contraste-c | 856 | 0 / 0.522s | 0 / 1.332s | 0 / 0.662s | 0 | 0 |
| contraste-funcion | 84 | 0 / 0.602s | 0 / 1.198s | 0 / 0.813s | 0 | 0 |
| contraste-relevo-c | 80 | 1 / 0.729s | 0 / 0.846s | 0 / 0.684s | 12 indebidas y 16 omitidas | 0 |
| cortes | 64 | 0 / 0.530s | 0 / 1.029s | 0 / 0.711s | 0 | 0 |
| inicial | 80 | 0 / 0.613s | 0 / 1.629s | 0 / 0.714s | 0 | 0 |
| matriz-b | 32 | 0 / 0.692s | 0 / 1.098s | 0 / 0.795s | 0 | 0 |
| matriz-c | 100 | 0 / 0.520s | 0 / 1.387s | 0 / 0.740s | 0 | 0 |
| neutral | 80 | 0 / 0.643s | 0 / 1.143s | 0 / 0.618s | 0 | 0 |
| periodos | 216 | 1 / 0.670s | 0 / 0.934s | 0 / 0.682s | 34 indebidas y 24 omitidas | 0 |
| rangos | 32 | 0 / 0.562s | 0 / 0.812s | 0 / 0.606s | 0 | 0 |
| sintagmas | 20 | 0 / 1.151s | 0 / 0.814s | 0 / 0.559s | 0 | 0 |
| sonda-fechas | 105 × 2 y pares 97/100 | 0 / 0.608s | 0 / 0.767s | 0 / 0.569s | 0 | 0 |
| sonda-pipeline | 6 | 0 / 0.603s | 0 / 0.974s | 0 / 0.570s | 0 | 0 |
| sonda-reglas | 14 × 2 | 0 / 0.497s | 0 / 1.806s | 0 / 0.724s | 0 | 0 |
| versiones | 48 | 1 / 0.510s | 0 / 1.053s | 0 / 1.009s | 12 indebidas y 8 omitidas | 0 |
| acuerdo | 4 × 16 | 1 / 0.522s | 0 / 0.888s | 0 / 0.759s | 8 errores por verbo para saldos | 0 |

En el acuerdo, con «documentos enumeraba» y «requisitos exige», liquidación de impuestos dio 8 admisiones correctas de 16 por verbo tanto en C como en D. Determinación de saldos pasó de 8 indebidas de 16 a 0 de 16 por verbo. En neutral el literal sigue ausente de producción. La variante final-sinonimo también pasó. Sonda-fechas dio cero rojos y cero diferencias adicionales.

4. `cat >> tests/pipeline/plan.test.ts` y ediciones mediante `python3 -` en los archivos permitidos, rc 0. Orden focal en cada ciclo con `timeout -k 6 288 /bin/zsh -c` y la invocación siguiente.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
```

5. `pnpm exec eslint src/pipeline/plan.ts tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts`, rc 1 con complejidad 11 en el nuevo recorrido de run.test.ts. Explicité la comprobación de cada lectura. Repetición rc 0. `pnpm exec tsc --noEmit --incremental false` rc 0. Auxiliar de siete preguntas inicialmente sin cargador, rc 1 por importación. Con `GIT_DIR=/nonexistent node --import tsx --input-type=module`, rc 1 antes y 0 después del segundo ciclo.
6. `docker ps --format '{{.Names}} {{.Ports}}'`, `node herramientas/pesado.mjs estado` y `docker exec n8njuridico-db-1 psql -U chat -d postgres -XAtc "select datname from pg_stat_database where datname ~ '^verif_' order by 1"`, rc 0. La consulta de esquemas en cada temporal identificada por el PID propio usa `select nspname from pg_namespace where nspname !~ '^pg_' order by 1`. No hubo consulta a bases de otros trabajos. `printenv GITHUB_ACTIONS` rc 1 por ausencia. No había .env.local en el árbol. `ps` denegado en la consulta auxiliar de procesos, rc 127 en zsh. Se usaron el PID del lanzador y el catálogo.
7. Órdenes con verificador bajo `timeout -k 5 282 /bin/zsh -c`. Solo las focales y pipeline/evaluación acreditan el entorno sin Git en las pruebas solicitadas. El verificador general limpia las variables Git. El cuadro de ejecuciones detalla rc y tiempos por intento.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose
```

```text
orden rc tiempo
rojo 1 32.022s
lint-pruebas 1 2.776s
lint1 0 3.408s
tipos1 0 36.483s
verde1 0 106.064s
rojo2 1 132.650s
verde2 0 219.822s
pipeline 0 210.689s
general 0 196.297s
omitidas 0 10.263s
```


8. `awk 'END {print NR}' src/pipeline/plan.ts`, `stat -f "%i %m %z" reports/mutation/mutation.json`, `cp reports/mutation/mutation.json "$s/D-<intento>.json"` para cada informe nuevo y `shasum -a 256`, rc 0. Se apartó el informe antiguo como D-anterior-C.json. La resolución directa del paquete de instrumentación desde la raíz no lo encontró. Con `createRequire` desde el core instalado se resolvió la dependencia. El primer inventario con `node --input-type=module` dio rc 1 por faltar isDebugEnabled en el registrador, corregido con rc 0. Las definiciones de mutator del esquema local fijan plugins null y excludedMutations vacío. No hay ignorers configurados. Inventario final en D-inventario.json. El recuento en Python comprueba bytes, ruta, líneas y columnas de inicio y fin, mutador y sustitución, pasando las posiciones internas de base cero a base uno. El inventario no aporta puntuación.
9. `git diff --check HEAD`, `git diff --check`, `git diff --cached --check`, `git diff --stat HEAD`, `git diff --binary HEAD | shasum -a 256`, `git diff --binary | shasum -a 256`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256 -c "$s/D-final-archivos.txt"` y `git status --short`, rc 0. Sin commit ni cambios en el índice.

Siguiente paso: Completar el análisis de mutación sobre estos mismos bytes.
