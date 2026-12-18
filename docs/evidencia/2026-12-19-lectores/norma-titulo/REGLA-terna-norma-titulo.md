## Terna de norma-titulo (regla escrita antes de lanzarla, 19/12)

- **Qué se mide.** Que la Ley 39/2015 (`BOE-A-2015-10565`), norma esperada de `turn-lpac-silencio` y de `lit-lpac-resolver`, deje de quedar
  fuera de las candidatas y de las 8 evidencias cuando el plan nombra su título («…Común de **las** Administraciones Públicas»).
  - **Cambio medido:** `02594aa5` (rama `claude/normatitulo-articulos`): `palabrasSignificativas` de `src/pipeline/run.ts` ignora también
    «el», «la», «los» y «las», para que `priorizarTitulo` anteponga la norma primera por título. Dos archivos: `src/pipeline/run.ts` y
    `tests/pipeline/run.test.ts`.
  - **Va sola.** Un solo cambio, un solo mecanismo (D34): no se junta con la terna 3 (fecha-marco) ni con ninguna otra.
  - **Se mide el mecanismo, no los aciertos.** Los dos casos pueden seguir sin aprobarse por otra etapa (hoy `turn-lpac-silencio` falla
    por el artículo cuando la norma entra); los aprobados se informan y no deciden.
- **Antecedentes (nj-fuentes, 18/12, sin API).** Predicción `ec55ca12` (antes de medir) y su medición sobre `9822d9af`: la norma esperada
  entra en 3 pares de 2 casos (`turn-lpac-silencio` r2 y r3, `lit-lpac-resolver` r3), 5 pares cambian, 0 pérdidas, 309 de 309 pares
  reproducidos. Entrega: `tmp_codex/mesas-claude/revision/20261218-2305-norma-candidatas-nj-fuentes-ENTREGA.md`. Esta es la tercera
  medición de este mismo cambio: las dos primeras (reglas v4 de `eb1d8e3f` y `07cd1ca1`) lo dejaron en «ninguna» por efecto nulo, así que la
  evidencia nueva es que ahora sí mueve pares reales. **No se anuncia más que el mecanismo.**

### Ficha de lanzamiento (el único sitio donde se fija la rama y la base)

Se rellena y se comitea **antes de lanzar** (plantilla: `FICHA-terna-norma-titulo.md`). No se toca después de ver datos.

- **Base = parámetro de la ficha. Por defecto, `66b31d05`** (`2026-12-18T22-25-03.845Z-66b31d05-01c8-4186-bf54-b9eb7f80d4ab`, la terna 3 de
  fecha-marco ya integrada, `revisionGit` `f4f768ccb9f59b6b84ceed98e3167b793c9b16a8`; decisión de Dirección, 19/12 00:32). Esta regla **no
  cita ninguna cifra de la base**: se leen con las órdenes de abajo y se anotan en la ficha antes de lanzar.

  | Qué pasa con la terna 3 (fecha-marco) | Base | SHA medido |
  |---|---|---|
  | integrada (el caso de hoy) | `66b31d05` | `main` con fecha-marco más el diff de `02594aa5` |
  | no integrada (se revierte `0b70e596`) | `9822d9af` (código `c1e77182`) | `main` sin el diff de fecha-marco más el de `02594aa5` |
  | cualquier otra | **no se lanza** | — |

  La base solo aporta la precondición de N, los casos que ya perdían la norma, los estables que ya perdía y la referencia de coste. Todo
  lo demás es absoluto.
