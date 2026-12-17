# A25 · Dictamen de auditoría cruzada D33

**Puede avanzar la marca hasta `f42a73e9` por D33.** 0 P1, 0 P2 y 2 P3 nuevos. No he movido la marca. Las reglas preceden a sus lotes y el cribado v4 conserva el juez, los umbrales y los límites de gasto. Ninguna de las tres mediciones da una terna válida para ordenar palancas.

Revisé los 51 commits pedidos de los 86 del intervalo `49976a42a6d4dc3ad226b74744b06782d8798492..f42a73e9867f571a942dbf4464585ea5273ae7aa`. En `97e9f33e` solo leí el cambio de `docs/conocimiento/paginas/encargos-codex.md`. Usé los demás antecedentes como referencias de contraste. El dictamen se ciñe a la evidencia disponible en el extremo fijado.

## Skills usadas

- **superpowers:requesting-code-review**. Apliqué la pauta del revisor independiente para fijar alcance, contrastar motivación y diff, exigir reproducciones y graduar hallazgos.
- **superpowers:verification-before-completion**. Repetí las comprobaciones, leí salidas y códigos y comprobé el estado del árbol antes de entregar.

## Bloqueado

- Ningún bloqueo para dictaminar. No ejecuté la prueba real de Seatbelt de `herramientas/lib/ctx-aislado.test.mjs:154-180`. Crea directorios en `tmp_codex/d22e-*` y puede crear sockets fuera de las rutas permitidas. Probé las dos funciones cambiadas con dobles y pasaron los cuatro tests locales seleccionados.
- Los recibos acreditan qué se declaró y qué se guardó. No pude verificar de forma independiente el contenido de registros privados del coordinador, el estado histórico de otras worktrees, el almacén de paquetes, el saldo bancario del proveedor ni sus relojes. No repetí ejecuciones de red, PostgreSQL, instalaciones, compilaciones ni mutación de producto. La auditoría usa informes archivados y fixtures en memoria. Tampoco se verificó un arreglo posterior al rango.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, pruebas, alcance y órdenes.
- `tmp_codex/salidas/ids.txt` — lista ordenada de los 51 commits.
- `tmp_codex/salidas/leer.py`, `inventario.txt` y `<hash8>.txt` — extracción, inventario con código por commit y un diff por cada fila.
- `tmp_codex/salidas/recibos.py`, `cruce.py` y `control.mjs` — controles de recibos, antecedentes, encargos, metadatos y caché.
- `tmp_codex/salidas/soporte.mjs` — dobles para directorios, plazo MCP y configuración.
- `tmp_codex/salidas/historia.py` — fechas, identidad de informes, huellas y comparación v3/v4.
- `tmp_codex/salidas/embudo.py` y `juez.mjs` — reproducción del embudo y contraste con el juez.
- `tmp_codex/salidas/permuta.py` — enumeración de permutaciones de dos normas.
- `tmp_codex/salidas/probar.sh` y `ordenes.txt` — tandas repetibles y códigos.
- `tmp_codex/salidas/{4aaece4b,51cfcc1d,e4846168,9b4d4752}.json` y salidas `.txt` identificadas al final — resultados locales. Todo queda en las rutas permitidas. Sin cambios versionados.

## Encontrado

### A25-01 · P3 · El embudo confía en la huella declarada

`docs/evidencia/2026-12-16-embudo-replicas.py:69-78,96,243-251` (`de93d3dd`). Se comprueban campos individuales, formato hexadecimal e igualdad entre réplicas. Si un informe conserva una huella antigua tras cambiar el umbral o el precio de salida, la comprobación no detecta que las configuraciones difieren. El productor incluye ambos campos en el cálculo (`eval/run.ts:723-745`).

**Prueba** — `GIT_DIR=/nonexistent python3 -IB tmp_codex/salidas/embudo.py` (0). Tres copias en memoria de r1 válida, con sus nombres y números de réplica ajustados. En r2 pasé el umbral numérico de 0,3 a 0,9 y en r3 el precio de salida de 0,5 a 1. Conservé la huella. Solo se simuló la lectura de archivos. Salida literal de las funciones reales `leer + contar + balance con tres informes discordantes True`.

