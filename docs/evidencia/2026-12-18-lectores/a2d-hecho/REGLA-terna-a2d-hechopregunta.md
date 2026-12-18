## Terna de A2d activo y HECHOPREGUNTA (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** `main` (A2d activo y HECHOPREGUNTA integrados) frente a la base `07cd1ca1` (código `0aed238d`).
  - **A2d activo:** `a2b1d2ba` en `main` (rama `25bd3737`). `selectBlocks` con `{ porPalabras: 'desempate' }`.
  - **HECHOPREGUNTA:** `d117cad2` y `4faba51c` en `main` (ramas `71e97c0a` y `36fed5a7`). El chat se abstiene si el
    planificador convierte una pregunta de hecho en una de deber.
  - **Excepción a D34 (un experimento cada vez), concedida por el propietario el 18/12/2026.** La terna conjunta de A2d y
    HECHOPREGUNTA es una excepción a D34 que concede él; no la concede Claude ni esta regla. Dirección la transmite como decisión
    del propietario ya registrada en pjm (evento `evt_0860fd17d2e34c9883f1`). Los dos cambios tienen mecanismo y métrica propios, y la atribución de una pérdida es
    determinista (más abajo). `cita-corta` y `fecha-marco` van después y no se juntan con esta.
  - **Corrección (enmienda, antes de datos):** la versión anterior de esta regla daba la terna de MAYUSCULAS como precedente
    de la excepción, y la nota de medición (`medicion-diagnostica.md`, líneas 1039-1041) lo apoya en `#0343` como «el patrón que Opus
    registró». Estaba mal: `#0343` es un P3 de la auditoría D33 *en contra* de
    MAYUSCULAS, por admitir tres cambios en una variante contra D34, y no concede nada. El precedente de MAYUSCULAS se cita solo como
    dato (en esa terna la guarda global falló y se revirtió PREMISAACOTADA), sin atribuir el fallo a la mezcla. Lo advirtió
    nj-auditoria (P2-1).
- **La guarda del diff** aborta si `git diff --name-only 0aed238d HEAD -- src/ tests/fixtures/ eval/
  ':(exclude)eval/resultados'` da algo distinto de `src/pipeline/hecho.ts` y `src/pipeline/run.ts`. En `db812915` da
  justo esos dos.
- **Lectores.** Los sellados de siempre (`embudo-replicas.py` `acf17b76…`, `retiradas-terna.py`, `formula-premisa.py`)
  y cinco mínimos para esta terna, en `docs/evidencia/2026-12-18-lectores/a2d-hecho/`, que se comitean y se sellan antes
  de lanzar: `articulo-casos.py`, `azar-articulo.py`, `disparos-hecho.ts`, `p0-historial.py`, `guarda-historica.py` y `firma-hecho.py` (con su prueba `prueba_firma_hecho.py`).
  - **SHA-256 de todo lo que se lee** (si uno cambia, la lectura no vale y se vuelve a sellar antes de lanzar):
    - `docs/evidencia/2026-12-16-embudo-replicas.py` `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d`
    - `docs/evidencia/2026-12-17-lectores/embudo-individual.py` `942cb31071aadbe35a30197bbf34b06db1f14206d28930ae0b31c9ba17b052f1`
    - `docs/evidencia/2026-12-17-lectores/retiradas-individual.py` `3608b157bd644508d2542f98ad26104fe4168ec88fa121c9b7d8a963dc28052d`
    - `docs/evidencia/2026-12-17-lectores/retiradas-terna.py` `36ca84b5483dec39be0e37fb97b5200c155680c7e6521b73d730f8e9dc3a8cf5`
    - `docs/evidencia/2026-12-18-lectores/formula-premisa.py` `00db4ea53c812a176d7486d632ed84213b2893d8654def3d9a025695ec75aba9`
    - `a2d-hecho/articulo-casos.py` `ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6`
    - `a2d-hecho/azar-articulo.py` `a47f54a9194bc67497edfa700b84ec32df10d3f2ebed12b0b74c6b6cff13c952`
    - `a2d-hecho/disparos-hecho.ts` `c1842ce1b1d506a511a8698e5b0e32d0713f02a0094fc09b076b12831ec937af`
    - `a2d-hecho/firma-hecho.py` `1e98d026eb23941341a64967a29f5c67048d3aa51a9783fc8e1b73ecc0fc57fb`
    - `a2d-hecho/prueba_firma_hecho.py` `5f4c566c0f391ca009eca33d40cac7976cd6c2a6c6e8c1477450177bd0db4730`
    - `a2d-hecho/p0-historial.py` `39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13`
    - `a2d-hecho/guarda-historica.py` `daf99ab753e6cf677dbee4c23c769640bf47a8fc8040e596d437a361076d5880`
    - `tests/eval/hecho-veredicto.test.ts` `8918c9467b60c46972e527f53ab0b8d994ffba3169bc73f17ea7012dc5bf68be`
  - `articulo-casos.py` cambió respecto a la versión que revisó nj-calidad (`5815adb8…`): aborta si `respuestas` y `veredictos`
    no tienen los mismos casos o si `contar` da pares `indeterminada` (P3-1 de nj-calidad). Las cifras de la tabla de
    «Cifras base» no cambian (se repitió la orden de cada una).