- **Guarda del diff, con lista máxima.** Aborta si `git diff --name-only <revisionGit de la base> <SHA de la ficha> -- src/ tests/ eval/
  ':(exclude)eval/resultados'` da algo fuera de `src/pipeline/run.ts` y `tests/pipeline/run.test.ts`. Cualquier otro archivo obliga a una
  regla nueva, y nunca `eval/judge.ts`, `eval/cases/`, `eval/PRERREGISTRO.md` ni `src/core/`. Comprobado hoy (sin tocar nada): el diff de
  `02594aa5` toca esos dos archivos y solo esos (`git show --name-only 02594aa5`), y aplica limpio sobre `main` a `f4f768cc`
  (`git show 02594aa5 -- src tests | git apply --check`: exit 0). Con la base por defecto `66b31d05` (`revisionGit` `f4f768cc`), el SHA de la
  ficha es `main` más ese diff y la guarda se evalúa contra `f4f768cc`. Con la fila «no integrada» (base `9822d9af`), `main` debe haber perdido
  antes el diff de fecha-marco: hoy `git diff --name-only c1e77182 f4f768cc -- src/ tests/ eval/ ':(exclude)eval/resultados'` da `src/pipeline/plan.ts`,
  `tests/eval/bateria.test.ts` y `tests/pipeline/plan.test.ts`, fuera de la lista.
- **Un SHA distinto del de la ficha es otra terna.** No reutiliza datos y empieza con una ficha nueva comiteada antes de lanzar.
  **Tope: 2 ternas en total** (D3: el coste se estima antes de cada una). **La segunda solo se lanza tras un `no_concluyente`** (mismo SHA y
  ficha nueva; se lee por sí sola, no se suman ternas). Tras un `no_integrar` no hay segunda terna del mismo SHA: se descarta, y cualquier
  otro intento del mismo mecanismo exige una regla nueva escrita antes. La repetición por invalidez (una vez) no cuenta para el tope.
- **Precondición:** no se lanza si la peor réplica de N de la base ya es 2 (`no_lanzar`). Se lee en la ficha.

### Lectores

El de siempre más uno nuevo, `docs/evidencia/2026-12-19-lectores/norma-titulo/norma-titulo.py`, con su prueba `prueba_norma_titulo.py`
(sintética más cifras de diez lotes guardados: nueve anteriores a las 23:24 del 18/12 y `66b31d05`, la terna 3, incluido por decisión de Dirección). Reutiliza el embudo congelado y `articulo-casos.py` con
su hash fijado y falla si cambian. **No llama a `validar` del embudo** (que exige concurrencia 1): lee un lote a 1 o a 10 (comprobado
con el lote guardado a 10 `68040639`: lo lee, y el embudo congelado lo rechaza con `configuración`).

- **SHA-256 de todo lo que se lee** (si uno cambia, la lectura no vale y se vuelve a sellar antes de lanzar):
  - `docs/evidencia/2026-12-16-embudo-replicas.py` `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d`
  - `docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py` `ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6`
  - `docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py` `39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13`
  - `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py` `d838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68`
  - `docs/evidencia/2026-12-18-lectores/concurrencia/prueba_guarda_concurrencia.py` `092ed119d1919e90061082a06f4c720e323ff79d02a3fce445c1944a016c8e82`
  - `docs/evidencia/2026-12-18-lectores/titulo/busqueda_v2.ts` `adfbaf1f58f8d27c0b48f6bb5176e8175f006195c1f3b786b5a93fea23552750`
  - `docs/evidencia/2026-12-18-lectores/titulo/evaluar_titulo_v4.py` `5117f866524e4d6e6405e787a3dbc7e0b6473ca4fccca878da82200340cf3fae`
  - `docs/evidencia/2026-12-19-lectores/norma-titulo/contar-alcance.py` `88a6fbb7b5b93e6aae0b3fc268effffa062abead60a6d856f83ff87e52598dcc` (el contador de nj-fuentes, copiado sin cambios)
  - `docs/evidencia/2026-12-19-lectores/norma-titulo/norma-titulo.py` `ef8194998404cd68d10474993bc1daf69388f1f1931dadcbb3f5156f057f2ab7`
  - `docs/evidencia/2026-12-19-lectores/norma-titulo/prueba_norma_titulo.py` `ad03730065435d12cffb1f97cf1ecb1cd68291f52c42975ca068886bdde34d80`
  - `eval/cases/v1.1.jsonl` `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`
  - Con la concurrencia 10 (rama a de abajo) se añade el embudo v2 de nj-terna, `docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py`, **sin
    `articulo_en_ambas` a concurrencia distinta de 1** (resellado tras la revisión de nj-calidad; el `4d2f66e8` anterior no vale), con su sha256 y el
    de su prueba anotados en la ficha. **Comiteado por Dirección en `31a736a5` (19/12, antes de datos):** `embudo-replicas-v2.py`
    `17fbea524aec4e88ae611a8574015bca01540796ed862c8efd3b89cc246d5ff3` y `prueba_embudo_v2.py`
    `a443040348815db1559ac915e6d46238b127e8365809a033249b99f245cbea11`; orden: `python3 -I docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py
    <lote> <revisión> --concurrencia 10`. Dirección ratifica (19/12) repetir una vez a 10 con exactamente 1 error técnico sin 429.
  - `embudo-individual.py` ya no se sella: ninguno de los lectores de esta regla lo lee.