**Impacto** — una mezcla accidental podría acreditarse como comparable. Recalculé las cuatro huellas originales y todas coinciden. El riesgo es de reutilización, sin efecto demostrado en estos lotes. Corresponde a Claude añadir una verificación externa previa o versionarla en el siguiente instrumento, preservando el congelado.

### A25-02 · P3 · La comparación de cabeceras omite un valor que cambió

`docs/evidencia/2026-12-16-medicion-diagnostica.md:103-104` (`27068f3b`). Se lee «las 13 claves de cabecera coinciden» y «Solo cambia huellaConfiguracion». Coinciden los nombres de las 13 claves hasta concurrencia. Coinciden 12 valores. Cambia también la revisión, que la propia nota menciona como causa de la nueva huella. Un cotejo literal de valores daría una discrepancia sin explicar con precisión.

**Prueba** — `python3 -IB tmp_codex/salidas/historia.py` (0) imprime `claves cabecera hasta concurrencia 13 difieren en segunda ['revisionGit']`. También se reproduce sin Git con la orden de A25-01. Al sustituir únicamente la revisión en la configuración de la tercera medición se recupera la huella de la primera. El cambio está previsto. Sugiero a Claude precisar «12 de 13 valores iguales, cambian revisionGit y la huella derivada». No cambia el dictamen experimental.

**Ya registrados, sin reabrir** — #0275, #0276, #0278, #0288 y #0289. Según el encargo, #0289 se corrige fuera de este rango.

### Mediciones y orden de las reglas

Comparé la fecha de **commit** Unix de Git, convertida a UTC, con el inicio que figura en el nombre del lote y en los JSON. Cada regla estaba en su revisión antes de aparecer el identificador de resultado. Cada informe apunta al hash completo de esa revisión. Los archivos actuales son idénticos a los incorporados en los commits de resultados. La prueba acredita la cronología registrada, sujeta a los relojes de Git y de evaluación.

| Regla | Commit UTC | Lote UTC | Antelación | Resultado |
|---|---|---|---:|---|
| d6d2a5d3 | 16/12 17:15:17Z | 2026-12-16T17-18-32.828Z-4aaece4b | 195,828 s | 44deb21d |
| da02c3d6 | 16/12 18:38:13Z | 2026-12-16T18-41-05.173Z-51cfcc1d | 172,173 s | 27068f3b |
| 7ade87ec | 17/12 01:08:00Z | 2026-12-17T01-09-21.568Z-e4846168 | 81,568 s | 5fffefac |

Una sola versión de `eval/judge.ts`, `eval/PRERREGISTRO.md` y `eval/cases/v1.1.jsonl` entre las tres reglas. La batería conserva su SHA-256. Para las cuatro huellas apliqué la serialización de la revisión productora, que omite concurrencia 1. La estimación de 10,928880 € cabía en los saldos iniciales declarados de 42,549753 €, 42,139077 € y 41,947369 €. Cargos registrados por réplica de 0,199895 €, 0,210781 €, 0,191708 € y 0,198568 €.

| Lote y réplica | Válida | Aciertos / 75 | Indebidas | Citas correctas / emitidas | P0 | Errores técnicos | Fecha / norma / artículo / verificador / auditoría |
|---|---|---:|---:|---:|---:|---:|---|
| 4aaece4b r1 | sí | 39 | 28 | 137/137 | 1 | 0 | 2 / 2 / 8 / 5 / 11 |
| 4aaece4b r2 | no | 43 | 27 | 133/133 | 0 | 1 | 2 / 2 / 8 / 1 / 14 |
| 51cfcc1d r1 | no | 46 | 25 | 138/138 | 3 | 1 | 2 / 3 / 8 / 2 / 10 |
| e4846168 r1 | no | 48 | 19 | 167/167 | 1 | 1 | 2 / 2 / 4 / 1 / 10 |

Los tres balances dan `lote_valido=False` y `peor=None`. Faltan r3, r2-r3 y r2-r3 respectivamente. El 52 % corresponde solo a la primera r1. Las tres interrupciones presentan `verificador_invalido`. Solo en la tercera consta `json_ilegible`, estado disponible, `stop_reason=max_tokens`, `output_tokens=1000`. Concuerda con `src/pipeline/verificador.ts:59-63` y `src/llm/anthropic.ts:43-53`. No extrapolo esa causa a los dos fallos anteriores. No se puede inferir mejora, independencia respecto del caso ni generalizar una regresión a partir de las réplicas inválidas.

