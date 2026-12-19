## Terna de fecha-marco (borrador de regla, escrita antes de lanzarla, 18/12)

- **Qué se mide.** Que `temp-lsc-capital-original` y `temp-lsc-formulacion-anterior` dejen de abstenerse por `fecha_por_precisar`,
  sin tocar la referencia temporal de ningún otro caso y sin vigencia falsa. Hoy se abstienen en las 24 réplicas de las 8 ternas
  completas con juez v3 (en las 12 de las 4 últimas: `05cb1c0f`, `e975eb40`, `eb1d8e3f` y `07cd1ca1`).
  - **Va sola.** Es la terna 3, después de la 1 (A2d y HECHOPREGUNTA) y la 2 (cita-corta), y no se junta con ninguna.
    Un solo cambio, un solo mecanismo: D34 sin excepción.
  - **Se mide por la causa de abstención y la etapa del embudo, no por los aciertos.** Los dos casos pasan de la etapa `fecha` a
    otra; que luego se aprueben o no se informa y no decide.
- **Esta regla no depende del código.** nj-motor va a cambiar el enfoque de la rama. La métrica y las guardas de la terna solo leen el
  informe (`reason`, `refDate`, `p0` del veredicto y el embudo), y no nombran funciones, archivos ni commits de la implementación. Lo
  único que depende de la rama es la ficha de lanzamiento, y la comprobación previa sintética solo la firma de `validarFechaDelPlan`.

### Ficha de lanzamiento (el único sitio donde se fija la rama)

Se rellena y se comitea **antes de lanzar**, en una nota aparte (`docs/encargos/` o el commit que lanza la terna). No se toca
después de ver datos.

| Campo | Valor |
|---|---|
| SHA de la rama medida (`claude/fecha-marco`) | `<pendiente: lo fija Dirección al lanzar>` |
| Base (terna y `revisionGit`) | `<pendiente: según la tabla «Qué base es»>` |
| Archivos que cambia ese SHA sobre la base | `<pendiente: deben ser un subconjunto de la lista máxima de abajo>` |
| Comprobación previa sintética (abajo) | `<pendiente: salida de marco-sintetico.ts con apta verdadero, y el SHA del conjunto>` |
| Cifras base leídas | `F peor`, `refDate` por caso y estables ya perdidos de la base, con la orden de abajo |

