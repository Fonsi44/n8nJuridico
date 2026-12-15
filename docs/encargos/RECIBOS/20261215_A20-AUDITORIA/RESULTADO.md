# A20 · Dictamen de auditoría cruzada D33

**Mantener AUDITADO_HASTA en 5797053.** Un P1 nuevo permite retirar un worktree aunque su recibo no conserve los bytes originales. Hay además dos P2 y tres P3 nuevos. No observé pérdida de datos del proyecto. El autor debe corregir el cierre y el auditor repetir la prueba antes de avanzar.

Rango `579705314179245a02b3a2abcf563848805874f7..794f88d6cb602aecda1155705590fc503a0268bb`. HEAD coincide. El selector del proyecto devuelve los mismos 51 pendientes en el mismo orden y excluye 22. Revisé mensaje y parche mediante `git show` individual. En fc5096d limité el parche a `herramientas/lib/codex.test.mjs` y en 0419255 a ese archivo y `docs/conocimiento/paginas/encargos-codex.md`. Las integraciones citadas en los recibos solo sirven de contraste de sus afirmaciones.

## Skills usadas

- `superpowers:requesting-code-review` para fijar base, punta y criterios, con dos revisores independientes de recibos F0 y censo. Reproduje sus observaciones principales.
- `superpowers:verification-before-completion` para repetir las pruebas, comprobar códigos de salida, alcance y estado del árbol. Leí AGENTS.md, el mapa, D33 y encargos-codex. La tarea es de lectura, sin implementación ni ciclo rojo-verde.

## Bloqueado

- El P1 impide recomendar el avance. No cambié la marca ni projectmem. La aceptación del riesgo anterior #0162 necesita la evidencia indicada en A20-02.
- No se hicieron llamadas a modelos, red, operaciones con bases de datos, mediciones de pago ni lecturas de secretos. No verifiqué en vivo EUR-Lex, fuentes externas, credenciales, el entorno de custodia ni la extracción privada del piloto. Las pruebas sobre el censo validan lo publicado, no la exhaustividad jurídica de la copia.
- El worktree carece de tsx y zod. Usé Node 24.22.2 para extraer las funciones concretas de fechas y publicación. No ejecuté la suite completa, Stryker ni verificaciones que escribieran fuera del alcance. Las cifras históricas de esas puertas se atribuyen a los recibos.

## Cambiado

Solo entregables de auditoría. Cada expansión de los grupos de salidas se enumera en `salidas/inventario.txt`.

- `tmp_codex/RESULTADO.md` — dictamen y reproducción.
- `tmp_codex/salidas/01.txt` a `51.txt` — un git show por pendiente, en orden, con filtros para los dos mixtos.
- `tmp_codex/salidas/` — índices, consultas, fixtures, resultados y órdenes de repetición según inventario. Ningún cambio versionado.

## Encontrado

Todas las órdenes siguientes parten de la raíz, con `export TMPDIR="$PWD/tmp_codex" S="$PWD/tmp_codex/salidas"`. Las pruebas de contraejemplo devuelven 0 si se pudo observar el comportamiento. Ese código no significa que se cumpla la propiedad examinada.

### A20-01 · P1 · El cierre forzoso puede perder datos de un devuelto

20bbca0, `herramientas/codex.mjs:337-339,357-358,375-387` y `herramientas/lib/codex.mjs:236-245`. El commit anunciado como memoria de reservas también introdujo el cierre destructivo. Tanto al guardar como al comparar se convierte el diff a UTF-8. Git trata como texto un fichero sin NUL en Latin-1. Node sustituye el byte inválido por U+FFFD en las dos lecturas. El comparador acepta la igualdad y permite `worktree remove --force`. La exclusión de binarios no cubre este caso.

`node "$S/cierre.mjs"` (0). Con Git real en una carpeta desechable y el predicado de producción, revisión NO, último recibo, rama en main y sin lanzar, el original `636166e90a` se restaura con `git apply --cached` como `636166efbfbd0a`. Salida `bytesIguales false motivo null`. El control UTF-8 vuelve idéntico y el de NUL se bloquea. Se comprobó la autorización y la restauración, sin ordenar el cierre de un worktree de proyecto. El riesgo es perder la única copia recuperable del trabajo no integrado. Comparar y conservar bytes o rechazar el cierre si la conversión no es reversible. Probar también recibos antiguos ya convertidos.

### A20-02 · P2 · La condición para acreditar A19 no queda respaldada