**Embudo** — SHA-256 `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d` en la segunda y la tercera reglas. Verifiqué el arreglo `c0fa4b8a` de #0276 en la línea 177 frente a `eval/judge.ts:239-254`. Usé `summarize` real extraído en memoria. En los cuatro controles, las tuplas (código del juez, válida, errores) fueron (1, sí, 0) al faltar una ordinaria con deriva, (2, no, 0) al faltar un canario con deriva, (2, no, 1) al faltar una ordinaria sin deriva y (2, no, 0) con canario aprobado. La validez calculada con la regla actual concuerda en los siete informes, incluidos tres históricos. Al comparar resúmenes guardados, el histórico r1 conserva código 1 frente a 2 con el juez actual. Se comprobó expresamente la diferencia de tolerancia en el juez de `2e845c34`. Se conservó el original.

### Cribado del artículo

`docs/evidencia/2026-12-14-cribado-articulo.md`, `7ade87ec` frente a `5fffefac`. Además del encabezado y la versión, se añaden las líneas 13-32 y una precisión en la 35 sobre consultar una vez el índice, límite 50 y orden estable. Sin esa adición la línea de comparación es idéntica. Los criterios de las líneas 37-45 y el apartado de gasto de las líneas 47-49 son iguales byte a byte.

- Se conserva el control único por réplica y la reproducción local. Solo se permite la segunda llamada al planificador si la primera no pasa `parsePlan` (`src/pipeline/run.ts:90-93`). Se mantienen 105 pares, 75 puntuables, 25 negativos y 5 canarios. Saldo positivo, al menos un caso completado con todas las normas candidatas en el control, cero referencias antes acertadas perdidas y tres de tres.
- Sigue la cota histórica de 0,886710 € por réplica y 2,660130 € por tres. Se recalcula antes de lanzar, se detiene si la proyección supera 5,32 € y se conserva el margen único de 10 €. La parada temprana puede ahorrar llamadas. El gasto efectivo futuro se desconoce.
- El paso cero usa el mismo control. Permutar los elegibles de una norma conserva cuántas plazas consume y el saldo al entrar en la siguiente (`src/pipeline/run.ts:266-286`, `eval/articulo.ts:77-98`, `eval/par-articulo.ts:151-192`). Si ninguna pregunta incompleta es recuperable, no se puede alcanzar la ganancia exigida. `permuta.py` contrastó la regla con todas las permutaciones en un modelo acotado de dos normas visitadas de 1 a 4 bloques cada una y hasta 8 plazas. Dio 643 320 supuestos incompletos, 6 240 recuperables y 0 discrepancias. Es una prueba de la regla de descarte, sin ensayo en vivo de Q/R/S.

### Recibos, coordinación y herramientas

En 66 carpetas afectadas encontré 59 encargos, 47 inicios y 45 revisiones finales distintas (21 sí y 24 no). Los 39 conjuntos con META en el diff concuerdan en SHA-256 de encargo, inclusión en el prompt, líneas de diff, tarjeta, cierre del broker y presencia declarada del resultado. Hay 11 salidas históricas 143. Los dos sin RESULTADO, G-MFA-UI-RECUPERACIOND y F4-DIAGNOSTICO, se devolvieron. Las aprobaciones con repeticiones dependen de la prueba del coordinador. En la foto final coinciden 52/52 asignaciones D24 comprobables y 15/15 SHA de diffs referidos. Cero problemas en 59 comprobaciones estáticas y ninguna línea de ruta permitida idéntica compartida dentro de un mismo commit de preparación, excluidos temporales. Eso no prueba aislamiento de ejecuciones simultáneas.

En `herramientas/lib/ctx-aislado.test.mjs:24-31,94-97` la ruta de 103 bytes se conserva y las de 104 y 123 usan alternativa. Con nueve avisos hubo un solo plazo y se abortó al terminar. El control de MCP rechaza la ausencia y admite el modo aislado. En las funciones extraídas del producto pasaron 3/3 controles de atribución y 4/4 de caché. Los dobles prueban esas ramas concretas.

