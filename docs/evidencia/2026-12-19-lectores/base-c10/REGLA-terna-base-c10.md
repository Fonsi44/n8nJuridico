## Terna base a concurrencia 10 (regla escrita antes de lanzarla, 19/12/2026)

Laboratorio (nj-laboratorio). Estado: sin commit (revisión de nj-calidad y de Dirección). La ficha de lanzamiento está en `FICHA-terna-base-c10.md` (vacía).

### Qué es y para qué sirve

- **Es una base, no una variante.** Se lanza `main` tal cual, sin ningún cambio de código, a **concurrencia 10**. No se integra nada.
- **Para qué.** Las ternas que vienen se van a lanzar a concurrencia 10 (decisión del propietario, 18/12). Sin una base a 10 con el mismo
  código, cualquier diferencia entre una variante a 10 y la terna 3 (lote `66b31d05`, concurrencia 1) mezclaría el cambio con la
  concurrencia. Con esta base, cada variante a 10 se compara con una base a 10, y la comparación entre concurrencias se hace una sola
  vez, aquí.
- **Qué decide.** Una sola cosa: si la concurrencia 10 es **usable** como instrumento (válida, sin errores técnicos atribuibles a ella y
  sin desplazar los aciertos más de lo que varían las réplicas de un mismo código). **No** dice que la concurrencia no cambie
  nada: dice que, con tres réplicas, no se distingue de la variación entre réplicas (límite en «Azar y potencia»).
- **Antecedente (por qué hace falta ahora).** Los lotes guardados a concurrencia 10 son de otro código (12/12, `84740371` y `68040639`, revisiones `fb9767d4` y `604ce065`):
  no se pueden comparar con un lote de hoy sin confundir el código con la concurrencia.

### Qué se mide (descriptivo, las mismas cifras que el embudo, y lo que decide)

La lectura la hace `docs/evidencia/2026-12-19-lectores/base-c10/base-c10.py` (con su prueba), que usa el **embudo v2** de réplicas
(validez y cifras, hash fijado) y la **guarda de concurrencia** (`guarda-concurrencia.py`, hash fijado).

- **Por réplica, de la base a 1 (`66b31d05`) y de la terna a 10:** aciertos, cobertura, abstenciones indebidas, citas correctas y
  emitidas, P0, errores técnicos, causas de pérdida por etapa (`causas`, `rechazadas_por`), duración estimada y p95 por caso.
  Más el contraste réplica a réplica (`ganadas`, `perdidas`, `netas`, `comunes`; `articulo_en_ambas` solo sale entre dos réplicas a concurrencia 1,
  como fija el v2 por decisión de Dirección del 19/12 00:32, así que aquí no sale). **Solo describen; no deciden**, salvo los aciertos.
- **Lo que decide, todo a la vez (lo peor de 3 va dentro del rango conjunto):**
  1. **Precondiciones (`--antes`, antes de lanzar).** El lote base a 1 es válido según el embudo, y las dos revisiones son **SHA completos de 40 hex** (el lector rechaza cualquier otra cosa antes de llamar a git) con
     `git diff --quiet --end-of-options <revisionGit de la base> <SHA a lanzar> -- ':(top)src' ':(top)tests' ':(top)eval' ':(top,exclude)eval/resultados' ':(top)package.json' ':(top)pnpm-lock.yaml'`
     en exit 0 (mismo código y mismas dependencias; `:(top)` hace que valga desde cualquier directorio; hoy lo da entre `f4f768cc` y `9b3012de`). Si no, **no se lanza**.
  2. **Validez de la terna.** Tres réplicas válidas según el embudo v2 con `--concurrencia 10`: ningún canario aprobado, ningún error
     técnico, `erroresPipeline` vacío, sin réplicas ausentes; árbol limpio (`sha256CambiosGit` el de lo vacío).
  3. **Misma configuración que la base salvo la concurrencia:** `juez`, `bateria`, `sha256Bateria`, `fuente`, `umbral`, `modelo`,
     `esfuerzoRedactor`, `verificador`, `implicacion`, `precios` y la ausencia de `modeloRedactor` en las dos. Si no, es otra configuración.
  4. **Guarda de concurrencia** (decisión del propietario, 18/12, leída por `guarda-concurrencia.py`): un 429 no recuperado, o más de un
     1 % de errores técnicos en una réplica (con 100 casos, 2 o más), invalida; y, por decisión de Dirección (19/12, 00:57), **«exactamente 1» es 1 error técnico en TOTAL en la terna** (sin 429):
     **2 o más en total, aunque estén repartidos entre réplicas, invalidan por la guarda**. **La guarda se lee antes y siempre**, también cuando el embudo no sabe leer el
     lote, y la causa de una invalidez se fija con esta precedencia (la emite el lector como `causa_invalidez`, no se decide al ver datos): `guarda` (429, más del 1 % en una réplica o 2 o más errores en total),
     después `un_error` (exactamente 1 error técnico en total, sin 429) y después `otra` (réplica inválida sin error técnico —canario aprobado, `erroresPipeline`—, configuración, código, el embudo no lee el lote, la guarda no puede leerlo).
  5. **Aciertos, dos criterios; incumplir cualquiera es `no_usable`:**
     - **Rango:** el de las seis réplicas juntas (3 de la base a 1 y 3 de la terna a 10) no pasa de 13. Es la máxima diferencia entre réplicas del mismo código observada en los 9 lotes a concurrencia 1 (`ea1bea78`: 58, 49 y 45).
     - **Medias (añadido el 19/12 a petición de nj-calidad; el rango solo dejaba pasar una caída de unos 10):** `|media de la terna a 10 − media de la base a 1| ≤ 6` (se compara la suma de los tres con 18, sin decimales).