590b452 y 518c545, `docs/encargos/AUDITADO_HASTA:1` y `docs/encargos/RECIBOS/20261214_A19-AUDITORIA/REVISION.md:11-15` frente a `RESULTADO.md:3`, `docs/DECISIONES.md:35` y `.projectmem/issues/0162-*.md:4-5`. La revisión atribuye al propietario la aceptación del riesgo en encargos lanzados por Claude. La nota de las 20:17 limita el descarte al uso sin ese perfil. La corrección de las 20:29 confirma que A19 sí lo usó y mantiene la incidencia abierta. La marca avanzó con un P1 previo y una justificación que las fuentes consultadas no acreditan para ese modo.

`sed -n '11,15p' docs/encargos/RECIBOS/*A19*/REVISION.md` y `sed -n '4,5p' .projectmem/issues/0162-*.md` (0). `pjm search "ctx-aislado"` desde el principal (0) devuelve los mismos dos eventos, evt_a1c9486826b54337bd01 y evt_df99122e45d24e41829e. `pjm search "riesgo aceptado"` (0) sin coincidencias. **Sospecha** que no haya autorización posterior fuera de lo consultado. El defecto comprobado es de trazabilidad. Adjuntar la aceptación específica o reconsiderar la acreditación previa. No duplicar #0162 ni inferir una fuga.

### A20-03 · P2 · La petición confunde HEAD con los archivos que lee el auditor

37d9f1a y 518c545, `herramientas/auditar-claude.mjs:77-82,103-117` y `herramientas/lib/auditar-claude.mjs:122-126`. Se calcula la lista entre dos commits y se asegura que todo archivo ausente es idéntico en el árbol actual. No hay comprobación del índice ni del directorio de trabajo. Esto permite atribuir cambios locales al commit auditado.

`node "$S/anexos.mjs"` (0). Extrae la función real sin arrancar la CLI. En un repositorio efímero con HEAD en 794f88d y AGENTS.md modificado localmente, Git devuelve `cambio AGENTS.md`, el anexo `lista (ninguno)` y la instrucción `los que no salen ahí están igual en el árbol actual`. Distinguir expresamente el árbol de HEAD de la copia leída y comprobar su coincidencia o entregar una instantánea del commit. Se reproduce la instrucción falsa, no una respuesta real del auditor.

### A20-04 · P3 · El límite anunciado en bytes se mide en unidades UTF-16

518c545, `herramientas/auditar-claude.mjs:72,92-97` y `docs/conocimiento/paginas/criterio-auditor.md:16-19`. `node "$S/anexos.mjs"` (0), doble local de Git con 300 000 letras á. Se escribe un anexo de **600 090 bytes** sin recorte frente a 409 600. El mensaje de recorte también usa `length`. Medir el UTF-8 escrito, reservar espacio para el aviso y no partir caracteres. El tope de diez sí funciona, aparecen 1000010 y 1000011 como sobrantes.

### A20-05 · P3 · El control del denominador acepta un lote imposible

8ecc8c1, `docs/evidencia/2026-12-15-vigencias.py:51`. `python3 -B "$S/censo.py"` (0). El lote 4 tiene 1792 elegibles, 12 vacías y 3 redacciones con señal estable. Al poner en memoria `f[4][9]=f[4][8]`, el validador acepta que las 12 elegibles estén vacías y conserve las 3 con señal. Devuelve 52 504 elegibles y 3 bloques estables. El máximo de dos cotas permite solapar conjuntos disjuntos. Exigir además vacías más redacciones de bloques estables. No sumar todas las parciales sin distinguir versiones. El JSONL publicado está intacto y da 54 284.

### A20-06 · P3 · El control independiente de 2408 casos no viaja con el recibo

9e0ad62 y 109f686, `docs/encargos/RECIBOS/20261215_F0-CONTEXTO/ENCARGO.md:8,31,40,43`, `RESULTADO.md:21,48` y `.gitignore:10`. `git ls-files '*regla-anios*' '*regla-cuerpo*' '*regla-reservas*'` (0) sin rutas. `git check-ignore -v tmp_codex/mesa/coordinador/regla-anios.cjs` (0) devuelve `.gitignore:10:tmp_codex/`. `test -f tmp_codex/mesa/coordinador/regla-anios.cjs` (1). Hay constancia de ejecución, pero la orden registrada no se puede repetir desde HEAD. Preservar el oráculo o su generador con huella en una ubicación reproducible fuera de los recibos. Este control es de desarrollo.