### Trazabilidad de las decisiones

Cada fila resume el motivo y el contraste. Los parches completos, incluidos mensajes, están en `salidas/<hash8>.txt`. Las valoraciones de entregas se basan en sus recibos, salvo las repeticiones locales señaladas arriba.

| Commit | Contraste |
|---|---|
| 79578491 | Once encargos separados y asiento D22E. No hay colisiones literales en los permisos de esa preparación. |
| 25d81b36 | LECTORD y PALANCASG devueltos por nativos con estado y acreditación del corte. E y GB piden controles explícitos. |
| cfce23b4 | El fallback del socket y el plazo único superan las sondas de longitud y avisos. |
| 78f8ca69 | Los rechazos documentan alias, rutas, consumo prematuro, cambio de día y 47/57 mutantes en cuotas, inferior al 85 %. Se separan T49, D2, MFA y SSO. |
| 80cde79d | SALIDAC aborda la resolución de rutas y DESTINOSB el cotejo antes del consumo. |
| 6f6b70c3 | Se aprueban E y GB y se acota CUERPOI al gasto. Las salvedades de procedencia se documentan después. |
| 96330474 | CONSUMOC, PLANTILLASD y CUOTASC recogen las causas de devolución y sus pruebas. |
| fbab5e93 | El alta de G-SSO dejó una dependencia abierta. Corrección en b7e9bada. |
| 97e9f33e | Solo la página autorizada. Da prioridad al ID completo y acorta la preparación. El detalle se recupera en 9c2d2d86. |
| b7e9bada | La precondición P1-SSOC se cumple por ascendencia de 006b9e63. P1-SSO sigue abierta. |
| 39593f27 | Revisión de I, repeticiones y control de cadenas en GC. La descripción de __proto__ se rectifica en 0ca8b376. |
| f9c77920 | SSO, ambas salidas, D2 y cuotas aprobadas. Cuatro rechazos dan lugar al siguiente encargo acumulado por tarjeta. |
| 6596624d | CONSUMOD, PLANTILLASE, MFAE y T49D atacan respectivamente entradas nulas, huella, recuperación e índice de reintento. |
| 5c936628 | BASE se identifica entre CLIENTES y ANTECEDENTES. El comprobador de tarjetas acepta el conjunto final. |
| 8f9e21e3 | CUERPOJ requiere conciliar éxitos y cargos del asesor para cubrir el caso de gasto omitido. |
| 5c7bd7a7 | CLIENTESB aprobado, T49D devuelto y BASE preparado con alcance propio. |
| 9fbfed34 | T49E amplía la cobertura a marcas de Git y configuración preparada. |
| 0ca8b376 | J devuelto, GC aprobado y preparados K y LECTORF. La rectificación concuerda con el rechazo de __proto__ en eval/referencias.ts:378. |
| cad174e7 | T49F, PLANTILLASF y BASEB exigen preservar cambios ocultos, borrador y orden de avisos. |
| 9c2d2d86 | Se recuperan HEAD, plantilla, límites, huellas y exclusividad de preparación. |
| a6d41bb2 | Cierre documental de #0272 y preparación de un control positivo de registro de 503. |
| d6d2a5d3 | D34 fija 48 h de chat, excepción de gasto, regla tras dos devoluciones y medición previa al primer lote. |
| 44deb21d | Los dos informes respaldan 39/75 en r1 y la interrupción en r2. |
| 3a73d7d8 | K y LECTORF devueltos. Repeticiones de procedencia, L para liquidación y VERIFICADORC para acotar la generación. |
| 7cab08fa | L deja dos fallos de gasto. M exige conservar el primer dato y los dominios de los desgloses. |
| de93d3dd | Prepara segunda regla y adaptador con denominadores sellados. Véase A25-01. |
| c0fa4b8a | Arreglo contrastado con el juez y cuatro casos de control. |
| da02c3d6 | Última revisión de la regla antes del segundo inicio. Coinciden revisión y sello del adaptador. |
| 27068f3b | r1 inválida, parada conforme a regla. Véase A25-02. |
| 2d068d44 | N amplía M a contenedores, longitud y separación de lectura y liquidación bajo D34. |
| 30d22c12 | El diagnóstico por réplica responde a la falta de causa observable. |
| 5f59644c | La nota limita la inferencia causal. Los identificadores de los errores son distintos. |
| ef525e88 | Aprobación de N y revisión adicional de VERIFICADORC. El tope sigue en 1000. |
| 258ec511 | El cierre de #0271 concuerda con src/llm/anthropic.ts:298-318. El diagnóstico sin resultado se devuelve. |
| 0f2f0ac1 | CACHE separa la conciliación de creación del recuento de filas del asesor. |
| c398b781 | Registra los límites de N y en C exige respetar la proyección publicada tras las decisiones. |
| 73dbf40d | B exige capturar ambos contadores propios antes de leer sus valores. |
| ab3726be | D exige conciliación con cada archivo y prueba de 30 combinaciones. |
| 665bc1cd | C preserva el orden y la clasificación del consumo previo. |
| ae68a184 | DIAGPRUEBAS cubre el segundo intento indebido tras fallar la proyección. |
| 7b792d8a | D pospone la validación del desglose hasta terminar el cálculo anterior. |
| 5cdf938b | Las revisiones adicionales de N y DIAGNOSTICOD documentan el alcance de sus pruebas. |
| d69a3e12 | Se cierra la conciliación y se separan captura de metadatos y pruebas del verificador. |
| f0692da7 | La precisión sobre el accesor concuerda con la captura de descriptores en src/llm/anthropic.ts:209-232. |
| f24a462f | Se documenta la atribución y se completa el recibo de METADATOS. |
| 8325b141 | La distinción entre motivo indeterminado y datos no disponibles concuerda con eval/run.ts:44-48. |
| 45a7fa2b | METAPRUEBAS y METACELDA separan publicación y aislamiento de las llamadas. |
| 6b04d839 | Las seis tarjetas de diagnóstico y VERIFICADORC tienen commits antecesores. La causa general sigue en curso. |
| 7ade87ec | Regla y observaciones de la tercera medición registradas antes de su inicio. |
| 5fffefac | Los metadatos sustentan el corte por tokens en esta réplica. El paso cero v4 conserva los criterios. |
| f42a73e9 | Q clasifica, R coteja la copia y S calcula saldo y pérdidas. Preparación coherente con v4, pendiente de ejecución. |

