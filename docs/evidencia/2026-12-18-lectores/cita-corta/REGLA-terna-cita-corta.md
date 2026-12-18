## Terna de cita-corta (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** La rama `claude/cita-corta` (`5cfdd0a2` y `3b42b926`, sobre `0aed238d`) frente a su base. Cambia el
  prompt del redactor: «cita la frase completa que contiene el dato, y pon el marcador después de esa cita», para que la
  auditoría no retire la línea por `cita_corta` (cita de un término suelto) ni por `sin_cita` con el marcador antes de la cita.
  - **Va sola.** Por orden del propietario es la terna 2 y no se junta con la 1 (A2d y HECHOPREGUNTA) ni con `fecha-marco`.
    No se lanza hasta que Dirección haya decidido la terna 1 (se quedan o se revierten).
  - **Un solo cambio, un solo mecanismo.** Es D34 sin excepción: un cambio por terna.
- **Guarda del diff.** Aborta si `git diff --name-only <revisionGit de la base> HEAD -- src/ tests/ eval/
  ':(exclude)eval/resultados'` da algo distinto de `src/pipeline/prompts.ts` y `tests/pipeline/prompts.test.ts`.
  - `revisionGit` es la que graban los informes de la base. Con `07cd1ca1` es `0aed238df4016c6591a8336c60254801270a9a22`.
  - La rama sola lo cumple: `git -C ../cita-corta diff --name-only 0aed238d 3b42b926` da esos dos archivos y nada más.
  - **Fusión con `main` (`e0943cfd`):** la comprobó nj-calidad con `int-prep`: los dos commits de la rama (`7c13cddc` y `9e4d1154`)
    aplican limpios. La repite Dirección sobre el `HEAD` de `main` al lanzar. El laboratorio no la ejecuta: `git merge-tree
    --write-tree` escribe objetos en el repositorio compartido (corregido; una ejecución anterior mía lo hizo).
- **Lectores.** Los sellados de siempre y uno nuevo, `docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py`, con su
  prueba `prueba_lineas_citas.py`, que se comitean y se sellan antes de lanzar. El nuevo reutiliza el embudo congelado y
  `articulo-casos.py` con sus hashes fijados, y falla si cambian.
  - **SHA-256 de todo lo que se lee:**
    - `docs/evidencia/2026-12-16-embudo-replicas.py` `acf17b76fd79c12e4f5db6eea4051de509cf7a574809d24033d21941c8113d5d`
    - `docs/evidencia/2026-12-17-lectores/embudo-individual.py` `942cb31071aadbe35a30197bbf34b06db1f14206d28930ae0b31c9ba17b052f1`
    - `docs/evidencia/2026-12-17-lectores/retiradas-individual.py` `3608b157bd644508d2542f98ad26104fe4168ec88fa121c9b7d8a963dc28052d`
    - `docs/evidencia/2026-12-17-lectores/retiradas-terna.py` `36ca84b5483dec39be0e37fb97b5200c155680c7e6521b73d730f8e9dc3a8cf5`
    - `docs/evidencia/2026-12-18-lectores/a2d-hecho/articulo-casos.py` `ece5ca442715153eed5c7ea3c21cc6a4209e79bc14a73d75204a1476998ec4b6`
    - `docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py` `39ad195df53e72622ae3be1a0f8cbbe00384811468616a4d856e46fab8e81c13`
    - `docs/evidencia/2026-12-18-lectores/a2d-hecho/guarda-historica.py` `daf99ab753e6cf677dbee4c23c769640bf47a8fc8040e596d437a361076d5880`
    - `docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py` `c2ac58b4c3ef61198621f35793e5f1cd13c1a9d92b2bfdc355f67ae76aa35d72` (enmienda 2; el revisado por nj-calidad y nj-auditoria era `4afa3f51…`)
    - `docs/evidencia/2026-12-18-lectores/cita-corta/prueba_lineas_citas.py` `550dd2060cd726362094ea810389ecfcf40dbf42229cfa589b28ab93a4940020` (el revisado era `9ad0496a…`)
    - `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py` `d838d0cafd5a2016706b27674d8c4340609a2b1c5b1d8ebaca204a5a54575b68` (nuevo; lo usan esta terna y la 3)
    - `docs/evidencia/2026-12-18-lectores/concurrencia/prueba_guarda_concurrencia.py` `092ed119d1919e90061082a06f4c720e323ff79d02a3fce445c1944a016c8e82`
  - `articulo-casos.py` es el de la regla de la terna 1 tras su enmienda (aborta con una respuesta ausente o un par
    `indeterminada`). Si esa regla vuelve a cambiarlo, cambia aquí también.