### A2d: se mide el mecanismo, no el umbral 19 a 21

- **Por qué no 19 a 21.** Los 8 casos que A2d metió en `eb1d8e3f` suman 19 de 24 aprobados en `07cd1ca1`. En las 8
  ternas completas con juez v3 la suma va de 14 a 20 (20 en `16f93923`), así que «21 o más» queda a un paso del
  máximo visto y no distingue. Además esos 8 casos salieron de mirar `eb1d8e3f`. Se informa, sin decidir.
- **Métrica: pares perdidos en la etapa «artículo».** Un par (caso, réplica) respondible, no aprobado, cuya traza tiene
  la norma esperada entre las candidatas y ningún bloque oro en `bloquesPrevios`, según `paso` del embudo congelado.
  - Es `causas["articulo"] + rechazadas_por["articulo"]` de `contar`, con abstenciones indebidas y respuestas
    rechazadas juntas. `articulo-casos.py` exige que cuadre.
  - **No depende de HECHOPREGUNTA:** `paso` clasifica con las candidatas y los bloques previos, que existen antes de
    que el chat se abstenga. Con la firma de HECHOPREGUNTA inyectada en un par de cada etapa, la suma de `contar` sigue en 12
    (prueba en «Validez»). **Corrección (enmienda, antes de datos):** eso vale para `contar`, no para `articulo-casos.py`. Desde que
    este aborta con pares `indeterminada` (P3-1 de nj-calidad), una firma en un respondible con el oro en `bloquesPrevios` lo hace
    abortar: nj-auditoria lo reprodujo con informes sintéticos (P2-3). Lo que pasa entonces está en «Si `articulo-casos.py` aborta».
- **Base en `07cd1ca1`:** 8, 9 y 11 (suma 28, peor réplica 11). En las 8 ternas completas con juez v3 la peor réplica
  va de 9 a 13 y la suma de 22 a 32 (tabla en «Cifras base»).
- **Gana A2d** si **la peor de las tres réplicas** (lo peor de 3) pierde **8 o menos** pares en la etapa «artículo».
  - **Azar:** un 5,3 %. Es (9/24)³: 9 de las 24 réplicas observadas están en 8 o menos, y se supone que las tres
    réplicas son independientes. No lo son: 5 casos fallan en las tres réplicas de `07cd1ca1`, así que el azar real es
    mayor. Sin A2d, ninguna de las 8 ternas observadas cumple (la mejor peor-réplica es 9).
  - **Margen:** aplicando a `eb1d8e3f` lo que sacó la reejecución sellada (10 pares metidos, todos pérdidas de
    artículo), las pérdidas habrían sido 5, 6 y 7: peor réplica 7. El umbral 8 deja 1 de margen. Con 7 el azar sería de
    un 0,5 %, pero casi no dejaría margen.
  - **Descriptivos, sin decidir:** la suma de las tres réplicas (azar de 21 o menos, un 2 %: z de −2,0 sobre media 27,75
    y desviación 3,06; con lo de `eb1d8e3f` se esperarían 18); los aprobados de los 8 casos nombrados (base 19); y los casos que siguen
    perdiéndose en las tres réplicas (en la base: `lit-lgt-sancion`, `lit-rgpd-representacion`, `pre-et-indefinido`,
    `temp-lau-a38-original` y `turn-lpac-expediente`).