- **No decide (se informa):** ganadas y perdidas por caso; que cada réplica quede por encima de 45; los aciertos de la terna frente a
  la base como número; las abstenciones indebidas. Ninguna se explica con la concurrencia ni se descarta por ella.

### Azar y potencia del umbral (con el modelo de abajo; orden: `python3 -IB azar-rango.py`)

Modelo: aciertos normales alrededor de la media del código, redondeados, con la desviación **dentro de cada lote** de los 9 lotes a 1 anteriores
a `66b31d05` (`66b31d05` no entra: no se ha mirado para fijar el umbral); 200 000 simulaciones, semilla 7. Se dan dos dispersiones a propósito.

Cada celda es «rango > 13 \| medias > 6 \| cualquiera de los dos» (es lo que hace `no_usable`):

| Desplazamiento real de la media por la concurrencia | σ de los 9 lotes (3,74; incluye código inestable) | σ de los 4 últimos (2,35; código actual) |
|---|---|---|
| **0 (falsa alarma)** | 0,109 \| 0,044 \| **0,132** | 0,001 \| 0,001 \| **0,002** |
| 5 aciertos | 0,302 \| 0,352 \| 0,441 | 0,039 \| 0,272 \| 0,277 |
| 6 aciertos | 0,385 \| 0,478 \| 0,556 | 0,081 \| 0,465 \| 0,469 |
| 8 aciertos | 0,577 \| 0,726 \| 0,774 | 0,264 \| 0,831 \| 0,833 |
| 10 aciertos | 0,759 \| 0,894 \| 0,914 | 0,564 \| 0,976 \| 0,977 |
| 13 aciertos | 0,934 \| 0,987 \| 0,990 | 0,923 \| 1,000 \| 1,000 |

- **Lectura honesta.** Con el criterio del rango solo, una caída de 10 aciertos se detectaba un 56 % de las veces con la σ del código actual (nj-calidad lo vio). Con las medias, el criterio que manda para un desplazamiento
  sostenido, el umbral detecta **efectos de unos 6 aciertos de media (≈ 47 %) y de unos 8 o más (≥ 73 %)**; el rango solo detecta con fiabilidad efectos de unos 10 aciertos o más. Un desplazamiento de 3 o 4 aciertos pasa.
  La falsa alarma conjunta es del 13 % con la σ prudente (4,4 % la de las medias, el ≈ 0,05 de nj-calidad) y ≈ 0 con la del código actual.
  **Esto no es un defecto escondido:** la base a 10 existe sobre todo para que las variantes a 10 se comparen con una base a 10; el umbral solo descarta un efecto grande de la concurrencia.
- **La repetición debilita el umbral.** Tras un `no_usable` se repite una vez y basta con que la repetición sea `usable`: la probabilidad de acabar con «usable» pasa de 1 − P a 1 − P², con P la de la última columna;
  con un desplazamiento real de 10 aciertos, de 0,086 a **0,165** (σ prudente) y de 0,023 a **0,046** (σ del código actual); con 6, de 0,444 a **0,69** y de 0,531 a **0,78**.
  Es el precio de no descartar la concurrencia 10 por una mala racha; queda dicho aquí y en los límites.
- **Rango por lote observado (9 lotes a 1):** 11, 13, 3, 8, 5, 8, 3, 2 y 3. Los cuatro últimos, 2 y 3.
- **Errores técnicos (contexto, no umbral):** en los lotes guardados a concurrencia mayor que 1 (5 lotes, 12/12) hubo 0 de 429 y errores técnicos 0, 1, 2, 0 y 1
  en alguna réplica (orden: `guarda-concurrencia.py` sobre los 15 informes). Exactamente 1 error en total no es raro a 10 (ocurrió en
  2 de 5 lotes a 10 o más), y 2 en una misma réplica ocurrió en 1 de 5.