### Qué se mide: el mecanismo, no los aciertos

- **Qué se cuenta.** Pares (caso, réplica); un par cuenta una vez aunque tenga varias líneas. Dos vías, y la regla las suma:
  las **abstenciones con motivo «auditoría»** (`diagnosticoAuditoria.lineasRetiradas`, con el texto de la línea; cualquier caso y
  etapa) y las **respuestas que salen** (`quitadas`, la lista de motivos de sus líneas retiradas, `eval/run.ts:590`; sin texto).
- **M (métrica de victoria).** Pares con `cita_corta` (en una abstención o en `quitadas`), o con `sin_cita` con el marcador antes
  de una cita (regex `\[E\d+\]\s*«` sobre el texto de la línea; solo se ve en abstenciones).
- **G (guarda propia).** Pares con `sin_cita`, sea cual sea su forma, en una abstención o en `quitadas`. El riesgo del cambio es
  que el redactor quite las comillas y no dé otra cita, y entonces `sin_cita` sube, también en las respuestas que sobreviven.
- **MG (M y G juntas, enmienda 2).** Pares (caso, réplica) con `cita_corta` **o** `sin_cita`, contados una sola vez aunque tengan
  los dos. Es lo que la guarda G por réplica no ve: que M baje porque el redactor pasa de `cita_corta` a `sin_cita`. Su suma de las
  tres réplicas debe **bajar** respecto de la base (criterio 4 de abajo).
- **Literalidad (enmienda 2, descriptivo que no decide).** Líneas retiradas por `cita_no_literal` y por `cifra_sin_respaldo` (abstención y
  `quitadas`), por réplica y en suma. El cambio pide citar «la frase completa», y una cita más larga puede dejar de ser literal (ver abajo).
- **Corrección (enmienda, antes de datos).** La versión anterior de esta regla decía que una respuesta que sale con una línea
  retirada no deja rastro. Estaba mal: las respuestas traen `quitadas` (P2-1 de nj-calidad), y M y G quedaban medidas por debajo.
  Ejemplos en datos reales: `07cd1ca1` r3 `pre-lau-nulidad` sale con `quitadas` `cita_corta`, y `e975eb40` r3 tiene dos respuestas con
  `sin_cita` (`pre-lrjsp-amistad` y `temp-lsc-capital-formacion`). Con `quitadas`, M de `07cd1ca1` pasa de 0, 1, 0 a 0, 1, 1; y G de
  `e975eb40`, de 0, 2, 3 a 0, 2, 5.
- **Qué ve y qué no.** `lineasRetiradas` solo existe en las abstenciones por auditoría y desde `e975eb40`; `quitadas`, en todas las
  respuestas y desde `75c99080`. El texto de una línea retirada de una respuesta no se guarda. M y G son pisos del mecanismo, y se
  calculan igual en la base y en la terna.
- **Una diferencia con el lector sellado, escrita aquí para que no se mezcle.** `retiradas-terna.py` solo atribuye al
  redactor los pares cuya etapa es «auditoría» (en `07cd1ca1` r2 `lit-lec-ejecucion` es etapa «artículo» y no entra en sus
  `motivos_observados`) y no usa `quitadas`. La base de G del traspaso (1, 1 y 0) es «cualquier etapa»: con la atribución del lector
  sellado sería 1, 0 y 0. Esta regla usa «cualquier etapa». M da lo mismo con las dos atribuciones en las abstenciones.