- **Qué se decide:** si pasa la guarda global y se cumple, A2d se anuncia como mejora **solo de su etapa**. Si no se
  cumple, se queda en `main` sin anunciarse. Los aciertos totales no se atribuyen a A2d.

### HECHOPREGUNTA

- **Disparo.** `hechoConvertidoEnDeber(pregunta literal, planEfectivo.standaloneQuestion)` es verdadero. Es determinista
  dado el plan: `disparos-hecho.ts` lo evalúa con la función real, sobre los informes.
  - **Casos propios:** `sin-lsc-firma` y `sin-et-acta`. En la base dispara en los dos en las 9 réplicas con plan de
    `e975eb40`, `eb1d8e3f` y `07cd1ca1`, y nunca fuera de ellos (0 de 927 pares con plan).
  - **Qué se ve en el informe.** En la base, `sin-lsc-firma` responde con el verificador en true (9 de 9) y da P0
    (`afirmo_sin_fundamento`). `sin-et-acta` se abstiene por el verificador (`veredictoVerificador` false, 9 de 9) y se
    aprueba, así que el verificador se abstiene antes de que HECHOPREGUNTA actúe y su condición es una guarda y no un
    efecto.
  - **Firma de HECHOPREGUNTA:** `kind` abstention, `reason` `sin_evidencia`, `veredictoVerificador` **null** y
    `seleccionVerificador` presente, y `text` que empieza por «La pregunta pide un hecho de su caso». **Corrección (enmienda,
    antes de datos):** esta regla decía que el informe no guardaba el mensaje, y estaba mal: `eval/run.ts:574` guarda `text:
    respuesta.message` (lo señaló nj-auditoria, P3-a). La prueba `hecho-veredicto.test.ts` comprueba que no exista `message`, que es
    otro campo. La búsqueda sin evidencia también da null, pero sin selección y con otro `text`.
- **Gana HECHOPREGUNTA** si:
  1. `sin-lsc-firma` queda sin P0 en 3 de 3 (lo peor de 3), con la firma de HECHOPREGUNTA en al menos 2 de las 3 (el
     verificador va antes y puede abstenerse él: es false en 0 de 9 en la base);
  2. `sin-et-acta` sigue aprobado en 3 de 3;
  3. no dispara, en ninguna réplica, en un caso **respondible** distinto de `sin-lsc-firma` y `sin-et-acta`. Respondible
     es uno de los 75 de `responden` del embudo (ordinario, sin abstención esperada). Un disparo en un caso **no respondible**
     (abstención esperada: `sin-lrjsp-firmas`, `sin-lph-acuerdo` y `sin-et-horas-efectivas`; y los 5 canarios de versión futura)
     **solo se informa** y no revierte: HECHOPREGUNTA añade ahí una abstención donde ya se espera una. Si el caso deja de
     aprobarse, lo lee la guarda de estables, con el disparo atribuido a HECHOPREGUNTA (atribución 2). Hoy no dispara ahí:
     0 de 927 pares con plan.
  - **Azar de 1 y 2:** `sin-lsc-firma` da P0 en 12 de 12 réplicas de las 4 últimas ternas (`05cb1c0f`, `e975eb40`,
    `eb1d8e3f`, `07cd1ca1`) y en 35 de 69 informes v1.1 guardados. Con 0 de 12 sin P0, la cota al 95 % es 3/12 por
    réplica, y quedar sin P0 en las tres sería, como mucho, un 1,6 % (0,25³). Con la frecuencia histórica (la mitad) sería
    el 12 %, pero los informes viejos tienen otro código.
