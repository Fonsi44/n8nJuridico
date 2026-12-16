# A23 · Auditoría cruzada D33

**Mantener AUDITADO_HASTA en 5797053.** Reproduje el P1 de #0255 y otra variante con un conversor de Git. El cierre puede autorizar la retirada de un árbol cuyo parche no recupera los bytes originales. No retiré ningún árbol del proyecto ni constaté pérdida real. El autor debe corregirlo y el auditor repetir las pruebas antes de avanzar.

Rango `579705314179245a02b3a2abcf563848805874f7..4ecf93e8789e01bae530a923d398f0edae46c86f`. HEAD coincide con el extremo superior. Examiné los 85 commits indicados de los 128 del rango. [Inventario por commit](salidas/inventario.md) con asunto, alcance y recibos, y un `git show` por prefijo en `salidas/<hash7>.txt`. En fc5096d limité el diff a `herramientas/lib/codex.test.mjs`. En 0419255 añadí solo `docs/conocimiento/paginas/encargos-codex.md`. El dictamen cuenta problemas vigentes, incluidas las repeticiones de A22. Conviene actualizar las incidencias existentes sin duplicarlas.

## Skills usadas

- `superpowers:requesting-code-review` para contrastar por separado las decisiones de evaluación y las revisiones F0. Reproduje los casos determinantes.
- `superpowers:verification-before-completion` para repetir las pruebas con Git normal y aislado, comparar resultados y comprobar el alcance.
- `cierre-de-sesion` en la parte aplicable al ejecutor de Codex, con estado, lint y este recibo. Preparar e integrar encargos corresponde a coordinación.

## Bloqueado

- D33 impide recomendar el avance por A23-01. En esta revisión de solo lectura no corresponde modificar el producto, la marca, las incidencias ni los recibos históricos.
- No se reprodujeron consultas externas, configuración efectiva de cuentas y servicios, consumos, aislamiento del custodio, ensayos privados ni extracción del corpus. Los controles de datos se hicieron con los agregados publicados y fixtures. No se abrió la mitad ciega. Sin APIs ni bases de datos.
- El lint funciona en el worktree. Con `GIT_DIR=/nonexistent` sale 1 porque enumera rutas mediante `git ls-files -z`. Los 38 tests seleccionados sí pasan en ambos entornos. No ejecuté la verificación global, mutación ni compilación porque excederían las escrituras permitidas. No hay implementación para un ciclo rojo/verde.

## Cambiado

- `tmp_codex/RESULTADO.md` contiene este dictamen.
- `tmp_codex/salidas/<hash7>.txt` conserva los 85 diffs y mensajes, desglosados en [estados.txt](salidas/estados.txt) con su código de salida.
- `salidas/rango.txt`, `inventario.py` e `inventario.md` registran pertenencia, alcance y cotejo de recibos.
- `salidas/tests.sh`, `tests.txt`, `lib-*.txt` y `codex-*.txt` recogen las pruebas de herramientas.
- `salidas/cierre.mjs`, `pruebas.mjs`, `ensayos.sh`, `ensayos.txt`, `cierre-*.txt`, `pruebas-*.txt` y `probe-*.txt` documentan el cierre, anexos y acreditación del asesor. Los archivos probe corresponden al control exploratorio de idioma y color.
- `salidas/publicacion.mjs` y `pub-*.txt` reproducen la recuperación parcial en memoria.
- `salidas/documentos.sh`, `docs-*.txt`, `cotejo.sh` y `cotejo.txt` contienen los controles documentales y huellas. Todas esas rutas dependen de `tmp_codex/`. Sin cambios versionados.

## Encontrado

Las órdenes parten de la raíz con `export TMPDIR="$PWD/tmp_codex"; S=tmp_codex/salidas`. En los fixtures que crean repositorios, Git solo opera en directorios desechables bajo salidas.

### A23-01 · P1 · El parche puede perder el original antes de la comparación

`be33d3c` · `herramientas/codex.mjs:337-339,358-359,374-387`, `herramientas/lib/codex.mjs:243-246`, `docs/conocimiento/paginas/trampas-encargos.md:59`. #0255 sigue abierto. La reparación de #0207 sí conserva Latin-1. El problema restante es que ambas lecturas comparan la misma representación que Git ya transformó. Con cero cambios fuera del índice y las demás condiciones satisfechas, el predicado devuelve null y el paso siguiente permite retirar el árbol a la fuerza.