- **Ilustración histórica: M y G en `07cd1ca1` (no es la base de la terna; ver «Ficha de lanzamiento»).** M = 0, 1 y 1 (peor réplica 1): `pre-lpac-dudas` en r2 (abstención) y `pre-lau-nulidad` en r3 (respuesta).
  G = 1, 1 y 0 (peor réplica 1): `lit-rgpd-menores` en r1 y `lit-lec-ejecucion` en r2. Los otros lotes con texto, con `quitadas`:
  `e975eb40` M 2, 3 y 2, G 0, 2 y 5; `eb1d8e3f` M 1, 1 y 0, G 2, 0 y 1.

### Gana cita-corta si… (decidido ya, igual para las dos bases)

1. **Validez** (abajo).
2. **M: la peor de las tres réplicas es 0.**
3. **G: la peor réplica no pasa de `max(5, peor réplica de G de la base)`.** El 5 es el máximo visto en las 9 réplicas con
   texto contando `quitadas` (`e975eb40` r3). Con `07cd1ca1` de base el umbral es 5. Es un umbral laxo, declarado abajo.
4. **MG: la suma de las tres réplicas es MENOR que la suma de MG de la base** (P2-2 de nj-calidad y de nj-auditoria). Cierra el hueco de
   la sustitución: con la base de `07cd1ca1` (MG 1, 2 y 1: suma 4), una terna con M a 0 y G de 5, 5 y 5 (suma 15), de 3, 3 y 3 (9),
   de 2, 2 y 1 (5) o de 1, 2 y 1 (4: cada `cita_corta` pasa a `sin_cita`, sin mejora) **no se integra**; con G de 1, 1 y 1 (3), de 1, 1 y 0 (2) o 0, sí.
5. **Guarda global** (abajo) sin fallos.

- **`cita_no_literal` y `cifra_sin_respaldo` no deciden** (P2-3 de nj-auditoria, con la disposición de los dos revisores: informarlos por réplica).
  El cambio pide citar «la frase completa», y una cita más larga puede dejar de ser literal: por eso se miden, por réplica y por vía
  (abstención y `quitadas`), en la base y en la terna, y **el anuncio los cita**. No llevan tope: nj-calidad lo rechazó («sin base de ruido
  propia sería arbitrario»), y un «máximo visto» no se sostiene con tres lotes con texto, porque con una sola línea más de abstención se
  pasaría del máximo en los lotes sin texto (`75c99080` ya suma 6 `cifra_sin_respaldo` solo por respuestas). Si Dirección quiere un tope, lo
  escribe antes de datos, con su azar. Una subida grande de literalidad con M a 0 la ve el lector, y la lee quien decida, antes de integrar.

- **Si gana:** se integra y se anuncia **solo como mecanismo** (ver «Anuncio» en la lectura). No se anuncia ninguna mejora de
  aciertos: el efecto máximo en la base es 1 par por réplica.
- **Si no gana (por M, por G o por la guarda):** no se integra y la rama se queda como está. **Tope: una terna válida.** No se
  vuelve a lanzar la misma línea ni una variante. Una terna invalidada se repite una vez y no cuenta.
- **Qué pasa con la base que no se ha medido todavía:** las dos bases usan la misma fórmula y no hay umbral que fijar
  después. Solo cambian las cifras base, que se leen de la terna 1 antes de lanzar la 2, no de la terna 2.

#### Qué base es y cuándo no se lanza