- **Si pasa la guarda global y no gana** (por 1, incluida la firma en menos de 2 réplicas, es decir, el plan no
  convirtió la pregunta o el verificador se abstuvo él; o por 2), pero **no dispara en un caso respondible fuera de los
  suyos** (3): se queda en `main`
  **sin anunciarse**. No se revierte: no daña, y no tiene efecto medible. Si `sin-et-acta` deja de aprobarse en alguna
  réplica, es una pérdida de un estable y se lee por la guarda y la atribución.
- **Si dispara en un caso respondible fuera de los suyos** en cualquier réplica, aunque la guarda global pase: se revierte
  HECHOPREGUNTA (`d117cad2` y `4faba51c`). Es el fallo que la revisora vio en el P2-1, y la batería no tiene casos
  respondibles de esa forma. No hace falta terna para revertir si la guarda pasa. Un disparo en un caso no respondible no
  revierte (condición 3). La precedencia con la guarda está en «Si la guarda falla».

### Guarda global (la misma que en la terna de MAYUSCULAS)

- **Estables (50):** los de la terna de MAYUSCULAS, `articulo-casos.py` lleva la misma lista y la compara. Falla con 2 o
  más casos perdidos atribuibles (aprobados en 1 o menos de 3).
  - **Ruido de la guarda, declarado antes de lanzar.** Sin atribuir, la guarda habría fallado en 3 de las 8 ternas guardadas
    (`75c99080` con 4 estables perdidos, `ea1bea78` con 2 y `eb1d8e3f` con 2), por etapas que A2d no toca: `verificador`,
    `auditoria`, `norma` y `no_respondible`. Con la atribución de abajo (A2d solo responde de la etapa `articulo`) fallan 0
    de 8: el máximo atribuible a A2d es 1 (`75c99080` y `b64091cb`). Orden: `python3 -IB
    docs/evidencia/2026-12-18-lectores/a2d-hecho/guarda-historica.py eval/resultados/*-{75c99080,ea1bea78,16f93923,b64091cb,05cb1c0f,e975eb40,eb1d8e3f,07cd1ca1}-*-r[123].json`.
- **P0 nuevo:** la regla de siempre: un caso sin P0 en ningún informe v1.1 guardado que lo da en al menos 2 de 3.
  `p0-historial.py` lo lee. En `07cd1ca1` ninguno decide: `sin-lsc-firma` 3 (historial 35), `der-lsc-objeto` 2 (10),
  `sin-lpac-entrada` 1 y `sin-lrjsp-firmas` 1.
- **Suelo:** las tres réplicas por debajo de 45 (su destino, en «Si la guarda falla»). Se queda como la regla operativa de siempre: «lo peor de 3» (mínimo
  por debajo de 45) saltaría por azar en 1 de 8 ternas (`75c99080`, con 37), y las tres por debajo, en 0 de 8.
- **Guarda del diff** (arriba) y **validez** (abajo).
- **Atribución de una pérdida** (de un estable o de un P0 nuevo), decidida ya:
  1. Si todas sus réplicas no aprobadas se pierden **antes de `selectBlocks`** (etapa `fecha` o `norma` de `paso`), no es
     de A2d ni de HECHOPREGUNTA: los dos actúan después. No cuenta para revertir y se informa. En las 8 ternas
     guardadas hay 3 pares de estables en esas etapas (`articulo-casos.py`, `estables_no_aprobados`) y ningún caso perdido
     (2 o más réplicas) con todas sus pérdidas previas, así que casi no cambia nada.
  2. Si el caso tiene un disparo de HECHOPREGUNTA en alguna réplica, es de HECHOPREGUNTA.
  3. Es de A2d **solo si alguna réplica no aprobada del caso se pierde en la etapa `articulo`**, que es lo único que A2d
     mueve (`selectBlocks`). Los casos de abstención esperada quedan fuera: su etapa es `no_respondible`.
  4. El resto (etapas `verificador`, `auditoria`, `emitida`, `no_respondible`, `tecnica` o `indeterminada`) **no es de A2d ni de
     HECHOPREGUNTA**: no cuenta para revertir y se informa. Límite aceptado: una regresión de A2d que solo se manifieste en
     una etapa posterior a `selectBlocks` no la detecta esta guarda. Es el precio de no revertir A2d por el ruido histórico
     de arriba, y se escribe aquí antes de ver datos.
  - La misma atribución vale para un P0 nuevo.