`git config --get core.autocrlf` → `input`. `node "$S/cierre.mjs"` → 0. Guarda y aplica el parche en otro repositorio. Salida de [cierre-normal.txt](salidas/cierre-normal.txt) en orden de bytes de partida, bytes restaurados y motivo de rechazo.

- CRLF → `610d0a620d0a 610a620a null`. Desaparecen dos bytes 0d antes de generar el parche. Los controles Latin-1 y UTF-8 vuelven idénticos.
- Variante adicional con un atributo local `diff=resumen` y `textconv=wc -c` → `00010203040506 2020202020202037206461746f0a null`. Se recupera el resumen de siete bytes en vez del binario. Configuración sintética, sin constancia de ese conversor en el proyecto. El control sin conversor en `node "$S/pruebas.mjs"` sí rechaza el binario.

Verificación exigible tras la reparación del autor. Desactivar conversiones de presentación al producir el parche y comprobar la recuperación frente al archivo real o conservar sus bytes aparte. Desactivar textconv por sí solo deja abierto CRLF. Ambos casos deben recuperar el original o bloquear el cierre.

### A23-02 · P2 · La lista de anexos no demuestra qué rutas siguen iguales

`518c545`, `be33d3c` · `herramientas/auditar-claude.mjs:81-83,93-96` y `herramientas/lib/auditar-claude.mjs:125-127`. #0257. Se compara ya con la copia de trabajo, pero se promete igualdad para toda ruta ausente de un resumen abreviado y potencialmente recortado.

`node "$S/cierre.mjs"` → 0, `stat igual true …/ejemplo.txt | 1 + name-only igual false`. Dos rutas que empiezan por uno/ y dos/ producen la misma representación. Pasar nombres completos sin ambigüedad y señalar listas incompletas. En ese caso el auditor debe abstenerse de inferir igualdad.

### A23-03 · P2 · La marca anterior conserva una condición sin acreditar

`590b452`, `518c545`, `002bf87` · `docs/encargos/AUDITADO_HASTA:1`, `docs/encargos/RECIBOS/20261214_A19-AUDITORIA/REVISION.md:4,11-16`, `docs/DECISIONES.md:35`. Seguimiento de #0256 y #0162. La atribución incorrecta al propietario quedó corregida en el texto. El recibo aún acredita A19 con una condición que él mismo declara pendiente. El encargo D22E acredita que se pidió una reparación.

`sh "$S/cotejo.sh"` → 0. A19 contiene `verificado: SÍ` y «Sigue abierto en #0162». `ls docs/encargos/RECIBOS/*_D22E/` devuelve únicamente ENCARGO.md e INICIO.json. La regla de la línea 8 de `herramientas/ctx-aislado.sb` sigue presente. No probé conexiones ni afirmo que haya ocurrido una fuga. Conciliar la acreditación con la verificación de D22E o una aceptación expresa para ese uso.

### A23-04 · P3 · Un contador mal tipado acredita al asesor

`37d9f1a` · `herramientas/lib/auditar-claude.mjs:101-107`. #0258. `node "$S/pruebas.mjs"` → 0. Con Opus válido, Fable con `true`, `[1]`, `0.5` o `"1"` devuelve `advisor=true, error=null`. El cero se rechaza. La comparación convierte tipos y acepta fracciones. Exigir enteros seguros positivos para ambos contadores. Sin evidencia de que la CLI real haya emitido esos valores.

### A23-05 · P3 · El aviso rebasa el límite y se pierde texto válido

`be33d3c` · `herramientas/lib/auditar-claude.mjs:153-157`, `docs/conocimiento/paginas/criterio-auditor.md:17`. #0258. `node "$S/pruebas.mjs"` → 0, `anexo 409638 cuerpo 409600` y `anexo 409635 cuerpo 409597`. El aviso se suma fuera del presupuesto. La expresión final borra incluso U+FFFD completo ya presente en el original. Contar también el aviso y cortar en un límite UTF-8 válido.

### A23-06 · P3 · Vigencias admite un denominador imposible