- **Base = la terna válida más reciente cuyo código es el de la terna 2 sin el diff de cita-corta,** es decir, la que cumple la
  guarda del diff de arriba con su propio `revisionGit`.
  - **Si A2d y HECHOPREGUNTA se quedan en `main`:** la base es la terna 1. **Es la base realista hoy.**
  - **`07cd1ca1` solo vale como base para la rama `claude/cita-corta` sola, sobre `0aed238d`** (corrección, P2-2 de nj-calidad):
    `main` (`e0943cfd`) se aparta de `0aed238d` en seis archivos, y uno de ellos no es de A2d ni de HECHOPREGUNTA (en `c1e77182` son siete: se añade
    `tests/eval/hecho-veredicto.test.ts`, que llegó con la regla de la terna 1, `109e1977`). Orden, con `e0943cfd`:
    `git diff --name-only 0aed238d e0943cfd -- src/ tests/ eval/ ':(exclude)eval/resultados'` da `src/pipeline/hecho.ts`,
    `src/pipeline/run.ts`, `tests/eval/clasificar-retiradas-cli.test.ts`, `tests/pipeline/conversacion.test.ts`,
    `tests/pipeline/hecho.test.ts` y `tests/pipeline/run.test.ts`. Aunque se revirtieran A2d y HECHOPREGUNTA (los otros cinco archivos son de `a2b1d2ba`, `d117cad2` y `4faba51c`), quedaría
    `tests/eval/clasificar-retiradas-cli.test.ts` (`35901d56`, la prueba del clasificador, que no se revierte), y la guarda del diff no
    daría solo los dos archivos de los prompts.
    **No se admiten esas diferencias:** si Dirección quiere admitirlas, lo escribe antes de lanzar y esa regla va comiteada aparte.
  - **Si se revierten los dos:** ninguna terna guardada es base, porque ninguna tiene el código de `main` sin los dos. **No se lanza**
    hasta que haya una terna base de ese código.
  - **Si se revierte uno solo, o hay otro cambio de `src/` o `tests/`:** ninguna terna mide ese código, el diff no da los dos archivos y
    **no se lanza** hasta que haya una base.
- **Precondiciones (P2-1 de nj-calidad y de nj-auditoria): no se lanza si** (a) la base no trae el texto de las líneas retiradas ni
  `quitadas` en las tres réplicas, o una réplica no es válida (`decidir` da `no_lanzar`, no aborta: P3-3 de nj-calidad), **o** (b) **menos de 2 de las 3
  réplicas de la base tienen M >= 1.** (b) es más exigente que «la peor réplica de M es 0», que no basta: con una base `[0, 0, 1]` esa condición se cumplía y
  la terna ganaba con `[0, 0, 0]` con un azar de (2/3)³ ≈ 0,30 (reproducido por los dos revisores). Con `[0, 1, 1]` (`07cd1ca1`) se lanza.
  Sin pares de este mecanismo en la base, la terna no puede mostrar nada y costaría 0,57 € sin decidir. La terna 1 solo puede
  cambiarlo hacia «no lanzar».
- **La base es un parámetro, y no se escribe ninguna cifra de la terna 1 aquí.** Antes de lanzar, Dirección rellena la **ficha de
  lanzamiento** de abajo con lo que salga de `lineas-citas.py` sobre la base, y la comitea antes de lanzar. Las cifras de
  `07cd1ca1` que aparecen en esta regla son **ilustración histórica** de la fórmula, no la base de la terna.

#### Ficha de lanzamiento (el único sitio donde entra la base; se comitea antes de lanzar y no se toca después)

| Campo | Valor |
|---|---|
| Lote base (8 hex) y `revisionGit` | `<pendiente: lo fija Dirección>` |
| SHA de la rama medida | `<pendiente>` |
| M, G y MG por réplica de la base; `cita_no_literal` y `cifra_sin_respaldo` (sumas) | `<pendiente: de lineas-citas.py sobre la base>` |
| Precondiciones (a) y (b) | `<pendiente: se cumplen / no se lanza>` |
| Umbrales que salen de la base: G y MG (suma) | `<pendiente: de lineas-citas.py --decidir con la base contra sí misma>` |
| Azar de ganar sin efecto con esa base (empírico, Poisson y la mayor) | `<pendiente: campo azar de la misma orden>` |
| Estables que la base ya perdía | `<pendiente>` |

- **Cómo salen los umbrales sin datos de la terna 2:** `python3 -IB docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py --decidir
  <base 8 hex> <base 8 hex> <informes de la base>` da `umbral_G`, `umbral_MG_suma` y `azar`
  (con la base como terna el veredicto no importa: es la forma de leerlos antes de lanzar).

#### Azar y potencia (declarados antes de lanzar)

