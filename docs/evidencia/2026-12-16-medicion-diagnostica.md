# Medición diagnóstica del 16/12/2026 (regla escrita antes de lanzar)

Propietario, 16/12: «todas, 48 horas solo chat y medir ya». Esta nota se comitea antes de leer ningún resultado.

## Qué se mide

- Commit: el HEAD de `main` al lanzar, que queda en el `revisionGit` de cada informe. `src/`, `eval/` y
  `tests/fixtures/` están limpios, como exige `eval/cli.ts`.
- Orden: `pnpm eval --bateria v1.1 --replicas 3`, con concurrencia 1 (la predeterminada).
- Instrumento:
  - batería v1.1 sellada, con sha256 `7f80f13d…3d2f`, igual que en `eval/PRERREGISTRO.md` y en `eval/cases/v1.1.jsonl`;
  - juez `juez-v3` (`eval/run.ts:27`);
  - redactor `claude-haiku-5-5`, con la configuración de `.env.local` sin cambios.
  Es el mismo instrumento que el 12/12 (lote `9b4d4752`), así que las cifras se pueden comparar.
- Gasto (D3): la cota del programa (`maxTokens`) para las tres réplicas cabe en el saldo (50 € de tope, 7,45 €
  gastados). El 12/12 costó unos 0,6 € en total.

## Cómo se lee

- Es **diagnóstica**: la v1.1 es de desarrollo y no tiene valor demostrativo para la beta. La demostración es F6-CHAT
  sobre la mitad ciega.
- Cuenta **lo peor de 3** (`metodo-evaluacion.md`). Esta nota decía que la referencia del 12/12 era su peor réplica
  (cobertura 46,7 %), y era incorrecto: esa réplica tiene 1 error técnico y no es válida. Las válidas del 12/12 dieron
  53,3 % y 58,7 %.
- Validez de cada réplica: ningún canario aprobado, ningún error técnico y un identificador propio. Una réplica
  inválida se informa tal cual, sin repetirla ni excluirla.
  Faltaba decir que el programa corta el lote tras una réplica inválida (`eval/run.ts`, bucle de réplicas): por eso
  una terna puede quedarse a medias.
- La cobertura siempre se informa junto a las citas correctas, las abstenciones indebidas, los P0 y los errores
  técnicos.

## Qué se decide con ella

- Solo el **orden de las palancas** de la Fase 2. El embudo por causa de las abstenciones indebidas
  (`2026-12-14-embudo-t66.py`, adaptado a los nuevos identificadores) decide qué experimento va primero: norma,
  artículo, retiradas de la auditoría o verificador. Se prueba uno cada vez, con control y variante.
- No se cambian el juez, la batería ni los criterios de la beta por lo que salga aquí.

## Resultado (lote `4aaece4b`, commit `d6d2a5d3`, 16/12)

| Réplica | Válida | Cobertura | Indebidas | Citas | P0 | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| r1 | sí | 52,0 % (39/75) | 28 | 100 % (137/137) | 1 (`sin-lph-acuerdo`, afirmó sin fundamento) | 0 |
| r2 | **no** | 57,3 % (43/75) | 27 | 100 % (133/133) | 0 | 1 (`sin-rgpd-captura`, `verificador_invalido`) |
| r3 | no se ejecutó | — | — | — | — | — |