### Seguimientos y matices sin nueva incidencia

- **#0206, P2 ya registrado.** 109f686, `docs/encargos/RECIBOS/20261215_F0-CONTEXTO/REVISION.md:10` y `src/pipeline/plan.ts:53,84-89`. `node --disable-warning=ExperimentalWarning "$S/fechas.cjs"` (0). «SMI a comienzos de 2018 euros» devuelve 2026-12-14 y con «del» devuelve null. «A partir de» invierte el resultado al usar «del». Con «o 900 euros» todas dan null. La aprobación cubre las formas enumeradas y deja esa asimetría. `pjm search "locuciones"` (0) confirma #0206.
- **Publicación parcial.** `docs/encargos/RECIBOS/20261214_F0-JUEZB/ENCARGO.md:14`, `eval/run.ts:718-734,805-815` y `tests/eval/run.test.ts:1062-1068`. `sh "$S/f0-publicacion.sh"` (0) simula en memoria dos EACCES, al retirar el temporal r2 y el definitivo r1. Se observa `AggregateError [ '/r1.json' ] { v1Aprobada: true, aprobadoDesarrollo: false }`. Se habían ejecutado las tres réplicas y el fallo se propaga. La devolución ya contempla la retirada fallida. Un informe aislado no acredita publicación completa. Conservar los pendientes y comprobar el conjunto antes de interpretar el veredicto.
- **A19-05/06.** La sonda de anexos reconoce 5797053 y 5689830. Con Opus presente, Fable 5.1 da false y 5.2 true. El JSON acredita uso declarado, no el contenido del asesoramiento. Un hex sin resolver queda omitido deliberadamente en `herramientas/auditar-claude.mjs:86-87` para filtrar fechas y huellas. El doble muestra solo la rama ausente codex/deadbeef1. La prueba unitaria de la instrucción con ausentes inyectados no acredita un aviso para todo hash.

### Examen de los 51 pendientes

Los números remiten a `salidas/NN.txt`. `indice.txt` relaciona número, hash y rutas, `recibos.txt` resume revisiones y `contraste.txt` compara los árboles. Agrupo motivos consecutivos cuando una devolución explica el encargo siguiente.