- **Azar de ganar por M, con la base real (P2-1 de nj-calidad y de nj-auditoria; corrige lo anterior).** El 1,1 % y el 0,9 % que decía esta regla
  salían de un pool de 9 y 24 réplicas con códigos antiguos, con más `cita_corta` que el código de hoy (media 1,54 por réplica frente a 0,67 en
  `eb1d8e3f` y `07cd1ca1`, según nj-calidad), y **estaban mal como azar de la terna**: quedan solo como histórico. El azar de ganar sin efecto se calcula con la
  base que se use, con dos fórmulas que `decidir` da en `azar`: **empírico** `(réplicas de la base con M = 0 / 3)³` y **Poisson**
  `e^-(suma de M de la base)`. Con la base mínima que deja pasar la precondición, `[0, 1, 1]`: **3,7 % y 13,5 %**. Con `[1, 1, 1]`: 0 % y 5,0 %.
  Con `[3, 0, 2]`: 3,7 % y 0,7 %. Ganar por azar con la base de `07cd1ca1` tiene, pues, una probabilidad de un solo dígito o más, no de ~1 %.
  Las réplicas no son independientes (el mismo caso se repite): ambas son cotas optimistas. **El anuncio, si gana, cita el azar con la base real.**
- **Umbral de G por réplica, laxo a propósito (P3-1 de nj-calidad).** El 5 es el máximo visto en las 9 réplicas con texto (`e975eb40` r3, con
  `quitadas`). G de 1 a 5 pasa, porque en esas ternas era ruido. **Ya no es la única guarda de G:** MG (criterio 4) atrapa que M baje
  a costa de más `sin_cita`.
- **Falsas alarmas de MG, declaradas.** Tomando cada uno de los tres lotes con texto como base y la G de cada otro como terna con M a 0
  (`decidir` sobre los informes guardados, ver abajo), MG da `no_integrar` en 2 de 6 casos: los dos con la G de `e975eb40` (suma 7) frente a bases
  de suma 4 (`07cd1ca1` y `eb1d8e3f`). Entre los dos lotes más recientes, que comparten redactor, 0 de 2. `e975eb40` es de un código anterior con
  mucho más `sin_cita` (G 0, 2 y 5): una terna así no se integraría, que es lo que se quiere.
- **Potencia baja.** La base tiene 1 par de M por réplica en `07cd1ca1`. La regla puede ganar sin que el cambio sirva, y puede
  no ganar aunque sirva. **No ganar no es descartar:** solo es que no se integra con esta evidencia.
- **Descriptivos, sin decidir:** la suma de M, de G y de MG de las tres réplicas; los casos que perdieron una línea por este
  mecanismo en las ternas guardadas (`pre-lpac-dudas`, `pre-et-indefinido`, `lit-lsc-onerosidad`,
  `temp-lsc-formulacion-posterior`, `pre-lau-renta`, `temp-lau-a38-octubre-uno`, `lit-lsc-capital-sa`, `lit-rgpd-menores`
  y `pre-lau-nulidad`); `cita_no_literal` y `cifra_sin_respaldo` por réplica y por vía (`lineas`: abstención, y `respuesta:` para `quitadas`),
  **base frente a terna, citados en el anuncio**; los aciertos, las abstenciones por auditoría y los errores técnicos por réplica (la precisión no va sola).

### Guarda global (la de siempre)

- **Estables (50):** los de la terna de MAYUSCULAS, que lleva `articulo-casos.py`. Falla con 2 o más casos perdidos
  (aprobados en 1 o menos de 3) **atribuibles**.
- **P0 nuevo:** la regla de siempre: un caso sin P0 en ningún informe v1.1 guardado que lo da en al menos 2 de 3.
  `p0-historial.py` lo lee. En `07cd1ca1` ninguno decide. Un P0 nuevo hace fallar la guarda.