## Órdenes ejecutadas

Desde la raíz del worktree, con `TMPDIR="$PWD/tmp_codex"`, `PYTHONDONTWRITEBYTECODE=1` y `GIT_OPTIONAL_LOCKS=0`. Salidas largas filtradas mediante context-mode. Las expresiones con varios hashes o archivos agrupan consultas de lectura repetidas. Códigos del proceso de cada tanda.

- `git status --short`, `git status -sb`, `git rev-parse HEAD`, `git rev-parse 49976a42 f42a73e9`, `node --version`, `python3 --version` — 0 cada una. HEAD fijado, Node 24.22.2, Python 3.15.2.
- `grep`, `sed`, `awk`, `head`, `tail`, `wc` y lecturas acotadas con `python3` de AGENTS.md, docs/README.md, D33, D34, encargos-codex.md, skills, parches, producto y evidencia — 0 las tandas de inspección. Búsquedas sin coincidencia no cuentan como pruebas positivas.
- Desde `/Users/fonsi/Documents/n8nJuridico`, `pjm brief`, `pjm --help` y `pjm search` por separado para `#0278`, `#0288`, `0278`, `0288`, `terna`, `claves`, `51cfcc1d`, `27068f3b` y `embudo` — 0. Solo consulta.
- `git rev-list --reverse 49976a42..f42a73e9` y `git show <hash>` por cada fila anterior, con `-- docs/conocimiento/paginas/encargos-codex.md` en 97e9f33e — 0 cada una. Detalle en `salidas/inventario.txt`. Consultas auxiliares con `git show <revisión>:<ruta>`, `git log`, `git diff 2e845c34 d6d2a5d3 -- eval/judge.ts`, `git diff d6d2a5d3 da02c3d6 -- src eval ':!eval/resultados' tests/fixtures` y `git log da02c3d6..7ade87ec -- src eval ':!eval/resultados' tests/fixtures` — 0.
- `git merge-base --is-ancestor 006b9e63 b7e9bada` y la misma orden para cada uno de `6772f137 1b5836f8 3963a287 1f9137b9 869257b9 692fde73 697c56ed` frente a `6b04d839` — 0 cada una.
- `python3 -IB tmp_codex/salidas/embudo.py` — 1 en el primer contraste por exigir igualdad del código histórico. Tras contrastar el juez antiguo, añadí la comprobación explícita de esa única diferencia en el arnés. Repetición 0. Dentro se ejecutan `python3 -IB docs/evidencia/2026-12-16-embudo-replicas.py <lote> <revisionGit>` para los tres pares anteriores y `--historico`, además de `node --disable-warning=ExperimentalWarning tmp_codex/salidas/juez.mjs` — 0 cada una.
- Creación de auxiliares con `cat` y `python3 -IB` en salidas — 0. `sh tmp_codex/salidas/probar.sh > tmp_codex/salidas/ordenes.txt` — 0 en ambas tandas completas. En la última mantuve numérico el umbral del fixture. Las primeras cinco órdenes consultan historial, estado o registro. Los seis controles restantes se repiten con `GIT_DIR=/nonexistent`. La lista siguiente recoge el código y archivo de salida de cada ejecución. El patrón de Node se pasa como un argumento entre comillas en el script.