### Qué se mide: el mecanismo

- **N (métrica del mecanismo).** Por réplica, de los dos casos (`turn-lpac-silencio`, `lit-lpac-resolver`), cuántos tienen la Ley 39/2015
  entre las candidatas (`candidatasPipeline`) **o** entre las normas de las 8 evidencias (`bloquesPrevios`), con el criterio `paso` del
  embudo congelado. Vale 0, 1 o 2. **Se decide con lo peor de 3** (`N_peor` = el mínimo de las tres réplicas). El valor de la base va a la ficha.
  - Solo cuentan pares con oro: los casos `sin-` y `der-` (abstención esperada) no tienen norma esperada y no entran en ninguna cuenta.
- **R (reproducción sin API, la atribución).** Con los planes del propio lote, la misma búsqueda sin el arreglo (`base`) y con él
  (`variante`, el árbol que se midió), contada con `contar-alcance.py`: qué pares mueve el arreglo (`norma_entra`, `norma_sale`,
  `bloque_oro_sale_de_aprobado`, pares cambiados). **R es lo único que no puede salir por azar** (determinista: mismos planes, mismo
  conector). **Atada al lote que se decide:** el `lote` de las dos salidas de `busqueda_v2.ts` es el de los informes, y sus filas son
  exactamente los pares con `planEfectivo` de esos informes, con sus candidatas, bloques previos y aprobado (el lector falla cerrado si no;
  probado con una reproducción de otro lote). Es válida si la variante repite las candidatas y los bloques del informe en 0,90 o más de los
  pares (predicción `ec55ca12`); el lector lo **recalcula** comparando `ocho` con el informe, sin fiarse de `control`. La variante es el
  árbol que generó el lote, así que debe dar 1,00 o casi.
  - **Orientación (P2-2 de nj-calidad):** la reproducción solo es válida si la variante repite el informe **tanto o más que la base**
    (`fraccion_reproduce >= fraccion_base_igual`): el lote lo generó el árbol con el arreglo, y la base, sin él, repite menos. Con `base` y
    `variante` intercambiadas, o con un lote que no lleva el arreglo (como el de `9822d9af`, medido por nj-fuentes), la variante repite menos que
    la base y R **no es válida** (`no_concluyente`). Probado con el intercambio.
  - **Hasta el 10 % de pares no reproducidos (P3-3):** `contar-alcance.py` solo ve lo que la variante repite. Los casos con algún par que la
    variante no repite **se atribuyen** (entran en `casos_atribuibles`), porque el arreglo pudo moverlos sin que R lo vea.
- **Gana norma-titulo** (todas, y con lo peor de 3):
  1. **Validez** (abajo).
  2. **N: `N_peor` = 2.** Los dos casos tienen la norma en las tres réplicas (6 de 6 pares).
  3. **R: al menos un par de los dos casos entra por la reproducción** (`norma_entra`), con R válida.
  4. **Reproducción sin pérdidas: `norma_sale` vacío y `bloque_oro_sale_de_aprobado` vacío** (predicción: 0 y 0).
  5. **norma_sale en vivo: como mucho 3 casos** (fuera de los dos, con oro, sin contar las abstenciones por fecha) **pierden la norma en 2 o
     más réplicas sin haberla perdido así en la base.** Con 4 o más, no se integra.
  6. **Guarda global** (abajo).