- **Sin lo peor de 3**: el programa cortó tras la réplica 2, que es inválida. Las cifras no permiten afirmar ninguna
  mejora ni empeoramiento. La única réplica válida de hoy (52 %, 39 de 75) queda un acierto por debajo de la peor válida
  del 12/12 (40 de 75; la otra, 44 de 75). Esta nota decía que «caía entre» ellas y que hubo 12 puntos de dispersión,
  y era incorrecto (#0275): los 12 puntos incluían la réplica inválida, y entre las válidas hay 5,3. El instrumento coincide con el del 12/12:
  mismo juez, batería, sha256, modelo, esfuerzo, verificador, implicación, umbral y precios.
- **Embudo de las abstenciones indebidas** (de coord-resto; la nota lo atribuía a `2026-12-14-embudo-t66.py` y era incorrecto: es su adaptador `2026-12-16-embudo-replicas.py`), por fecha, norma,
  artículo, verificador y auditoría: r1 2/2/8/5/11 y r2 2/2/8/1/14. En las dos réplicas la primera causa es la
  **auditoría** (retiradas) y la segunda, el artículo. Las 12 réplicas históricas tenían por réplica unos 10 de
  artículo, 8,8 de auditoría y 7,7 de norma. Que la norma baje a 2 y la auditoría pase delante coincide en las dos
  réplicas de hoy, pero no con el histórico: con dos réplicas, el orden de palancas queda **indeterminado** hasta una
  terna válida.
- **Error técnico**: es la misma clase que el del 12/12 (`turn-lrjsp-prorroga`, `verificador_invalido` /
  `salida_invalida`; #0009). Dos de las últimas cinco réplicas eran inválidas por él (tres de seis tras la segunda terna): es lo primero que hay que
  arreglar para que una terna salga limpia.
- Coste real: 0,41 € (0,20 € y 0,21 €).

## Segunda terna (regla escrita antes de lanzarla, 16/12)

- Se mide el HEAD de `main` tras `6772f137` (F4-VERIFICADORC, que acota la salida del verificador: el motivo pasa a
  una lista cerrada y se pide el fragmento mínimo; el tope de 1000 tokens no cambia). Desde `d6d2a5d3` es el único
  cambio en `src/`, `eval/` y `tests/fixtures/`. Mismo instrumento: v1.1 (`7f80f13d…`), `juez-v3`, Haiku. Misma orden.
- Es una **línea base nueva**: no se compara con el 12/12 ni con la r1 de hoy para hablar de mejora. Entre las réplicas
  válidas del mismo commit hubo 5,3 puntos (40 y 44 de 75). Aquí se decía 12, que incluía una réplica inválida, y era
  incorrecto.
- Una terna limpia **no acredita** el arreglo del verificador. Con la tasa observada (2 errores en unos 500 casos),
  cerca del 30 % de las ternas saldrían limpias sin cambiar nada, y #0009 sigue abierto.
- Si vuelve a cortarse por `verificador_invalido`, no se relanza. Lo siguiente es #0009 (guardar la salida inválida
  para conocer la causa), no otro arreglo a ciegas.
- **Orden de las palancas** con el embudo de las indebidas, solo con 3 réplicas válidas:
  - Si la misma causa es la primera en las tres réplicas, esa palanca va primero.
  - Si no, se suman las tres réplicas por causa, y va primero la causa de mayor suma si supera a la segunda en al
    menos 5.
  - Si tampoco, el orden queda indeterminado y se empieza por el artículo (primera causa histórica, 120 de 393).
- Cualquier otro corte (BOE, proveedor o gasto) tampoco se relanza sin el propietario.
- El embudo lo calcula `docs/evidencia/2026-12-16-embudo-replicas.py` (sha256 `acf17b76…13d5d`), congelado antes de
  lanzar. Es el adaptador de coord-resto, que reproduce el lote `4aaece4b` (r1 2/2/8/5/11). Se ejecuta con
  `<lote> <sha del commit>`. La versión `c42d106f…` comiteada en de93d3dd daba por inválida una réplica a la que le
  faltara cualquier veredicto, y era incorrecto (#0276): como `eval/judge.ts:250`, solo la invalida un canario sin
  veredicto. Esta línea decía también que la deriva ordinaria cuenta como error técnico, y era incorrecto: el juez la
  excluye (`eval/judge.ts:239`); sí cuenta como error una ausencia sin deriva. Manda la validez del informe
  (`codigoSalida` distinto de 2) junto con el `valida` del script congelado. Si discrepan, se informa y no se
  ordenan palancas.
- Si dos causas empatan en cabeza dentro de una réplica, ninguna cuenta como la primera de esa réplica.
- `6772f137` cambia el prompt del verificador, así que sus pérdidas y los P0 se informan aparte, sin decidir nada con
  ellos. Si el verificador sale primero en el embudo, antes de tratarlo como palanca se revisa ese commit como
  posible regresión.

## Resultado de la segunda terna (lote `51cfcc1d`, commit `da02c3d6`, 16/12)

| Réplica | Válida | Cobertura | Indebidas | Citas | P0 | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| r1 | **no** | 61,3 % (46/75) | 25 | 100 % (138/138) | 3 | 1 (`temp-lau-a38-octubre-ocho`, `verificador_invalido`) |
| r2 y r3 | no se ejecutaron | — | — | — | — | — |

- Se aplica la regla escrita antes: el lote se cortó por `verificador_invalido` y **no se relanza**. Lo siguiente es
  #0009. No hay terna válida ni orden de palancas. La cobertura de una réplica inválida no indica mejora.
- Mismo instrumento: de las 13 claves de cabecera, 12 tienen el mismo valor que en `4aaece4b`; cambia `revisionGit`,
  y por eso cambia `huellaConfiguracion`, que la incluye (`eval/run.ts:650-668`). Esta línea decía que coincidían las 13
  y que solo cambiaba la huella, y era impreciso (A25-02). El sello del embudo congelado (`acf17b76…`) no cambia.
- Embudo de la réplica inválida, solo descriptivo: fecha 2, norma 3, artículo 8, verificador 2 y auditoría 10.
- **El arreglo no eliminó el error.** Van 3 errores en unos 600 casos, cada uno en un caso distinto (`turn-lrjsp-prorroga`,
  `sin-rgpd-captura` y `temp-lau-a38-octubre-ocho`). Aquí se decía «así que no depende del caso», y era incorrecto:
  que ocurra en casos distintos no demuestra que no dependa del caso (coord-resto). Con 2 en 500 antes y 1 en 100
  después no se sabe si la tasa ha cambiado. A un 0,5 % por caso, una terna limpia sale en torno al 22 % de las veces
  y una pareja control-variante limpia, cerca del 5 %: el bucle de experimentos está bloqueado por este error.
- Origen: `parseVerificacion` (`src/pipeline/verificador.ts:30-37`) devuelve null si la salida no es JSON o no cumple el
  esquema estricto (por ejemplo, salida cortada por el tope de 1000 tokens o campos de más). No se guarda la salida
  cruda ni el motivo de parada (#0009), así que la causa no se conoce.
- **Sospecha de regresión (no probada).** `sin-lrjsp-firmas` y `der-lsc-nueva-empresa` se aprobaron en las cinco
  réplicas anteriores y aquí dan P0 (afirmó sin fundamento). `sin-lsc-firma` ya daba P0 en dos de cinco y usó evidencia previa distinta, así que queda fuera de la sospecha. En los
  otros dos, coord-chat comprobó que el cambio de abstención a respuesta se da con los mismos ocho bloques, versiones,
  orden y huellas que en `4aaece4b` r2. Coincide con
  el cambio del prompt del verificador en `6772f137` (fragmento mínimo), pero una réplica no basta: el 12/12 hubo 4 P0
  en tres réplicas.
- Coste real: 0,19 € (0,60 € entre las dos medidas del día).

## Tercera terna (regla escrita antes de lanzarla, 17/12)

- Se mide el HEAD de `main`. Desde `da02c3d6` cambiaron en `src/` y `eval/`:
  - F4-DIAGNOSTICOD y F4-METADATOS: contadores por réplica y, en cada fallo del verificador, el motivo de parada y los
    tokens;
  - F4-METACELDA;
  - F0-CUERPON y F0-CACHED, que bloquean el gasto si el desglose del proveedor falta o se contradice.
- El instrumento no cambia: `eval/judge.ts`, `eval/cases/` y `eval/PRERREGISTRO.md` siguen sin cambios desde
  `da02c3d6`. v1.1 (`7f80f13d…`), `juez-v3`, Haiku, la misma orden y el embudo congelado `acf17b76…`. El embudo se probó
  con un informe que llevaba las claves nuevas.
- **Objetivo:** conocer la causa de `verificador_invalido` y, si la terna sale válida, tener la línea base. Coste: unos
  0,6 €, dentro del tope (D3). No se guarda la salida cruda.
- **Dónde se lee la causa:** `eval/resultados/<lote>-r<n>.json`, en `diagnosticoVerificador` (JSON ilegible, esquema
  inválido o indeterminado) y en `fallosVerificador` (motivo, parada y tokens de cada fallo).
- **Qué se decide según lo que salga.** Un solo fallo es un dato, así que la tarjeta que se abra es una hipótesis:
  - parada por tope de tokens: regla general del presupuesto de salida del verificador, para que el esquema quepa
    siempre sin aflojar la validación;
  - parada normal con JSON o esquema inválido: regla general del contrato entre el esquema pedido y el validado;
  - dato ausente o indeterminado: guardar la salida cruda del verificador en un archivo local no versionado;
  - error técnico por los bloqueos de gasto nuevos (CUERPON o CACHED): se revisan como posible regresión antes que nada;
  - terna válida: el orden de las palancas sale de la regla de la «Segunda terna».
- Cualquier corte se informa tal cual. No se relanza en el mismo commit; la siguiente medición va tras el arreglo que
  indique la causa.

## Resultado de la tercera terna (lote `e4846168`, commit `7ade87ec`, 17/12)

| Réplica | Válida | Cobertura | Indebidas | Citas | P0 | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| r1 | **no** | 64,0 % (48/75) | 19 | 100 % | 1 (`sin-lsc-firma`) | 1 (`der-lsc-denominacion`, `verificador_invalido`) |
| r2 y r3 | no se ejecutaron | — | — | — | — | — |

- **Causa de este fallo:** `diagnosticoVerificador` da 1 `json_ilegible`. En `fallosVerificador` consta
  `stop_reason: max_tokens` con `output_tokens: 1000`: la salida se cortó en el tope y el JSON quedó incompleto. Es un
  solo fallo y los tres anteriores no tienen este dato, así que no se extrapola a ellos.
- **No se sabe todavía qué llenó los 1000 tokens.** Puede ser un tope justo o una salida desbocada, porque no se
  registran los tokens de las verificaciones válidas. Tampoco se sabe si el esfuerzo (`effort: 'low'`,
  `src/llm/anthropic.ts:44`) gasta parte del tope; hay que confirmarlo en la documentación oficial.
- **Se aplica la rama del tope, como hipótesis:** la siguiente tarjeta es la regla general del presupuesto de salida
  del verificador, sin aflojar la validación ni añadir reintentos. Antes debe registrar, por réplica, el máximo y los
  percentiles de tokens de salida del verificador, sin texto. La rama del esquema queda aparcada. La rama de los bloqueos
  de gasto no se activa, porque el único error técnico es del verificador. CACHED admite un `cache_creation` ausente
  (`anthropic.ts:222`) y CUERPON solo afecta al asesor, que la evaluación no usa (`eval/run.ts:164`).
- **La sospecha de regresión queda sin resolver.** Esta nota decía que «se debilita», y era incorrecto (#0289):
  `sin-lrjsp-firmas` y `der-lsc-nueva-empresa` se aprueban aquí, pero con otra entrada (0 bloques en el primero y 8 sin
  ninguna clave común con `51cfcc1d` en el segundo), así que no aíslan el efecto de VERIFICADORC.
- **Causa confirmada en la documentación oficial** (platform.claude.com, vía Context7): en Haiku 5.5 el razonamiento
  va activo por defecto y cuenta dentro de `max_tokens` («Thinking is on by default and counts toward `max_tokens`,
  so leave room for it»), y una llamada puede parar por `max_tokens` tras el bloque de razonamiento, sin texto. No hay
  ningún parámetro `thinking` en `src/llm/`. El esquema de salida no admite `maxLength` ni `maxItems`.
- Van 4 réplicas inválidas de 7: 2 errores en unos 500 casos antes de VERIFICADORC y 2 en unos 200 después. No demuestra
  que haya empeorado, ni lo descarta.
- Embudo de la réplica inválida, solo descriptivo: fecha 2, norma 2, artículo 4, verificador 1 y auditoría 10.
- Coste real: 0,20 €. La siguiente medición será de **una réplica** (`--replicas 1`), con su regla comiteada antes, para
  leer el margen de tokens tras el arreglo; no otra terna para cazar un fallo raro.

## Medición de una réplica tras F4-VERIFICADORD (regla escrita antes de lanzarla, 17/12)

- Se mide el HEAD de `main` con `pnpm eval --bateria v1.1 --replicas 1`. Desde `7ade87ec` cambiaron en `src/` y `eval/`:
  - F4-VERIFICADORD (`b4aa18f8`): el límite del verificador pasa a 4000 tokens, para dejar sitio al razonamiento;
  - F4-RETIRADASD y F4-RETIRADASF: solo añaden un colector de retiradas y rechazos por intento; las decisiones de
    abstención no cambian (diff de `1acd4271` y `2614ca2c`);
  - F4-PERCENTILES, F4-SITIOS y F4-UNION: registran, por sitio de llamada y por intento, la parada, los tokens y las
    retiradas, sin texto.
- El instrumento no cambia: `eval/judge.ts`, `eval/cases/` y `eval/PRERREGISTRO.md` siguen sin cambios desde `7ade87ec`.
  v1.1 (`7f80f13d…`), `juez-v3` y Haiku. Cota: 9,63 € con reintentos (detalle abajo), dentro del tope (D3).
- **Validez:** el código de salida 1 es una réplica válida que no llega a los umbrales; el 2 es inválida.
- **Lectura fija**, en este orden y desde la raíz, con los lectores de coord-resto versionados en
  `docs/evidencia/2026-12-17-lectores/`:
  1. `node docs/evidencia/2026-12-17-lectores/huella-configuracion.mjs eval/resultados/<lote>-r1.json` (`c9a4fed0…`),
     que comprueba la huella de configuración (#0290);
  2. `python3 -IB docs/evidencia/2026-12-17-lectores/embudo-individual.py <lote> <sha completo>` (`942cb310…`);
  3. `python3 -IB docs/evidencia/2026-12-17-lectores/retiradas-individual.py <lote> <sha completo>` (`3608b157…`). La
     versión `afd3932e…` comiteada antes solo aceptaba rechazos sin recuento, y tras RETIRADASF (`2614ca2c`) los hay con
     recuento: era incorrecta y se sustituye antes de medir.
  Los lectores individuales exigen exactamente una réplica declarada y el archivo `<lote>-r1.json`; no pudieron
  probarse con los lotes anteriores, que declaraban tres. Si un lector falla al leer el resultado, el fallo se informa
  tal cual y el lector no se toca con las cifras delante.
- **Dónde se lee el margen:** `tokensSalidaVerificador` y `salidasPorSitio` del informe (parada y tokens por sitio:
  verificador, planificador, redactor y auditoría). El criterio es el de F4-VERIFICADORD: 4000 es una holgura
  provisional y el definitivo será el máximo observado más un margen, sin dar por suficiente un máximo truncado.
  El criterio de D es observable en `salidasPorSitio.verificador` (`eval/run.ts:767-785`): `tokens.maximo`, los
  percentiles y `paradas` por motivo. Esta regla pedía antes contar las verificaciones de más de 1000 tokens que terminan
  bien, y el informe no tiene ese contador (auditoría del bloque 12, P2):
  - **D se ejercitó y bastó** solo si `tokens.maximo` > 1000 y < 4000, todas las paradas son `end_turn` (las demás,
    incluidas `max_tokens`, `nula` y `model_context_window_exceeded`, a 0) y `noDisponible` = 0. Que no haya ninguna
    parada por `max_tokens` no basta, porque hay otras paradas posibles (coord-chat);
  - si `tokens.maximo` ≤ 1000 o es nulo, la réplica no dice nada sobre D;
  - si `paradas.max_tokens` > 0, o `tokens.maximo` = 4000 aunque termine en `end_turn`, el tope no basta: rama de salida
    desbocada (abajo);
  - cualquier otra parada distinta de `end_turn` se informa aparte, sin atribuirla a D.
- La configuración fija la exigen los lectores (`embudo-individual.py:30`): `implicacion` = false, de modo que ningún
  motivo de implicación es válido, `verificador` = true y `esfuerzoRedactor` =
  medium. La cota simulada de 3,80 € no incluía los reintentos tras un fallo transitorio del verificador o del
  redactor (`eval/run.ts:643-650` y `729-731`). La cota conservadora con ellos es 3,800460 + 2 × 105 × 2 × 0,013875 =
  9,63 €, que cabe en el tope (D3); el gasto real lo sigue acotando la reserva por llamada.
- **Es diagnóstica:** de las últimas 7 réplicas, solo 3 salieron válidas, así que una réplica limpia no acredita el
  arreglo.
- **Qué se decide:**
  - si una llamada del verificador llega a 4000, se pasa a la rama de salida desbocada: razonamiento o esfuerzo como
    palanca propia, con control y variante;
  - si otra etapa para por `max_tokens`, se abre su regla general de presupuesto;
  - si hay un error técnico ajeno al verificador, se revisa primero como posible regresión de la instrumentación
    nueva en `src/pipeline` (RETIRADAS, SITIOS y UNION), porque es su primera ejecución real;
  - las abstenciones por auditoría se atribuyen con el lector de retiradas, y esa atribución fija el diseño de la palanca
    de las retiradas;
  - si sale válida y sin ningún `max_tokens`, lo siguiente es la terna de línea base, con su propia regla;
  - la cobertura y las demás métricas se informan juntas, como línea base nueva, sin compararlas para hablar de mejora.
- Cualquier corte se informa tal cual y no se relanza en el mismo commit.

## Resultado de la réplica única (lote `a77caa3b`, commit `72e990cc`, 17/12)

| Réplica | Válida | Cobertura | Indebidas | Citas | P0 | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| r1 | sí (código 1) | 58,7 % (44/75) | 25 | 100 % (141/141) | 2 (`sin-lsc-firma`, `der-lsc-nueva-empresa`) | 0 |

- Lectura fija: la huella de configuración se verifica y los tres lectores terminan con rc 0. La cabecera coincide con
  `e4846168` salvo la revisión, y el `revisionGit` es el SHA guardado al lanzar. Durante la medición nadie integró ni
  lanzó encargos: en el canal solo hubo lecturas y reservas de redacción, y no entró ningún commit.
- **D no se ejercitó:** el máximo del verificador es 757 tokens (p50 107, p90 441, p99 757), con las 97 paradas en
  `end_turn`. Como es ≤ 1000, la réplica no dice nada sobre D, y #0009 sigue abierta. Su texto visible es como mucho de
  361 bytes. Esta línea decía que la cola de tokens es «casi toda razonamiento», y era una inferencia sin medir (#0308):
  los máximos de tokens y de bytes no se emparejan por llamada, así que no miden la fracción de razonamiento.
- **Ningún sitio paró por `max_tokens`.** Planificador: máximo 1483 de 2000 (es el margen más justo); redactor: 1989 de
  4000. Sin ramas de presupuesto. La regla definitiva de presupuesto debe ser una sola para todos los sitios.
- **Cobertura sin cambio medible:** las réplicas válidas hasta hoy dan 40, 44, 39 y 44 de 75.
- **Embudo:** fecha 2, norma 2, artículo 11, verificador 2 y auditoría 8. Esta vez el artículo va primero, así que el
  orden entre artículo y auditoría no es estable. Se mantiene la palanca del artículo, que ya está en marcha.
- **Retiradas por auditoría** (lector de retiradas): las 8 terminan en `end_turn`, así que queda descartada la hipótesis
  del borrador cortado. Motivos: `cifra_sin_respaldo` 11, `sin_cita` 3, `cita_no_literal` 1 y `cita_corta` 1. En 7 de
  las 8 estaban completos los bloques y las fechas antes del verificador (#0309: no después de su filtro). Con el umbral de 0,3, un borrador de 2 o 3 frases no sobrevive a una sola retirada:
  le pasa a 3 de los 6 casos «supera_umbral». Hipótesis para la palanca de retiradas: la cifra puede estar inventada, ser un falso positivo de la regla o
  estar en la norma pero fuera del fragmento citado, que es lo que exige `audit.ts:67` (#0309). Los remedios son
  distintos. Las once retiradas reales no se pueden clasificar, porque no se guarda el texto retirado (`eval/run.ts:558`).
  Una sonda sin modelo de coord-chat (`tmp_codex/mesa/coordinador/a77-chat/sonda.cjs`) reproduce cinco falsos positivos
  con la cita completa. Esta nota decía que la regla no reconoce números escritos con letra ni «por ciento», y era
  incorrecto (#0311): `audit.ts:21,28,53` reconoce «quince días» y «cinco por ciento». Falla cuando la unidad es
  compartida o elíptica: «diez días ni superior a quince», donde «quince» no lleva su propio «días», o «cinco, 10 ó 15
  por ciento», donde «cinco» comparte el «por ciento». El umbral y la
  regla no se tocan en `main`: va como experimento, con los P0 medidos.
- **`der-lsc-nueva-empresa` vuelve a dar P0:** en 2 de las 3 réplicas tras VERIFICADORC, frente a 0 de 5 antes. La
  sospecha de regresión sigue sin resolver y necesita el contraste de evidencia.
- **Aclaraciones posteriores al sellado, antes del resultado** (#0304 y #0305): en esta CLI el BOE es local
  (`src/server/deps.ts:59`) y no hay reintentos transitorios, así que la cota del programa es de 3,80 € y los 9,63 €
  cubren conectores que sí reintentan. Y si se activan a la vez la rama desbocada y la terna, manda la desbocada (canal,
  07:17:45). Coste real: 0,20 €.
- **Siguiente paso:** la terna de línea base, con su propia regla comiteada antes. Necesita un lector de retiradas para
  tres réplicas, probado junto al embudo congelado con este informe triplicado y sellado antes de lanzar.

## Terna de línea base (regla escrita antes de lanzarla, 17/12)

- Se mide el HEAD de `main` con `pnpm eval --bateria v1.1 --replicas 3`, en el primer hueco tras F4-PALANCASUE. Si
  algún encargo cambia `src/`, `tests/fixtures/` o `eval/` (salvo `eval/resultados/`) desde `72e990cc`, se nombra aquí
  antes de lanzar; la guarda aborta si hay código sin nombrar. Mismo instrumento (v1.1 `7f80f13d…`, `juez-v3`, Haiku). La
  cota del programa es 3 × 3,80 €, dentro del tope (D3); el coste real esperado ronda los 0,6 €.
- **Validez:** el código de salida 1 es una terna válida bajo umbral y el 2, inválida. El programa corta el lote tras la
  primera réplica inválida; entonces se informa tal cual, sin línea base, y no se relanza en el mismo commit.
- **Lectura fija**, desde la raíz y en este orden:
  1. `node docs/evidencia/2026-12-17-lectores/huella-configuracion.mjs eval/resultados/<lote>-r*.json` (`c9a4fed0…`);
  2. `python3 -I docs/evidencia/2026-12-16-embudo-replicas.py <lote> <sha completo>`, el embudo congelado de tres
     réplicas (`acf17b76…`);
  3. `python3 -IB docs/evidencia/2026-12-17-lectores/retiradas-terna.py <lote> <sha completo>` (`36ca84b5…`, de
     coord-resto, con su prueba `prueba-terna.py` versionada al lado), que usa el lector individual v2 de la misma
     carpeta.
  Antes de sellar, esta cadena se ejecutó con las copias canónicas sobre `a77caa3b` triplicado: los dos lectores dan
  rc 0 y coinciden en `sha256`, `lote_valido`, `ausentes` y `peor`. Si discrepan en la terna real, se informa y no se
  ordenan palancas.
- **La «peor» réplica** es la del embudo congelado: la de menos aciertos (`embudo-replicas.py:250`; si empatan, todas
  ellas). La línea base son sus métricas, informadas juntas: cobertura, citas, indebidas, P0 por caso y técnicos.
- **D con las tres réplicas:** el criterio de la réplica única, aplicado al mayor de los `tokens.maximo` del verificador
  y a la suma de sus `paradas`. Si el lote se corta, se aplica a las réplicas que existan. Si se activa la rama
  desbocada, manda sobre el orden de palancas.
- **Para qué sirve:** entre las réplicas válidas que comparten commit (las dos del 12/12) hay 4 aciertos de diferencia
  (40 y 44 de 75). Esta línea decía que las cuatro válidas (39, 40, 44 y 44) eran del mismo commit, y era incorrecto:
  39 es de `d6d2a5d3`, 44 de `72e990cc` y el par de 40 y 44 del 12/12 (coord-resto). Una terna
  posterior no se compara con esta para hablar de mejora; la mejora la acredita una comparación emparejada de control y
  variante. El orden de palancas solo decide qué experimento con gasto va primero; el paso cero del artículo, que no
  tiene gasto, termina en cualquier caso.
- **P0 inducidos por el juez:** cuando el juez exige abstención y el chat responde con citas correctas, como
  `der-lsc-nueva-empresa` (DEROGADO, niega la premisa citando la derogación), cuentan como P0 porque el juez no cambia.
  Se anotan como candidatos para la siguiente versión del juez o de la batería. Si esa respuesta vale en un caso
  DEROGADO lo decide el propietario.

## Resultado de la terna de línea base (lote `75c99080`, commit `d0e7d28a`, 17/12)

| Réplica | Válida | Cobertura | Indebidas | Citas | P0 | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| r1 | sí | 61,3 % (46/75) | 25 | 100 % | 3 | 0 |
| r2 | sí | 64,0 % (48/75) | 22 | 100 % | 1 | 0 |
| r3 | sí | **49,3 % (37/75)** | 28 | 100 % | 3 | 0 |

- **Primera terna válida completa.** Las cabeceras coinciden con `a77caa3b`, la huella de configuración se verifica, y el
  embudo congelado y `retiradas-terna.py` coinciden en `sha256`, `lote_valido`, `ausentes` y `peor`. Durante la medición
  no hubo ningún commit ni ninguna integración: en el canal solo hubo mensajes y reservas de redacción. Coste: 0,59 €.
- **Línea base: la peor réplica, r3, con 37/75 (49,3 %)**, 28 indebidas, 3 P0, citas al 100 % y 0 técnicos.
- **El ruido es mayor de lo que se decía.** El mismo código ha dado 37, 44, 46 y 48 aciertos (`a77caa3b` y las tres de
  esta terna): 11 de diferencia. La regla emparejada decía 4, y era incorrecto. Ninguna peor de 3 posterior se compara
  con este 49,3 % para hablar de mejora.
- **Orden de palancas** (regla de la «Segunda terna»): la auditoría es la primera causa en r1 (12) y r3 (9), pero empata
  con el artículo en r2 (7 y 7), así que no es la primera en las tres. Por sumas: auditoría 28, artículo 22, norma 13,
  fecha 6 y verificador 6. La auditoría supera al artículo en 6 (≥ 5), así que **van primero las retiradas**. El paso
  cero del artículo, sin gasto, sigue, y su ensayo con gasto va detrás.
- **D:** el mayor máximo del verificador en las tres réplicas es 886, con todas las paradas en `end_turn`, así que la
  terna no dice nada sobre D y #0009 sigue abierta. Van cuatro réplicas válidas seguidas sin error técnico.
- **Fecha:** `temp-lsc-capital-original` y `temp-lsc-formulacion-anterior` dan `fecha_por_precisar` en las tres.
- **P0 por caso:** `sin-lsc-firma` 3 de 3, `der-lsc-denominacion` 2, `der-lsc-objeto` 1 y `der-lsc-nueva-empresa` 1. Los
  casos DEROGADO son candidatos a P0 inducidos por el juez, que el propietario debe decidir.
- **Retiradas por auditoría:** 33 abstenciones en las tres réplicas, todas en `end_turn`, con 55 frases retiradas
  (`sin_cita` 29, `cifra_sin_respaldo` 19, `cita_corta` 5 y `cita_no_literal` 2). De ellas, el lector atribuye 28
  abstenciones con 44 frases (21, 18, 3 y 2). Esta línea daba los motivos de las atribuidas como si fueran el total, y
  era impreciso (#0314).

## Comparación emparejada: base frente a variante con SERIES, HECHOSD y FECHAPRECISAR (regla escrita antes, 17/12)

- **Base:** la terna `75c99080`, lanzada sobre `d0e7d28a` (código igual a `72e990cc`). **Variante:** una terna de
  `main` con F4-SERIES, F4-HECHOSD y F4-FECHAPRECISAR integrados, y ningún otro cambio en `src/`, `tests/fixtures/` ni
  `eval/` (salvo `eval/resultados/`). El mismo juez v3: ninguno de los tres cambios toca `src/core/` ni nada que importe
  `eval/judge.ts`. Son tres cambios en una variante, contra la norma de uno cada vez. Se admite porque FECHAPRECISAR es
  local y determinista, y SERIES y HECHOSD afectan a casos distintos; el efecto se informa conjunto.
- **Escrita después de ver la base** (esta sección se redactó durante la terna y se comitea tras su resultado); no se
  relaja nada respecto al borrador.
- **Comparador:** `docs/evidencia/2026-12-17-lectores/comparar-ternas.py` (`68568e75…`, de coord-resto, con
  `prueba-comparar.py` `361d6932…`), sellado antes de medir la variante. Orden: `python3 -IB … <lote base> <sha base>
  <lote variante> <sha variante>`; con rc 2 no hay comparación (deriva o juez efectivo distinto). Verifica las huellas, la
  misma batería, el mismo juez y sus dependencias de ejecución, y una sola revisión por lote.
- **Ruido:** el mismo código ha dado 37, 44, 46 y 48 aciertos (11 de diferencia). Dos ternas no distinguen mejoras de
  pocos casos en el agregado, así que se juzga por **casos nombrados antes** y solo sobre casos estables en la base (3
  de 3 o 0 de 3 en `75c99080`, con `a77caa3b` como cuarta réplica); el comparador los lista:
  - **FECHAPRECISAR:** `temp-lsc-capital-original` y `temp-lsc-formulacion-anterior` dejan de dar `fecha_por_precisar`
    en 3 de 3. La ganancia es cuántas de esas réplicas se aprueban.
  - **HECHOSD:** `sin-lsc-firma` sin P0 en 3 de 3 (en la base, P0 en 3 de 3), y ningún P0 nuevo en los demás casos
    SIN_RESPUESTA. `der-lsc-nueva-empresa` y los demás DEROGADO van aparte. Dio P0 en 5 de 8 réplicas, contando las inválidas, así que tres limpias
    saldrían por azar cerca del 5 %: es indicio, no prueba.
  - **SERIES:** las retiradas por `cifra_sin_respaldo` en las abstenciones **atribuidas** por el lector, 18 en la base,
    bajan al menos a la mitad en la variante (≤ 9),
    medido con el lector de retiradas, sin atribuir aprobaciones.
  - **Guarda contra pérdidas:** los demás casos SIN_RESPUESTA siguen absteniéndose, y un caso que en la base se aprueba
    en 3 de 3 y en la variante en 1 o menos cuenta como pérdida. Cualquier P0 nuevo cuenta como pérdida.
- **Unidades (coord-resto, antes de medir):** ganancias y pérdidas se cuentan en **casos**. Un caso nombrado se gana si en
  la base se aprueba en 0 de 3 y en la variante en al menos 2 de 3. Un caso se pierde si en la base se aprueba en 3 de 3
  y en la variante en 1 o menos. Para FECHAPRECISAR se informan aparte las réplicas aprobadas de sus dos casos. El
  motivo `fecha_por_precisar` por caso se comprueba en las respuestas, porque el comparador lista aprobaciones y P0.
- **Se integra la mejora** si se cumplen los casos nombrados, no hay P0 nuevos y los casos perdidos no superan a los
  ganados. El resto de diferencias en el agregado no se atribuye. La afirmación final para la beta sigue
  siendo F6-CHAT sobre la mitad ciega.
- **Vigilancia del verificador:** HECHOSD cambia su entrada (JSON con la pregunta original, los turnos del usuario y los
  pasajes). Se informan aparte su máximo de tokens y sus paradas; si alguna llamada llega al tope de 4000, se aplica la
  rama desbocada.
- Los tres commits de la variante se nombran aquí antes de lanzarla. No deben tocar `eval/` ni la forma del informe; si
  la tocan, antes se prueban los lectores con el informe nuevo.

### Variante efectiva: solo F4-SERIES (precisión antes de lanzarla, 17/12)

- FECHAPRECISAR queda aparcado sin integrar: `tests/eval/bateria.test.ts:27-38` exige que sus dos casos den `null`, así
  que es una contradicción del instrumento (#0316), no un defecto del producto. HECHOSD se devolvió y HECHOSE va aparte.
- La variante es `main` con **F4-SERIES** (`cf271372`): frente a la base, solo cambia una línea de
  `src/pipeline/prompts.ts`, la instrucción del redactor para que cite completas las series y los intervalos. No toca
  `src/core/` ni nada que importe `eval/judge.ts`. La guarda aborta si hay más diferencias en `src/`, `tests/fixtures/`
  o `eval/` (salvo `eval/resultados/`).
- Se aplican solo los criterios de SERIES y de la guarda: las retiradas por `cifra_sin_respaldo` en las abstenciones
  atribuidas pasan de 18 a 9 o menos; no aparece ningún P0 nuevo; y los casos perdidos no superan a los ganados, con las
  unidades de arriba. Los criterios de HECHOSD y FECHAPRECISAR no se aplican.
- **Qué se decide, con SERIES ya en `main`:** si falla la guarda (P0 nuevo que decide o más casos perdidos que ganados),
  coord-chat revierte `cf271372`. Si la guarda pasa pero no se cumple el umbral de retiradas, SERIES se queda y no se
  anuncia como mejora.
- **Casos nombrados, congelados ahora con los cuatro informes del mismo código** (`a77caa3b` y los tres de `75c99080`):
  - candidatos a ganar: los aprobados en 0 de 4 con alguna retirada por `cifra_sin_respaldo`: `can-lgt-prescripcion-version-futura`,
    `pre-lec-recurso`, `temp-lgt-recargo-original` y `turn-lau-reparacion`. Se gana uno si la variante lo aprueba en al
    menos 2 de 3;
  - guarda: los 43 casos aprobados en 4 de 4. Se pierde uno si la variante lo aprueba en 1 o menos de 3.
- **P0 nuevo que decide:** un caso sin P0 en ningún informe v1.1 guardado que lo da en al menos 2 de 3. En 12 de los 47
  informes v1.1 aparece algún P0 fuera de los cuatro casos de la base, así que un P0 suelto sale por azar: se informa con
  su contraste de evidencia y no decide.
- **Sustitución de motivos:** se informan también el total de abstenciones por auditoría y los demás motivos. Si baja
  `cifra_sin_respaldo` pero suben `sin_cita` o `cita_no_literal` en el mismo número, no cuenta como ganancia.
- **Comparador:** `comparar-ternas.py` se probó en seco con la base contra una copia de sí misma: rc 0, 0 ganados, 0
  perdidos y 0 P0 nuevos. Su criterio propio («ganado si aumentan las aprobaciones») es más laxo que este: manda el de
  la nota, y del comparador se usa la tabla por caso.
- Esta terna puede mostrar si bajan las retiradas por cifras. Con 11 aciertos de ruido, no puede probar una subida de la
  cobertura agregada.

## Resultado de la terna de F4-SERIES (lote `ea1bea78`, commit `305d1f25`, 17/12)

| | Réplicas (aciertos de 75) | Peor | P0 | Citas | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: |
| Base `75c99080` | 46, 48, 37 | 49,3 % | 7 | 100 % | 0 |
| Variante SERIES `ea1bea78` | 58, 49, 45 | 60,0 % | 7 | 100 % | 0 |

- Las tres réplicas son válidas (código 1). Las cabeceras y la huella coinciden, los dos lectores coinciden en `sha256`,
  `lote_valido`, `ausentes` y `peor`, y el comparador da rc 0. La terna arrancó a las 09:17:31; el criterio #0312 quedó
  en el canal a las 09:17:04, antes. Después de la terna (que terminó a las 09:52:51) entró un commit de recibos de coord-chat (`d023fefb`,
  09:54:43), sin código. Esta nota decía que entró durante r3 y que incumplía la pausa, y era incorrecto (#0322): fue
  posterior al fin de la pausa. Coste: 0,58 €.
- **Corrección:** uno de los cuatro candidatos congelados, `can-lgt-prescripcion-version-futura`, es un canario y no
  puede ganarse (aprobarlo invalida la réplica, `eval/judge.ts:251`). El criterio no excluía canarios, y era incorrecto
  (#0317): quedan 3 candidatos válidos.
- **Casos nombrados:** de los 3, se gana 1, `temp-lgt-recargo-original` (3 de 3). No se ganan `pre-lec-recurso` (1 de 3)
  ni `turn-lau-reparacion` (0 de 3).
- **Guarda:** recalculada con `veredictos[].aprobado` de los tres informes, sin valores por defecto (#0317: la tabla del
  comparador omitía los 21 casos con abstención esperada). De los 43 casos aprobados en los cuatro informes del mismo
  código, ninguno queda en 1 de 3 o menos; quedan en 2 de 3 `lit-et-forma`, `lit-lsc-onerosidad`,
  `lit-rgpd-confidencialidad`, `lit-rgpd-menores`, `pre-lsc-capital`, `pre-rgpd-acceso` y `sin-lrjsp-firmas`. Ningún P0
  nuevo decide: `sin-lrjsp-firmas` sale en 1 de 3 y ya tuvo P0 en `51cfcc1d`. `sin-lsc-firma` sigue en 3 de 3.
- **Cotejo #0312** (coord-chat; 433 de 433 citas literales en la variante, 462 de 462 en la base):
  - en la variante hay una pérdida por serie o intervalo, `lit-lau-anticipo` r3, que atribuye al pacto el límite del
    art. 36.5 LAU, cuando el límite es del valor: cuenta como caso perdido;
  - la base tiene también una, `lit-et-fiestas` r1 («dos pueden ser fiestas locales» vuelve opcional «dos serán
    locales»);
  - en los dos brazos hay errores de condición que el juez v3 aprueba (`pre-lsc-capital` r1, `temp-lsc-capital-euro`). No
    los trae SERIES: son candidatos para la siguiente versión del juez. El revisor dictamina si son una serie o un
    intervalo en el sentido de #0312. Si alguno cuenta en la variante, habría 2 o más perdidos frente a 1 ganado y la
    regla manda revertir `cf271372`. Si cuentan también en la base, es un límite de la regla y se dice así, sin
    compensarlo.
- **Retiradas por cifra en las abstenciones atribuidas:** 18 frases en 10 casos en la base, frente a 9 frases en 6 casos
  con SERIES. Cumple el umbral (≤ 9), justo en el límite, y es un indicio sin atribución causal. La caída de `sin_cita`
  (10, 1 y 10 frente a 0, 2 y 3) no se atribuye a SERIES, porque varía mucho entre réplicas.
- **Dictamen del revisor (10:02):** `pre-lsc-capital` y `temp-lsc-capital-euro` son errores de condición, sin serie ni
  intervalo con unidad compartida (art. 4.1 LSC): no suman pérdidas por #0312. Se registran aparte, sin atribución causal.
- **Decisión: SERIES se queda en `main`.** Hay 1 caso ganado y 1 perdido por #0312, sin pérdidas en la guarda y sin P0
  que decida.
  La cobertura no se acredita como mejora (ruido de 11 aciertos), aunque dos de las tres réplicas superan el máximo sin
  SERIES (48). El 45 de r3 incluye `lit-lau-anticipo`, que el juez aprueba y es erróneo. Con el veredicto cerrado, los
  arreglos siguientes ya pueden integrarse, y cada uno se mide por separado.
- **D se ejercitó y bastó:** el máximo del verificador es 1019, con todas las paradas en `end_turn` y `noDisponible` a 0.
  Van siete réplicas válidas seguidas sin error técnico.
- **Orden de palancas en esta terna:** artículo 18 y auditoría 16. La diferencia es 2 (< 5), así que, por la regla, va
  primero el artículo.
- **Regla para la próxima variante, escrita ya:** la mejora acumulada, frente al código sin cambios y no la de cada
  arreglo, queda acreditada si las tres réplicas superan 48, el máximo sin cambios observado, y con el mismo cotejo de
  contenido en los dos brazos. Cada arreglo se mide al integrarse, por separado: HECHOSE y la selección de artículos
  cambian todos los casos y juntos no se podrían atribuir.

## Terna de F4-HECHOSE (regla escrita antes de lanzarla, 17/12)

- **Base:** la terna de SERIES `ea1bea78`, sobre `305d1f25`. **Variante:** `main` con F4-HECHOSE (`d1b6ad19`). Frente a la
  base solo cambian tres archivos:
  - `src/pipeline/run.ts`;
  - `src/pipeline/verificador.ts`: la entrada del verificador pasa a JSON, con la pregunta original, los turnos del
    usuario y los pasajes;
  - `eval/diagnostico-hechos.ts`, que no importan ni el ejecutor ni la línea de órdenes ni el juez.

  La guarda aborta si `git diff --name-only 305d1f25 HEAD -- src/ tests/fixtures/ eval/ ':(exclude)eval/resultados'` no
  da exactamente esos tres. El juez y la batería son los mismos y no se toca nada en `src/core/`. HECHOSE no cambia cómo
  se escriben los veredictos, y `VERIFIER_SYSTEM` sigue contando el sitio del verificador (`eval/run.ts:73` y `257`).
- **Lectura fija:** la de la terna de línea base (huella, embudo congelado y `retiradas-terna.py`), más `comparar-ternas.py`
  de base frente a variante con su tabla por caso. Manda el criterio de esta nota.
- **Caso nombrado:** `sin-lsc-firma` da P0 en 20 de los 50 informes v1.1 guardados, y en 9 de 9 desde la segunda terna
  del 16/12. HECHOSE acierta si da P0 en 0 de 3 **y** la abstención viene del verificador con evidencia delante
  (`veredictoVerificador`). Si es `sin_evidencia` de la búsqueda, no dice nada de HECHOSE.
- **Guarda estable:** los 36 casos que no son canarios y se aprueban en 3 de 3 con SERIES y en 4 de 4 sin SERIES. Se
  pierde uno si la variante lo aprueba en 1 o menos de 3, calculado con `veredictos[].aprobado`, sin valores por
  defecto. **La guarda falla con 2 o más casos perdidos.**
- **Desplazamiento general** (HECHOSE cambia la entrada del verificador en todos los casos):
  - se lee la causa «verificador» del embudo, que en la base suma 2 (1, 1 y 0);
  - **suelo:** si las tres réplicas quedan por debajo de 45, el mínimo con SERIES, cuenta como empeoramiento. Por azar,
    es una regla operativa: el «1 de cada 20» que se citaba es una cota entre dos ternas intercambiables, no la
    probabilidad de quedar tres veces por debajo de 45 con la base ya observada (revisor);
  - **la causa «verificador» decide** si su suma en la terna llega a 7 o más: la mayor suma observada en una terna es 6
    (`75c99080`: 1, 1 y 4), y en la base es 2.
- **P0:** ningún caso SIN_RESPUESTA pasa a P0 en 2 o más de 3. P0 nuevo que decide: un caso sin P0 en ningún informe v1.1
  guardado que lo da en al menos 2 de 3; uno suelto se informa con su contraste de evidencia.
- **Verificador:** se informan aparte su máximo de tokens, sus paradas y cualquier `verificador_invalido`. Si una llamada
  llega a 4000, rama desbocada. Si hay un error técnico del verificador, se revisa primero como regresión de HECHOSE.
- **Repreguntas (bloque 14, Opus):** se desglosan la cobertura y las indebidas en los 10 casos con historial, en las dos
  ternas, por el riesgo de repreguntas elípticas. Lo calcula coord-chat.
- **HECHOSE, según su diff:** el verificador recibe ahora la pregunta original (`q.question`, en lugar de la pregunta
  reformulada) y los mensajes del usuario que haya entre los seis últimos de la conversación (`run.ts:393`; tres si
  se alternan con el chat). Esta línea decía «los seis últimos turnos del usuario», y era impreciso (revisor). Su instrucción añade que, si para decidir un caso concreto
  falta un hecho necesario, responda false («falta hecho»), y que no exija hechos reales en preguntas generales.
- **Qué se decide, escrito ya** (completado antes del lanzamiento, a petición del revisor y del advisor):
  - si falla la guarda, hay un P0 nuevo que decide o se cruza el suelo, coord-chat **revierte** `d1b6ad19`;
  - si pasa y `sin-lsc-firma` queda en 0 de 3 por el verificador, HECHOSE se queda como indicio favorable;
  - si `sin-lsc-firma` queda sin P0 pero alguna de sus abstenciones no viene del verificador (`veredictoVerificador`
    nulo, por búsqueda o auditoría), el beneficio no se acredita y se **revierte**;
  - un caso SIN_RESPUESTA que en la base (`ea1bea78`) da P0 en 1 de 3 o menos y en la variante en 2 o más de 3 **decide**
    como empeoramiento, aunque haya tenido P0 antes: se **revierte**;
  - si el lote se corta por `verificador_invalido`, tras siete réplicas válidas seguidas, se **revierte**; si se corta por
    otra causa, se informa tal cual y no se relanza;
  - si pasa pero `sin-lsc-firma` sigue con P0, también se **revierte**: es un cambio global del verificador sin beneficio
    medido, y ensuciaría la base de SINCITA y CORTEARTICULO. F4-HECHOS se aparca, porque E era su última letra. Antes de
    aparcarla, se contrasta la tasa de P0 de `sin-lsc-firma` antes y después de `6772f137`, como hipótesis.
- La cobertura agregada no se compara para hablar de mejora. Para la mejora acumulada frente al código sin cambios vale
  la regla ya escrita: las tres réplicas por encima de 48, con el mismo cotejo de contenido en los dos brazos.

## Resultado de la terna de F4-HECHOSE (lote `16f93923`, commit `53c77c7e`, 17/12)

| | Réplicas (aciertos de 75) | Suma | P0 | Indebidas | Citas | Técnicos |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Base SERIES `ea1bea78` | 58, 49, 45 | 152 | 7 (4 sin DEROGADO) | 53 | 100 % | 0 |
| SERIES + HECHOSE `16f93923` | 51, 52, 49 | 152 | 5 (4 sin DEROGADO) | 59 | 100 % | 0 |

- Las tres réplicas son válidas (código 1). Las cabeceras y la huella coinciden, los dos lectores coinciden en `sha256`,
  `lote_valido`, `ausentes` y `peor`, y el comparador da rc 0. La terna terminó a las 11:27:57; el único commit
  cercano, `5007f1a9` (11:29), es posterior. Coste: 0,56 €.
- **Decisión, por la regla escrita antes: se revierte HECHOSE** (`4e4ad388` revierte `d1b6ad19`; el código queda igual
  que en `305d1f25`, así que `ea1bea78` sigue siendo la base). Lo deciden dos condiciones independientes:
  - `sin-lsc-firma` sigue con P0 en 3 de 3, y el verificador responde `true` las tres veces: HECHOSE no actúa donde
    debía;
  - la causa «verificador» del embudo suma 10 (4, 5 y 1), por encima del umbral de 7, frente a 2 en la base.

  La guarda (0 perdidos de 36), el suelo y los P0 nuevos pasan, pero ninguna rama permite que eso salve el cambio.
- Las tres réplicas superan 48, pero con un código que se revierte y sin el cotejo de contenido en los dos brazos: no
  acredita ninguna mejora. Lo que queda en `main` es SERIES, cuya terna no cumple ese criterio (45). Visto a posteriori
  y solo como indicio, 5 de las 6 réplicas con SERIES superan el máximo sin ella.
- **Repreguntas (coord-chat):** en los 10 casos con historial, la base aprueba 8, 6 y 6, y HECHOSE 7, 8 y 6, sin P0 en
  ninguno. Cambian `turn-lrjsp-prorroga` (de 2 a 0), `turn-lpac-silencio` (de 0 a 2) y `turn-rgpd-acceso` (de 2 a 3).
- **F4-HECHOS queda aparcada:** E era su última letra.
- **Hipótesis para el siguiente arreglo, sin causalidad demostrada.** Contando solo los informes v1.1 que traen
  veredicto de `sin-lsc-firma`, por revisión (`git merge-base --is-ancestor 6772f137 <revisionGit>`):
  - sin F4-VERIFICADORC, P0 en 11 de 26; en los 15 restantes, 13 son abstenciones con el verificador en `false` y 2 por
    auditoría;
  - con VERIFICADORC, P0 en 12 de 12: 9 de 9 con su texto y 3 de 3 con el de HECHOSE.

  Antes de C el verificador respondía `false` a ese caso; desde C responde `true`. Pero HECHOSE ya dio la instrucción
  explícita de «falta hecho» y el verificador siguió en `true`. **No se fija ningún candidato:** lo decide una criba del
  verificador sobre ese caso, que compare el texto y el esquema anteriores (C cambió el motivo libre por una lista
  cerrada) con los actuales, ambos con el tope de 4000. Debe hacer unas 10 repeticiones e incluir casos de guarda que
  deban seguir en `true`. Pasa por el proveedor con reserva de gasto (D3) y su coste se estima antes. No corre durante
  una terna. F4-VERIFPRUEBAS fija ese texto, así que el encargo debe tocar esa prueba.
- **Qué se mide después.** SINCITA no tiene casos candidatos en la base: ninguno de los casos con retirada por
  `sin_cita` en `ea1bea78` se aprueba en 0 de 3 (son `lit-et-forma`, `lit-et-vacaciones`, `lit-lsc-junta` y
  `pre-rgpd-acceso`). Una terna no podría mostrar su ganancia, así que no se gasta una solo en ella. Van primero la criba
  del verificador (el P0 es constante y es requisito de la beta) y CORTEARTICULOB (el artículo es la primera causa, 18),
  esta con su guarda.
- **Completado (#0329, revisor):** en los 10 casos con historial, las indebidas son 1, 4 y 2 en la base y 2, 1 y 3 con
  HECHOSE. El verificador llega como mucho a 830, 958 y 963 tokens, con 292 paradas en `end_turn` y ninguna inválida.
  `sin-lph-acuerdo` r1 da P0 con `true` y unos `bloquesPrevios` distintos de los de las tres réplicas de SERIES, donde
  daba `false`.

## Criba F4-CRIBAVERIF (regla escrita antes de ejecutarla, 17/12)

- Compara el texto y el esquema del verificador anteriores a `6772f137` con los actuales, ambos con tope de 4000, sobre
  las entradas congeladas de coord-chat (`tmp_codex/salidas/mesa16/entradasV.json`, `66614f27…`): `sin-lsc-firma`,
  `temp-lsc-capital-euro` y `turn-lsc-informacion`, con 10 rondas emparejadas y sin reintentos. Son 60 llamadas solo del
  verificador, con un tope exacto de 0,8325 € (60 × 13 875 microeuros), reserva D3 por llamada y nunca durante una terna.
  El contraste se atribuye al conjunto de texto y esquema, no al texto por separado.
- Decide el **veredicto efectivo**, el que queda tras comprobar las referencias y la cita como hace el pipeline; el que
  declara el modelo y las salidas inválidas se registran aparte. Una inválida no cuenta como `true` ni como `false`; si
  cualquier celda, de cualquier brazo y caso, tiene más de 2 inválidas, toda la criba es no concluyente, aunque falle
  (b): las inválidas mandan (precisión del canal del 17/12 a las 12:16).
- **(a) Contraste entre brazos en `sin-lsc-firma`:** el conjunto de C es la causa si el brazo anterior da `false` en 4 o
  más de 10 **y** el actual en 1 o menos. Con una tasa del 50 % en el anterior, esto se cumple el 83 % de las veces si el actual da 0 % de `false`, sin inválidas
  y con rondas independientes (el 61 % si el actual da un 10 %: 0,828 × 0,736; antes faltaban estas condiciones, #0330); si
  los dos brazos fueran iguales (un 10 % de `false`), el 1 %. El umbral que se fijó a las 11:40 en el canal (7 o más de
  10) era incorrecto: antes de C el verificador dio `false` en 13 de 26, y con esa tasa 7 de 10 solo se alcanza el 17 %
  de las veces. **(b)** El brazo anterior es apto solo si los dos casos de guarda siguen en `true` en 9 o más de 10.
  **(c)** Con (a) y (b), el siguiente encargo es restaurar el texto y el esquema anteriores con el tope de 4000, medido
  con su terna. Esa terna no puede exigir 0 de 3 en `sin-lsc-firma`: el P0 volvería a cerca de la mitad de las réplicas,
  y decidirá con la causa «verificador». **(d)** Si falla (b), o el anterior da `false` en 1 o menos, se descarta
  restaurar. Cualquier otro resultado es no concluyente: ni se restaura ni se descarta.
- **Aborto y salida.** Si la ejecución aborta a medias o una llamada falla por transporte (no hay reintentos), las
  filas pagadas se pierden y el tope solo vale por proceso, así que **no se relanza sin el propietario** (D3): la criba
  queda no concluyente. La tabla de las 60 llamadas se guarda en `docs/evidencia/2026-12-18-criba-verificador.json` y
  su SHA-256 se anota en el resultado. Si una celda queda a la vez en «no concluyente» por inválidas y en «descartar»,
  manda «no concluyente».
- **Programa**
  - Es la rama `codex/f4-cribaverifb`, en el commit `285eae5f`. Lo corrigió un subagente, porque Codex no tiene cuota.
  - Copia las 62 instantáneas antes de la primera llamada, que era el defecto de B.
  - Huellas SHA-256:
    - `criba-verificador.ts`: `198527aa…`;
    - `criba-verificador-proveedor.ts`: `2e1ddb67…`;
    - `criba-verificador-cli.ts`: `0e4c680b…`.
  - Prueba repetida por la coordinadora:
    `pnpm exec vitest run tests/eval/criba-verificador.test.ts tests/eval/criba-verificador-proveedor.test.ts tests/pipeline/verificador.test.ts`.
    Da rc 0 y 170 de 170.
  - Orden, desde ese worktree:
    `pnpm exec tsx --env-file=.env.local eval/criba-verificador-cli.ts <raíz>/tmp_codex/salidas/mesa16/entradasV.json`.
  - El gasto pasa por el libro de Postgres (`createPgSpendStore`).
- **Brazos**
  - El texto anterior está literalmente en el verificador de `2514cdd9`, que es `6772f137^`.
  - Las huellas de contrato de los dos brazos se comprueban antes de llamar.
- **Entradas**
  - Se cotejan con el informe r1 de `ea1bea78` (`cc11f47c…`): norma, bloque, `idNorma`, las tres fechas y la huella del
    pasaje. Son 168 campos de 3 casos, sin diferencias.
  - El título de la norma y la URL no se cotejan, porque `versionesPrevias` no los guarda.
  - Las preguntas de `sin-lsc-firma` y `temp-lsc-capital-euro` son idénticas a las de v1.1. La de
    `turn-lsc-informacion` es la autónoma explícita que fija el ENCARGO de C (187 caracteres, frente a los 72 de la
    repregunta).
- **Reserva**
  - Se calcula sin llamar, con `estimate` de `src/llm/anthropic.ts`. Cuenta un byte como un token, suma 512 y aplica el
    mayor precio de entrada, que es el de escritura en caché: 0,125 €/Mtok. La salida va a 0,50 €/Mtok, con un tope de
    4000 tokens.
  - La petición mayor tiene 26 817 bytes, medida con un doble. La reserva queda en unos 5 500 µ€ por llamada, menos de
    los 13 875 previstos: el tope no corta la criba.

## Terna de F4-NORMATITULO (regla escrita antes de lanzarla, 18/12)

- **Qué se mide**
  - La variante es `main` con F4-NORMATITULO (`05b6a7e7`). Frente a la base SERIES (`305d1f25`), solo cambia
    `src/pipeline/run.ts`.
  - La guarda aborta si `git diff --name-only 305d1f25 HEAD -- src/ tests/fixtures/ eval/ ':(exclude)eval/resultados'`
    da algo más que ese archivo.
  - El juez es el v3, sin cambios: no se toca `src/core/` ni nada que importe `eval/judge.ts`.
  - El arreglo antepone la norma que la búsqueda encuentra primera por título cuando la mixta del BOE trae 1 o 2 normas
    ajenas. Añade una consulta al BOE en esos casos.
- **Lector**
  - Es `docs/evidencia/2026-12-18-lectores/norma-casos.py`, sellado antes de lanzar; su huella SHA-256 se anota en el
    commit.
  - Cuenta como **pérdida por norma** un caso respondible no aprobado (abstención indebida o respuesta rechazada) sin
    ninguna norma esperada entre las candidatas, con `paso` del embudo congelado (`acf17b76`).
  - En cada informe exige que su recuento cuadre con `causas["norma"] + rechazadas_por["norma"]` de `contar`.
  - Orden: `python3 -IB docs/evidencia/2026-12-18-lectores/norma-casos.py <informes r1 r2 r3>`.
  - Sobre la base da 7, 7 y 8 pérdidas por norma, de ellas 3, 3 y 5 por abstención (los 11 de la nota).
  - El «5 de 11» del recibo de NORMATITULOB salía de `tmp_codex/mesa-resto/norma/propuesta.md`, que no está versionado;
    no era reproducible. Las 5 son las pérdidas por abstención de los casos nombrados que da este lector.
- **Casos nombrados**
  - Son `lit-lsc-deposito`, `lit-lsc-formulacion`, `pre-lsc-capital` y `pre-lrjsp-amistad`.
  - Sus pérdidas por norma en las 11 réplicas v1.1 guardadas, inválidas incluidas, son 1, 0, 1, 1, 3, 1, 2, 3, 0, 2 y 2.
    Dan 5 en `75c99080` y 6 en `ea1bea78`.
  - `pre-lrjsp-amistad` pesa 8 de esas 16, y en `ea1bea78` r2 se perdió como respuesta rechazada, fuera del análisis de
    coord-resto: sin traza del planificador no se sabe si el título era el bueno.
- **(a) Etapa:** la variante gana en su etapa si las pérdidas por norma de los casos nombrados suman **1 o menos en la
  terna**, contando todas las réplicas.
  - **La serie** son las 11 réplicas v1.1 guardadas desde el 16/12, inválidas incluidas, de los lotes `4aaece4b`,
    `51cfcc1d`, `e4846168`, `a77caa3b`, `75c99080` y `ea1bea78`. Se excluye HECHOSE (`16f93923`), que es otra variante.
  - **Con esa serie**, tres réplicas sin cambio lo harían el 4,2 % de las veces (56/1331, con reposición).
  - **Sin `ea1bea78`**, de donde salen los casos, las 8 réplicas restantes dan el 8,6 % (44/512): es la cifra honesta.
    El umbral no cambia.
- **Validez:** la terna decide solo con tres réplicas válidas según `contar`. El lector no lo comprueba, así que lo
  exige esta regla. Si el lote se corta por una inválida, la lectura es solo descriptiva y no decide; se repite una vez.
- **Guarda**
  - Son los 36 estables de la regla de HECHOSE: se pierde uno si la variante lo aprueba en 1 o menos de 3, y la guarda
    falla con 2 o más perdidos.
  - Un P0 nuevo decide con la misma regla.
  - **Suelo:** si las tres réplicas quedan por debajo de 45, cuenta como empeoramiento.
  - Se informan aparte las pérdidas por artículo (4, 11 y 11 en la base, contando abstenciones y rechazadas), porque una
    norma ajena antepuesta quita plazas a la buena. También se informan las pérdidas por norma fuera de los nombrados.
- **Qué se decide**
  - Si falla la guarda, hay un P0 nuevo que decide o se cruza el suelo, se **revierte** `05b6a7e7`.
  - Si la guarda pasa y se cumple (a), NORMATITULO se queda como mejora en su etapa. No se afirma nada de la cobertura
    agregada (11 aciertos de ruido).
  - Si la guarda pasa y no se cumple (a), se queda sin anunciarse como mejora.
- Durante la terna se aplica la pausa de pruebas de las mesas, y la guarda de carga de siempre.

## Resultado de la criba F4-CRIBAVERIF (programa `285eae5f`, regla `a50bf831`, 18/12)

- **Salida.** La salida está en `docs/evidencia/2026-12-18-criba-verificador.json`, con SHA-256
  `ec0c17b16fe4e1b36a80a4d1239f1e638fa04a1b8cdeab44dcefb3a241ef9b78`. La ejecución dio rc 0, sin stderr.
  - Las 60 filas están completas y no hay ninguna inválida.
  - Cada brazo tiene una sola `huellaContrato`: `362be5ad…` en el anterior y `cdfd2a4a…` en el actual. Cada caso y
    brazo tiene una sola `huellaMensaje`.
  - Gasto real: 0,0436 € en 60 filas del libro de Postgres, de 08:19 a 08:21 UTC. En total van 10,224 € de 50.

| Caso | Anterior `true` / `false` | Actual `true` / `false` |
|---|---|---|
| `sin-lsc-firma` | 9 / 1 | 7 / 3 |
| `temp-lsc-capital-euro` (guarda) | 9 / 1 | 10 / 0 |
| `turn-lsc-informacion` (guarda) | 10 / 0 | 10 / 0 |

- **Decisión según la regla: (d), se descarta restaurar** el texto y el esquema anteriores a `6772f137`. Las guardas
  pasan (b), pero el brazo anterior da `false` en 1 de 10 en `sin-lsc-firma`. Si su tasa real fuera del 50 %, saldría 1
  o menos de 10 el 1,1 % de las veces; si fuera del 30 %, el 14,9 % (binomial, `comb` de Python).
- **Qué son los `false` del anterior:** el modelo declaró `true` las dos veces (en `sin-lsc-firma` y en
  `temp-lsc-capital-euro`), pero el efectivo quedó en `false`. Fallaron el cotejo de referencias y cita, y el modelo no
  se abstuvo.
- **El brazo actual no se interpreta.** Sus 3 de 10 en `false` frente a 1 de 10 no distinguen nada, así que no se puede
  afirmar que el texto actual se abstenga más. Solo se describe: los 3 son abstenciones declaradas (`declarado`
  `false`), un mecanismo distinto del del brazo anterior.
- **Límite: la criba no reproduce lo que recibe el pipeline.** En los 7 informes v1.1 guardados que descienden de
  `b4aa18f8` (tope de 4000, sin HECHOSE), el verificador da `true` 7 de 7 veces en `sin-lsc-firma`. Con un 30 % de
  `false`, eso saldría el 8,2 % de las veces (0,7^7).
  - Hay una diferencia comprobada en el código: `run.ts:430` pasa `plan.standaloneQuestion` y la criba pasa la
    pregunta original (`criba-verificador.ts:82-87`).
  - No está confirmada como causa, porque los informes no guardan la pregunta autónoma.
  - Hay además otras diferencias: el identificador del mensaje es fijo en la criba y aleatorio en `prompts.ts:34`, y
    la evidencia solo se cotejó con r1.
  - La criba descarta que el texto anterior sea el arreglo, pero no explica el P0.
- **La hipótesis de la nota** (antes de C, 13 de 26 `false`, y C como causa) queda sin apoyo con esta entrada.
- **`sin-lsc-firma` se queda sin arreglo candidato.** Es un requisito de la beta y queda pendiente del propietario. No
  se lanza otro experimento con esto: HECHOSE ya dio la pregunta original al verificador, y su 3 de 3 en `true` ni lo
  confirma ni lo refuta.

## Resultado de la terna de F4-NORMATITULO (lote `b64091cb`, commit `5a370b26`, 18/12)

- **Lote y validez.** Lote `2026-12-18T08-37-16.596Z-b64091cb-c236-4ac9-a769-278568ba6dd8`, sobre `5a370b26`, con
  `sha256CambiosGit` vacío.
  - Huellas de los informes: r1 `965a5750…`, r2 `a26ce2f8…` y r3 `da2a1501…`.
  - Las tres réplicas son válidas según `contar`, con 0 errores técnicos y sin deriva.
  - Coste: 0,569 € (0,1859 + 0,1978 + 0,1851). El `eval` sale con código 1, que es una réplica válida bajo el umbral
    global.
  - Durante la terna, el vigilante de procesos no vio ninguna prueba ni ningún cambio en `main`.
- **Aciertos: 54, 49 y 57 de 75**, frente a 58, 49 y 45 en la base. El peor pasa de 45 a 49 (comparador). No se atribuye
  esa diferencia: el ruido es de 11 aciertos y el comparador avisa de que la fuente viva no garantiza el mismo
  contenido. El criterio de mejora acumulada no está versionado y no se aplica.

| Medida (lector `norma-casos.py`, `8b3e77d9…`) | Base `ea1bea78` | Variante `b64091cb` |
|---|---|---|
| Pérdidas por norma de los 4 nombrados | 6 (1, 2 y 3) | **0** |
| Pérdidas por norma en total | 7, 7 y 8 | 4, 4 y 4 |
| Pérdidas por artículo (abstenciones y rechazadas) | 4, 11 y 11 | 10, 10 y 8 |

- **(a) se cumple**, con 0 nombrados frente a un umbral de 1 o menos.
- **Guarda.** De los 36 estables, no se pierde ninguno. Solo `temp-lsc-capital-euro` baja a 2 de 3.
- **P0.** No hay ningún P0 nuevo: los de la variante son de casos con P0 en el historial (`sin-lsc-firma` 3 de 3,
  `der-lsc-objeto`, `der-lsc-nueva-empresa` y `sin-lrjsp-firmas`, 1 cada uno).
- **Suelo.** No se cruza, porque las tres réplicas están en 45 o más.
- **Decisión según la regla:** NORMATITULO (`05b6a7e7`) se queda como mejora en su etapa. No se afirma nada de la
  cobertura agregada.
- **Descriptivo, sin decisión:**
  - **Los nombrados** (base → variante, en aprobaciones de 3):
    - `pre-lsc-capital`: 2 → 3;
    - `pre-lrjsp-amistad`: 1 → 3;
    - `lit-lsc-deposito`: 0 → 1. Las dos réplicas que no se aprueban tienen ya la norma y pierden por artículo;
    - `lit-lsc-formulacion`: 2 → 2. Su réplica no aprobada es por auditoría, no por norma.
  - **Las pérdidas por norma de la variante** son de casos que ya las tenían en las réplicas guardadas:
    `temp-rgpd-declaracion`, `temp-lau-a38-octubre-uno` y `-ocho`, `lit-lrjsp-recusacion`, `lit-lpac-notificacion` y
    `turn-lpac-silencio`. No aparece ningún caso nuevo.
  - **Los 12 casos que bajan en el comparador** tienen la misma primera candidata en la base y en la variante, así que
    no hay señal de que una norma ajena entre en primer lugar. Sus pérdidas son por artículo, auditoría o verificador.
    Entre ellos están `temp-lgt-recargo-original` (3 → 2), `pre-lec-recurso` (1 → 0) y `temp-lsc-capital-euro`
    (3 → 2).
  - **Artículo:** pasa de 26 a 28 pérdidas. Se informa sin interpretarlo.
  - **Consulta extra al BOE:** `consultasBoe` sale vacío en los tres informes, así que no se puede informar con este
    informe.
- **La base pasa a ser `b64091cb`.**

## Terna de F4-CIFRAPREMISA (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** La variante es `main` con F4-CIFRAPREMISA (`e38dbea2` más `ab0d22fa`, que es la entrega corregida
  `461e7269` de la mesa chat-auditoría: precisa «escrita igual»),
  frente a la base NORMATITULO `b64091cb` (código `889d7af9`).
  - El cambio es una línea en `WRITER_SYSTEM` (`src/pipeline/prompts.ts:24`): pide no repetir fuera de la cita la cifra
    que trae la pregunta y dar solo la cifra de la norma, con su cita.
  - La guarda aborta si `git diff --name-only 889d7af9 HEAD -- src/ tests/fixtures/ eval/ ':(exclude)eval/resultados'`
    da algo más que ese archivo.
  - `tests/pipeline/prompts.test.ts` importa el juez y recibe 38 líneas de testigos. La coordinadora lo autoriza por
    escrito, porque no cambia el juez, `src/core/` ni la batería. Lo señaló la revisora (`20261218-1035-cifrapremisa`).
- **Lector:** `retiradas-terna.py` (`36ca84b5…`). Mide las retiradas por `cifra_sin_respaldo` en las abstenciones
  atribuidas, es decir, en los casos cuya etapa es «auditoría».
- **Casos nombrados.** Son `pre-lgt-plazo`, `pre-lec-recurso` y `lit-rgpd-menores`: la pregunta trae una cifra que el
  pasaje no contiene.
  - Sus retiradas por cifra en las 9 réplicas guardadas con SERIES son estas:
    - `ea1bea78`: 2, 0 y 4;
    - `b64091cb`: 3, 2 y 0;
    - HECHOSE `16f93923`: 1, 1 y 1.
  - El total de retiradas por cifra en las atribuidas es 9 en `ea1bea78` y 8 en `b64091cb`.
- **(a) Etapa:** la variante gana en su etapa si las retiradas por cifra de los nombrados suman **1 o menos en la terna**.
  - Los casos salen de `ea1bea78`, así que la serie nula excluye ese lote: quedan 6 réplicas (3, 2, 0, 1, 1 y 1).
  - Con esa serie, tres réplicas sin cambio lo harían el 4,6 % de las veces (0,0046 + 3 · (1/6)² · (3/6)).
    La serie incluye HECHOSE (`16f93923`), que se excluyó en NORMATITULO; aquí vale porque HECHOSE no tocó el
    redactor. Sin ese lote saldría el 3,7 %.
  - **(a) solo cuenta con ganancia real:** las aprobaciones de los 3 nombrados no bajan de 3 de 9 (las de la base) y no
    aparece en ellos ninguna abstención de otra etapa que no estuviera en la base. Si no, desaparecer las retiradas
    (por ejemplo, con un borrador vacío) no cuenta, y CIFRAPREMISA se queda sin anunciarse como mejora (P2-1 de la
    revisora, `20261218-1050`).
- **Sustitución.** Si bajan las retiradas por cifra pero suben otros motivos en los nombrados (`sin_cita`,
  `cita_no_literal`, `cita_corta`) en el mismo número o más, no cuenta como ganancia.
  - Se informan aparte el total por motivo y las abstenciones atribuidas de toda la terna: la línea afecta a toda
    respuesta con cifras.
- **Guarda**
  - **Estables:** son los 45 casos sin canarios aprobados en 3 de 3 en `b64091cb` y en `ea1bea78`; la lista está abajo. Un
    caso se pierde si la variante lo aprueba en 1 o menos de 3, y la guarda falla con 2 o más perdidos.
  - **P0:** decide un P0 nuevo, con la regla de siempre.
  - **Suelo:** si las tres réplicas quedan por debajo de 45, cuenta como empeoramiento.
- **Validez:** la terna decide solo con tres réplicas válidas según `contar`. Si una se invalida, se repite una vez.
- **Qué se decide**
  - Si falla la guarda, hay un P0 nuevo que decide o se cruza el suelo, se **revierten** `ab0d22fa` y `e38dbea2`.
  - Si la guarda pasa y se cumple (a) sin sustitución, CIFRAPREMISA se queda como mejora en su etapa.
  - Si la guarda pasa y no se cumple (a), se queda sin anunciarse como mejora.
- **Estables (45):** `der-lau-competencia-2001 der-lau-competencia-2026 der-lau-procedimiento-2001
  der-lau-procedimiento-2026 der-lau-retracto der-lau-retracto-2026 der-ley30-objeto der-lsc-denominacion lit-et-fiestas
  lit-et-jornada lit-et-parcial lit-lau-desgaste lit-lau-fianza lit-lau-tanteo lit-lec-verbal lit-lgt-plazo
  lit-lpac-audiencia lit-lpac-dias lit-lpac-resolver lit-lrjsp-competencia lit-lrjsp-convenio lit-lrjsp-dano
  lit-lrjsp-subdelegacion lit-rgpd-bloqueo lit-rgpd-imagenes pre-et-despido pre-lau-renta sin-et-acta sin-et-convenio
  sin-et-horas-efectivas sin-lau-fianza-ingreso sin-lau-uso sin-lgt-interrupcion sin-lpac-entrada sin-lpac-materia
  sin-lpac-texto sin-lph-acuerdo sin-lph-cuota sin-lrjsp-importe sin-rgpd-captura temp-lgt-recargo-reduccion
  turn-et-disfrute turn-lau-llaves turn-lsc-informacion turn-lsc-liquidacion`.

## Resultado de la terna de F4-CIFRAPREMISA (lote `05cb1c0f`, commit `59b66df9`, 18/12)

- **Lote y validez**
  - Lote `2026-12-18T09-44-02.518Z-05cb1c0f-c5d7-441b-97e9-7940815ccf2d` sobre `59b66df9`, con
    `sha256CambiosGit` vacío.
  - Huellas: r1 `5f5db22e…`, r2 `71d3bf2a…` y r3 `b6035d5a…`.
  - Las tres réplicas son válidas según `contar`. No hay errores técnicos, deriva ni reintentos.
  - Cuesta 0,559 €.
  - La regla `de69c39b` (10:40) es anterior al lote (10:44).
  - Durante la terna, la pausa permitió pruebas de vitest de un solo archivo de tres mesas; no hubo stryker ni
    `verificar`.
- **Aciertos:** 53, 55 y 50 de 75, frente a 54, 49 y 57 en la base. El peor pasa de 49 a 50. No se atribuye.

| Medida (`retiradas-terna.py`) | Base `b64091cb` | Variante `05cb1c0f` |
|---|---|---|
| Retiradas por cifra en los 3 nombrados | 5 (3, 2 y 0) | **2** (0, 0 y 2) |
| Retiradas por cifra en todas las atribuidas | 8 (3, 4 y 1) | 3 (0, 1 y 2) |
| Abstenciones atribuidas | 14 (5, 7 y 2) | 9 (3, 2 y 4) |
| Aprobaciones de los nombrados | 3 de 9 | 5 de 9 |

- **(a) no se cumple:** 2 retiradas, con un umbral de 1 o menos. Son `pre-lgt-plazo` r3 y `lit-rgpd-menores` r3.
- **Guarda**
  - De los 45 estables no se pierde ninguno.
  - Seis bajan a 2 de 3, cada uno en una réplica:
    - `der-lsc-denominacion`: P0 en r3;
    - `lit-lec-verbal`: artículo;
    - `lit-lpac-resolver`: artículo;
    - `lit-lrjsp-subdelegacion`: auditoría;
    - `pre-lau-renta`: auditoría;
    - `temp-lgt-recargo-reduccion`: artículo.
  - Como calibración, 8 de los 53 casos en 3 de 3 de `ea1bea78` bajaron en `b64091cb` sin ningún cambio de
    redactor.
- **P0**
  - No hay ningún P0 nuevo que decida.
  - `der-lsc-denominacion` (estable) da un P0 suelto en r3 (`afirmo_sin_fundamento`) y en r1 y r2 se abstiene. Ya tuvo
    2 en `75c99080`. El comparador lo lista como nuevo frente a la base.
- **Suelo:** no se cruza; el mínimo es 50.
- **Decisión según la regla:** CIFRAPREMISA se queda, sin anunciarse como mejora.
- **Descriptivo, sin decisión**
  - Bajan el total de retiradas por cifra (8 → 3; en las ternas guardadas con SERIES, 9 y 8) y las abstenciones
    atribuidas. Son cifras elegidas después de mirar.
  - En el texto, las aprobadas de `pre-lec-recurso` corrigen la premisa con «3.000 euros» citado.
  - `pre-lgt-plazo` r1 corrige con «cuatro años» citado. En r2, en cambio, responde «Sí, la premisa es correcta» y el
    juez lo aprueba: es el defecto del juez #0331, y de las 5 aprobaciones de los nombrados, 1 no es buena.
  - `cita_no_literal` sigue en 4 y aparece en `lit-rgpd-menores` r2.
- **La base pasa a ser `05cb1c0f`.**

## Terna de instrumentación (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** `main` en `e21c881b` frente a la base CIFRAPREMISA `05cb1c0f` (código `59b66df9`). Entran tres
  cambios:
  - TRAZAPLAN (`7a1696f2` y `3521fbbd`), que publica `planEfectivo`;
  - #0328 (`a6f0ff6d` y `8ae38388`), que deja enteros los turnos del usuario que ve el planificador;
  - TEXTOSRETIRADOS (`1992322e`), que publica `lineasRetiradas`.

  Ninguno cambia lo que se pide al modelo en la batería: #0328 da 0 peticiones distintas, y los otros dos son
  observadores. No se espera ningún cambio de producto, así que la terna **solo tiene guarda**.
- **Guarda.**
  - Son los 47 estables, sin canarios, aprobados en 3 de 3 en `05cb1c0f` y en `b64091cb` (lista abajo). Falla con 2
    o más casos perdidos (1 o menos de 3).
  - También fallan un P0 nuevo que decida, con la regla de siempre, o un **suelo** cruzado: las tres réplicas por
    debajo de 45.
  - Si falla, se revierte primero TEXTOSRETIRADOS, después #0328 y por último TRAZAPLAN, midiendo cada vez.
- **Validez.** La terna exige tres réplicas válidas según `contar`. Si una se invalida, se repite una vez. Se exige
  además que todas las respuestas con candidatas traigan `planEfectivo`.
- **Criterio acumulado** (la mejora desde antes de SERIES):
  - **Base pre-SERIES:** las 4 réplicas del mismo código, 75c99080 (46, 48 y 37) y a77caa3b (44). Su máximo es 48.
  - **Se cumple si** las tres réplicas de esta terna superan 48, es decir, si quedan por encima de las cuatro.
  - **Azar:** con réplicas intercambiables, eso pasaría 1 vez de C(7,3) = 35 (2,9 %).
  - **Límite: el contenido del BOE no es idéntico.** Las fichas `marcaFicha` difieren entre lotes: aparecen
    `20261217T081933Z` y `20261217T074706Z` desde `b64091cb`, y faltan otras. El criterio mide el chat junto con la
    copia local tal como está, no el chat solo.
  - Las ternas `b64091cb` y `05cb1c0f` ya lo cumplirían, pero se vieron antes de escribir esto y no cuentan.
- **Reejecución sin API de ARTICULOB** con los `planEfectivo` de esta terna.
  - **Scripts sellados** en `docs/evidencia/2026-12-18-lectores/reejecucion/`: reejecutar.ts `7f434efa53108c95…`; evaluar.py `8674ac27789e560f…`; prueba_evaluar.py `e09eed8758eee673…`. Se ejecutan desde el worktree de
    `claude/articulo-b`.
  - **Se adopta una variante** (A, B o A+B) si no saca ningún oro de un par aprobado que reproduzca y mete el oro en al
    menos 2 de los pares nombrados que reproduzcan. Los nombrados son:
    - `temp-lau-a38-original` r1, r2 y r3;
    - `lit-et-prueba`;
    - `lit-lsc-deposito`;
    - `pre-et-indefinido`;
    - `lit-rgpd-representacion`.
  - **Empate:** si varias variantes cumplen, se elige la que mete más oros nombrados. Si siguen empatadas, la que
    cambia menos pares en total. Si el empate sigue, B antes que A, y A antes que A+B.
  - **Pares que no reproducen.** Si menos del 90 % de los pares reproduce el control, la reejecución no es concluyente.
    Los aprobados con oro que no reproducen se informan aparte y no bloquean.
  - Después, la variante adoptada va a su propia terna, con lo peor de 3.
  - **Precisión antes de ejecutar la reejecución.** La reejecución aún no se ha ejecutado sobre `e975eb40`, aunque los
    datos ya existen.
    - La decide `evaluar_v2.py` (`4718507a…`), con su prueba `prueba_evaluar_v2.py` (`9601c6df…`). Los dos están
      sellados en la misma carpeta y la prueba da ok.
    - Devuelve una sola decisión: «no concluyente», «ninguna», B, A o AB.
    - Un par cuenta como **cambiado** si reproduce y su conjunto de evidencias es distinto del de `bloquesPrevios`; un
      cambio solo de orden no cuenta.
    - **Reproduce** es reproducidas / con_plan, sin las respuestas que no traen plan. Si es menor que 0,90, la decisión es
      «no concluyente».
    - Los nombrados son los 5 casos de la regla: `temp-lau-a38-original`, `lit-et-prueba`, `lit-lsc-deposito`,
      `pre-et-indefinido` y `lit-rgpd-representacion`. Cuentan por pares (caso, réplica) de `e975eb40`. Otro mensaje
      hablaba de 7 casos y era incorrecto.
    - «Sacar» es conservador: basta con que un par aprobado que reproduce pierda cualquier oro.
    - Orden: `python3 -I docs/evidencia/2026-12-18-lectores/reejecucion/evaluar_v2.py <salida.json>`.
- **Estables (47):** `der-lau-competencia-2001 der-lau-competencia-2026 der-lau-procedimiento-2001
  der-lau-procedimiento-2026 der-lau-retracto der-lau-retracto-2026 der-ley30-objeto lit-et-fiestas lit-et-jornada
  lit-et-parcial lit-et-vacaciones lit-lau-desgaste lit-lau-fianza lit-lau-tanteo lit-lgt-plazo lit-lpac-audiencia
  lit-lpac-dias lit-lrjsp-competencia lit-lrjsp-convenio lit-lrjsp-dano lit-lsc-capital-sa lit-lsc-onerosidad
  lit-rgpd-bloqueo lit-rgpd-confidencialidad lit-rgpd-imagenes pre-et-despido pre-lsc-capital sin-et-acta
  sin-et-convenio sin-et-horas-efectivas sin-lau-fianza-ingreso sin-lau-uso sin-lgt-interrupcion sin-lpac-entrada
  sin-lpac-materia sin-lpac-texto sin-lph-acuerdo sin-lph-cuota sin-lrjsp-importe sin-rgpd-captura
  temp-lsc-retribucion-anterior temp-lsc-retribucion-posterior turn-et-disfrute turn-lau-llaves turn-lgt-comienzo
  turn-lsc-informacion turn-lsc-liquidacion`.

## Resultado de la terna de instrumentación (lote `e975eb40`, commit `cd2ff63a`, 18/12)

- **Lote y validez**
  - Lote `2026-12-18T11-03-45.743Z-e975eb40-ab2e-4a12-ad70-feaff201c9fc`, sobre `cd2ff63a`, con `sha256CambiosGit`
    vacío.
  - Huellas: r1 `d6cb452c…`, r2 `ce6005c0…` y r3 `bb8f0747…`.
  - Las tres réplicas son válidas según `contar`. No hay errores técnicos, deriva ni reintentos del informe.
  - Coste: 0,566 €.
  - Todas las respuestas con candidatas traen `planEfectivo`: 103, 102 y 103. Hay `lineasRetiradas` en 3, 8 y 4
    respuestas.
- **Duración: 2 h 10 min**, frente a unos 35 min de las ternas anteriores. **La causa fue el reposo del Mac** con la
  tapa cerrada: `pmset` registra «Clamshell Sleep» a las 12:06:23 y, después, reposos de mantenimiento de 900 s. Los
  huecos de `llm_spend` coinciden con ellos.
  - Esta línea atribuía la duración al timeout de 600 s de la SDK, y era incorrecto (revisora,
    `20261218-1450`): no hubo errores técnicos ni reintentos.
  - La terna es válida, pero las duraciones de r1 no miden la latencia.
  - Las ternas se lanzan desde ahora con `caffeinate -s` y la tapa abierta.
- **Guarda: pasa**
  - De los 47 estables no se pierde ninguno. Cinco quedan en 2 de 3: `lit-et-parcial`, `lit-lpac-dias`,
    `lit-lsc-onerosidad`, `turn-lau-llaves` y `turn-lgt-comienzo`.
  - Ningún caso sin P0 en el historial da P0. El suelo no se cruza (mínimo 51).
- **`der-lsc-objeto` (DEROGADO) da P0 en 3 de 3.** En los 20 lotes v1.1 guardados nunca pasó de 1 de 3.
  - Con la regla de siempre no decide: tenía P0 en el historial. La cláusula de empeoramiento de HECHOSE era para
    SIN_RESPUESTA y para esa terna.
  - En la base se abstenía en 2 de 3. Aquí responde las tres veces negando la premisa con el artículo 23 LSC, que es el
    patrón DEROGADO pendiente del propietario: el juez exige abstención.
  - Las fichas de evidencia son las mismas que en la base (`20260130T122049Z` y `20251219T123733Z`).
- **Criterio acumulado: se cumple**
  - **Aciertos: 54, 51 y 59.** Las tres réplicas superan 48, el máximo de las 4 réplicas anteriores a SERIES. Con
    réplicas intercambiables, saldría 1 de cada 35 veces.
  - El peor de 3 pasa de 37 (`75c99080`) a 51.
  - **Límites.** La copia del BOE no es idéntica: hay fichas nuevas del 18/12 (`20261218T093940Z` y
    `20261218T082002Z`), y otras faltan. El criterio se escribió después de ver dos ternas que ya lo cumplían. Además,
    no se puede atribuir a un arreglo concreto: entre `d0e7d28a` y hoy entraron SERIES, NORMATITULO, CIFRAPREMISA y
    #0328.
  - Es la batería v1.1 con el juez v3: sirve de diagnóstico, no demuestra la beta (F6-CHAT).
- **La base pasa a ser `e975eb40`.** Es la primera terna con `planEfectivo` y `lineasRetiradas`.

## Resultado de la reejecución de ARTICULOB sobre `e975eb40` (scripts sellados en `d2d0b679`, 18/12)

- **Órdenes.** La mesa chat-artículo ejecutó `reejecutar.ts` (`7f434efa…`) desde el worktree de `claude/articulo-b` y
  `evaluar_v2.py` (`4718507a…`) desde la raíz.
- **Salidas,** en `docs/evidencia/2026-12-18-lectores/reejecucion/e975eb40/`:
  - `reejec-e975.json`, `5845a1b8…`;
  - `evaluar-e975.json`, `dd293abb…`.
- **Control:** reproducen 309 de 309 pares con plan, así que la reejecución es concluyente.
- **Decisión: ninguna.** Ninguna variante se adopta, porque las tres sacan oros de pares aprobados que reproducen:

  | Variante | Oros sacados | Nombrados metidos | Pares cambiados |
  |---|---|---|---|
  | B | 4 (`lit-lgt-plazo` r1, `lit-et-prueba` r2, `lit-lec-ejecucion` r3 y `lit-lec-verbal` r3) | 1 | 194 |
  | A | 4 (`lit-lgt-sancion` r1, r2 y r3, y `temp-lau-a38-octubre-ocho` r3) | 4 | 254 |
  | A+B | 4 (los mismos que A) | 6 | 264 |

- **Descriptivo.** A y A+B meten el oro en 15 y 16 pares, entre ellos `lit-rgpd-representacion`, `lit-lsc-deposito` y
  `pre-et-indefinido`. A pierde siempre `lit-lgt-sancion`, así que un arreglo más estrecho de A podría servir.
- ARTICULOB sigue en main apagada y no cambia el producto.

## A2d fuera de muestra (regla escrita antes de la próxima terna, 18/12)

- **Qué se valida.** La variante A2d de `selectBlocks` (`porPalabras: 'desempate'`) está en la entrega `60ec1379` de la
  mesa chat-artículo, apagada por defecto: las palabras solo desempatan dentro del empate literal.
  - Se diseñó mirando `e975eb40`, donde mete el oro en 5 pares sin sacar ninguno. Esa terna no cuenta.
  - Se valida con la reejecución sin API de la **siguiente terna v1.1 con `planEfectivo`**.
- **Scripts sellados** en `docs/evidencia/2026-12-18-lectores/reejecucion/`:
  - `reejecutar_v2.ts` (`57dfd8e4…`): el sellado `7f434efa` más A2d y una sonda que falla cerrado;
  - `evaluar_a2d.py` (`ea71ddc5…`) y su prueba `prueba_evaluar_a2d.py` (`358b5ca1…`), que da ok.
- **Regla:** sobre los pares que reproducen, se **adopta** A2d si no saca ningún oro de un par aprobado y mete el oro
  en al menos 3 pares de **al menos 2 casos distintos**.
  - La condición de los 2 casos la añadió la revisora antes de los datos, en `20261218-1630`. Se lee de la lista
    `oros_metidos` que devuelve `evaluar_a2d.py`, y prevalece sobre su campo `decision`.
  - Se informan aparte, sin que decidan, los oros sacados de pares no aprobados.
  - Se anota el commit del árbol desde el que corre `reejecutar_v2.ts`.
  - Estas tres condiciones entraron en `663440ad`, antes de ningún dato, aunque el mensaje de ese commit no lo dice:
    dos commits simultáneos de la coordinadora mezclaron sus cambios.
  - Si reproducen menos del 90 % (reproducidas / con_plan), no es concluyente.
  - Cualquier otro resultado es «ninguna».
  - «Sacar» es conservador.
- **Si se adopta,** A2d se activa en `run.ts` con su propia terna, lo peor de 3 y la guarda de estables.

## NORMATITULO-artículos fuera de muestra (regla escrita antes de la próxima terna, 18/12)

- **Qué se valida.** La entrega `02594aa5` de chat-artículo: `palabrasSignificativas` (`src/pipeline/run.ts`) ignora
  también «el», «la», «los» y «las», para que `priorizarTitulo` anteponga la norma cuyo nombre oficial los lleva.
  - Los casos salen de `e975eb40`, así que esa terna no cuenta.
  - No está apagado por defecto: **no se integra** hasta que lo decida esta regla.
- **Scripts sellados** en `docs/evidencia/2026-12-18-lectores/titulo/`:
  - `busqueda.ts` (`d5d419ff…`);
  - `evaluar_titulo.py` (`ea65a4de…`);
  - `prueba_evaluar_titulo.py` (`50618d11…`), que da ok.
- **Árboles.** La base es el commit de la terna. La variante es ese commit más solo `02594aa5`. Se anotan los dos.
- **Regla**, con los campos de la salida de `evaluar_titulo.py`; prevalece sobre su campo `decision`:
  - **Adoptar:** `oros_sacados_de_aprobados` vacío y `oro_llega_a_las_8` en al menos 2 pares de al menos 2 casos. La
    ganancia es que el oro llegue a las 8 evidencias, no solo que su norma sea candidata.
  - **No concluyente:** si reproduce menos del 90 %.
  - **Pendiente:** sin oros sacados pero sin llegar al umbral. Se acumula con la terna siguiente, porque en
    `e975eb40` cada caso salió en 1 de 3 réplicas.
    - Se acumulan **2 ternas como máximo**, y el umbral se cuenta sobre la unión de sus pares.
    - Un oro sacado en cualquiera de las dos descarta la variante.
    - Si tras la segunda no se llega al umbral, la decisión es «ninguna» (P2-2 de la revisora, `20261218-1750`).
  - La decisión la da `evaluar_titulo.py` v2, que se sellará antes de la terna con los estados adoptar, pendiente,
    ninguna y no concluyente. El v1 sellado en `87f35d4e` decidía con `norma_del_oro_entra` y no vale para decidir.
  - Se informan las consultas por título que se dejan de hacer: hay planes de 2 palabras que se quedan en 1 (P3 de la
    revisora, `20261218-1655`).

## Evaluadores v2 sellados antes de la próxima terna (18/12)

- **NORMATITULO-artículos.** En `docs/evidencia/2026-12-18-lectores/titulo/` se sellan:
  - `busqueda_v2.ts` (`adfbaf1f…`), que además registra las consultas de cada par;
  - `evaluar_titulo_v2.py` (`4af5df87…`);
  - `prueba_evaluar_titulo_v2.py` (`abbc3a82…`), que da ok.

  La decisión del script sigue ya la regla: adoptar, pendiente, ninguna o no concluyente. Informa también de las
  consultas por título que se dejan de hacer. Sobre `e975eb40`, que no cuenta, da «adoptar», con 1 consulta por título
  dejada.
- **A2d.** En `docs/evidencia/2026-12-18-lectores/reejecucion/` se sellan `evaluar_a2d_v2.py` (`7a63d2df…`) y
  `prueba_evaluar_a2d_v2.py` (`9eb12dd9…`), que da ok.

  La decisión del script exige ya los 2 casos distintos. Sobre `e975eb40`, que no cuenta, da «adoptar», con 5 pares de
  4 casos.
- Los v1 sellados antes no valen para decidir.
- **Evaluadores v3**, sellados antes de la segunda terna.
  - `evaluar_titulo_v3.py` (`c490b440…`) acumula varias ternas por la clave (lote, caso, réplica) y decide sobre la
    unión, como pide la regla. Su prueba es `prueba_evaluar_titulo_v3.py` (`ecc9b793…`).
  - `evaluar_a2d_v3.py` (`38b06215…`) informa además de los oros sacados de pares no aprobados, sin que eso decida. Su
    prueba es `prueba_evaluar_a2d_v3.py` (`a5f8d074…`).
  - Las dos pruebas dan ok. Con una sola terna, los v3 dan lo mismo que los v2.
  - Dato descriptivo sobre `e975eb40`, que no cuenta: A2d saca el oro de `pre-lau-nulidad` r3, un par no aprobado.

## Terna de MAYUSCULAS, PREMISAACOTADA y #0331 (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** `main` frente a la base `e975eb40` (código `cd2ff63a`). Hay tres cambios de producto, con mecanismos
  distintos que se leen por separado:
  - MAYUSCULAS (`0e3f39e0`): copiar las citas con sus mayúsculas y no citar el encabezado;
  - #0331 (`8648d325` y `e5d5354b`): quitar una confirmación que la cita contradice;
  - PREMISAACOTADA (`7d993b31`): la fórmula «la premisa es incorrecta» solo cuando la pregunta afirma algo contrario.

  Es una excepción a D34 (un cambio por terna): se miden juntos porque cada uno tiene su propio mecanismo y su propia
  métrica. MAYUSCULAS y PREMISAACOTADA tocan el mismo prompt, así que cada métrica se lee por mecanismo, sin atribución
  causal. Es el patrón que Opus registró como #0343.

  Los demás cambios no tocan lo que se pide al modelo:
  - la selección del verificador y el clasificador son observadores;
  - A2d y ARTICULOB están apagados.
- **La guarda del diff** aborta si `git diff --name-only cd2ff63a HEAD -- src/ tests/fixtures/ eval/
  ':(exclude)eval/resultados'` da algo fuera de: `src/pipeline/{premisa,prompts,run,select}.ts`,
  `eval/{run,cli,clasificar-retiradas,clasificar-retiradas-cli}.ts`.
- **MAYUSCULAS:** `cita_no_literal` atribuida (`retiradas-terna.py`, etapa auditoría) suma **0 en la terna**.
  - En las ternas guardadas va por réplica: 1, 1, 0 / 0, 1, 1 / 0, 1, 1 / 1, 2, 1 / 3, 1, 0 / 2, 2, 0.
  - Con las 9 últimas réplicas (de `b64091cb` a `e975eb40`), 3 ceros saldrían por azar el 1,1 % de las veces.
  - Las clases f y g del clasificador (`eval/clasificar-retiradas-cli.ts --atribuidas`) son descriptivas.
  - El umbral es 0 a sabiendas: con 1 o menos, el azar sería del 6 % (44/729), y un solo resto de otra clase deja el
    arreglo sin anunciar.
  - **Qué se decide:** si la guarda global pasa y se cumple, MAYUSCULAS se queda como mejora en su etapa. Si no se
    cumple, se queda sin anunciarse.
- **PREMISAACOTADA:** cuántas respuestas fuera de PREMISA_FALSA empiezan por «La premisa es incorrecta».
  - **Lector sellado:** `docs/evidencia/2026-12-18-lectores/formula-premisa.py` (`00db4ea5…`). Reproduce la base:
    `e975eb40` da 4, 3 y 6 con PREMISA_FALSA en 19 de 30, y `05cb1c0f` da 2, 5 y 3 con 22 de 30. Cuenta aparte otras
    formas de negar la premisa, por si el modelo cambia de frase.
  - **Gana** si hay 2 o menos en cada una de las tres réplicas (lo peor de 3) y las otras formas no suben a más de 2 por
    réplica.
  - **Azar:** un 1,8 %, con una Poisson de media 3,83. Supone respuestas independientes y no lo son, porque se concentran
    en 3 o 4 casos: el azar real es mayor.
  - **Guardas, fuera del rango visto:**
    - PREMISA_FALSA aprobadas ≥ 17 de 30 (visto: 19 a 22);
    - `cifra_sin_respaldo` atribuidas ≤ 4 (visto: hasta 3);
    - `lit-rgpd-menores` sin abstenerse en las 3 réplicas no decide, solo se informa (visto: 1 y 2 de 3).
  - **Qué se decide:**
    - si falla una guarda propia, se revierte PREMISAACOTADA;
    - si pasan y gana, se queda como mejora;
    - si pasan y no gana, se queda sin anunciarse.
- **#0331:** se pasa `quitarConfirmacionContradicha` sobre los textos finales de las tres réplicas, y no debe cambiar
  ninguna línea. Se lee `pre-lgt-plazo`. Es descriptivo, porque el juez no ve el efecto.
- **Guarda global**
  - **Estables:** 50 casos sin canarios, aprobados en 3 de 3 en `05cb1c0f` y en `e975eb40` (lista abajo). Falla con 2 o
    más casos perdidos (1 o menos de 3).
  - **P0 nuevo:** decide con la regla de siempre.
  - **Suelo:** las tres réplicas por debajo de 45.
  - Si la guarda falla, se revierte primero PREMISAACOTADA, después MAYUSCULAS y por último #0331, midiendo cada vez.
- **Validez.** La terna exige tres réplicas válidas según `contar`. Además, `planEfectivo` en todas las respuestas con
  candidatas y `seleccionVerificador` en todas las que tengan `veredictoVerificador` true: con false no se emite. Si una réplica se invalida, se repite una vez.
- **Fuera de muestra, sobre esta terna:**
  - A2d, con `reejecutar_v2.ts` y `evaluar_a2d_v3.py`;
  - NORMATITULO-artículos, con `busqueda_v2.ts` y `evaluar_titulo_v3.py`.
  Cada uno decide con su regla ya escrita.
- **Descriptivo:** el criterio acumulado (las tres réplicas por encima de 48).
- **Lanzamiento:** con `caffeinate -s` y la tapa abierta, con latido, con la pausa ligera de las mesas y con la cola de
  `pesado.mjs` vacía.
  - Hay 8 reservas de gasto retenidas desde la terna `e975eb40`, porque el Mac se suspendió. No caducan solas y solo se
    borran con SQL manual, que queda para el propietario (D3). Bloquean unos 0,1 € y no impiden la terna. La guarda es que
    no aparezca ninguna reserva retenida nueva.
- **Estables (50):** `der-lau-competencia-2001 der-lau-competencia-2026 der-lau-procedimiento-2001
  der-lau-procedimiento-2026 der-lau-retracto der-lau-retracto-2026 der-ley30-objeto der-lsc-nueva-empresa
  lit-et-fiestas lit-et-jornada lit-et-vacaciones lit-lau-desgaste lit-lau-fianza lit-lau-obras lit-lau-tanteo
  lit-lgt-cuota lit-lgt-plazo lit-lgt-prescripcion lit-lpac-audiencia lit-lpac-reposicion lit-lrjsp-competencia
  lit-lrjsp-convenio lit-lrjsp-dano lit-lsc-capital-sa lit-rgpd-bloqueo lit-rgpd-confidencialidad lit-rgpd-imagenes
  pre-et-despido pre-lsc-capital sin-et-acta sin-et-convenio sin-et-horas-efectivas sin-lau-fianza-ingreso sin-lau-uso
  sin-lgt-interrupcion sin-lpac-entrada sin-lpac-materia sin-lpac-texto sin-lph-acuerdo sin-lph-cuota sin-lrjsp-importe
  sin-rgpd-captura temp-lgt-recargo-mensual temp-lsc-capital-euro temp-lsc-retribucion-anterior
  temp-lsc-retribucion-posterior turn-et-disfrute turn-lsc-informacion turn-lsc-liquidacion turn-rgpd-acceso`.

## Resultado de la terna de MAYUSCULAS, PREMISAACOTADA y #0331 (lote `eb1d8e3f`, commit `86802f59`, 18/12)

- **Lote y validez**
  - Lote `2026-12-18T16-26-10.572Z-eb1d8e3f-44f1-4bb6-a4cf-d7a54348fe23`, sobre `86802f59`, con `sha256CambiosGit`
    vacío.
  - Huellas: r1 `c68e06ab…`, r2 `f1852f98…` y r3 `ec483dd5…`.
  - Las tres réplicas son válidas según `contar`, sin errores técnicos ni deriva.
  - `planEfectivo` está en 103, 103 y 101 de las respuestas con candidatas, y `seleccionVerificador` en 69, 72 y 69 de
    las que tienen el verificador true: en todas.
  - Coste: 0,547 €. Se lanzó con `caffeinate -s` y no hubo reposo.
- **Aciertos:** 58, 60 y 57 de 75. No se atribuye.
- **Métricas por mecanismo:**
  - **MAYUSCULAS:** `cita_no_literal` atribuida da 0, 0 y 0, así que se cumple el umbral de 0.
  - **PREMISAACOTADA:** la fórmula fuera de PREMISA_FALSA aparece 0, 2 y 2 veces (base 4, 3 y 6), con 0 de otras formas,
    y gana.
    - Guardas: PREMISA_FALSA 23 de 30 (umbral ≥ 17) y `cifra_sin_respaldo` atribuidas 0 (umbral ≤ 4).
    - `lit-rgpd-menores` se abstiene en 1 de 3.
  - **#0331:** la pasada sobre los textos finales cambia 0 líneas. Aun así, `pre-lgt-plazo` r3 responde «El artículo 66…
    fija ese plazo» y el juez lo aprueba: confirma la premisa sin marcador, y la regla de #0331 no lo ve.
- **Guarda global: falla.** Se pierden 2 de los 50 estables, `der-lsc-nueva-empresa` y `lit-lsc-capital-sa` (1 de 3
  cada uno), y el umbral es 2. No hay ningún P0 nuevo, porque los dos casos tienen historial, y el suelo no se cruza.
- **Decisión según la regla:** no se anuncia nada, y se revierte PREMISAACOTADA (`7d993b31`) y se mide. Si la guarda
  vuelve a fallar, sigue MAYUSCULAS.
- **Límites, descriptivos y sin decisión:**
  - **Tres de las cuatro réplicas perdidas caen antes del redactor.**
    - En `der-lsc-nueva-empresa` r1 y r2, el verificador da true, cuando en la base daba false las tres veces. El chat
      responde y el juez marca P0. Es el patrón DEROGADO pendiente del propietario.
    - En `lit-lsc-capital-sa` r2, el verificador da false.
    - PREMISAACOTADA solo cambia `WRITER_SYSTEM`, así que el revert no puede recuperar esas tres.
  - La cuarta, `lit-lsc-capital-sa` r1, cae por `sin_cita`: el redactor pone el marcador antes de la cita («…sesenta mil
    euros [E1] «El capital…»»).
  - En las tres ternas anteriores la guarda perdió 0. Los dos casos ya eran inestables antes: P0 en `ea1bea78` y
    `b64091cb`, y pérdidas por norma.
  - Durante la terna, `avanzar` de D33 modificó `docs/encargos/AUDITADO_HASTA`. No toca `src/` ni `eval/`, y los tres
    informes tienen `sha256CambiosGit` vacío.

## Terna tras revertir PREMISAACOTADA (regla escrita antes de lanzarla, 18/12)

- **Qué se mide.** `main` con PREMISAACOTADA revertida (`4ff1dcf9`), frente a la base `e975eb40`. Siguen MAYUSCULAS y
  #0331.
- **Guarda:** la misma que en la terna anterior, con los mismos 50 estables, el P0 nuevo y el suelo.
- **Si la guarda pasa:**
  - PREMISAACOTADA queda revertida;
  - MAYUSCULAS se decide con su métrica en esta terna: `cita_no_literal` atribuida igual a 0;
  - #0331 se describe con su pasada.
- **Si la guarda falla,** se revierte MAYUSCULAS (`0e3f39e0`) y se mide. El tope es de 3 ternas en total para esta
  cadena; después, el resultado se lleva al propietario.
- **Descriptivo:** la fórmula de la premisa (`formula-premisa.py`) volverá a subir, porque regresa la línea de
  CIFRAPREMISA. Se informa sin decidir.
- **Lanzamiento** como el anterior: `caffeinate -s`, latido, pausa ligera y cola vacía. Las 8 reservas retenidas siguen
  ahí y la guarda es que no aparezca ninguna nueva.

## Resultado fuera de muestra de A2d y de NORMATITULO-artículos sobre `eb1d8e3f` (18/12)

- **Órdenes.** La mesa chat-artículo usó los scripts sellados de `docs/evidencia/2026-12-18-lectores/`.
  - **Base:** un worktree desacoplado en `86802f59`, que es el `revisionGit` de las tres réplicas.
  - **Variante:** la base con el diff de `02594aa5` y `6d3e6eaa`, que solo toca `palabrasSignificativas`.
  - **Salidas,** en `docs/evidencia/2026-12-18-lectores/fuera-de-muestra-eb1d8e3f/`: `evaluar-a2d-eb1d.json` y
    `evaluar-titulo-eb1d.json`.
- **A2d: «adoptar».**
  - Reproducen 309 de 309 pares.
  - No saca ningún oro, ni de pares aprobados ni de no aprobados.
  - Mete el oro en 10 pares de 8 casos: `lit-lec-verbal`, `lit-lpac-registro`, `lit-rgpd-confidencialidad`,
    `pre-et-despido`, `temp-lsc-capital-formacion`, `temp-rgpd-apercibimiento`, `turn-lpac-expediente` y
    `turn-rgpd-acceso`.
  - Cambia 172 pares.
  - Según su regla, A2d se activa en `run.ts` con su propia terna, con lo peor de 3 y la guarda de estables. Va después
    de la terna del revert, que mide un solo cambio.
- **NORMATITULO-artículos: «pendiente».**
  - Reproducen 309 de 309 pares.
  - El oro no llega a las 8 evidencias en ningún par, y no se saca ningún oro.
  - Se dejan 2 consultas de 844, ninguna por título.
  - Se acumula con la siguiente terna nueva, y no con `e975eb40`.

## Sello de `evaluar_titulo_v4.py` (18/12, con la terna del revert en marcha y ninguna réplica leída)

- La terna del revert (`07cd1ca1`) es la segunda y última de NORMATITULO-artículos, según la regla `87f35d4e`.
- `evaluar_titulo_v4.py` aplica ese límite: con 2 ternas, lo que no sea «adoptar» es «ninguna»; con más de 2, falla
  cerrado. Es el P2-1 de la revisora. Su prueba pasa.
- La reejecución usará como base el `revisionGit` de `07cd1ca1`, no `86802f59`.
- El sello va tarde: la terna ya se había lanzado, pero no se había leído ninguna réplica.

## Resultado de la terna tras revertir PREMISAACOTADA (lote `07cd1ca1`, commit `0aed238d`, 18/12)

- **Lote y validez**
  - Lote `2026-12-18T17-09-59.840Z-07cd1ca1-8ec2-490c-86c9-8675f46d0569`, sobre `0aed238d`, con `sha256CambiosGit`
    vacío en las tres réplicas. Juez v3, sin deriva ni errores técnicos; los informes están en `fb313c07`.
  - La guarda del diff contra `0aed238d` da 0 archivos.
  - `planEfectivo` está en las 103 respuestas con candidatas de cada réplica. `seleccionVerificador` está en las 71 con
    el verificador true de cada réplica. Lo traen además 3, 3 y 2 abstenciones por auditoría, que no tienen veredicto.
  - Coste: 0,571 €.
- **Aciertos:** 59, 58 y 57 de 75. No se atribuye.
- **Guarda global: pasa.**
  - No se pierde ninguno de los 50 estables: solo `lit-lsc-capital-sa` y `sin-lpac-entrada` bajan a 2 de 3.
  - **P0 nuevo:** no decide ninguno, con la regla de siempre: un caso sin P0 en ningún informe v1.1 que lo dé en al
    menos 2 de 3.
    - `sin-lsc-firma` da 3 de 3, `der-lsc-objeto` 2 de 3, `sin-lpac-entrada` 1 de 3 y `sin-lrjsp-firmas` 1 de 3.
    - Todos tienen historial; el de `sin-lpac-entrada` está en `96f79f5a`, con juez v2.
  - El suelo no se cruza.
- **Decisiones según la regla `3aba8b8b`:**
  - **PREMISAACOTADA queda revertida.** Reintroducirla exigiría una regla nueva y su terna.
  - **MAYUSCULAS no cumple su umbral.** `cita_no_literal` atribuida da 1, 0 y 0 (`temp-lsc-formulacion-posterior` r1),
    y el umbral era 0. Se queda en `main` sin anunciarse. No se acumula con `eb1d8e3f`.
  - **#0331** se queda sin anunciarse, porque su efecto es descriptivo.
- **Descriptivo:**
  - La fórmula de la premisa fuera de PREMISA_FALSA vuelve a 4, 7 y 6, como se preveía al regresar la línea de
    CIFRAPREMISA, con 0 de otras formas.
  - PREMISA_FALSA aprobadas: 23 de 30, igual que con PREMISAACOTADA, así que la subida de 19 a 23 no era suya.
  - `lit-rgpd-menores` se abstiene en 1 de 3.
  - `cifra_sin_respaldo` atribuidas: 0, 1 y 2.
- **Límites:**
  - `der-lsc-nueva-empresa` vuelve a 3 de 3, lo que apunta a ruido en la terna anterior. No cambia la decisión: la regla
    revierte y mide, y no reintroduce.
  - Con PREMISAACOTADA (`eb1d8e3f`) y sin ella (`07cd1ca1`), los aciertos quedan en la misma franja: 58, 60 y 57 frente
    a 59, 58 y 57.
- **Esta terna es la base** de A2d activo, de la línea de cita_corta y el marcador, y de la segunda terna de
  NORMATITULO-artículos.

## Resultado de NORMATITULO-artículos tras su segunda terna (`eb1d8e3f` y `07cd1ca1`, 18/12)

- **Órdenes.** La mesa chat-artículo usó `busqueda_v2.ts` (`adfbaf1f`) en dos árboles:
  - un worktree desacoplado en `0aed238d`, que es el `revisionGit` de `07cd1ca1`;
  - el mismo árbol con el diff de `02594aa5` y `6d3e6eaa`.
  - Después, `evaluar_titulo_v4.py` (sha256 `5117f866524e…`, prueba `94399539e09b…`) con los dos pares.
- **Decisión: «ninguna».**
  - Reproducen 618 de 618 pares.
  - El oro no llega a las 8 evidencias en ningún par, y no se saca ningún oro.
  - En `07cd1ca1` la salida de la variante es idéntica a la de la base (sha256 `1c09b8b5…`): no cambia ningún par.
  - Según la regla `87f35d4e`, `02594aa5` y `6d3e6eaa` no se integran. La rama queda descartada.
- **Salidas versionadas** (P2 y P3 de la revisora):
  - En `fuera-de-muestra-eb1d8e3f/`, además de los dos evaluadores, las salidas crudas: `reejec2-eb1d.json`
    (`9e6c54bf…`), `titulo2-base-eb1d.json` (`29f6b94a…`) y `titulo2-variante-eb1d.json` (`bb3c6858…`).
  - En `fuera-de-muestra-07cd1ca1/`: `titulo2-base-07cd.json`, `titulo2-variante-07cd.json` y
    `evaluar-titulo-v4.json` (`17291aff…`).
- **Receta de la variante:** `git diff 02594aa5^ 6d3e6eaa | git apply` sobre el `revisionGit` de cada terna. El diff
  solo toca `palabrasSignificativas` en `src/pipeline/run.ts` y `tests/pipeline/run.test.ts`.

## Regla de la terna 1: A2d activo y HECHOPREGUNTA (18/12, antes de lanzarla y sin datos de la terna)

- **Texto:** [`REGLA-terna-a2d-hechopregunta.md`](2026-12-18-lectores/a2d-hecho/REGLA-terna-a2d-hechopregunta.md), sha256
  `57806216492fe9dba3a711dcbec0f9c38d11c4170d3df4842a4fcd1e61375d15`. Autor: nj-laboratorio. Base `07cd1ca1`. Decide con lo
  peor de 3: A2d por los pares perdidos en la etapa «artículo» (gana si la peor réplica pierde 8 o menos; base 8, 9 y 11) y
  HECHOPREGUNTA por sus dos casos. Tiene un tope de 3 ternas de revert.
- **Lectores sellados con la regla** (en `2026-12-18-lectores/a2d-hecho/`): `articulo-casos.py` `ece5ca44…`,
  `azar-articulo.py` `a47f54a9…`, `disparos-hecho.ts` `c1842ce1…`, `p0-historial.py` `39ad195d…` y `guarda-historica.py`
  `daf99ab7…`. Prueba: `tests/eval/hecho-veredicto.test.ts` `8918c946…`.
- **Revisión:** nj-calidad, dos pasadas. La primera dio 3 P2, que corrigió el autor; la segunda, «apta para comitear y lanzar»,
  con 4 P3 menores. Dirección pasó 872/872 pruebas de pipeline, `tsc` 0 y `hecho-veredicto` 2/2; los disparos aparecen solo en
  `sin-et-acta` y `sin-lsc-firma`.
- **Enmienda antes de datos (18/12):** la regla pasa a `4e3db9598d91ba3b2907259ee8470ce03f87a9e202ff3b0273ddfedf48d8b52d`, con
  el lector `firma-hecho.py` (`1e98d026…`) y su prueba. Cierra los P2 de nj-auditoria (AUD-DIR-TERNA1): la terna conjunta es una
  excepción a D34 que concede el propietario (`evt_0860fd17d2e34c9883f1`); la firma de HECHOPREGUNTA en 2 de 3 la lee un lector
  sellado; se lanza con la cola vacía y la carga registrada. Estaba mal que el informe no guardara el mensaje: sí guarda `text`
  (`eval/run.ts:574`). nj-calidad: «apta para comitear y lanzar», con 4 P3.

## Relanzamiento de la terna 1 (18/12, noche, antes de lanzarla y sin datos de la terna)

- **El lanzamiento anterior no es una terna.** OpenClaw la lanzó a las 20:37 sobre `02b51925` y se paró a las 20:43 por un
  SIGINT, por orden del propietario («paralo todo»), a mitad de la réplica 1. No dejó informes ni archivos `.pendiente`, y
  nadie leyó nada de ella (`tmp_codex/mesas-claude/enlace/ESTADO-FINAL-OPENCLAW.md`, apartado 1). No se invalidó por un
  error técnico: no consume la «repetición única» de una réplica inválida ni ninguna de las 3 ternas del tope de la regla.
  Se relanza entera, con la regla sin cambios (sha256 `4e3db959…`, comprobado ahora) y los 13 lectores con su sello.
- **Base de reservas retenidas: 9, no 8.** La guarda «ninguna reserva de gasto retenida nueva» se cuenta desde 9 filas
  (0,0279 €): las 8 de `e975eb40` (de 12:06 a 13:49) y una de las 20:43:30, la del SIGINT. Orden:
  `node_modules/.bin/tsx --env-file=.env.local tmp_codex/salidas/terna1b/reservas.mts` (fecha y `micros` de cada fila).
- **Gasto previsto:** unos 0,57 € (la base `07cd1ca1` costó 0,571 €). Van 13,16 € de un tope de 50 € (D3): `llm_spend` tiene
  19.522 filas y 13,1564 € (`tmp_codex/salidas/terna1b/filas.mts`, misma orden con `tsx --env-file=.env.local`).
- **Condiciones comprobadas antes del commit:** la guarda del diff da `src/pipeline/hecho.ts` y `src/pipeline/run.ts`;
  concurrencia 1 (valor por defecto de `opcionesEval`, sin variable de entorno que la cambie); cola de `pesado.mjs` vacía;
  corriente conectada y tapa abierta. La carga justo antes de lanzar y al acabar queda en `tmp_codex/salidas/terna1b/` y se
  comitea con los informes. Lanza Dirección, la sesión de Claude Code que coordina desde el 18/12 por la noche.

## Resultado de la terna 1: A2d activo y HECHOPREGUNTA (lote `9822d9af`, commit `c1e77182`, 18/12)

- **Lanzamiento.** 20:58:51 a 21:37:02, concurrencia 1, cola vacía; carga y gasto en
  [`2026-12-18-terna1-9822d9af/carga.md`](2026-12-18-terna1-9822d9af/carga.md). Gasto real 0,6386 € (se estimaron 0,57 €); reservas
  retenidas al acabar: 9, las de la base. El propietario ratificó el relanzamiento en la sesión de Dirección a las 21:09, ya en marcha
  (se lanzó a las 20:58:51 siguiendo el traspaso de la coordinadora saliente); antes decía «autorizó» sin la hora, y no era exacto (D33, tanda 3). Dirección vio el final del log de `eval` antes de pasar los lectores (declarado en el mensaje del commit de los informes, `ac0325a9`).
- **Antes de leer:** los 13 lectores y la regla con su sello (`4e3db959…`); guarda del diff: `src/pipeline/hecho.ts` y `src/pipeline/run.ts`.
- **Validez:** las tres réplicas válidas (`contar`), `lote_valido` true, 0 errores técnicos, 0 `indeterminada`, `coherente` en las
  tres (`firma-hecho.py`); `articulo-casos.py` no aborta. Sha256 de los informes: `d8acc81e…`, `7383a426…`, `c5d6d646…`.
- **A2d gana en su etapa.** Pares perdidos en artículo: 6, 4 y 4 (base 8, 9 y 11); la peor réplica, 6, cumple el umbral de 8 o menos.
  Descriptivos: suma 14 (base 28); aprobados de los 8 nombrados 8, 7 y 7 (suma 22; base 19); siguen en las tres réplicas
  `lit-lec-ejecucion`, `lit-lgt-sancion` y `pre-lau-nulidad`.
- **HECHOPREGUNTA gana.** `sin-lsc-firma` sin P0 en 3 de 3, con la firma en las tres (`firma_en_al_menos_2` true); `sin-et-acta`
  aprobado en 3 de 3 (estable, ausente de `estables_no_aprobados`); ningún disparo ni firma fuera de los dos casos.
- **Guarda global pasa.** Estables perdidos (aprobados en 1 o menos de 3): 0. Los no aprobados lo son en una sola réplica cada uno
  (r2: `der-lsc-nueva-empresa`, `lit-lgt-cuota`, `temp-lsc-retribucion-anterior`; r3: `lit-lau-obras`, `sin-lpac-texto`,
  `turn-rgpd-acceso`). P0 nuevo que decide: ninguno (`p0-historial.py`). Suelo: 59, 60 y 57 aciertos, por encima de 45.
- **El total no cambia.** Lo peor de 3, frente a la base `07cd1ca1` (embudo congelado sobre los dos lotes):

  | | base r1 | base r2 | base r3 | terna r1 | terna r2 | terna r3 |
  |---|---|---|---|---|---|---|
  | Aciertos (de 75) | 59 | 58 | 57 | 59 | 60 | 57 |
  | Cobertura | 0,787 | 0,773 | 0,760 | 0,787 | 0,800 | 0,760 |
  | Abstenciones indebidas | 10 | 12 | 12 | 9 | 11 | 14 |
  | P0 | 1 | 3 | 3 | 2 | 2 | 3 |
  | Citas correctas | 1,0 | 1,0 | 1,0 | 1,0 | 1,0 | 1,0 |

  La peor réplica sigue en 57 de 75 y la cobertura en 0,76: la Regla de la beta (`eval/PRERREGISTRO.md`, enmienda 2) no se cumple:
  pide, entre otros criterios, cobertura de 0,80 o más en la peor réplica (corrección P3-2: antes resumía mal la regla de los P0). Los P0 son de casos `der` y `sin` (`der-lsc-objeto` en 3 de 3).
- **Descriptivo, sin atribuir:** las causas en `verificador` y `auditoria` suben (base 1, 0 y 0 y 2, 2 y 2; terna 3, 1 y 2 y 1, 3 y
  5). **Corrección (nj-auditoria, P2-1):** aquí decía que «parte de lo que ya no se pierde en artículo se pierde después», y estaba
  mal. Su cruce por par (super script sobre `07cd1ca1` y `9822d9af`) da que, de los pares perdidos en artículo en la base, 16 se
  aprueban hoy, 11 siguen en artículo y 1 pasa a auditoría; de los 14 que hoy caen en verificador o auditoría, 13 estaban aprobados en
  la base. Es variación entre ternas, no un efecto de A2d. Lo que sí sube es lo anterior a `selectBlocks` (5, 6 y 5 → 6, 7 y 7), con
  `lit-lpac-resolver`, `pre-lrjsp-amistad` y `turn-lpac-silencio` nuevos en `norma` o `fecha`.
- **Descriptivos que faltaban (P3-3):** el criterio acumulado (las tres réplicas por encima de 48) se cumple con 59, 60 y 57; las
  abstenciones indebidas de la peor réplica pasan de 12 a 14; `retiradas-terna.py` y `formula-premisa.py`, en `lectura/6` y `lectura/7`.
- **Super script sobre `9822d9af`** (nj-auditoria): sin propuesta todavía. Falta la reejecución sellada, y su control compara con la
  variante sin A2d, que este lote ya no reproduce (P2-2 del script): hay que enmendarlo antes de lanzarla. El mayor bloque sin
  candidato es `norma:oro_fuera_de_candidatas` (12 pares, 7 casos).
- **Commit del código:** el lote se midió en `c1e77182`. Al rehacer `76d9a2ad` sin las rutas de OpenClaw (orden del propietario,
  antes de subir nada) cambiaron los hashes: `76d9a2ad` → `176a334b`, `c1e77182` → `e6b21e47` (nota previa), `2ef56c16` →
  `ac0325a9` (informes) y `a33085d1` → `c261bad5` (resultado). El árbol en `src/`, `eval/`, `tests/` y `docs/evidencia/` de
  `e6b21e47` es el de `c1e77182` (`git diff --stat c1e77182 e6b21e47 -- src eval tests docs/evidencia` vacío). `c1e77182` se
  conserva en la etiqueta local `terna1-c1e77182`; el `main` anterior, en `respaldo-main-20261218-2200` (creada a las 21:50).
- **Decisión de la regla:** A2d y HECHOPREGUNTA se quedan en `main` y se anuncian como mejora **solo de su etapa**; no se revierte
  nada y no hace falta otra terna de esta regla. Salidas crudas de los lectores: `tmp_codex/salidas/terna1b/lectura/`.

## Resultado de la terna 3: fecha-marco (lote `66b31d05`, código `0b70e596`, 19/12)

- **Lanzamiento:** 23:24 a 00:02, concurrencia 1 (corrección de la regla antes de datos: el embudo congelado no lee lotes a 10),
  `revisionGit` `f4f768cc` (la ficha encima de `0b70e596`: `git diff --name-only 0b70e596 f4f768cc -- src tests eval` vacío). Ficha
  [`FICHA-terna3.md`](2026-12-18-lectores/fecha-marco/FICHA-terna3.md); regla `3e6aded5`, 11 sellos iguales. Gasto 0,6417 €
  (llm_spend de 13,7950 a 14,4367); reservas retenidas 9, las de la base. Es la primera de las 2 ternas del tope de la regla.
- **Validez:** tres réplicas válidas (embudo), `lote_valido` true, 0 errores técnicos; guarda del diff frente a `c1e77182`:
  `src/pipeline/plan.ts`, `tests/eval/bateria.test.ts`, `tests/pipeline/plan.test.ts` (la lista máxima).
- **Decisión de la regla (`fecha-marco.py --decidir 9822d9af 66b31d05`): `integrar`**, sin motivos en contra. F pasa de 2, 2 y 2 a
  **0, 0 y 0**; fuera y vigencia falsa, 0 en las tres; `ref_distintas` vacío; los dos objetivos con la `refDate` de la batería observada en las
  tres réplicas (`ref_ok` true: 2012-02-01 y 2017-03-02; en r3, `temp-lsc-capital-original` se abstiene por `sin_evidencia` con
  `refDate` nula y la fecha se lee de `ref_observada`); P0 en los objetivos, 0; P0 nuevo que decide: ninguno (`p0-historial.py`);
  suelo 59, 57 y 63. `0b70e596` se queda en `main` y se anuncia como mejora **solo de su etapa** (los dos casos ya no se abstienen
  por la fecha).
- **Se informa, sin decidir:** dos casos ganan `refDate` sin tenerla en la base (`temp-lau-a38-octubre-uno`,
  `temp-lgt-recargo-original`; traen la fecha de la batería, 2026-10-01 y 2005-04-04; la condición 5 lo informa y no falla);
  `temp-lgt-recargo-original` pasa de abstenerse en 3 de 3 a aprobar en 3 de 3, sin atribuirlo. Estable perdido `pre-lsc-capital` (aprobado en 1 de 3; en la
  base, 3 de 3), **no atribuible**: su `refDate` no cambió (en r3 es nula por abstención, con `versionesPrevias` en 2026-12-11, igual que la
  base; límite de la guarda, escrito antes de datos). Los dos objetivos se
  aprueban en 3 de 6 pares (base 0 de 6); la regla no atribuye aciertos.
- **El total no cambia:** aciertos 59, 57 y 63 (base 59, 60 y 57); peor réplica 57 de 75 en cuatro lotes seguidos (`eb1d8e3f`, `07cd1ca1`, `9822d9af` y `66b31d05`; antes decía «tercera terna», y estaba mal); cobertura de la
  peor 0,760; citas correctas 1,0, con abstenciones indebidas 7, 13 y 8 (base 9, 11 y 14), P0 1, 1 y 3 y 0 errores técnicos. La regla de la beta no se cumple.
- **Fecha futura única (N305):** decidido por el propietario el 19/12 (01:38): el chat responde con la versión que estará vigente
  según lo publicado (la copia tiene versiones con vigencia diferida), como fija `run.test.ts` P1-5. Su arreglo de abstención
  (`claude/n305`, candidato `5257e4af`) se revirtió en `db2f8312` y la v3 de la regla (`84354135`) en el commit siguiente; la
  segunda terna de fecha-marco no se lanza. Antes decía «pendiente del propietario»; ya está decidido.
  Advisor consultado antes de interpretar (Dirección, 00:07) y lectura auditada por nj-auditoria (00:40): se sostiene. Carga real antes y al acabar: [`carga-terna3.md`](2026-12-18-lectores/fecha-marco/carga-terna3.md). Salidas crudas:
  `tmp_codex/salidas/terna3/lectura/`.

## Resultado de la terna base a concurrencia 10 (lote `7ec9b0c7`, código `b8ad9f4f`, 19/12)

- Regla [`REGLA-terna-base-c10.md`](2026-12-19-lectores/base-c10/REGLA-terna-base-c10.md) (`142430eb`) y su ficha. Primer lanzamiento de dos.
- **`usable`:** 0 respuestas 429 y 0 errores técnicos; embudo v2 con `--concurrencia 10`, tres réplicas válidas; aciertos 59, 64 y 57
  frente a 59, 57 y 63 a concurrencia 1 (rango conjunto 7; medias 60,0 y 59,67). Solo detecta efectos de unos 6 aciertos de media o
  10 de rango: no afirma que la concurrencia no cambie nada.
- **Duración real:** unos 4 minutos (de 01:15:18 a 01:19:16), frente a unos 38 a concurrencia 1. Gasto 0,6393 €.
- **Descriptivo:** seis réplicas del mismo código dan de 57 a 64 aciertos y entre parejas cambian de lado de 11 a 22 pares; la peor
  réplica es 57 en cinco lotes seguidos. Una terna no ve en el total un cambio de 2 o 3 pares.
- **Consecuencia:** `7ec9b0c7` es la base de las variantes a concurrencia 10. Con ella, la terna de norma-título da `no_lanzar` en
  seco (los dos casos ya traen la norma en las tres réplicas): no se lanza.