```text
python3 -IB tmp_codex/salidas/leer.py -> 0 (git-lectura.txt)
python3 -IB tmp_codex/salidas/historia.py -> 0 (historia.txt)
python3 -IB tmp_codex/salidas/cruce.py -> 0 (cruce.txt)
node herramientas/tarjetas.mjs comprobar -> 0 (tarjetas.txt)
git diff --check 49976a42 f42a73e9 -- docs/evidencia/2026-12-14-cribado-articulo.md docs/evidencia/2026-12-16-medicion-diagnostica.md docs/evidencia/2026-12-16-embudo-replicas.py docs/DECISIONES.md docs/PLANES.md herramientas/lib/ctx-aislado.test.mjs docs/conocimiento/paginas/encargos-codex.md docs/conocimiento/paginas/plataforma-claude.md -> 0 (espacios.txt)
python3 -IB tmp_codex/salidas/recibos.py -> 0 (revisiones-normal.txt)
node --disable-warning=ExperimentalWarning tmp_codex/salidas/control.mjs -> 0 (control-normal.txt)
node tmp_codex/salidas/soporte.mjs -> 0 (soporte-normal.txt)
node --test --test-name-pattern=cada directorio|sandbox-exec recibe|rechaza rutas relativas|el servidor por defecto herramientas/lib/ctx-aislado.test.mjs -> 0 (ctx-normal.txt)
python3 -IB tmp_codex/salidas/embudo.py -> 0 (embudo-normal.txt)
python3 -IB tmp_codex/salidas/permuta.py -> 0 (permuta-normal.txt)
python3 -IB tmp_codex/salidas/recibos.py -> 0 (revisiones-sin-git.txt)
node --disable-warning=ExperimentalWarning tmp_codex/salidas/control.mjs -> 0 (control-sin-git.txt)
node tmp_codex/salidas/soporte.mjs -> 0 (soporte-sin-git.txt)
node --test --test-name-pattern=cada directorio|sandbox-exec recibe|rechaza rutas relativas|el servidor por defecto herramientas/lib/ctx-aislado.test.mjs -> 0 (ctx-sin-git.txt)
python3 -IB tmp_codex/salidas/embudo.py -> 0 (embudo-sin-git.txt)
python3 -IB tmp_codex/salidas/permuta.py -> 0 (permuta-sin-git.txt)
```

- `git diff --exit-code --stat`, `git diff --cached --exit-code --stat`, `git check-ignore tmp_codex/RESULTADO.md`, `git status --porcelain` — 0 cada una. Sin cambios en índice ni árbol versionado.

Siguiente paso: el coordinador puede avanzar la marca D33 y registrar los dos P3 a cargo de Claude para que el auditor compruebe su corrección en la siguiente tanda.