### Qué se decide en cada resultado (fijado ahora)

| Veredicto | Qué se hace |
|---|---|
| `no_lanzar` (base inválida o ilegible, mismo lote, código distinto) | No se lanza; se arregla la causa. No cuenta para el tope. |
| `usable` | La concurrencia 10 queda como instrumento. El lote es la base a 10 de las ternas siguientes **mientras su código siga siendo el de `main`** (ver «Caducidad»). Nada se integra. |
| `invalida`, `causa_invalidez: guarda` (un 429 no recuperado, más del 1 % en una réplica, o **2 o más errores técnicos en total**) | Concurrencia 10 **descartada ya, también para las variantes** (decisión de Dirección, 19/12 00:57): las ternas siguientes van a concurrencia 1 con la base `66b31d05`. No se repite a 10. |
| `invalida`, `causa_invalidez: un_error` (**exactamente 1 error técnico en total**, sin 429) | Una sola repetición a 10 (el segundo lanzamiento), como en `REGLA-terna-cita-corta.md`. |
| `invalida`, `causa_invalidez: otra`: **réplicas inválidas sin error técnico** (un canario aprobado, `erroresPipeline` no vacío), configuración distinta, código distinto, el embudo no lee el lote o la guarda no puede leerlo | **Cuenta para el tope.** Se arregla la causa y se repite una vez a 10 (segundo lanzamiento). Si la invalidez se repite, el dato **va a Dirección** y la concurrencia 10 se descarta. |
| `no_usable` (rango conjunto mayor que 13, o medias que difieren más de 6) | Una repetición a 10 (segundo lanzamiento). Con dos lotes, cada uno se juzga por separado; si la repetición es `usable`, c10 es usable **con una repetición anotada**, y cada variante se compara con el **mejor** «peor de 3» de los dos lotes (conservador: no regala una mejora). |

- **Tope: 2 lanzamientos de esta terna en total** (el primero y una repetición; todo lanzamiento inválido o `no_usable` cuenta). **Tras el segundo con `invalida` o `no_usable`, la concurrencia 10 se descarta**
  y las ternas siguientes van a concurrencia 1 con la base `66b31d05` (decisión de Dirección, 19/12 00:57). No hay un tercero.

### Caducidad de la base a 10

La base a 10 vale solo para variantes cuyo `src/`, `tests/`, `eval/` (salvo informes), `package.json` y `pnpm-lock.yaml` difieran de los de la base **únicamente en lo que
permita la regla de esa variante**. Si antes de una variante se integra otro cambio en `main` (otra terna, una norma), la base a 10 está
vencida: hace falta otra (0,65 €). Quien lance una variante a 10 ejecuta primero `base-c10.py --antes` con la base y el SHA de la variante.

### Coste (D3: se estima antes; sin API en esta regla)

| Concepto | Valor | Orden |
|---|---|---|
| Coste real de la base a 1 (`66b31d05`), tres réplicas | 0,641699 € | `python3 -IB docs/evidencia/2026-12-19-lectores/sonnet/coste-sonnet.py --entrada 2 --salida 10 eval/resultados/*66b31d05*-r[123].json`, campo `coste_base_eur` (suma de `costeEur`) |
| Estimación de esta terna | **0,65 €**: los mismos tokens que la base; la concurrencia no cambia el gasto | igual |
| Tope para autorizarla | 0,80 €; 1,6 € con una repetición | |
| Cota previa del evaluador (`estimarLote`) | ≈ 11,40 €: es lo que debe caber en el saldo del tope (`ANTHROPIC_BUDGET_EUR` menos el gasto acumulado) antes de empezar; no es lo que se gasta | mismo comando, campo `cota_base_eur` (`estimacion.costeEstimadoEur`) |
| Duración | la estimada de la réplica es 9470 s a concurrencia 1; a 10 la duración real la anota Dirección con el reloj | `duracionEstimadaSegundos` |

### Lanzamiento y lectura

- **Se lanza:** `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10`, con el entorno de la
  terna 3 sin cambiar **ninguna variable** (mismo `.env.local`, `LLM_MODEL` Haiku, sin `LLM_REDACTOR_MODEL`), la cola de `pesado.mjs` vacía y
  la ficha comiteada. Se comitean primero los tres informes.