- **Qué se decide en cada resultado:**
  - **`integrar`:** se cumplen 1 a 6. Se anuncia **solo como mecanismo** («la norma con artículo en el título entra en las candidatas»). No se
    anuncia ninguna mejora de aciertos.
  - **`no_integrar`:** falla (2), (4), (5) o la guarda global, con R válida o no. No se integra ese SHA, que se descarta (sin segunda
    terna del mismo SHA). Si falla (2), el mecanismo no se sostiene en vivo (otra causa que A deja un par fuera): el dato va a Dirección.
  - **`no_concluyente`:** no hay guarda que falle, pero falta R (no se hizo, o no reproduce) o R no mueve ningún par de los dos casos. N a 2
    puede ser azar (abajo) y no se integra con eso solo: es la única salida que permite la segunda terna (tope 2).
  - **`invalida`:** alguna réplica no es válida; se repite una vez (no cuenta para el tope).
  - **`no_lanzar`:** la precondición.
- **Azar (sobre las ternas guardadas, sin el cambio).** Diez lotes completos a concurrencia 1 con juez v3 (`75c99080`, `ea1bea78`,
  `16f93923`, `b64091cb`, `05cb1c0f`, `e975eb40`, `eb1d8e3f`, `07cd1ca1`, `9822d9af` y, por decisión de Dirección, `66b31d05`; ninguno lleva `02594aa5`; comprobado con `git merge-base --is-ancestor 02594aa5 <revisionGit>` en los diez, falso en todos). Los lotes no son
  homogéneos: siete llevan NORMATITULO (`05b6a7e7`, `priorizarTitulo`: `b64091cb` y posteriores) y tres no, y `66b31d05` lleva además fecha-marco. Por
  estrato, `N_peor` = 2 salió en 1 de 3 sin NORMATITULO y en 2 de 7 con él; no hay base para tratarlos distinto y se da el 3 de 10 conjunto, como límite. Orden en «Cifras base».
  - **N.** La norma queda fuera en 9 de 30 pares de `turn-lpac-silencio` (0,30) y 1 de 30 de `lit-lpac-resolver` (0,03). `N_peor` = 2 salió
    **en 3 de 10 lotes** sin el cambio (modelo con las dos tasas: (1 − 9/30)³ · (1 − 1/30)³ = **0,3098**). Así que **N a 2 salir por azar tiene
    una probabilidad de 0,31 (3 de 10 empírico)**: no basta por sí sola y por eso se exige R. Lo que N aporta es que en vivo los dos casos
    no se quedan fuera en ninguna réplica; no demuestra que el arreglo lo cause.
  - **R.** No tiene azar de falso positivo: sobre un árbol sin el cambio, `base` y `variante` son la misma búsqueda sobre los mismos planes y
    `norma_entra` es vacío por construcción; si no lo es, es el cambio. El riesgo de R es el inverso: **no ver ningún par** porque en esas
    réplicas ningún plan nombró el título con artículo. Con el arreglo funcionando, eso ocurre con una probabilidad de hasta ~0,31 (la de que
    los seis pares de los dos casos salgan limpios sin ayuda). Resultado: `no_concluyente`, que no es un fallo. **Qué no se sabe:** nj-fuentes
    atribuyó a la causa A los 3 pares caídos de `9822d9af`; de los 5 pares caídos restantes de `turn-lpac-silencio` y del de otro lote, solo
    hay plan guardado (`planEfectivo`) desde `e975eb40`, así que no se conoce su causa. Si alguna es B, C o D, `N_peor` = 2 puede no
    alcanzarse aunque el arreglo funcione (`no_integrar` por (2) con R a favor): se informa y manda la ficha nueva.
  - **norma_sale (5).** Diferencia de casos que pierden la norma en 2 o más réplicas entre cada par ordenado de los 10 lotes (90 pares): 0 en
    38, 1 en 29, 2 en 13, 3 en 10; **máximo 3**. El umbral «4 o más» da 0 de 90 en esas ternas, con máximo observado 3. **No se da cota**: los 90 pares ordenados salen de 10 lotes y no son
    independientes; con 10 lotes, el umbral es una observación, no una probabilidad.