`8ecc8c1`, `09405c5`, `48ac093` · `docs/evidencia/2026-12-15-vigencias.py:52` y `2026-12-15-vigencias.jsonl:5`. #0258. `sed '5s/1792/12/' docs/evidencia/2026-12-15-vigencias.jsonl | python3 -B docs/evidencia/2026-12-15-vigencias.py validar 0` → 0, `elegibles: 52504`. El lote 4 contiene 12 vacías y al menos tres redacciones estables con cuerpo. El mínimo es 15. El máximo de los recuentos por separado no basta. El agregado original da 54 284 y su huella coincide. No detecté alteración de los datos publicados.

### A23-07 · P3 · Controles privados sin reproducción desde el recibo

`109f686`, `1362799` · `docs/encargos/RECIBOS/20261215_F0-CONTEXTO/ENCARGO.md:8,31,40`, `RESULTADO.md:21,48` y `20261215_F0-PERIODOSB/ENCARGO.md:34-36`. #0211 y #0258. `sh "$S/cotejo.sh"` → 0. La consulta de las cinco familias de reglas con `git ls-files` devuelve cero rutas. `git check-ignore -v tmp_codex/mesa/coordinador/regla-anios.cjs` → `.gitignore:10:tmp_codex/`. El 2408/2408 queda como resultado declarado. Conservar un generador sintético o la versión, huella y procedimiento de custodia.

### A23-08 · P3 · El ensayo sintético del piloto requiere la extracción privada

`9d54706` · `docs/evidencia/2026-12-15-lotes-procesal.md:253,259-261` y `2026-12-15-revisar-piloto.py:12-14`. El ensayo usa cuatro claves sintéticas y solo aprovecha el SQL a partir de `regla(p) AS`. Antes exige validar las 52 claves históricas. `test -f tmp_codex/salidas/coord-relevo/penal52.jsonl` → 1, ruta ignorada por Git. `python3 -B docs/evidencia/2026-12-15-revisar-piloto.py </dev/null` → 1, `ValueError: extracción distinta`. Separar la emisión del fragmento común para poder repetir ese ensayo manteniendo la huella obligatoria en el contraste histórico.

### A23-09 · P3 · Falta distinguir un definitivo aislado tras una interrupción

`00ce8fe`, `ff804a5` · `docs/evidencia/2026-12-15-conciliacion-chat.md:13-14`, `docs/encargos/RECIBOS/20261214_F0-JUEZC/codex.diff:461-503`, `eval/run.ts:718-745`. La guía destaca el aviso «Lote publicado». También puede quedar un definitivo con aprobación cuando no se emite ese aviso.

`node --disable-warning=ExperimentalWarning "$S/publicacion.mjs"` → 0. Ejecuté las funciones de publicación de HEAD con almacenamiento en memoria y dos fallos EACCES, al limpiar el temporal de r2 y retirar r1. Resultado `AggregateError 2 aviso false`, tres pendientes false y `lote-r1.json true`. El riesgo de interpretar el definitivo aislado como lote aprobado es una **sospecha**. No observé tal consumo y F6-CHAT ya ignora esa bandera. Exigir identidad y conjunto íntegro de réplicas tras toda interrupción.

### Decisiones que se sostienen y límites