- **Antes:** `python3 -IB docs/evidencia/2026-12-19-lectores/base-c10/base-c10.py --antes <lote_base> <sha_base_40_hex> <sha_a_lanzar_40_hex>`
  (`lanzable`, con las cifras de la base a 1; si no, `no_lanzar`; un SHA que no sea de 40 hex aborta).
- **Después, en este orden:** `base-c10.py --decidir <lote_base> <sha_base> <lote_c10> <sha_c10>` (veredicto y descriptivos, con
  la guarda leída); el embudo v2 con `--concurrencia 10` para el detalle por etapa; `p0-historial.py` como descriptivo (aquí no decide). Consultar al
  advisor antes de interpretar (D32).
- **Concurrencia 10 con los lectores sellados:** el embudo v1 aborta con `ValueError: configuración` ante un lote a 10 (comprobado con `68040639`); por eso esta
  regla depende del **embudo v2** (`docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py`, comiteado en `31a736a5`, SHA-256 `17fbea52…`). **El lector aborta si su hash no coincide con `SHA_EMBUDO_V2` de `base-c10.py`;
  si el v2 cambia, hay que volver a sellar.**

### Sellos (SHA-256 de lo que se lee; si uno cambia, la lectura no vale y se vuelve a sellar antes de lanzar)

| Archivo | SHA-256 | Qué es |
|---|---|---|
| `docs/evidencia/2026-12-16-embudo-replicas.py` | `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d` | embudo congelado (v1) |
| `docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py` | `17fbea524aec4e88ae611a8574015bca01540796ed862c8efd3b89cc246d5ff3` | embudo v2 (comiteado en `31a736a5`); si cambia, el lector aborta y hay que volver a sellar |
| `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py` | `d838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68` | guarda de concurrencia |
| `docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py` | `ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6` | estables y etapas |
| `docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py` | `39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13` | P0 nuevo |
| `docs/evidencia/2026-12-17-lectores/huella-configuracion.mjs` | `c9a4fed0f954223caeb7d8298f2ebe96dcb36e3040178ab5feb58d789cee917a` | huella de configuración |
| `eval/cases/v1.1.jsonl` | `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f` | batería v1.1 (solo su hash; no se lee su contenido) |
| `docs/evidencia/2026-12-19-lectores/sonnet/coste-sonnet.py` | `bc1f81eae55ddda211e81ee48b1b58ea74c6270e677a76f513b7f957616746ec` | coste de la base y cota previa (orden de las cifras de coste) |
| `docs/evidencia/2026-12-19-lectores/base-c10/base-c10.py` | `e92d667c7cabf2fba517fd863308dac68451fb5c8d573847d1d00477516c505e` | el lector de esta regla |
| `docs/evidencia/2026-12-19-lectores/base-c10/prueba_base_c10.py` | `5b4c70f371fcdcef1f3c75e22f6cf11e4727112ae7fe6f57a420c21bf56ed93b` | su prueba |
| `docs/evidencia/2026-12-19-lectores/base-c10/lote_sintetico.py` | `3ace733e0286d2bc520a2fc046ba420a547b6aaa051677e6f3af98c8d2593e95` | constructor de lotes sintéticos para las pruebas |
| `docs/evidencia/2026-12-19-lectores/base-c10/azar-rango.py` | `f5a1dde9f9826559d05f6c808ee4404516872dcece44a174f2183c57973e9c98` | azar de los umbrales (esta regla y la de Sonnet) |

### Límites

- **La repetición tras `no_usable` sube la probabilidad de aceptar un desplazamiento real** (arriba, «La repetición debilita el umbral»).
- **Una terna a 10 no prueba que la concurrencia no importe**: con 3 réplicas el umbral solo detecta con fiabilidad efectos de unos 10 aciertos (rango) o 6 de media (≈ 47 % con la σ actual; 8 o más, ≥ 73 %). Que una
  variante gane o pierda 4 o 5 aciertos frente a esta base no se explica ni se descarta por la concurrencia.
- **Hay dos factores no separados:** la concurrencia y el momento (la carga del proveedor cambia entre las horas). La base a 10 y las variantes a 10 deben lanzarse
  en condiciones parecidas, pero no se controla.
- **`articulo_en_ambas` no existe entre concurrencias** (v2: solo a 1 y 1): las pérdidas por «artículo» no se pueden cruzar réplica a réplica entre la base a 1 y la terna a 10.
- **El umbral 13 viene de los lotes a 1 anteriores**; si el código actual es más estable (rangos de 2 y 3), el 13 es holgado, y se dice. El umbral de las medias (6) sale del criterio de nj-calidad, con la falsa alarma de la tabla.
- Las pruebas del lector usan lotes **sintéticos** hechos copiando un lote guardado (`9822d9af`); no son una medición de la concurrencia.