- **Suelo:** las tres réplicas por debajo de 45.
- **Guarda del diff** (arriba) y **validez** (abajo).
- **Atribución de una pérdida a cita-corta, decidida ya y sin mirar el resultado:**
  1. Un estable que la base ya perdía (2 o más réplicas no aprobadas) **no es de cita-corta**. Se informa.
  2. Solo es de cita-corta si alguna réplica no aprobada del caso se pierde en la etapa `auditoria` o `emitida` de `paso`: son
     las etapas en que se juzga lo que escribe el redactor, que es lo único que mueve el prompt.
  3. Las etapas `fecha`, `norma`, `articulo`, `verificador`, `tecnica`, `no_respondible` e `indeterminada` no son de
     cita-corta: no cuentan para decidir y se informan.
  - **Ruido histórico, declarado.** Con esa atribución, la guarda habría fallado por azar en 1 de las 8 ternas guardadas
    (`75c99080`: `lit-lau-tanteo` y `lit-lsc-capital-sa`, con 37 aciertos en una réplica). Si cuenta cualquier etapa no previa, en
    3 de 8 (`75c99080`, `ea1bea78` y `eb1d8e3f`). Orden: `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/guarda-historica.py
    eval/resultados/*-{75c99080,ea1bea78,16f93923,b64091cb,05cb1c0f,e975eb40,eb1d8e3f,07cd1ca1}-*-r[123].json`; en
    `estables_perdidos` se cuentan los casos con alguna etapa `auditoria` o `emitida`.
  - **Límite aceptado:** una regresión de cita-corta que aparezca como un caso que antes se aprobaba y ahora cae en `verificador`
    o `no_respondible` no la detecta esta guarda. Se escribe aquí antes de ver datos.

### Validez, con lo que graba `eval/run.ts`

- Las tres réplicas válidas según `contar` del embudo congelado; la batería v1.1 con su `sha256Bateria`; `respuestas` y
  `veredictos` de los mismos casos y ningún par `indeterminada` (`articulo-casos.py` aborta si no).
- **El texto de las líneas retiradas:** toda abstención por auditoría con `retiradas` > 0 trae `lineasRetiradas` con ese número de
  líneas, y sus motivos suman lo que dice `diagnosticoAuditoria`. Si no, la réplica queda `sin_texto` y `lineas-citas.py` no
  da veredicto (`invalida`).
- **`quitadas` en las respuestas:** toda respuesta que sale trae `quitadas` como lista (`eval/run.ts:590`). Si falta en alguna, la
  réplica queda `sin_quitadas` y `lineas-citas.py` no da veredicto (`invalida`): no se supone 0.
- El lote con `verificador` true e `implicacion` false (lo comprueba `retiradas-terna.py`), y ninguna reserva de gasto nueva.
- Si una réplica se invalida, se repite una vez.

### Coste

- La base `07cd1ca1` costó **0,571105 €** (suma de `costeEur` de r1, r2 y r3: 0,192677 + 0,189957 + 0,188471).
- Estimación de la terna 2: **0,57 €** (la base es la terna más reciente con el mismo redactor salvo una línea), con 0,70 € como
  tope para autorizarla. Con una repetición por invalidez, 1,4 € como máximo. Dirección lo comprueba contra el tope D3 (50 €,
  gasto acumulado incluido) antes de lanzar. No hay terna sin estimación previa.

### Cifras base y la orden que las produce

Desde la raíz del repo con el árbol que contiene `docs/evidencia/` y los informes.