| N.º y commit | Decisión y contraste |
|---|---|
| 01 37d9f1a | Eliminar la exigencia de letras y comprobar salidas de ambos modelos resuelve los ejemplos de A19. Véase A20-03. |
| 02 590b452 | La marca coincide con la punta de A19. Agrupar por bloque consta como regla operativa. Reserva A20-02. |
| 03 e04000c, 04 ace842a | El primer diseño comprueba el PID del indicador. La enmienda distingue el segundo cerrojo residual tras adquirir el primero. No extender la regla a cualquier lock. |
| 05 518c545 | La lista precede al parche y se anuncian sobrantes. A18 queda subsumida en A19, con #0182 aparte. A20-02 a 04. |
| 06 fc5096d, 07 3f15556 | Los dos tests usan el PID vivo del padre y pasan. El recibo explica el cambio de 1234. Fable queda como advisor. No se reauditó la implementación de señales. |
| 08 257045e, 09 03e9bd4 | La fase 0 precede a la medición y la beta condiciona EUR-Lex. La segunda sonda atribuye el 200 a la clave propia del servicio. El 500 inicial queda como antecedente. Sin prueba externa. |
| 10 4629979 | Cero errores técnicos coincide en la punta con eval/judge.ts:239-254 y la enmienda. La documentación precedió a la integración 7357ab8. |
| 11 56b5e4a | Seis encargos distinguen fecha, guardado, entrada, excepciones, réplicas y reservas. Cada decisión posterior se puede seguir por tarjeta. |
| 12 9ad42de | Aprobación de ERRORES con límite #0183. CHAT y RESERVAS se devuelven por registro que puede lanzar y serialización de cargos. |
| 13 f304bb3 | El contador tenía prueba funcional pero el POST intentaba abrir pool sin la guarda. ENTRADAB exige aislarla. |
| 14 f5b584a | El enlace creado antes del fallo de limpieza explica JUEZB. El META original registra 143, con resultado y sin aprobación. |
| 15 b4a0a3c | CHATB conserva el evento terminal. Una subclase del array aún podía ocultar cargos, lo que justifica RESERVASC. |
| 16 eac2ab0 | El uso cuantitativo de «hasta» explica la devolución de ANIOS. |
| 17 fdb34ea | Cierres #0166 y #0167 ligados a integraciones reales. Se acepta ENTRADAB y se devuelve RESERVASC por doble lectura de un getter. |
| 18 4392935 | JUEZC debe agotar los pendientes tras la publicación y distinguir ese fallo. El bucle de eval/run.ts:735-747 lo refleja. |
| 19 f5ba869 | La conciliación aprobada coincide con 2dcda41. La longitud del segundo importe no debe decidir el sentido del primero. |
| 20 ff804a5 | JUEZC conserva #0184 y #0185. ANIOSD acota las alternativas para no perder la fecha independiente. |
| 21 d3d26f5 | La nota de RAG propone experimentos. Las cifras externas no acreditan mejoras del producto. |
| 22 35e6d3d, 23 00ce8fe | CORTE distingue interrupción y liquidación. CONEXION aborda la incertidumbre antes de respuesta. Coinciden los 302 mutantes únicos, la huella de plan.ts y las 193 diferencias, 192 a Killed y una a RuntimeError. |
| 24 afe13da | Referencia por párrafo y cita compatible con LF en src/sources/boe/parse.ts:133-137. Búsqueda y respuesta con oráculo tienen funciones separadas. |
| 25 dce61da | Controles por lote y escenarios distinguen aclaraciones. Se verifican 32 lotes de 18 controles en el inventario corregido. |
| 26 20bbca0 | #0187 coincide con 54598e7. La modificación adicional de cerrar es material y produce A20-01. |
| 27 712283c | La puerta web exige evidencia puntuable por fuente, incluida la caché. Coherente con el recibo posterior de #0163. |
| 28 6bfdc42, 29 d6056d7 | C separa el fallo previo de herramienta y D la clasificación de órdenes literales. No implican protección ya desplegada. |
| 30 825a3b3 | El oráculo no delega la vigencia en el índice. La reconstrucción de CORTE y CONEXION da 7a1f112 y 61d7ff1 y cero diferencias en rutas entregadas. |
| 31 e162937 | Un HTTP exitoso con cuerpo ilegible requiere control propio. Las revisiones siguientes explican el alcance del SDK. |
| 32 1ef63f4 | El primer recuento es histórico. No usarlo para concluir estabilidad con rúbrica común. |
| 33 fe4f2cd | Se exige versión y pasajes de desarrollo antes de usar referencias. No acredita la mitad ciega. |
| 34 e6e2a9d | El fixture devuelve 10 M en vez de 1 M tras el corte y ningún diagnóstico para H09-TARJETASB en el plan equivocado. El control H10-OTRA sí falla. Se sostienen ambos encargos. |
| 35 4de9e6e | Separar rúbrica y cuerpo antes de normalizar elimina una fuente de coincidencias falsas. Las filas por sí solas no prueban distintas vigencias. |
| 36 14a1905 | CUERPOB exige separar lectura e internos. La equivalencia de reintentos necesitó la revisión posterior. |
| 37 32fe168 | El plazo y los avisos se incorporan a E. La huella 9d1d621 del parche C coincide y git apply --check pasa. |
| 38 9d54706, 39 b8f329d | El inventario corregido distingue coincidencias únicas de múltiples filas. El validador devuelve tres estables, dos únicos y cinco solo parciales. |
| 40 9e0ad62 | Las cuatro reparaciones separan contexto, longitud, registro y vigilancia. A20-06 limita la reproducción. |
| 41 2beae2a | Separar custodia y sello es consistente con D30. El segundo intento solo tras parsePlan nulo y el plan por defecto coinciden con src/pipeline/run.ts:92-93. |
| 42 0419255 | En las dos rutas permitidas la guía exige mutantes puntuables y el fixture usa Killed. La prueba de configuración limpia el entorno Git antes de usar su repositorio. Ambas variantes pasan. |
| 43 0555cb9 | La devolución distingue el error de conexión transformado por el SDK. REFERENCIASB pide acreditar las decisiones antes de validar. |
| 44 fbb109d, 45 0001bdc | La referencia al PDF convertido resuelve la ambigüedad de páginas en el plan, con implementación pendiente. T49-INTEGRARB responde a git add -A en herramientas/codex.mjs:464. |
| 46 a2f4977 | El bloqueo previo se atribuía al primer caso. La devolución de VIGILANCIA y el control externo del SDK para CUERPOC separan dos fallos diferentes. |
| 47 8ecc8c1 | Custodia exclusiva y separación de inicios distintos corrigen el criterio temporal. Queda A20-05. |
| 48 109f686 | El árbol de CONTEXTO coincide con lo integrado. La aprobación limitada deja #0206. VIGILANCIAB mueve la comprobación antes de validar. |
| 49 09405c5, 50 1b8b7b1 | Las cifras sostienen 1695/54 284 = 3,12 % de pérdida por formato y un estable con varios inicios. Ocho bloques no justifican revisar las cuotas ni prueban por sí solos derogación. |
| 51 794f88d | F exige interpretación compartida y pruebas con datos inertes. La huella 71aee16 del parche D coincide y git apply --check pasa. Es una especificación pendiente. |