- **Una pérdida no se explica mirando el resultado.** La atribución solo usa la etapa de `paso` y los disparos.

### Si la guarda falla: cadena de reverts, con tope

- Se revierte el cambio al que se atribuyen pérdidas. Si son de los dos, **primero A2d** (afecta a 172 pares de 309 y
  HECHOPREGUNTA a 6), se mide, y si sigue fallando, HECHOPREGUNTA.
- **Suelo (las tres réplicas por debajo de 45):** no tiene etapa que atribuir, y se decide ya: se trata como fallo de A2d,
  que es lo que más pares cambia. Se revierte **A2d** y se mide; HECHOPREGUNTA solo si el suelo vuelve a fallar tras eso.
- **Precedencia cuando coinciden dos fallos** (decidida ya):
  1. Un disparo de HECHOPREGUNTA en un caso respondible fuera de los suyos revierte HECHOPREGUNTA, siempre y sin terna.
  2. Si, además, la guarda falla por A2d (estables atribuibles a A2d, o el suelo), se revierte también A2d en el mismo cambio:
     la terna siguiente mide la guarda sobre `main` sin ninguno de los dos, y cuenta para el tope.
  3. Si la guarda falla por los dos sin disparo fuera, rige el orden de arriba: primero A2d.
- Cada reversión por fallo de la guarda se mide con una terna nueva y la misma guarda.
- **Tope: 3 ternas en total** (la de esta regla y dos más). Después **no se lanza otra**: el resultado va al propietario,
  con `main` sin ninguno de los dos cambios. Una terna invalidada se repite una vez y no cuenta para el tope.
- **Coste:** la base `07cd1ca1` costó 0,571 €. Las tres ternas, unos 1,7 € como máximo. Dirección lo comprueba contra el tope
  (D3) antes de lanzar. No hay terna sin estimación previa.

### Validez, con lo que graba `eval/run.ts` (prueba del laboratorio, sin API)

- **Qué graba.** Con HECHOPREGUNTA abstenida y el verificador en true, `veredictoVerificador` es **null**, no true ni false
  (`eval/run.ts:685`: true solo en las respuestas, false solo con el mensaje «La evidencia encontrada no responde a la
  pregunta»). `seleccionVerificador` y `planEfectivo` sí se publican, y el mensaje también (`text`, `eval/run.ts:574`; ver la corrección de «HECHOPREGUNTA»).
  - Prueba: `tests/eval/hecho-veredicto.test.ts` ejecuta la batería v1.1 pública con dobles (planificador que convierte
    en deber las dos preguntas, verificador que responde true, sin redactor): 2 pruebas pasan. Las dos respuestas dan
    `abstention`, `sin_evidencia`, null y selección, y ninguna otra respuesta lleva esa firma. Con el verificador en
    false (segunda prueba), graba false.
- **La validez no falla cerrada.** El informe de esa prueba pasa por `contar` (válida: sí, 0 errores) y por
  `retiradas-individual.py` (`resumen`, 1 atribuida). Con la firma inyectada en un par de cada etapa (norma, artículo,
  auditoría), `contar` sigue siendo válida y su suma de pérdidas en artículo sigue en 12. `articulo-casos.py`, en cambio, aborta con
  una firma en un respondible con el oro en los bloques previos (corrección de arriba).