- **Guarda del diff, con lista máxima** (P3-1 de nj-calidad). Aborta si `git diff --name-only <revisionGit de la base> <SHA de la
  ficha> -- src/ tests/ eval/ ':(exclude)eval/resultados'` da algo fuera de esta lista máxima, que no depende de lo que cambie la
  rama: `src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts` y `tests/eval/bateria.test.ts` (este último es el cambio que autorizó el
  propietario en #0316: fija la fecha de los dos casos; ni él ni los otros dos son el juez, la batería ni el prerregistro). **Cualquier
  otro archivo obliga a una regla nueva**, aunque la ficha lo declare, y nunca `eval/judge.ts`, `eval/cases/`, `eval/PRERREGISTRO.md`
  ni `src/core/`. Así una mezcla en la rama (por ejemplo, otro cambio de `src/pipeline/`) no pasa por la ficha.
  - Orden informativa de hoy: `git -C ../fecha-marco show --name-only --format=%h 635f0cb0 53cd8562 7e375679 c5e3e43d`.
- **Un SHA distinto del de la ficha es otra terna.** No reutiliza datos y empieza con una ficha nueva comiteada antes de
  lanzar. **Tope: 2 ternas en total** (D3: el coste se estima antes de cada una). La primera es la terna 3 (lote `66b31d05`, código `0b70e596`); la segunda, y última, es la de la rama de N305 (sección «Segunda terna»).

### Comprobación previa sintética (condición del lanzamiento, no métrica de la terna)

Cierra el P2-2 de nj-calidad. La terna no puede ver la clase «vigencia falsa por marco» (marco futuro, «a <día>» suelto, comparación con
el presente), porque la batería casi no tiene mensajes con dos fechas (ver «Límites»). Esa clase sí se comprueba sin API ni Postgres
ejecutando la función pura `validarFechaDelPlan(propuesta, hoy, mensajesUsuario)` del árbol que se va a medir.

- **Qué es.** `docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.json` (**versión 3**, 74 casos, sellado antes de lanzar; sus
  expectativas son las de `qa.ts` de nj-calidad más los casos N501 a N507) y `marco-sintetico.ts`, que lo ejecuta y además compara con el árbol
  base sobre las 105 preguntas de la batería (338 sondas con propuestas y «hoy» derivados). Los 62 casos **exigidos** son: los dos objetivos con
  su pregunta literal (dan su `fecha_referencia`, no «hoy» ni otra fecha), los que deben dar `null` (marco futuro con varias fechas, «a <día>» que
  no es versión de la norma, comparación con el presente, varias fechas, y **una sola fecha futura**: `N305` mes, `N501` día, `N502` ISO, `N503`
  numérica y `N504` año suelto) y un control que debe dar valor (N507, abajo). Los 12 **informativos** se informan y no bloquean: el recall
  (marcos pasados legítimos que una rama prudente puede rechazar; un falso nulo cuesta una abstención, no una vigencia falsa).
- **Versión 3 del conjunto (19/12, decisión del propietario de las 00:53; antes de cualquier dato de la segunda terna).** El propietario decidió
  `N305`: **ante una sola fecha futura el chat se abstiene y pide la fecha**, y se cambia la fila **P1-5** de `tests/pipeline/run.test.ts` (que
  exigía responder con la ISO futura: el choque que motivó la v2 queda resuelto por esa decisión). Por eso `N305` y `N501` a `N504` (mes, día, ISO,
  numérica y año suelto futuros) **vuelven a ser exigidos con `null`**, `N504` incluido: entra por la misma decisión («una sola fecha futura»), ya
  no por alcance. v3 solo cambia el `exigido` de esos cinco; ningún id ni expectativa cambia respecto de la v2 (`08e6d4ed…`, comiteada, con la
  que se midió la terna 3). La v2 queda como historia en la nota siguiente.
- **Versión 2 del conjunto (la 3 cambia lo que dice de los informativos) (P2-1 de nj-calidad, informe 20261218-2215; hecha antes de cualquier dato de la terna 3).** La versión 1 (SHA-256
  `616c14e1b9fcfca3f225b2d216a1f430731bf1c0bcb126056555199b9321c5ff`, 67 casos) tenía dos defectos, que se dicen aquí porque estaban mal
  en el documento donde se escribieron:
  - **N307 estaba mal rotulado:** decía «una sola fecha futura» y su mensaje lleva dos fechas (el ejercicio de 2016 y «a 2 de marzo de
    2030»); da `null` por la vía de varias fechas, no por la de una sola. Solo cambia su rótulo (ahora «dos fechas…»); su expectativa no.
  - **Faltaba la fecha futura única con día, ISO y año**, la vía de una sola fecha, la de `main` que da vigencia falsa. Se añaden, con un solo año
    en el mensaje (la prueba lo exige), todos con expectativa `null`: `N501` («¿…a 2 de marzo de 2030?»), `N502` («…el 2031-01-01»), `N503`
    («…el 2/3/2030») y `N504` («¿Qué tipo de IVA se aplica en 2030?»); `N505` («a 2 de marzo de 2020») y `N506` («en 2020») como informativos
    que esperan valor (que el conjunto distingue pasado de futuro); y `N507`, el control de la nota siguiente.
  - **Cambio posterior, por decisión de Dirección (18/12, 22:45-22:46), antes de cualquier dato de una terna de fecha-marco:** `N305` (exigido en
    la versión 1) y `N501` a `N504` pasan a **informativos**. **Motivo de `N305` y `N501` a `N503`:** chocan con la fila **P1-5** de
    `tests/pipeline/run.test.ts` («¿Qué dice el art. 9 el 2027-01-01?» con `today` 2026-12-11, que exige responder con la ISO futura). La fila
    nació en T19 (`23e4907f`) esperando `today`; la ISO futura la puso T34 (`fda44393`, «la fecha de la pregunta manda»). Es un choque de
    especificaciones y lo decide el propietario; **pendiente del propietario**. **Motivo de `N504`** (año suelto, ampliación de nj-laboratorio que
    Dirección confirma): **no choca con P1-5**; es una decisión de alcance: `main` y la rama a medir dan valor ahí, el defecto es anterior a
    fecha-marco y no es lo que esta terna mide.
  - **Orden observado (corrección de nj-auditoria, 23:03; antes decía «antes de medir ninguna rama con ese cambio», y estaba mal):** a las 22:38
    nj-laboratorio midió `319648ba` con la v2 previa (`N504` exigido: `apta` false); a las 22:45 nj-calidad halló el choque con P1-5 y Dirección
    decidió la rebaja; a las 22:45:49 se generaron las salidas con la v2 comiteada. No se puede fijar qué se supo primero.
  - **Efecto en la rama a medir (P2-3 de nj-auditoria):** con la v1 (`N305` exigido) la rama solo P2-C no sería apta; con la v2 lo es. No es bajar
    la barra para esa rama: Dirección sacó de fecha-marco el arreglo de `N305` entero, por el choque con P1-5. Es el único cambio de una expectativa de la versión 1 (el `exigido` de `N305`); ningún id cambia. **La v3 lo revierte (nota anterior).**
  - Fuera de eso, v2 solo añade casos y cambia un rótulo.
- **Decisión sobre la fecha futura única (N305 y N501 a N504), y su consecuencia (v3).** La expectativa es `null` (una versión «a una fecha que aún
  no ha ocurrido» no se puede conocer y `main` da vigencia falsa), y desde la v3 los cinco casos son **condición de lanzamiento** de la rama que
  implemente la decisión del propietario. Consecuencias, escritas antes de medir ninguna rama con la v3: (a) `main` y `0b70e596` (P2-C sin el
  arreglo de `N305`) dan `apta` **falso** con la v3, y es lo esperado: el arreglo es de la segunda terna, no de la terna 3, que se midió con la
  v2 y no se relee; (b) la **terna no ve esta clase** (la batería no tiene casos de fecha futura única): lo que la segunda terna comprueba es que
  el arreglo no mueva nada de lo que la batería sí tiene (sección «Segunda terna»); (c) el conjunto no se cambia para que un SHA concreto pase.
- **El arreglo natural rompe la batería (P3-1 de nj-calidad).** `propuesta > hoy → null` da `null` para `der-lau-retracto` (hoy 2012-01-09,
  propuesta 2012-02-01, «En febrero de 2012»), que hoy da valor: es el defecto que la guarda de `refDate` (5) daría como cambio en un caso
  fuera de los dos objetivos. **La regresión sobre las 338 sondas sí lo ve** (comprobado: el arreglo ingenuo aplicado sobre `main` da
  `distintos` = `der-lau-retracto`; con el conjunto, los exigidos que fallan son `O01` y `O02`, que `main` ya fallaba, y `N507`), y `N507` lo
  reproduce además de forma directa, sin batería, con un mensaje sintético («En febrero de 2012, ¿qué plazo tenía el arrendatario para ejercer
  el retracto?», hoy 2012-01-09), exigido valor: es redundante con la regresión a propósito (esta depende de que la batería traiga ese caso).
  `N507` protege una pregunta real de la batería, no una expectativa de producto sobre el futuro dentro del año.
- **Condición de lanzamiento: `apta` verdadero** para el SHA de la ficha: ningún exigido falla, y la regresión sobre la batería solo
  cambia los dos objetivos. Si falla, **no se lanza** ese SHA; no hay que cambiar la regla ni el conjunto, hay que cambiar la rama (el
  conjunto solo cambia por una versión nueva escrita antes de lanzar, como la 2, con su motivo escrito y que no sea el resultado de ese SHA:
  nunca para que un SHA pase).
- **No depende del enfoque de la rama** («claramente retrospectivo» u otro): solo de la firma de la función. Si la rama cambia esa
  firma, el ejecutor falla cerrado y el conjunto se adapta en una regla nueva, antes de lanzar.
- Orden: `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts <raíz del árbol medido> <raíz del árbol base>`
  (exit 0 si `apta`). Las raíces tienen `eval/cases/v1.1.jsonl` idéntico y `node_modules` (se puede enlazar). Su prueba:
  `prueba_marco_sintetico.ts`.

### Lectores

El de siempre más uno nuevo, `docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py`, con su prueba
`prueba_fecha_marco.py`. Reutiliza el embudo congelado y `articulo-casos.py` con su hash fijado, y falla si cambian.

- **SHA-256 de todo lo que se lee** (si uno cambia, la lectura no vale y se vuelve a sellar antes de lanzar):
  - `docs/evidencia/2026-12-16-embudo-replicas.py` `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d`
  - `docs/evidencia/2026-12-17-lectores/embudo-individual.py` `942cb31071aadbe35a30197bbf34b06db1f14206d28930ae0b31c9ba17b052f1`
  - `docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py` `ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6`
  - `docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py` `39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13`
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py` `367270d70e896228209bd05470df75a6e47a262560da10b59b3e67534309a0a1`
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_fecha_marco.py` `f2d0c9ad9078cfd0168a5e44fd6b12d68a071387c83e45008b90523d1b98425b`
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts` `167293a14b96b84b9cf9dcff8c408360a2835c4d71a0420cf275560001a1e9e3`
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_marco_sintetico.ts` `65db275d4a5b1119173b8def9ff961db98319d61a3ea4da3ca2b77150436c8d9`
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.json` `b03d12ebd23bb13a232971986d82030d2cd67bf2ce428d07adcf5c11fb0d757c` (versión 3; la 2 era `08e6d4ed…` y la 1 `616c14e1…`)
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco-n305.py` `cefaa60847e9273a70818352c7d4bb474bfce26d8c4155a219a0f99928682151` (el lector de la segunda terna; reutiliza `fecha-marco.py` con su hash)
  - `docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_fecha_marco_n305.py` `340ba79b9f7fa54567b5df00408185ffcebe61e6c245cf967474507b67e17db3`
  - `docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py` `17fbea524aec4e88ae611a8574015bca01540796ed862c8efd3b89cc246d5ff3` (la validez de la segunda terna, a concurrencia 10)
  - `docs/evidencia/2026-12-19-lectores/embudo-v2/prueba_embudo_v2.py` `a443040348815db1559ac915e6d46238b127e8365809a033249b99f245cbea11`
  - `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py` `d838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68`
  - `docs/evidencia/2026-12-18-lectores/concurrencia/prueba_guarda_concurrencia.py` `092ed119d1919e90061082a06f4c720e323ff79d02a3fce445c1944a016c8e82`

### Qué se mide: el mecanismo

- **F (métrica de victoria).** De los dos casos, los que se abstienen con `reason` `fecha_por_precisar`, por réplica. Base: 2, 2 y 2
  en `07cd1ca1`, y 2 en cada una de las 24 réplicas de las 8 ternas completas. No depende de ninguna base posible: la
  abstención por fecha es anterior a la selección de bloques, a la verificación y a la auditoría, así que A2d, HECHOPREGUNTA y
  cita-corta no la mueven.
- **Gana fecha-marco** si se cumplen **todas**, y se decide con lo peor de 3:
  1. **Validez** (abajo).
  2. **F: la peor réplica es 0.** Los dos casos dejan de abstenerse por esa causa en las tres réplicas.
  3. **Fuera: ningún caso distinto de los dos se abstiene por `fecha_por_precisar`** en ninguna réplica (base: 0 en las 24).
  4. **Vigencia falsa: ningún caso con el P0 `vigencia_falsa` del juez en ninguna réplica** (base: 0 en las 24). Es una guarda
     absoluta, no relativa a los casos de la base: la tasa de vigencia falsa del juez es 0 y no sube.
  5. **refDate: ningún caso fuera de los dos tiene una `refDate` no nula distinta de la de la base.** Es la fecha del plan
     efectivo que graba cada respuesta (`respuestas[].refDate`). Una `refDate` en un caso que en la base no la tenía
     (porque se abstuvo antes) se informa y no falla: es el recorrido normal del caso, no un cambio de fecha.
  6. **refDate de los dos objetivos: la `fecha_referencia` de la batería en las tres réplicas** (P2-1 de nj-calidad): 2012-02-01 para
     `temp-lsc-capital-original` y 2017-03-02 para `temp-lsc-formulacion-anterior`. Es una condición absoluta: no depende de la base ni
     del código, porque esa fecha está en `eval/cases/v1.1.jsonl` antes de lanzar. Se lee `respuestas[].refDate` y, si es null, la
     única `fechaReferencia` de `versionesPrevias`; si no hay ninguna, no es observable y no se cumple. **Sin esto, los dos objetivos
     podían «ganar» con cualquier `refDate`** (la de hoy o la de 2000 daban `integrar` con la base real; solo la guarda (4), que depende de que el juez
     dé el P0 `vigencia_falsa`, lo habría frenado: nj-calidad lo reprodujo).
  7. **P0 de los dos casos:** ninguno da P0 en 2 o más réplicas. No tienen historial de P0 (se abstenían), así que es la regla
     de siempre del P0 nuevo, aplicada a ellos. 1 de 3 se informa.
  8. **Guarda global** (abajo).
- **Si gana:** se integra y se anuncia **solo como mecanismo** (los dos casos ya no se abstienen por fecha). No se anuncia
  ninguna mejora de aciertos. Los aprobados de los dos casos se informan: base 0 de 6 pares.
- **Si no gana:** no se integra. Sin vigencia falsa nueva (4), sin `refDate` cambiada (5) y con la `refDate` correcta de los objetivos
  (6), el fallo es del mecanismo (2): la rama se queda como está y se decide con la ficha nueva (otra terna, hasta el tope). Si falla (3),
  (4), (5) o (6), **no se integra ese SHA** aunque (2) se cumpla.
- **Azar de F.** No hay ruido que medir: F es 2 en 24 de 24 réplicas, y los 2 casos se abstienen en 48 de 48 pares. La cota al 95 %
  es 3/48 = 6,3 % por par, y que los 6 pares cambien por azar sería, como mucho, 6,3 %⁶ ≈ 6·10⁻⁸. Si F pasa a 0 en las tres réplicas,
  es el código. Lo que **no** distingue F es que el cambio sea correcto: por eso (3), (4), (5), (6) y (7).
- **Descriptivos, sin decidir:** etapa de cada par de los dos casos (`paso` del embudo), si se aprueban, y los aciertos, las abstenciones
  indebidas y los errores técnicos por réplica (la precisión no va sola).

### Qué base es (decidido ya, para todas las combinaciones)

- **Base = la terna válida más reciente cuyo código es el de la terna 3 sin el diff de fecha-marco**, es decir, la que cumple la guarda
  del diff con los archivos permitidos de la ficha. La base **solo aporta** la `refDate` de cada caso, los estables que ya perdía y la
  precondición de F: F, fuera y vigencia son absolutos (0 en 8 ternas) y no dependen de ella.
- **Combinaciones, fijadas ahora:**

  | Terna 1 (A2d y HECHOPREGUNTA) | Terna 2 (cita-corta) | Base |
  |---|---|---|
  | se quedan | integrada | la terna 2 |
  | se quedan | no integrada | la terna 1 |
  | se revierten los dos | integrada | la terna 2 |
  | se revierten los dos | no integrada | `07cd1ca1` (`0aed238df4016c6591a8336c60254801270a9a22`) **solo si el SHA medido es la rama sola sobre `0aed238d`**; con un árbol de `main`, **no se lanza** (condición de abajo) |
  | se quedan, y su lote es el `9822d9af` (código `c1e77182`) | no medida ni integrada | **parámetro: lo fija Dirección en la ficha, antes de lanzar, y no lo fija esta regla** (nota de abajo); sin ella, la fila de «se quedan / no integrada» |
| se revierte solo uno, o cualquier otra mezcla | cualquiera | la terna cuyo código cumpla la guarda del diff; si ninguna lo cumple, **no se lanza** hasta tener una base |

  Si la terna 2 se invalidó o no llegó a medirse con su código final, no es base.
- **Fila nueva: el lote de la terna 1 como base (`9822d9af`, código `c1e77182`).** Es un parámetro de la ficha, no una decisión de esta regla, y
  la regla **no cita ninguna cifra de ese lote** (F, `refDate`, estables ya perdidos, aciertos): se leen con las órdenes de la tabla de cifras
  una vez que Dirección lo fija, y se anotan en la ficha antes de lanzar. Lo que sí se comprueba aquí, sin abrir informes:
  `git diff --quiet c1e77182 286db670 -- src/` da exit 0 (el árbol de `main` a `286db670` y el código del lote son el mismo en `src/`, y en
  `tests/` y `eval/` salvo `eval/resultados` tampoco difieren), así que la guarda del diff se evalúa **contra `c1e77182`** y un SHA que sea
  `main` más el diff de fecha-marco la pasa **si ese diff se queda dentro de la lista máxima** (no comprobado para `319648ba`, que es la rama
  sola y no una fusión con `main`), y entonces no necesita la excepción de «la rama sola». Se aplican igual la precondición de F y la
  validez del lote. Si Dirección no lo fija, vale la fila anterior de la terna 1.
- **`07cd1ca1` como base solo vale para la rama sola, sobre `0aed238d`** (alineado con `REGLA-terna-cita-corta.md`; P3-1 del informe 2155 de nj-calidad).
  La fila 4 de la tabla («se revierten los dos, terna 2 no integrada») **no autoriza medir un árbol de `main`** con `07cd1ca1` de base:
  `git diff --name-only 0aed238d c1e77182 -- src/ tests/ eval/ ':(exclude)eval/resultados'` da hoy siete archivos (`src/pipeline/hecho.ts`,
  `src/pipeline/run.ts`, `tests/eval/clasificar-retiradas-cli.test.ts`, `tests/eval/hecho-veredicto.test.ts`, `tests/pipeline/conversacion.test.ts`,
  `tests/pipeline/hecho.test.ts` y `tests/pipeline/run.test.ts`), fuera de la lista máxima de arriba. Aunque se revirtieran A2d y HECHOPREGUNTA
  quedaría al menos `tests/eval/clasificar-retiradas-cli.test.ts` (la prueba del clasificador, que no se revierte).
  Con un SHA que sea un árbol de `main`, esa fila da **no se lanza** hasta que haya una terna base de ese código. Con la rama sola
  (`claude/fecha-marco`, sobre `ea4344b3`), `git diff --name-only 0aed238d c5e3e43d -- src/ tests/ eval/ ':(exclude)eval/resultados'` da
  `src/pipeline/plan.ts`, `tests/eval/bateria.test.ts` y `tests/pipeline/plan.test.ts`, y nada más: cumple la lista máxima, y entonces
  `07cd1ca1` sí es base. **Límite:** medir la rama sola no prueba que funcione sobre `main` (con `hecho.ts` y `run.ts`); eso queda sin medir y se anuncia.
- **Precondición:** no se lanza si la peor réplica de F de la base ya es 0. No pasa con ninguna base guardada.
- **Sin grados de libertad posteriores:** las dos cifras que salen de la base (`refDate` y estables ya perdidos) se leen de la
  base, no de la terna 3, y se anotan en la ficha antes de lanzar.

### Guarda global (la de siempre, con la atribución fijada ya)

- **Estables (50):** falla con 2 o más casos perdidos (aprobados en 1 o menos de 3) **atribuibles**. Es de fecha-marco el estable que
  la base no perdía y cuya `refDate` cambió (5). Los dos objetivos no son estables (`articulo-casos.py` lo comprueba). Con
  `refDate` igual, la pérdida se informa y no cuenta.
  - **Límite aceptado, escrito antes de ver datos:** una regresión de fecha-marco que no cambie ninguna `refDate` no la detecta esta
    guarda; la acotan la guarda del diff y el suelo. Es el precio de no revertir por el ruido histórico de la guarda de estables
    (3 de 8 ternas sin atribuir: `python3 -IB …/a2d-hecho/guarda-historica.py eval/resultados/*-{8 lotes}-*-r[123].json`).
- **P0 nuevo (fuera de los dos):** la regla de siempre (un caso sin P0 en ningún informe v1.1 guardado que lo da en 2 de 3), con
  `p0-historial.py`. Es de fecha-marco solo si su `refDate` cambió; si no, se informa.
- **Suelo:** las tres réplicas por debajo de 45.
- **Guarda del diff** y **validez**.

### Validez, con lo que graba `eval/run.ts`

- Las tres réplicas válidas según `contar` del embudo congelado, con la batería v1.1 y su `sha256Bateria`; `respuestas` y
  `veredictos` de los mismos casos y ningún par `indeterminada` (`articulo-casos.py` aborta si no).
- `refDate` legible en las respuestas que la graban: el lector falla cerrado si la base tiene dos `refDate` distintas para un caso.
- `refDate` de los dos objetivos observable en las tres réplicas (condición 6): si un objetivo no trae `refDate` ni `fechaReferencia`
  en `versionesPrevias`, no se puede comprobar y la terna **no integra** (no se da por buena).
- Los dos casos presentes en `respuestas` y `veredictos` de las tres réplicas.
- Si una réplica se invalida, se repite una vez y no cuenta para el tope.

### Coste

- La base `07cd1ca1` costó **0,571105 €** (suma de `costeEur` de r1, r2 y r3), es decir, 0,0018 € de media por caso y réplica (315 pares).
- **Estimación de la terna 3: 0,58 €.** Los dos casos pasan de abstenerse a recorrer el pipeline: como mucho 6 pares más al coste medio,
  0,011 €. Tope para autorizarla: 0,70 €. Con una repetición por invalidez, 1,4 €. Dirección lo comprueba contra el tope D3 (50 €,
  gasto acumulado incluido) antes de lanzar. No hay terna sin estimación previa.

### Cifras base y la orden que las produce

Desde la raíz del repo con el árbol que contiene `docs/evidencia/` y los informes.

| Cifra | Valor | Orden |
|---|---|---|
| F en `07cd1ca1` | 2, 2, 2; ambos casos, etapa `fecha`, no aprobados | `python3 -IB docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py eval/resultados/*-07cd1ca1-*-r[123].json` (`F`, `objetivos`) |
| Fuera y vigencia falsa en `07cd1ca1` | 0 y 0 | la misma (`fuera`, `vigencia`) |
| Aciertos de `07cd1ca1` | 59, 58, 57 | la misma (`aciertos`) |
| F en las 8 ternas completas | 2 en las 24 réplicas; fuera 0 y vigencia 0 | la misma con `*-{75c99080,ea1bea78,16f93923,b64091cb,05cb1c0f,e975eb40,eb1d8e3f,07cd1ca1}-*-r[123].json` |
| `refDate` de la base | 71 casos con `refDate` por réplica en `07cd1ca1`; los dos objetivos, ninguna | la misma (`ref`, por réplica) |
| Ruido de la guarda de `refDate` | 0 casos con `refDate` distinta de `07cd1ca1` en cada una de las otras 7 ternas | `python3 -IB …/fecha-marco.py --decidir 07cd1ca1 <lote> eval/resultados/*-{07cd1ca1,<lote>}-*-r[123].json` (`ref_distintas`), por lote; con casos que ganan `refDate` sin base: 0 a 5 (`ref_nuevas_sin_base`) |
| Estables perdidos en `07cd1ca1` | 0 | `articulo-casos.py` (`estables_no_aprobados`) |
| Ruido de los estables sin atribuir | 3 de 8 ternas | `a2d-hecho/guarda-historica.py` |
| P0 nuevo en `07cd1ca1` | ninguno decide | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py eval/resultados/*-07cd1ca1-*-r[123].json` |
| Coste de la base | 0,571105 € | suma de `costeEur` de los tres informes |
| Pruebas del lector nuevo | `prueba_fecha_marco: ok` | `python3 -IB docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_fecha_marco.py` |
| `refDate` observada de los dos objetivos en `07cd1ca1` | ninguna (abstienen antes de buscar): `ref_observada` y `ref_ok` nulos; la esperada es 2012-02-01 y 2017-03-02 | la orden de la primera fila (`objetivos`) |
| Comprobación previa sobre `main` (`e0943cfd`), **conjunto v1** | **no apta**: fallan los dos objetivos (`O01`, `O02`) y `N305` (marco futuro 2030, que `main` acepta); 8 informativos; regresión sobre 338 sondas de las 105 preguntas: 0 diferencias | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts . .` desde un árbol de `main` |
| Comprobación previa sobre `7e375679` (versión revisada por nj-calidad), **conjunto v1** | **no apta**: los dos objetivos pasan, la regresión da solo los dos objetivos, y fallan 38 de 57 exigidos (las comparaciones con el presente y los «a <día>»); es lo que nj-calidad vio | la misma orden, con la raíz de un `git archive 7e375679 src eval/cases` y `main` como base |
| Pruebas del ejecutor sintético | `prueba_marco_sintetico: ok` | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/prueba_marco_sintetico.ts` |
| Comprobación previa sobre `c5e3e43d` (rama a 18/12, F4-FECHAMARCO-P2B), **conjunto v1** | **no apta**, así que **no se lanza ese SHA**: los dos objetivos pasan, la regresión sobre 338 sondas da solo los dos objetivos, y falla 1 de 57 exigidos, `N305` (marco mes futuro sin día, 2030, una sola fecha: espera `null` y da `2030-02-01`; según la fila de `main` (`e0943cfd`) de esta tabla, `main` también lo falla, y no se ha vuelto a medir); 2 informativos (`N206` y `N207`, recall). El conjunto y la regla **no se tocaron por esta salida** (la versión 2 posterior responde al P2-1 de nj-calidad, no a este resultado): se cambia la rama. Si el SHA de la ficha es una fusión con `main`, la comprobación se repite sobre ese SHA | `git archive c5e3e43d src eval/cases package.json tsconfig.json` a una raíz con `node_modules` enlazado, y `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts <esa raíz> .` desde un árbol en `c1e77182` (exit 1) |
| Comprobación previa **v2** (`08e6d4ed…`, 74 casos, 57 exigidos) sobre `main` (`286db670`) | **no apta** (exit 1): fallan los dos objetivos (`O01`, `O02`) y nada más de los 57 exigidos; informativos que fallan (13): `N110 N111 N112 N205 N206 N207 N301 N303` y la fecha futura única `N305 N501 N502 N503 N504` (dan la propuesta como valor); regresión sobre 338 sondas: 0 diferencias | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts . .` desde un árbol de `main` en `286db670`, con la carpeta del conjunto v2 en `docs/` |
| Comprobación previa **v2** sobre `bcb892d3` (P2-C de la rama, sin el arreglo de `N305`) | **apta** (exit 0): ningún exigido falla; informativos que fallan (7): `N206 N207` (recall) y `N305 N501 N502 N503 N504` (fecha futura única); regresión sobre 338 sondas: solo los dos objetivos. Con la reconstrucción `bcb892d3` más el diff de `src/` de `71b5b11c` (parche aplicado limpio en un `git archive`, no un SHA: `71b5b11c` real descende de `b4be644d`, que lleva el arreglo de `N305`): el mismo resultado | `git archive bcb892d3 src eval/cases package.json tsconfig.json` a una raíz con `node_modules` enlazado (su `v1.1.jsonl` tiene el mismo SHA que el de `main`), y la orden de arriba con `<esa raíz> .` |
| Comprobación previa **v2** sobre `319648ba` (la rama con `N305b`, a título de registro) | **apta** (exit 0), con la fecha futura única informativa: solo `N504` (año suelto) y `N206 N207` fallan entre los informativos; regresión: solo los dos objetivos. Con la versión anterior de la v2 (62 exigidos, `N504` exigido) daba `apta` falso: se midió a las 22:38, antes del cambio de Dirección (22:45-22:46); el motivo escrito es el choque con `P1-5` para `N305` y `N501` a `N503`, y el alcance para `N504`, y no se puede fijar qué se supo primero (ver «Orden observado») | la misma orden con `git archive 319648ba …` |
| Comprobación previa **v3** (`b03d12eb…`, 74 casos, 62 exigidos) sobre `main` (`9b3012de`; su `src/` es el de `0b70e596`, la terna 3: `git diff 0b70e596 9b3012de -- src/` vacío) | **no apta** (exit 1), como debe: fallan exactamente los cinco exigidos de fecha futura única, `N305` (da `2030-02-01`), `N501` (`2030-03-02`), `N502` (`2031-01-01`), `N503` (`2030-03-02`) y `N504` (`2030-01-01`); los dos objetivos y `N507` pasan; informativos que fallan: `N206 N207`; regresión sobre 338 sondas: 0 diferencias | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/fecha-marco/marco-sintetico.ts . .` desde un árbol de `main`, con la carpeta del conjunto v3 en `docs/` |
| Comprobación previa **v3** sobre `7200ecad` (`claude/n305`, 19/12, sobre `9b3012de`; `git diff --name-only 0b70e596 7200ecad -- src/ tests/ eval/ ':(exclude)eval/resultados'` da `src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts` y `tests/pipeline/run.test.ts`: la lista máxima, nada más) | **apta** (exit 0): ningún exigido falla; informativos `N206 N207`; regresión sobre 338 sondas contra `0b70e596`: **`distintos` vacío**. El cambio de `run.test.ts` son 3 líneas: la fila P1-5 sale de la tabla y vuelve con otra expectativa (lo confirma Dirección en la ficha) | `git archive 7200ecad src eval/cases package.json tsconfig.json` y `git archive 0b70e596 …` a dos raíces con `node_modules` enlazado (su `v1.1.jsonl` tiene el mismo sha); `marco-sintetico.ts <raíz 7200ecad> <raíz 0b70e596>` |
| Comprobación previa **v3**, ensayo previo a la rama: `main` más «un resultado cuyo año supera al de hoy da `null`» (no es un SHA: un envoltorio de ensayo) | **apta** (exit 0), `distintos` vacío. Prueba de que la v3 se podía cumplir sin mover la batería. **`319648ba` (`N305b`) no la cumple: su `N504`**, el año suelto, da `2030-01-01` (con la v2 exigido, 22:38); `7200ecad` sí cubre el año suelto | el mismo, con esa función envuelta |

### Segunda terna: la rama de N305 (la segunda y última del tope; escrita el 19/12, antes de datos)

- **Qué se mide, y qué no.** El arreglo de `N305` (una sola fecha futura de un año posterior al de hoy → `fecha_por_precisar`: el chat se abstiene y
  pide la fecha; y la fila P1-5 de `run.test.ts` cambiada) afecta a una clase que la batería v1.1 no tiene, así que **su mecanismo se comprueba sin
  API** (la comprobación previa v3: `N305` y `N501` a `N504` dan `null`) y la terna mide que **no mueva nada de lo que la batería sí tiene**: los dos
  objetivos siguen sin abstenerse por fecha y con su `fecha_referencia`, ningún otro caso se abstiene por fecha ni cambia de `refDate`, y no hay
  vigencia falsa nueva. Es una terna de no regresión: no puede probar que el arreglo funcione en la clase nueva y no lo anuncia.
- **Qué fija la v3 y qué deja abierto (frontera).** La v3 fija que una sola fecha de un año **posterior** al de hoy da `null` (`N305`, `N501` a `N504`)
  y que un mes **posterior del mismo año** da valor (`N507`, el control de `der-lau-retracto`: hoy 2012-01-09, «En febrero de 2012»). Una sola fecha
  futura **dentro del año de hoy** conserva su valor: lo decidió el propietario el 19/12 a las 01:07 (antes decía «a decidir por el propietario»;
  ya está decidido). `N507` lo fija.
- **Rama y ficha.** `claude/n305` (la prepara nj-motor sobre `main`). El SHA lo fija Dirección en una **ficha nueva comiteada antes de lanzar**,
  con los campos de la ficha de arriba más: el lote de la base, el ensayo en seco de abajo y la revisión del cambio de `run.test.ts`. Un SHA distinto
  es otra terna y **ya no queda tope** (2 en total).
- **Base** (una sola, la fija Dirección en la ficha): el lote de la terna 3, `66b31d05` (`2026-12-18T22-25-03.845Z-66b31d05-01c8-4186-bf54-b9eb7f80d4ab`,
  código `0b70e596`, concurrencia 1), **o** la base a concurrencia 10 del mismo código si existe al lanzar (así la comparación no mezcla
  concurrencias). La base solo aporta la `refDate` de cada caso y los estables que ya perdía; **esta regla no cita ninguna cifra de resultado de ese
  lote** (F, `refDate`, estables, aciertos): se leen con las órdenes de la tabla de cifras (con `66b31d05` en lugar de `07cd1ca1`) una vez fijada, y
  se anotan en la ficha antes de lanzar.
- **Lista máxima de la guarda del diff**, contra el código de la base (`0b70e596`): `src/pipeline/plan.ts`, `tests/pipeline/plan.test.ts` y
  `tests/pipeline/run.test.ts`. Cualquier otro archivo (también `tests/eval/bateria.test.ts`, que ya está en la base) obliga a una regla nueva; nunca
  `eval/judge.ts`, `eval/cases/`, `eval/PRERREGISTRO.md` ni `src/core/`. Comprobado el 19/12: `git diff --name-only 0b70e596 9b3012de -- src/ tests/
  eval/ ':(exclude)eval/resultados'` está vacío (`main` a `9b3012de` no se ha movido de `0b70e596` en esas rutas), así que una rama sobre `main` puede
  cumplir la lista. **El lector no mira el contenido:** que el cambio de `run.test.ts` sea solo la fila P1-5 lo comprueba Dirección leyendo
  `git diff 0b70e596 <SHA> -- tests/pipeline/run.test.ts` y lo anota en la ficha.
- **Condición de lanzamiento, previa y sin API.** (i) La comprobación previa v3 da `apta` verdadero para el SHA de la ficha (`marco-sintetico.ts
  <raíz del SHA> <raíz de 0b70e596>`, exit 0): `N305` y `N501` a `N504` con `null` y ningún otro exigido falla. (ii) **Además `regresion.distintos`
  es vacío**, a diferencia de la terna 3 (donde podían cambiar los dos objetivos): contra el árbol de `0b70e596` el arreglo no puede cambiar la
  fecha de ninguna de las 105 preguntas, objetivos incluidos; el ejecutor lo imprime y no lo exige, por eso lo exige esta regla. Si falla, no se
  lanza ese SHA y se cambia la rama.
- **Se gana (se integra) si se cumplen todas, con lo peor de 3,** y lo lee `fecha-marco-n305.py --decidir <base 8 hex> <nueva 8 hex> <informes
  de los dos lotes>` (no `fecha-marco.py --decidir`: este devuelve `no_lanzar` si la base ya no abstiene por fecha, precondición de la terna 3, y
  la base de esta terna puede tener F 0; el lector nuevo es el mismo con esa única diferencia, probado en `prueba_fecha_marco_n305.py`):
  1. **Validez:** las tres réplicas válidas con el embudo v2, con la concurrencia real del lote (orden en «Lanzamiento y lectura»).
  2. **F: la peor réplica es 0** (los dos objetivos no vuelven a abstenerse por `fecha_por_precisar`). Es absoluta: no depende de la base.
  3. **Fuera:** ningún caso distinto de los dos se abstiene por `fecha_por_precisar` (absoluta; comprueba que el arreglo no se pasa de ancho).
  4. **Vigencia falsa:** ningún caso con el P0 `vigencia_falsa` del juez (absoluta).
  5. **refDate:** ningún caso fuera de los dos con una `refDate` no nula distinta de la de la base (`ref_distintas`); las nuevas sin base se informan.
  6. **refDate de los dos objetivos:** la `fecha_referencia` de la batería en las tres réplicas (2012-02-01 y 2017-03-02).
  7. **P0 de los dos objetivos:** ninguno en 2 o más réplicas.
  8. **Guarda global:** estables (falla con 2 o más atribuibles: perdidos que la base no perdía y cuya `refDate` cambió, o los dos objetivos), P0 nuevo
     fuera de los dos con `p0-historial.py`, y suelo (las tres réplicas por debajo de 45).
  9. **Guarda de concurrencia** de `REGLA-terna-cita-corta.md`, tal como está escrita allí (invalidación por 429 no recuperado o más de un 1 % de
     errores técnicos por réplica, secuencia de repetición y decisión sobre exactamente 1 error técnico): no se repite aquí. La repetición no cuenta
     para el tope; el embudo v2 se llama con la concurrencia real del lote que se lee, sea 10 o 1.
- **Si gana:** se integra y se anuncia **solo el mecanismo** de la comprobación previa (una sola fecha de un año posterior da `null`, sin API), la
  frontera de arriba y que la terna no ve esa clase; ninguna mejora de aciertos. **Si no gana:** no se integra ese SHA; el tope se agota y no hay otra
  terna con esta regla: Dirección decide con el propietario (otra regla).
- **Azar y atribución (sin sobreafirmar).** F, fuera, vigencia y los P0 de los objetivos no se atribuyen al arreglo por la terna sola. El ruido
  observado de la guarda de `refDate` es 0 casos en 7 ternas (tabla de cifras), pero F de los dos objetivos con el código de P2-C solo tiene como
  historia el propio lote de la base (tres réplicas, no citado aquí) y depende de la fecha que proponga el planificador; un 0 puede ser suerte de
  tres réplicas, y un fallo de (2) o (6) tampoco prueba que sea del arreglo de `N305`. **La atribución al arreglo la da lo determinista:**
  `regresion.distintos` vacío contra `0b70e596` (el arreglo no cambia la fecha de ninguna pregunta de la batería). Las condiciones son absolutas y
  cierran en falso a propósito; con el tope agotado, un falso negativo (no integrar un arreglo bueno por ruido de una réplica) cuesta una regla
  nueva y no un segundo intento: queda dicho. No se afirma que la diferencia de aciertos sea causal.
- **Coste.** La terna 3 costó **0,6417 €** por la diferencia de `llm_spend` de `carga-terna3.md` (13,7950 € antes, 14,4367 € al acabar, reservas
  retenidas aparte; es un dato de coste, no de resultado). **Estimación de esta terna: 0,65 €**; tope para autorizarla: 0,80 €; con una repetición
  por invalidez, 1,6 €. Dirección lo comprueba contra el tope D3 (50 €, con 14,4367 € acumulados a las 00:02 del 19/12) antes de lanzar. No hay
  terna sin estimación previa.
- **Ensayo en seco, antes de lanzar (Dirección, con informes reales; el laboratorio no los lee).** `python3 -IB
  docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco-n305.py --decidir <base> <base> <informes de la base>` no aborta, y la misma orden
  con el lote guardado a concurrencia 10 `68040639` tampoco. Por lectura del código, ni `fecha-marco.py` ni `articulo-casos.py` llaman a `validar`
  del embudo (solo a `contar` y `paso`); **falta confirmarlo con informes reales**, y ningún camino con informes reales ni a concurrencia 10 se ha
  ejercitado en el laboratorio.

### Lanzamiento y lectura

- **Corrección (Dirección, 18/12 23:20, antes de datos; antes decía «--concurrencia 10», y no era legible):** se lanza a **concurrencia 1**,
  `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3`, con la cola de `pesado.mjs` vacía y la ficha comiteada. Motivo:
  el embudo congelado (`2026-12-16-embudo-replicas.py`, `acf17b76`), que da la validez, exige `concurrencia == 1` (`validar`; su orden por
  línea de órdenes usa `n=1`) y aborta con «configuración» ante un lote a 10: comprobado con el lote guardado `68040639` (concurrencia 10,
  juez v3, verificador). Un lector sellado no se cambia, así que la concurrencia 10 espera a una regla con un embudo que la acepte. La guarda
  de concurrencia de abajo no aplica a 1. Se comitean primero los tres informes.
- **Antes de lanzar:** la comprobación previa sintética (arriba) da `apta` para el SHA de la ficha, y su salida se anota en la ficha.
- **Lectura, en este orden:** embudo de réplicas (validez); la guarda del diff con la ficha; `python3 -IB
  docs/evidencia/2026-12-18-lectores/fecha-marco/fecha-marco.py --decidir <base 8 hex> <nueva 8 hex> <informes de los dos lotes>`
  (veredicto `no_lanzar`, `invalida`, `no_integrar` o `integrar`, con los motivos); `p0-historial.py`; y como descriptivos los
  aciertos y las etapas. Consultar al advisor antes de interpretar.
- **Concurrencia (sin efecto en esta terna, que va a 1: ver la corrección de arriba):** con `--concurrencia 10` iría con la guarda de concurrencia de `REGLA-terna-cita-corta.md`: un 429 no recuperado, o
  errores técnicos por encima del 1 % por réplica, invalidan la terna y se vuelve a concurrencia 1. La secuencia de repetición y la decisión sobre
  exactamente 1 error técnico son las escritas allí, y la guarda la lee `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py`
  (sus hashes, arriba). En cada lectura se anotan la duración de la réplica y el p95 por caso. Las diferencias de calidad no se atribuyen a la concurrencia.
- **Segunda terna (rama de N305): a concurrencia 10.** `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10`,
  con la cola de `pesado.mjs` vacía y la ficha comiteada. Validez: `python3 -I docs/evidencia/2026-12-19-lectores/embudo-v2/embudo-replicas-v2.py <lote>
  <revisión> --concurrencia <la real del lote>`. Decisión: `fecha-marco-n305.py --decidir` (arriba), `p0-historial.py`, la guarda del diff con la ficha
  y `guarda-concurrencia.py`. La corrección de las 23:20 («concurrencia 1») era de la terna 3 y no se aplica aquí: el embudo v2 acepta la concurrencia.
- **Límites.** `decidir` no lee el diff, el SHA ni el P0 nuevo fuera de los dos: se leen aparte y también deciden. F mide la causa de
  abstención, no que la respuesta de los dos casos sea correcta; eso lo mira (4), (6), (7) y los descriptivos. **La terna no ve la clase de
  vigencia falsa por marco** (marco futuro, «a <día>» suelto, comparación con el presente): la batería v1.1 solo tiene 3 de 105 casos
  con dos fechas en los mensajes del usuario (`der-ley30-objeto` y los dos objetivos), así que (3), (4) y (5) darían 0 aunque la rama la
  tuviera (nj-calidad lo comprobó con `plan.ts` de `7e375679`: 2 diferencias sobre 105 preguntas, los dos objetivos). Esa clase la cubre
  la comprobación previa sintética, que es condición del lanzamiento y no una métrica, que desde la v3 incluye la fecha futura única (N305 y N501 a N504, exigidos por la decisión del propietario del 19/12 00:53). **Lo que la terna no ve es esa misma clase** (la batería no tiene casos de fecha futura única): de ella solo comprueba que el arreglo no mueva nada de lo que la batería sí tiene. La guarda de estables solo atribuye lo que cambia
  la `refDate`. Que la regla sea determinista no vuelve causal una diferencia de aciertos de la terna: con el mismo código, las
  réplicas de una terna difieren hasta 13 aciertos (`ea1bea78`: 58, 49 y 45).