| Cifra | Valor | Orden |
|---|---|---|
| M y G de `07cd1ca1`, con `quitadas` | M 0, 1, 1; G 1, 1, 0 | `python3 -IB docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py eval/resultados/*-07cd1ca1-*-r[123].json` (`M_por_replica`, `G_por_replica`) |
| Casos de M y G | M: `pre-lpac-dudas` (r2, abstención) y `pre-lau-nulidad` (r3, respuesta con `quitadas` `cita_corta`); G: `lit-rgpd-menores` (r1) y `lit-lec-ejecucion` (r2) | la misma (`M_casos`, `G_casos`) |
| Contraste con el lector sellado | `sin_cita` r1 1 y `cita_corta` r2 1 en las abstenciones atribuidas; `lit-lec-ejecucion` es etapa «artículo». No usa `quitadas` | `python3 -I docs/evidencia/2026-12-17-lectores/retiradas-terna.py 2026-12-18T17-09-59.840Z-07cd1ca1-8ec2-490c-86c9-8675f46d0569 0aed238df4016c6591a8336c60254801270a9a22` (`motivos_observados` y `casos`) |
| M y G de `e975eb40` y `eb1d8e3f`, con `quitadas` | M 2,3,2 y 1,1,0; G 0,2,5 y 2,0,1 | la de arriba con `*-{e975eb40,eb1d8e3f,07cd1ca1}-*-r[123].json` |
| Azar histórico del pool (**no es el azar de la terna**, ver «Azar y potencia») | M (9 réplicas con texto): 2 en 0, (2/9)³ = 1,1 %; `cita_corta` completa (24 réplicas, 8 lotes): 5 en 0, (5/24)³ = 0,9 %; 0 de 8 ternas con la peor réplica en 0 | la misma con los 8 lotes (`azar`: `M_con_texto` y `cita_corta_pares`) |
| Azar de la terna con la base `07cd1ca1` (ilustración; la real sale de la ficha) | empírico 3,7 %, Poisson 13,5 % | `lineas-citas.py --decidir 07cd1ca1 07cd1ca1 eval/resultados/*-07cd1ca1-*-r[123].json` (`azar`) |
| MG, `cita_no_literal` y `cifra_sin_respaldo` de los tres lotes con texto (ilustración) | `07cd1ca1`: MG 1, 2, 1; `cita_no_literal` 1; `cifra_sin_respaldo` 6. `e975eb40`: MG 2, 4, 7; 4; 2. `eb1d8e3f`: MG 2, 1, 1; 1; 0 | la orden de la fila «M y G de `e975eb40` y `eb1d8e3f`» (`MG_por_replica`, `cita_no_literal_suma`, `cifra_sin_respaldo_suma`; por vía, `lineas` de cada réplica) |
| Umbrales con `07cd1ca1` como base (ilustración) | G 5; MG suma < 4 | la orden de la fila anterior de azar (`umbral_G` y `umbral_MG_suma`) |
| Estables perdidos en `07cd1ca1` | 0 | `lineas-citas.py` (`estables_perdidos`) |
| P0 nuevo en `07cd1ca1` | ninguno decide | `python3 -IB docs/evidencia/2026-12-18-lectores/a2d-hecho/p0-historial.py eval/resultados/*-07cd1ca1-*-r[123].json` |
| Aciertos y abstenciones por auditoría de `07cd1ca1` | 59, 58, 57; 3, 3, 2 | `lineas-citas.py` (`aciertos`, `abstenciones_auditoria`) |
| M y G por vía en `07cd1ca1` | M: abstención 0, 1, 0 y respuesta 0, 0, 1; G: abstención 1, 1, 0 y respuesta 0, 0, 0 | la misma (`M_abstencion`, `M_respuesta`, `G_abstencion`, `G_respuesta`) |
| Coste de la base | 0,571105 € | suma de `costeEur` de los tres informes |
| Diff de la rama | `src/pipeline/prompts.ts` y `tests/pipeline/prompts.test.ts` | `git -C ../cita-corta diff --name-only 0aed238d 3b42b926` |
| Pruebas del lector nuevo | `prueba_lineas_citas: ok` | `python3 -IB docs/evidencia/2026-12-18-lectores/cita-corta/prueba_lineas_citas.py` |

### Lanzamiento y lectura

- Se lanza con `GITHUB_ACTIONS=false nohup caffeinate -s pnpm eval --bateria v1.1 --replicas 3 --concurrencia 10` (decisión del
  propietario, 18/12: desde la terna 2 va a concurrencia 10; la terna 1 y las 8 ternas guardadas fueron a 1). Se comitean primero los
  tres informes. La carga se registra como en la terna 1.