- **Descriptivos, sin decidir:** etapa de cada par de los dos casos (`paso`), si se aprueban, `lpac_fuera` (los otros siete casos con la
  Ley 39/2015 esperada; `lit-lpac-notificacion` la dejó fuera en 5 de 27 pares históricos de los nueve primeros lotes, y no es un caso nombrado de esta regla), los
  aciertos, las abstenciones indebidas y los errores técnicos por réplica (la precisión no va sola) y los pares que entran por R.

### Guarda global (la de siempre, con la atribución fijada ya)

- **Atribución.** Un caso es de norma-titulo si algún par suyo figura entre los **cambiados** de R (`cambiadas_con_oro` o `cambiadas_sin_oro`),
  o es uno de los dos casos, o tiene un par que la variante no repite (hasta el 10 % de los pares). **Sin R valida (incluida una reproducción invertida), todo caso se atribuye** (conservador: más fácil de fallar, nunca más fácil de aprobar).
- **Estables (50, `articulo-casos.py`):** falla con 2 o más casos perdidos (aprobados en 1 o menos de 3) **atribuibles** que la base no perdía.
  Los dos casos no son estables. Un estable perdido y no atribuible se informa y no cuenta.
  - **Límite aceptado:** una regresión que no cambie ningún par de R no la ve esta guarda; la acotan la guarda del diff y el suelo. Es el
    ruido histórico de 3 de 8 ternas sin atribuir (`a2d-hecho/guarda-historica.py`).
- **P0 nuevo:** la regla de siempre (`p0-historial.py`: un caso sin P0 en ningún informe v1.1 guardado que lo da en 2 de 3). **Uno atribuible
  no integra:** es atribuible si figura en `casos_atribuibles` de la salida de `decidir` (los cambiados de R y los dos casos; sin R valida,
  todos). Los no atribuibles se informan.
- **Suelo:** las tres réplicas por debajo de 45 no integra.
- **Casos sin oro (`sin-`, `der-`):** no entran en N ni en `norma_sale` (lección del 18/12); sí cuentan como estables si están en los 50.

### Validez, con lo que graba `eval/run.ts`

- Las tres réplicas válidas según `contar` del embudo congelado, con la batería v1.1 y su `sha256Bateria`; `respuestas` y `veredictos` de
  los mismos casos, ningún par `indeterminada` y los dos casos presentes en las tres réplicas (`articulo-casos.py` y `norma-titulo.py`
  abortan si no).
- Lote único con una sola `revisionGit` y una sola concurrencia (el lector falla cerrado si se mezclan).
- Si una réplica se invalida, se repite una vez y no cuenta para el tope.

### Coste

- La terna 1 (`9822d9af`) costó **0,63868 €** (0,211737 + 0,209489 + 0,217454; `costeEur` de r1, r2 y r3), unos 0,0021 € por caso y réplica. El coste
  de la base elegida se lee de sus informes y se anota en la ficha.
- **Estimación de esta terna: 0,64 €** (los mismos 315 pares; el cambio solo reordena candidatas, sin llamadas nuevas al modelo). Tope para
  autorizarla: **0,80 €**; con una repetición por invalidez, 1,6 €. La reproducción (R) no usa API. Dirección lo comprueba contra el tope D3
  (**165 € provisional, 200 $ hasta el 10/01/2027**, gasto acumulado incluido) antes de lanzar. No hay terna sin estimación previa.

### Cifras base y la orden que las produce

Desde la raíz del repo con el árbol que contiene `docs/evidencia/` y los informes. Los comandos con `$` son de la raíz; `F` son los informes.