- Los hashes numéricos entran en la detección. El límite de diez anexos y el aviso de sobrantes están presentes. Las pruebas discriminan modelos incorrectos y uso cero. La prueba restringida de fc5096d usa un PID vivo. La de 0419255 utiliza un mutante puntuable y separa el Git de su fixture. Pasan también los controles de puntuación nula y caché.
- Fase 0. De 38 revisiones distintas hay 8 aprobaciones y 30 devoluciones. Coinciden las 38 huellas de encargo y los recuentos de líneas de diff. Los tres procesos con salida 143, JUEZ, CUERPOG y LECTORC, fueron devueltos. Los nuevos encargos sobre cargos, lectura, reintentos, Unicode, vigilancia, recuperación, periodos y ganchos documentan reparaciones solicitadas. Una petición por sí sola no acredita su resolución.
- Beta y censo. La enmienda de cero errores técnicos de 4629979 concuerda con `eval/judge.ts:252` y `eval/PRERREGISTRO.md:382,386,412-414`. La línea 364 conserva la formulación anterior del 1 % y debe leerse con la enmienda. Coinciden las huellas del generador, dos SQL y los dos JSONL cotejados. Las 1695 vacías sobre 54 284 miden pérdida de formato. La propuesta penal/procesal y la designación del custodio no autorizan generar la mitad ciega.
- H19 pasó de propuesta a retirada. La tabla y el JSON marcan la tarjeta como retirada y la revisión indica «integrar la rama: NO». A22-04 y A22-09 dejan de afectar a una entrega activa. La cuestión general de integrar una revisión ligada al contenido sigue en #0259. D7 acaba con OpenClaw estándar y propuesta de organización pendiente de aprobación. Las pruebas antiguas con ask o auto no acreditan el comportamiento actual. `docs/conocimiento/paginas/openclaw.md:49` aún deja pendiente confirmar el gasto adicional. No se infiere que esté activo.
- EUR-Lex y RAG se valoran como antecedentes y propuestas. No confirmé respuestas SOAP, licencias externas ni resultados de terceros. La decisión DOCX de fbb109d exige vincular cada página al PDF convertido y excluir el documento si la conversión no se puede acreditar. Su implementación queda fuera de esta tanda.
- Contexto heredado de D22, fuera del fragmento cambiado en 0419255. `docs/conocimiento/paginas/encargos-codex.md:41-42` aún indica desactivar todos los MCP. `problemaMcp([])` exige context-mode y el fixture aislado devuelve null. Apliqué la regla actual del encargo.

## Órdenes ejecutadas

Los scripts enlazados conservan las órdenes literales de cada grupo. Los códigos corresponden a las comprobaciones, incluidos los fallos inducidos. Las lecturas y filtros se agrupan por objeto.

| Orden o grupo | Código y resultado |
|---|---|
| `ctx_resume`, `pwd`, `mkdir -p tmp_codex/salidas`, `git rev-parse HEAD`, `git status --short`, `node -v`, `git --version` | 0, sin sesión anterior ni cambios versionados, Node v24.22.2, Git 2.56.0 |
| Lectura local de AGENTS, mapa, D33, páginas, skills, pruebas, código, recibos e incidencias mediante `cat`, `head`, `tail`, `sed`, `awk`, `grep`, `git grep`, `git blame`, `git log`, `git show <rev>:<ruta>`, `git diff --stat`, `git diff --name-only`, `ls`, `wc` y Python | 0 en las lecturas, 1 en búsquedas sin coincidencia, entre ellas conversores configurados. Sin .gitattributes raíz |
| `git rev-list 5797053..4ecf93e` y `git show --format='%H %s%n%b' <hash> -- [rutas]` | 0 y 85 × 0 en [estados](salidas/estados.txt). Los dos filtros constan al inicio |
| `python3 -B "$S/inventario.py"` y `sh "$S/cotejo.sh"` | 0, [resultados y códigos internos](salidas/cotejo.txt) |
| `sh "$S/tests.sh"` | 0, [cuatro órdenes Node con salida 0](salidas/tests.txt). 28 de biblioteca y 10 de codex por entorno, sin fallos. El TMPDIR de estos tests se acotó a salidas por el fixture de configuración. Las operaciones Git de los tests se limitan a repositorios desechables |
| `node "$S/pruebas.mjs"` exploratorio y `sh "$S/ensayos.sh"` definitivo | 0 en ambos entornos. [Códigos](salidas/ensayos.txt), comparaciones cmp 0. Idioma y color no reprodujeron la variante binaria. El conversor sí |
| `node --disable-warning=ExperimentalWarning "$S/publicacion.mjs"` | 0 en ambos entornos, cmp 0, [salida](salidas/pub-normal.txt) |
| `sh "$S/documentos.sh"` normal y con `GIT_DIR=/nonexistent` | [Normal](salidas/docs-normal.txt) y [aislado](salidas/docs-aislado.txt). Validaciones, mutación del denominador, lotes, recuperación, publicación, beta y tarjetas 0. Existencia de penal52 y piloto vacío 1. Lint 0 normal, 29 páginas y avisos de topes 40/40 y 30/30. Lint 1 aislado, cmp y diff 1 por esa diferencia |
| `git status --porcelain --untracked-files=all` | 0, cero rutas |

**VEREDICTO: P1=1 P2=2 P3=6**

Siguiente paso: el autor debe reparar #0255 para CRLF y textconv, y el auditor verificar los bytes restaurados antes de reconsiderar la marca D33.