- **No cuenta como causa «verificador».** `paso` solo da «verificador» con `veredictoVerificador is False`. Un par con la firma
  cae en su etapa por traza (norma o artículo) o, si el oro estaba en los bloques, en `indeterminada` (con la causa
  «auditoría» a 0). Los casos propios son abstención esperada y quedan fuera de los 75 respondibles.
- **Qué exige la validez de esta terna:**
  - las tres réplicas válidas según `contar`, con `respuestas` y `veredictos` de los mismos casos y ningún par
    `indeterminada` (`articulo-casos.py` aborta si no, y es el lector que decide);
  - `planEfectivo` en todas las respuestas con candidatas;
  - `seleccionVerificador` en todas las que tengan `veredictoVerificador` true **y en toda abstención con la firma de
    HECHOPREGUNTA** (que antes eran true: `sin-lsc-firma` deja de ser una respuesta con true y pasa a ser una abstención con
    selección, de modo que hay una respuesta menos con true por réplica y una abstención más con selección);
  - `seleccionVerificador` ausente con false (no se emite);
  - **coherencia con el disparo:** todo par que `disparos-hecho.ts` marque debe ser una abstención `sin_evidencia` (false por
    el verificador, o null con selección). Un par marcado que responde, o una firma fuera de los pares marcados, invalida
    la réplica (el cambio no está aplicado);
  - **Quién lo mide: `firma-hecho.py`** (enmienda, antes de datos; antes ningún lector lo calculaba, P2-3 de nj-auditoria). Recibe la
    salida de `disparos-hecho.ts` y los informes, y da por réplica: el estado de cada par marcado (`firma`, `verificador_antes`,
    `responde`, `abstiene_otra`), las firmas (`reason` `sin_evidencia`, `text` que empieza por «La pregunta pide un hecho de su
    caso» y `veredictoVerificador` null), las firmas y los disparos fuera de los dos casos propios (respondibles y no
    respondibles por separado), `planEfectivo` en toda respuesta con candidatas, la selección del verificador y `coherente`. Por
    terna da en cuántas réplicas hay firma en `sin-lsc-firma`: **la condición 1 de HECHOPREGUNTA («la firma en al menos 2 de las 3»)
    es `firma_en_al_menos_2` de este lector.** No usa `articulo-casos.py`, así que se lee aunque este aborte. Su `coherente` falso
    en una réplica la invalida (se repite una vez). En la base da `coherente` falso en las tres réplicas de `07cd1ca1`, porque
    `sin-lsc-firma` responde: es lo esperado antes del cambio, no un fallo del lector;
  - **Si `articulo-casos.py` aborta** (por pares `indeterminada` o por `respuestas` y `veredictos` distintos), decidido ya:
    1. Se lee `firma-hecho.py` primero. Si da disparo o firma en un **respondible** fuera de `sin-lsc-firma` y `sin-et-acta`, se
       incumple la condición 3 y se revierte HECHOPREGUNTA, como manda la regla. El aborto es su consecuencia y no invalida la terna.
       A2d queda **sin veredicto** en esa terna, y se mide en la siguiente, que cuenta para el tope.
    2. Si no hay firma ni disparo en un respondible fuera de los dos, el aborto no es de HECHOPREGUNTA: la réplica es inválida,
       se diagnostica y se repite una vez (no cuenta para el tope), y no hay veredicto de A2d hasta tener las tres réplicas válidas.
    3. En ningún caso se edita `articulo-casos.py` ni se calcula la métrica de A2d a mano con las réplicas que aborten.
  - ninguna reserva de gasto retenida nueva (siguen las 8 de `e975eb40`, 0,1 € y solo las quita el propietario).
- Si una réplica se invalida, se diagnostica la causa y se repite **una sola vez**, como dice `eval/PRERREGISTRO.md` («se
  diagnostica y se repite ese escalón una sola vez»). Si la repetición también es inválida, se para y el dato va al propietario.