## Órdenes ejecutadas

`sh tmp_codex/salidas/verificar.sh` (0) reproduce desde la raíz el contraste local. Los guiones conservan argumentos, variantes y filtros. Las consultas de memoria son solo de lectura desde `/Users/fonsi/Documents/n8nJuridico`. Códigos agrupados cuando la misma orden se repitió.

| Orden | Código y resultado |
|---|---|
| `ctx_resume`, `ctx_execute`, `pwd`, `mkdir -p "$S"`, `git status --short`, `git rev-parse HEAD`, `git rev-list --count "$A..$B"` | 0 en los bloques, sin sesión previa, árbol limpio, 73 commits. |
| `pjm brief` y `pjm search` de D33, 0162, 0206, D7 relajado, locuciones, ctx-aislado, riesgo aceptado | 0 cada una. Las claves numéricas solas no devolvieron resultados. |
| `node "$S/rango.mjs"`, `python3 "$S/show.py"`, `python3 "$S/recibos.py"` | 0 cada una. `git rev-list --reverse` y 51 `git show <hash> [-- rutas]`, todos 0. Dos filtros exactos. |
| `python3 "$S/contraste.py"` | 0. `git show`, `read-tree`, `apply --cached`, `write-tree` y `diff --name-only` con índice y objetos temporales, todos 0. Nueve árboles F0 sin diferencias en los archivos entregados. |
| `git apply --check docs/encargos/RECIBOS/*_H16-GANCHOS{C,D}/codex.diff` por separado | 0 y 0. Solo comprobación. |
| `sh "$S/tests.sh"` | 0. `node --test herramientas/lib/auditar-claude.test.mjs` 13/13 y `node --test --test-name-pattern=… herramientas/lib/codex.test.mjs` 7/7. Los cuatro procesos dieron 0 al ejecutar normal y con GIT_DIR=/nonexistent. TMPDIR del segundo se anida en salidas para confinar sus fixtures. |
| `node "$S/anexos.mjs"`, `node "$S/cierre.mjs"`, `node "$S/motivos.mjs"` | 0 cada una en ambas variantes. La parte de HEAD del primer guion solo se ejecuta en modo normal. El cierre usa su propio Git temporal. |
| `node --disable-warning=ExperimentalWarning "$S/fechas.cjs"`, `sh "$S/f0-publicacion.sh"`, `python3 -B "$S/censo.py"`, `cmp` de las cinco parejas | 0 cada una, resultados idénticos con y sin GIT_DIR. |
| `shasum -a 256` de JSONL, generador y SQL, `python3 -B` con validar 0, controles de lotes, alteraciones sintéticas y cotejo de huellas | 0 en la revisión independiente. Los datos privados no se reconstruyeron. |
| `git log`, `git diff`, `git ls-files`, `git check-ignore -v`, `git show`, `rg`, `grep`, `sed`, `nl`, `awk`, `head`, `tail`, `wc`, `cut`, `sort`, `uniq`, `paste`, `ls`, `node -v`, `cat`, `printf`, `python3` para consultas, preparación y limpieza de fixtures | 0 en los controles positivos. Búsquedas sin coincidencia y test -f del oráculo dieron 1. ls de dependencias ausentes falló. |
| `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx "$S/fechas.cjs"` | 1 en dos intentos por ERR_MODULE_NOT_FOUND. Sustituido por extracción de líneas 51-90 mediante node:module. |
| `node "$S/cierre.mjs"` al ampliar la prueba de restauración | 1 en tres intentos por reutilizar el índice de control dentro del fixture. Separado por muestra y repetido con 0. Fallo de preparación, excluido del dictamen. |

Siguiente paso: el autor debe impedir el cierre con pérdida de bytes y acreditar la decisión sobre #0162. Coordinación registra los P2 y P3 y solicita la repetición de A20 antes de mover la marca.