- **Guarda de concurrencia, escrita antes de lanzar** (decisión del propietario, 18/12):
  1. **La terna se invalida** si aparece un **429 no recuperado** (una causa técnica final con `estadoHttp` 429, que los reintentos del
     proveedor no resolvieron, en cualquier `sitio`, también `etapa_busqueda`) **o** si los **errores técnicos pasan del 1 %** en alguna
     réplica: `resumen.erroresTecnicos / resumen.total` > 0,01, **leído por réplica** (interpretación de «más de un 1 %»: con `total` 100, 2 o más
     errores técnicos en una réplica; exactamente 1 no lo dispara). Lo lee `docs/evidencia/2026-12-18-lectores/concurrencia/guarda-concurrencia.py`
     sobre los tres informes (`invalida_concurrencia`, `n429`, `motivos`), con su prueba sintética; el barrido de texto de `erroresPipeline` es
     conservador. La validez de siempre sigue en pie: una réplica con cualquier error técnico es inválida según el embudo.
  2. **Qué se hace:** si la guarda salta, se vuelve a **concurrencia 1** y se repite la terna una sola vez (esa repetición es la que permite una
     terna invalidada y no cuenta para el tope). Si la repetición a concurrencia 1 también es inválida, se para y el dato va al propietario.
     **Con exactamente 1 error técnico en alguna réplica y sin 429** (no salta la guarda, pero la réplica es inválida por el embudo), se repite
     **una sola vez a concurrencia 10**; si esa repetición vuelve a ser inválida, o salta la guarda, no queda repetición: se para y el dato va al
     propietario. **Decisión a ratificar por Dirección** (el texto del propietario solo cubre un 429 y más de un 1 %).
  3. **Las diferencias de calidad no se atribuyen a la concurrencia.** La base se midió a concurrencia 1 y la terna, a 10: M, G y los
     aciertos se leen igual, y ninguna diferencia se explica ni se descarta por la concurrencia. Si la concurrencia importara para M o G,
     esta terna no lo distingue de cita-corta: queda dicho como límite.
  4. **En cada lectura se anotan**, para la terna y para la base, la duración de cada réplica y el p95 por caso. El informe graba
     `resumen.duracionP95Ms` y `resumen.duracionMedianaMs` (y `respuestas[].duracionMs` para el p95 por caso), pero de la réplica solo
     una estimación (`duracionEstimadaSegundos`): `guarda-concurrencia.py` da esas cifras, y la duración real la anota Dirección con el reloj,
     del primer al último archivo de la réplica, en la nota de lanzamiento. Solo se anotan: no deciden.
- **Lectura, en este orden:** embudo de réplicas (validez); la guarda de concurrencia (`guarda-concurrencia.py` sobre los tres informes); la guarda del diff; `python3 -IB
  docs/evidencia/2026-12-18-lectores/cita-corta/lineas-citas.py --decidir <base 8 hex> <nueva 8 hex> <informes de los dos lotes>`
  (veredicto `no_lanzar`, `invalida`, `no_integrar` o `integrar`, con los motivos); `p0-historial.py`; y como descriptivos
  `retiradas-terna.py`, los aciertos y `esperadas_respondidas` (casos de abstención esperada que responden: los que aparezcan en la
  terna y no estén en la base se informan, porque la guarda de estables no los ve). Consultar al advisor antes de interpretar.
- **Anuncio, si gana.** Se repite qué se mide: pares (caso, réplica) con una línea retirada por `cita_corta`, o por `sin_cita` con el
  marcador antes de la cita, contando las abstenciones por auditoría (con el texto de la línea) y las respuestas que salen (por
  `quitadas`, sin texto: la forma «marcador antes» solo se ve en abstenciones). No se anuncia mejora de aciertos. El anuncio **cita el azar
  con la base real** (campo `azar` de `decidir`: empírico y Poisson; manda la mayor, `mayor`: un empírico de 0 % no es «sin azar»), la suma de MG de la base y de la terna, y las líneas de `cita_no_literal` y
  `cifra_sin_respaldo` de la base y de la terna.
- **Límites.** `decidir` no lee el diff, el P0 nuevo ni la validez de `eval/run.ts`: esos tres se leen aparte y también deciden.
  M y G ven las abstenciones por auditoría y las respuestas con `quitadas`; no ven una línea retirada que el redactor no llegó a
  escribir. Que la regla sea determinista no vuelve causal una diferencia de la terna: con el mismo código, las réplicas de una
  terna difieren hasta 13 aciertos (`ea1bea78`: 58, 49 y 45).