### Enmienda a la regla `64f5061d` («lo peor de 3»)

- La regla `64f5061d` pedía para la terna de A2d activo «su propia terna, lo peor de 3 y la guarda de estables». Queda así:
  - A2d: la peor de las tres réplicas (el máximo de pares perdidos en artículo) ≤ 8;
  - HECHOPREGUNTA: las tres réplicas sin P0 en `sin-lsc-firma`, y `sin-et-acta` aprobado en las tres;
  - guarda: 1 o menos de 3 aprobaciones pierde el caso, P0 nuevo con 2 de 3, y el suelo se mantiene como regla operativa;
  - la suma y los aprobados de los 8 casos nombrados no deciden.

### Cifras base y la orden que las produce

Desde la raíz del repo con el árbol que contiene `docs/evidencia/` y los informes. Los lotes completos son `75c99080`,
`ea1bea78`, `16f93923`, `b64091cb`, `05cb1c0f`, `e975eb40`, `eb1d8e3f` y `07cd1ca1` (8 ternas con juez v3 y concurrencia 1;
`4aaece4b` solo tiene 2 réplicas y una inválida, y queda fuera).

| Cifra | Valor | Orden |
|---|---|---|
| Pares perdidos en artículo en `07cd1ca1` | 8, 9, 11 (suma 28) | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py eval/resultados/*-07cd1ca1-*-r[123].json`; el total sale también de `python3 -I docs/evidencia/2026-12-16-embudo-replicas.py 2026-12-18T17-09-59.840Z-07cd1ca1-8ec2-490c-86c9-8675f46d0569 0aed238df4016c6591a8336c60254801270a9a22` (suma de `perdidas_articulo`) |
| Pérdidas anteriores a `selectBlocks` en `07cd1ca1` | 5, 6, 5 | la misma (`antes_de_selectBlocks`) |
| Aprobados de los 8 casos nombrados en `07cd1ca1` | 7, 7, 5 (19 de 24); 8 ternas, de 14 a 20 | la misma (`nombrados_aprobados_suma`) |
| Peor réplica y suma por terna (8 ternas) | `75c99080` 13/32, `ea1bea78` 11/26, `16f93923` 11/27, `b64091cb` 10/28, `05cb1c0f` 13/31, `e975eb40` 9/22, `eb1d8e3f` 10/28, `07cd1ca1` 11/28 | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/azar-articulo.py eval/resultados/*-{75c99080,ea1bea78,16f93923,b64091cb,05cb1c0f,e975eb40,eb1d8e3f,07cd1ca1}-*-r[123].json` |
| Azar del umbral 8 | 24 réplicas, media 9,25, desviación 2,11; (9/24)³ = 5,3 %; 0 de 8 ternas | la misma |
| Efecto esperado de A2d sobre `eb1d8e3f` | 10, 8, 10 menos 5, 2, 3 metidos = 5, 6, 7 | `articulo-casos.py` sobre `eb1d8e3f` y `fuera-de-muestra-eb1d8e3f/evaluar-a2d-eb1d.json` (`oros_metidos`; los 10 eran pérdidas de artículo) |
| Disparos de HECHOPREGUNTA | `sin-et-acta` y `sin-lsc-firma` en las 9 réplicas con plan de `e975eb40`, `eb1d8e3f`, `07cd1ca1`; 0 fuera (927 pares con plan) | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/a2d-hecho/disparos-hecho.ts eval/resultados/*-07cd1ca1-*-r[123].json` (y los otros dos lotes) |
| P0 de `sin-lsc-firma` | 3 de 3 en `05cb1c0f`, `e975eb40`, `eb1d8e3f`, `07cd1ca1`; 35 de 69 informes del historial | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py eval/resultados/*-07cd1ca1-*-r[123].json` |
| P0 nuevo en `07cd1ca1` | ninguno decide | la misma |
| Firma de HECHOPREGUNTA en `07cd1ca1` (base, antes del cambio) | 0 firmas por réplica; `sin-et-acta` `verificador_antes` y `sin-lsc-firma` `responde` en las tres; selección y plan coherentes; `coherente` falso (esperado) | `node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/a2d-hecho/disparos-hecho.ts eval/resultados/*-07cd1ca1-*-r[123].json > <disparos.json>` y `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/firma-hecho.py <disparos.json> eval/resultados/*-07cd1ca1-*-r[123].json` |
| Pruebas de `firma-hecho.py` | `prueba_firma_hecho: ok` | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/prueba_firma_hecho.py` |
| Aciertos mínimos por terna (suelo) | 37, 45, 49, 49, 50, 51, 57, 57 | `python3 -I docs/evidencia/2026-12-16-embudo-replicas.py <lote> <sha>` por lote (campo `aciertos`) |
| Estables perdidos (≤ 1 de 3) en `07cd1ca1` | 0 (solo `lit-lsc-capital-sa` y `sin-lpac-entrada` bajan a 2 de 3) | `articulo-casos.py` (`estables_no_aprobados`) |
| Coste de la base | 0,571 € | la nota de `07cd1ca1` |
| Qué graba `eval/run.ts` | `veredictoVerificador` null, selección publicada | `HECHO_VEREDICTO_SALIDA=<ruta.json> node node_modules/vitest/vitest.mjs run tests/eval/hecho-veredicto.test.ts` |
| Pipeline, tsc, eslint en el worktree del laboratorio | 872 pruebas pasan; `tsc` 0; `eslint --max-warnings 0` 0 | `vitest run tests/pipeline tests/eval/hecho-veredicto.test.ts tests/eval/seleccion-verificador.test.ts tests/eval/par-articulo.test.ts`, `tsc --noEmit`, `eslint --max-warnings 0` |

### Lanzamiento y lectura

- `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3`, con la tapa abierta. **Condiciones de carga**
  (enmienda, antes de datos; P2-2 de nj-auditoria): **lo lanza Dirección con la cola de `pesado.mjs` vacía** y registra la carga antes
  de lanzar y al acabar, en la nota de lanzamiento: la salida de `uptime` y de `node herramientas/pesado.mjs estado` (trabajos en
  curso y en cola, CPU y memoria libres). Si hay un trabajo en curso o en cola, se espera; si no se espera, se escribe en esa nota por qué y con qué carga se lanzó.
  **La carga no cambia ninguna decisión**: se registra para poder diagnosticar un error técnico (por ejemplo `fuente_no_disponible` por
  timeout del BOE a 10 s, o la orden de git a 5 s), no para descartar réplicas. **Una réplica con error técnico se invalida, se
  diagnostica y se repite una sola vez** (arriba); no se repite más ni se elige. Vigilancia: un Monitor que cuente los archivos del lote, incluidos los `.pendiente`, y
  las filas de `llm_spend`. Al acabar, comitear primero los tres informes (`eval` cancela con archivos sin seguimiento).
- **Lectura, en este orden:** embudo de réplicas (validez), `disparos-hecho.ts` guardado en un archivo, `firma-hecho.py` con ese archivo
  (`python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/firma-hecho.py <disparos.json> <informes...>`), `articulo-casos.py`
  (si aborta, «Si `articulo-casos.py` aborta»), `p0-historial.py`,
  `retiradas-terna.py` y `formula-premisa.py` (descriptivos) y la guarda del diff. Consultar al advisor antes de interpretar.
- **Descriptivo:** el criterio acumulado (las tres réplicas por encima de 48) y la cobertura junto a las citas correctas, las
  abstenciones indebidas, los P0 y los errores técnicos.
- **Límites.** La atribución entre A2d y HECHOPREGUNTA es por mecanismo, no causal: los cambios de aciertos solo se
  leen por su etapa. Que la atribución sea determinista no vuelve causal una diferencia de la terna: con el mismo código, las
  réplicas de una terna difieren hasta 13 aciertos (`ea1bea78`: 58, 49 y 45).