| Cifra | Valor | Orden |
|---|---|---|
| N, aciertos, estables perdidos y coste de la base elegida | **a la ficha** (no se citan aquí) | `python3 -IB docs/evidencia/2026-12-19-lectores/norma-titulo/norma-titulo.py eval/resultados/*-<base 8 hex>-*-r[123].json` (`N_por_replica`, `N_peor`, `costeEur`, `aciertos`, `estables_no_aprobados`) |
| Azar de N y de `norma_sale` | 9 de 30 y 1 de 30; `N_peor` 2 en 3 de 10 lotes (`16f93923`, `eb1d8e3f`, `07cd1ca1`); modelo 0,3098; `norma_sale` 38/29/13/10 de 90, máximo 3 | `python3 -IB …/norma-titulo.py --azar eval/resultados/*-{75c99080,ea1bea78,16f93923,b64091cb,05cb1c0f,e975eb40,eb1d8e3f,07cd1ca1,9822d9af,66b31d05}-*-r[123].json` |
| Reproducción sobre `9822d9af` (nj-fuentes), **orientación inversa** (lote medido sin el arreglo; sirve de dato, no de R de la terna) | 309 de 309; norma entra en 3 pares de 2 casos; `norma_sale` y `bloque_oro_sale_de_aprobado` vacíos; 5 pares cambiados | `tmp_codex/salidas/norma-candidatas/alcance-9822.json` (`contar-alcance.py`) |
| Ensayo de la cadena con la base por defecto contra sí misma | embudo congelado y v2 a 1 sobre `66b31d05`: réplicas válidas; `norma-titulo.py --decidir 66b31d05 66b31d05`: `no_integrar` por N (peor réplica 1 de 2), precondición cumplida; con la reproducción invertida de nj-fuentes (`9822d9af`): `reproduccion_valida` false (variante 0,984, base 1,0) | `python3 -IB …/norma-titulo.py --decidir 66b31d05 66b31d05 <informes>`; `python3 -I …/embudo-replicas-v2.py <lote completo> <revisionGit>` |
| Ensayo con un lote a concurrencia 10 (`68040639`) | el lector lo lee (`N` 2, 1, 2); `guarda-concurrencia.py` da `aplica` verdadero, sin 429, 1 error técnico en la réplica 2 (no salta la guarda); el embudo v2 con `--concurrencia 10` lo lee y marca la réplica 2 inválida (`lote_valido` falso); el congelado aborta con `configuración` | `python3 -IB …/norma-titulo.py eval/resultados/*-68040639-*-r[123].json`; `python3 -IB …/guarda-concurrencia.py` igual; `python3 -I docs/evidencia/2026-12-16-embudo-replicas.py <lote> <revisión>` |
| `p0-historial.py` ensayado | sobre `9822d9af`, en una raíz aislada con enlaces solo a los 85 informes anteriores a las 22-24Z: 72 del historial, `p0_nuevo_que_decide` vacío | `python3 -IB …/p0-historial.py eval/resultados/*9822d9af*-r[123].json` desde esa raíz |
| Pruebas del lector nuevo | `prueba_norma_titulo: ok` | `python3 -IB docs/evidencia/2026-12-19-lectores/norma-titulo/prueba_norma_titulo.py` |
| P0 nuevo | lo lee `p0-historial.py` al decidir | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py <los tres informes>` |

### Lanzamiento y lectura

- **Se lanza solo con la ficha comiteada y la cola de `pesado.mjs` vacía.** Antes: pruebas del lector (`prueba_norma_titulo: ok`),
  pruebas del lector de concurrencia, suite `verificar --sin-mutantes` del SHA, y los sha256 de arriba (0 distintos).
- **Rama a: concurrencia 10, solo si el embudo v2 de nj-terna (con `--concurrencia`) está sellado al lanzar**, con su sha256 y su prueba en
  la ficha y **ensayado con un lote guardado a 10** (p. ej. `68040639`) **y con uno a 1**, además de este lector. Orden:
  `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10`. La validez se lee con el embudo v2 a
  `n=10`. Guarda de concurrencia (decisión del propietario, 18/12), la de `REGLA-terna-cita-corta.md`:
  - **Dos cosas distintas, y qué manda (P2-3 de nj-calidad):** la **validez** del embudo marca inválida una réplica con **cualquier** error técnico (1
    basta); la **guarda** invalida la terna solo con un 429 no recuperado o con 2 o más errores técnicos de 100 en una réplica.
  - **La guarda manda sobre dónde se repite:** si salta, se repite **una vez a concurrencia 1**; si esa repetición también es inválida, se para y el
    dato va al propietario.
  - **Con exactamente 1 error técnico en alguna réplica y sin 429** (la guarda no salta, pero la réplica es inválida por el embudo): la terna es
    `invalida` y se repite **una sola vez a concurrencia 10** (la misma decisión de cita-corta, **pendiente de ratificar por Dirección**: el texto del
    propietario solo cubre un 429 y más de un 1 %); si esa repetición vuelve a ser inválida, o salta la guarda, no queda repetición: se para y el dato va
    al propietario. Hay una sola repetición en total, la que corresponda a lo que ocurra primero. La lee `concurrencia/guarda-concurrencia.py` (hashes arriba). La base se midió a 1 y la terna
  a 10: N, `norma_sale` y los aciertos se leen igual, y ninguna diferencia se explica ni se descarta por la concurrencia. Se anotan la
  duración de la réplica y el p95 por caso.
- **Rama b: concurrencia 1 si el embudo v2 no está sellado al lanzar.** `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1
  --replicas 3`, con el embudo congelado (`acf17b76`, que exige `concurrencia == 1`: con un lote a 10 aborta con `configuración`, comprobado
  con `68040639`). La guarda de concurrencia no aplica. **No se lanza a 10 sin el v2 sellado**: un lector sellado no se cambia.
- **Se comitean primero los tres informes.**
- **Lectura, en este orden:**
  1. Validez: embudo de réplicas (congelado a 1; v2 a 10).
  2. Guarda del diff con la ficha.
  3. Reproducción sin API (la hace Dirección, `pesado.mjs ejecutar`): en el árbol del SHA medido,
     `pnpm exec tsx --env-file=<.env.local> docs/evidencia/2026-12-18-lectores/titulo/busqueda_v2.ts eval/resultados <lote> variante.json`
     (`filas`, `control candidatas` y `control bloques` deben dar el mismo total: los pares con plan, 309 en `9822d9af`); luego, en una copia del
     árbol con el diff de `02594aa5` revertido solo en `src/pipeline/run.ts`, la misma orden a `base.json`. La copia se desecha.
  4. `python3 -IB docs/evidencia/2026-12-19-lectores/norma-titulo/norma-titulo.py --decidir <base 8 hex> <nueva 8 hex> --reproduccion
     base.json variante.json <informes de los dos lotes>` (veredicto `no_lanzar`, `invalida`, `no_integrar`, `no_concluyente` o `integrar`, con
     los motivos).
  5. `p0-historial.py`, `guarda-concurrencia.py` (rama a) y, como descriptivos, aciertos y etapas. Consultar al advisor antes de interpretar.
- **Límites.**
  - **Con una base de `N_peor` 1 es probable un `no_concluyente`** (nj-calidad, P3): si la base solo perdió un par de los dos casos, R puede salir
    vacía. No es un fallo: es lo que dice el azar de arriba, y el único camino es la segunda terna.
  - `decidir` no lee el diff ni el SHA ni el P0: se leen aparte y también deciden.
  - **R no mide la utilidad:** que la norma entre no hace que la respuesta sea buena. Hoy `turn-lpac-silencio` con la norma dentro falla por
    el artículo.
  - Un solo cambio sobre 6 pares de 2 casos: la terna sirve para ver que el mecanismo funciona en vivo y que no daña, no para estimar un
    efecto. `lit-lpac-notificacion` y los otros LPAC se informan y no deciden.
  - Que la regla sea determinista no vuelve causal una diferencia de aciertos entre ternas: con el mismo código, las réplicas de una terna
    difieren hasta 13 aciertos (`ea1bea78`: 58, 49 y 45).
  - La reproducción necesita Postgres local y `.env.local` (Dirección); no gasta API.
