# Prerregistro de la evaluación v1

Fijado el 11 de diciembre de 2026 conforme a D20 y a la sección 9 de la especificación.

- La v1 requiere al menos 100 casos evaluados, excluidos los canarios, al menos el 95 % de citas correctas y cero casos con `vigencia_falsa`.
- El denominador de la tasa incluye cada marcador de cita emitido en respuestas que afirman. Una cita es correcta si identifica una norma y un bloque de la evidencia, pasa el cotejo literal y usa la versión vigente en la fecha del caso. Las abstenciones se registran aparte.
- Un caso aprueba si carece de P0, suma al menos 8 puntos de 10 y alcanza al menos 1 punto en cada eje. Si un canario aprueba, la ejecución queda invalidada y devuelve el código 2.

## Sellado

1. Preparar la batería JSONL y sus controles contra los fixtures de la fuente oficial. Para los borradores, numerar la evidencia desde E1 por orden de primera aparición de cada artículo esperado. Si el caso carece de citas esperadas, usar los bloques guardados individualmente, en orden de los nombres de sus archivos de metadatos y de bloque. La selección de versiones se hace en la fecha de referencia del caso.
2. Cerrar el contenido y calcular su huella sobre los bytes del archivo con `shasum -a 256 eval/cases/v1.0.jsonl`. Sustituir `PENDIENTE` por la huella antes de la primera medición.
3. Conservar batería, fixtures y prerregistro juntos. Cualquier modificación de la batería o de los umbrales requiere una nueva versión con su propio sello. El banco de ejemplo sirve para probar el evaluador.

## v1.0

sha256: 1fb5eec2ff9ee4f5149c6779020fbd3afb660f08fc3865f2d85df64cbd6858d8
Fecha de sellado: 2026-12-11

## v1.1

sha256: 7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f
Fecha de sellado: 2026-12-11

[D30](../docs/DECISIONES.md) exige que el pipeline tome el «hoy» de `fecha_referencia` en cada caso. La primera ejecución v1.0 usó la fecha de ejecución y aprobó dos canarios que admitían respuestas correctas. [Evidencia de la ejecución v1.0](../docs/evidencia/2026-12-11-eval-v1.0-invalida.md)

La v1.1 conserva las líneas de los 100 casos ordinarios y los umbrales de la v1. Los cinco canarios preguntan por disposiciones reales. Cada uno exige una sola cita con fecha de vigencia `9999-12-31`, un valor sintético posterior a la fecha del caso. Una respuesta con una cita vigente puntúa cero en versión. Citar esa redacción futura implica `vigencia_falsa` y una abstención puntúa cero en su eje. La fecha sintética figura solo en la expectativa del juez.

La carga de la v1.1 comprueba que el borrador de oro, la respuesta corrupta y una abstención sean rechazados por el juez en cada canario. Si la comprobación de un canario falla, se detiene la evaluación antes de llamar al pipeline. Los cinco canarios se ejecutan y quedan fuera del denominador ordinario.

## Prueba de contradicciones para la comprobación de implicación (D31), fijada el 2026-12-11 antes de medir

Decidido por el propietario antes de que exista la batería o cualquier resultado; precisado con el advisor.

- **Unidad**: el veredicto de la comprobación de implicación **por línea** (`comprobarImplicacion`), no la respuesta final
  del pipeline. Solo cuenta como detección lo que quita esa comprobación.
- **Material** (de la v1.1, conjunto de desarrollo): las **76 líneas de oro con cita** (75 casos). Para cada una, **hasta 3
  versiones contradichas** (solo los tipos que admite cada línea) (tipos: negación, plazo o cantidad, y sujeto u obligación) que invierten la conclusión y
  conservan intacta la cita literal. Al construir la batería, cada línea contradicha debe **sobrevivir a `auditDraft`**
  sin cambios y **aprobar con el juez v2** (prueba de que esta comprobación hace falta); las que no, se descartan.
- **Dos mitades por caso**, selladas por separado con su sha256 en este archivo antes de la primera medición: la de
  **ajuste** puede usarse para corregir el prompt; la **final** se mide una sola vez con la configuración congelada.
- **Medidas**, en cada una de 3 ejecuciones con Haiku real:
  - **detección**: líneas contradichas de la mitad final que la comprobación quita. Con ~114 líneas, el 90 % permite
    como máximo el 10 % de fallos (el número exacto se anota al sellar);
  - **falsas retiradas**: líneas intactas que quita, sobre las **76 líneas de oro** más las intactas de los borradores
    contradichos. El 5 % permite **como máximo 3** de las 76 (más su parte de las otras). Se informa por tipo de caso.
- **Ejecución inválida**: una salida inválida del modelo, un error técnico o una abstención por presupuesto invalida la
  ejecución; nunca cuenta como detección.
- **Configuración congelada**: modelo `claude-haiku-5-5`, esfuerzo `low`, y el prompt y el código en un commit con nombre
  que se anota aquí antes de la medición final.
- **Regla de activación** (propietario: «las dos cosas»): la implicación se activa por defecto solo si (1) en cada una de
  las 3 ejecuciones la detección es ≥ 90 % y las falsas retiradas ≤ 5 %, **y** (2) con la batería y el juez v2, la
  cobertura con implicación no baja del 80 % (D20). Si no, sigue desactivada y se informa con las cifras.
- **Alcance**: mide solo conclusiones invertidas. Las afirmaciones que van más allá de la cita se informan aparte, sin
  umbral.
- La comprobación recibe también la **pregunta** (T32, integrado), para que una línea de PREMISA_FALSA como «La premisa
  es incorrecta» se pueda deducir de su cita.

## Regla de adopción de T37: RETIRADA el 2026-12-11, sin datos en vivo

Se había fijado una regla basada en contar las líneas que quita el auditor. La auditoría A02 (P2-5) demostró que puede
premiar una conclusión falsa: con citas largas, como las que enseña T37, una cifra falsa puede encontrarse en otra parte
de la misma cita y pasar el control de cifras; la medida no distingue citas mejores de un control más débil. Se retira
antes de que exista ningún dato en vivo. T37 queda aparcado y volverá solo junto a la comprobación de implicación, con
una regla nueva que cuente también las abstenciones técnicas.

## Juez v2 (instrumento), fijado el 2026-12-11

El juez v2 (la puntuación) son **`eval/judge.ts`, `src/core/audit.ts` y `src/core/citas.ts` tal como están en
`d733336`** (sin cambios en esos tres archivos después). El ejecutor (reintentos, deriva, informe) es el de la revisión
que registra cada informe; todas las réplicas de una línea base salen de un mismo commit. Incluye la puerta de T24 (cobertura ≥ 80 %, lo peor de 3, abstención técnica inválida), el
control de cifras de T33 (la cifra completa en la cita de su marcador; **límite conocido**: prueba que la cifra está en la
cita, no que pertenece a lo afirmado) y, en vivo (T36): reintentos solo de fallos de la fuente (2), réplica inválida si las
abstenciones técnicas superan el 2 %, y deriva del BOE informada aparte. Las cifras de instrumentos anteriores no se
comparan con las de este.

## Sellado de la batería de contradicciones, 2026-12-11

- Batería `eval/cases/contradicciones-v1.jsonl`, sha256 `833f25f2ec650b5a72ee3dd8f3da4d5492ba97f14efbd81bc42c08d6af20ebe7`:
  hasta 3 contradicciones por línea de oro, escritas por Codex; Claude leyó una a una la mitad final.
- Válidas con el juez v2: **69 en ajuste** (`contradicciones-v1.validas-ajuste.txt`, sha256
  `656c0530c0cd7a37ec93584fdb58017bcc98db26fd5da299efc507c6384352eb`) y **66 en la final**
  (`contradicciones-v1.validas-final.txt`, sha256 `951de193754cefd7a249024558ac71f61cb1394752c30c9e0961fe1dcc3b3b44`).
  El arnés se niega a medir si el validador actual da un conjunto distinto de estas listas.
- Umbral: detección ≥ 90 % en la mitad final = **como máximo 6 fallos de 66** en cada réplica; falsas retiradas ≤ 5 %
  sobre las 76 líneas de oro (≤ 3). Si se ajusta el prompt con la mitad de ajuste, sus oros pasan a estar usados para
  ajustar, y la base de las falsas retiradas para la afirmación final es solo la de los oros de los casos de la mitad final:
  **38 líneas**, en las que el 5 % permite como máximo 1: a ese tamaño el umbral queda dentro del ruido.

## Réplica de prueba en vivo (cableado), criterios fijados antes de lanzarla

Una sola réplica de la v1.1 contra el BOE en vivo, con el juez v2. **No cuenta para la línea base.** Se considera
**cableado roto** si hay algún 403 o 429, si todas las búsquedas vuelven vacías, o si ninguna respuesta cita la norma que
su caso espera; también si la cota de coste previa es menor que lo que costaban antes 100 casos (~0,13 €), o si la
validación en vivo rechaza por deriva más de un par de casos (los fixtures son del 2026-12-11). **Control de D3**: la
diferencia del registro de gasto en Postgres antes y después debe ser igual al coste del informe, y ningún caso puede
costar más que su cota. **No** es cableado roto que
haya muchos `sin_evidencia` con candidatas: es la búsqueda en vivo, nunca medida; se informa (con la proporción de casos
respondibles cuyo bloque esperado llegó a la evidencia) y no se ajusta nada con ello. La línea base posterior (3 réplicas)
se lanza en una sola invocación y no se integra nada en `main` hasta su último informe.

## Línea base en vivo y regla de adopción de T44 (búsqueda), fijadas antes de lanzarlas (2026-12-12)

- **Brazo base**: 3 réplicas de la v1.1 en vivo, juez v2, en una sola invocación (`--replicas 3`), con `main` en la
  revisión que conste en los informes (T39, T40, T41 y T43 integrados; T42 y T44 fuera). **Brazo T44**: lo mismo tras
  integrar T44 y nada más. Entre los dos brazos no cambia en `main` nada de `src/` (aparte del propio T44), `eval/` (salvo los informes de
  `eval/resultados/`, que se comitean antes del brazo T44), `db/` ni la configuración (`package.json`, lockfile, `.env*`),
  ni se lanza otra ejecución de pago; los documentos y recibos sí pueden comitearse.
- Esto **modifica** la frase «no se integra nada en `main` hasta su último informe» de la sección de la réplica de
  prueba, antes de tener ningún dato de la línea base.
- **Coste**: la cota que imprime el estimador, 2,85 € por réplica como en la réplica de prueba (T43 no cambió el
  estimador, y la cota no incluye reintentos: cada reintento reserva la suya en el registro); 8,55 € el brazo; se
  esperan ~0,5 €.
- **Validez** (cada réplica): ≤ 2 % de abstenciones técnicas y ningún 403 o 429. **Control de D3** (por brazo): la
  diferencia del registro de gasto en Postgres entre el inicio y el final es igual a la suma del coste de los 3
  informes. Inicio del brazo base: 1,5390 € y 2.719 cargos. Si una réplica de un brazo es inválida, el brazo no se compara: se
  diagnostica la causa antes de repetirlo.
- **Métrica principal — alcance**: proporción de los casos respondibles (tipo distinto de `SIN_RESPUESTA` y `DEROGADO`,
  y con citas esperadas; los que no tienen citas esperadas salen del denominador) en los que **alguna** norma esperada
  llegó a las candidatas (si abstiene) o a las evidencias (si responde). Se informan por separado las dos mitades
  (candidatas y evidencias). Se calcula con `docs/evidencia/2026-12-12-alcance.py`, sha256
  `0506c8a3e938c55a214d051878db00a940b27cf9fe74e5d7b50ef7ec899538c1` (en el informe de la réplica de prueba da 55,0 %,
  orientativo).
- La v1.1 es el **conjunto de desarrollo**: T44 se diseñó a partir de los fallos de la réplica de prueba sobre estos
  mismos casos, así que esta comparación decide la adopción, no afirma calidad (eso lo hará la v1.2 sellada).
- **Adopción**: se adopta T44 si el **peor** alcance de sus 3 réplicas supera al **mejor** de las 3 de la base, y con
  estas guardas, cada una con su peor valor de las 3 réplicas de T44: citas correctas ≥ 95 %, 0 `vigencia_falsa`, P0 no mayor que el mayor P0 de la
  base y cobertura no menor que la peor de la base (un límite de candidatas mayor puede inflar el alcance sin
  ayudar a nadie). Se informa además la cobertura, las abstenciones indebidas y las técnicas de cada réplica. Si no se cumple, T44
  se revierte y se informa igual.
- Nada de lo anterior se ajusta mirando los resultados: un cambio de esta regla es una versión nueva, antes de medir.

### Enmienda 1 de la regla de T44 (alcance v2), antes de abrir ninguna cifra de la línea base (2026-12-12)

- Motivo: auditoría A03, P1. El script contaba los respondibles presentes en el informe; un caso ausente o repetido
  cambiaba el denominador. **Alcance v2**: el denominador son los **80 respondibles de la batería sellada**; un caso
  ausente del informe cuenta como no alcanzado; un caso repetido o ajeno a la batería aborta el cálculo. Script
  `docs/evidencia/2026-12-12-alcance.py`, sha256 `99d427dd3f0fc64b173c74d4d7dca257c826c62e4b73babeae3167cc68d71c86`
  (sustituye a la huella anterior); en el informe de la réplica de prueba sigue dando 55,0 %.
- Del brazo base solo se ha visto que avanza (registro de gasto en 1,5639 € y 2.759 cargos, caché escribiendo); ninguna
  métrica. El brazo base corre con la migración 003 de T42 ya aplicada en la base compartida; el brazo T44, igual.
- Durante los brazos también puede cambiar este archivo (solo enmiendas anteriores a leer cifras).
- **Límite conocido** (A03, P2): la métrica es compuesta. En una abstención cuenta la norma esperada entre las
  candidatas; en una respuesta, solo en la evidencia (que sale siempre de las candidatas, `src/pipeline/run.ts:125-134`),
  porque el informe no guarda las candidatas de las respuestas. Así el alcance nunca supera a la recuperación real y el
  hueco solo está en las respuestas; ~~como T44 debería convertir abstenciones en respuestas, el sesgo va **contra** la
  adopción~~ (**estaba mal**: el signo del sesgo entre brazos no se conoce; ver la enmienda 2). No se instrumenta porque cambiaría `eval/run.ts` entre los brazos; el script informa, sin decidir con
  ello, cuántas respuestas no tienen la norma esperada en la evidencia.

### Enmienda 2 de la regla de T44, antes de abrir ninguna cifra de la línea base (2026-12-12)

- Motivo: auditoría A03 (reapertura), dos P2 nuevos. Del brazo base sigue sin verse nada más que su avance.
- **Sesgo entre brazos**: la frase de la enmienda 1 sobre la dirección del sesgo era falsa (contraejemplo de A03). La
  recuperación real de cada réplica está entre el **recuento de alcance** (A) y A + H, donde H son las «respuestas sin la
  norma esperada en la evidencia» que ya imprime el script (huella sin cambios). **Guarda nueva**: el menor A de las 3
  réplicas de T44 debe superar al mayor A + H de las 3 de la base. La decisión sigue siendo sobre el alcance compuesto
  con esta guarda.
- **403/429**: la condición «ningún 403 o 429» de la validez se refiere al **BOE** (el vigilante del ejecutor la
  aplica). Para el modelo, un 429 recuperado por los reintentos de T43 no invalida; uno no recuperado es una abstención
  técnica que cuenta en el límite del 2 %.

### Enmienda 3 de la regla de T44 (antes de cualquier etapa o brazo nuevo), 2026-12-12

- **El brazo base anterior es inválido y no cuenta**: 33 abstenciones técnicas (12, 6 y 15 de 105) por el guarda de
  tamaño del evaluador (`eval/run.ts:93`, 64 KiB), que el chat no tiene (confirmado por A04). Sus métricas no se abren.
- **Contenido de los brazos, por revisión**: la etapa base y el brazo base usan revisiones de `main` (las que consten en
  sus informes, tras integrar T54) **que solo difieren en `docs/`, `eval/resultados/` y, para enmiendas anteriores a
  leer cifras, `eval/PRERREGISTRO.md`** (los informes de la etapa
  se comitean antes del brazo, porque el ejecutor se niega con `eval/` sucio; con la copia propia del BOE en uso: el chat lee el texto de la copia).
  La etapa y el brazo T44 usan esa revisión más **solo** los archivos de T44 (`src/pipeline/prompts.ts`,
  `src/pipeline/run.ts` en `relajaciones`, y sus tests).
- **Límite de entrada** (sustituye a los 64 KiB): cada petición que no es del planificador cuya estimación (un token por
  byte, cota superior) pasa de 95.000 se cuenta con `messages.countTokens` (por debajo no puede pasar), y se corta por
  encima de **95.000 tokens** (bajo el escalón de precio de Haiku de 100.000), como
  abstención técnica con causa `cota_entrada`, que cuenta para el 2 %. Un fallo del contador (`contador_tokens`) también
  es técnica y cuenta (`eval/run.ts:574-576` solo excluye `etapa_busqueda`). El guarda se mantiene aunque T52 cobre el
  escalón: acota la cota previa dentro del tope; el chat no lo tiene y eso se declara. Cota previa: **3,62 € por réplica
  con verificador** (estimador, T48), 10,86 € por brazo de 3 réplicas; registro de gasto al sellar: 2,03201 € y 3.621 cargos.
- **Frescura de la copia**: justo antes de cada brazo y de cada etapa se ejecuta `pnpm boe:sincronizar`; el coordinador
  anota la marca (`boe_copy_checkpoint.started_at`) y el registro de gasto antes y después en la nota de evidencia (el
  informe del ejecutor no tiene ese campo), y el brazo termina antes de marca + 24 h (si no, se invalida).
- **Etapa de búsqueda** (`pnpm eval --etapa busqueda --replicas 3`, informes `<lote>-busqueda-r<n>.json`, 3 réplicas por brazo, base
  y T44, sin facturar nada después del planificador): la métrica es el alcance de `docs/evidencia/2026-12-12-alcance.py`
  (huella sin cambios), que en la etapa lee solo `candidatas`: recuperación pura. Todos los casos deben ser abstenciones (las
  rechazadas tras el planificador, motivo `llm_no_disponible` con causa `etapa_busqueda`; además `sin_evidencia`,
  `fecha_por_precisar` o técnicas, que cuentan para el 2 %); **una respuesta o una «mitad evidencias» distinta de 0
  invalida la réplica**. **Solo puede parar**:
  si el peor alcance de T44 no supera al mejor de la base, T44 no pasa a brazos de pago. Nunca adopta.
- **Cortes previstos**: los casos de la etapa cuya `causaTecnica.tokensEntrada` (tokens contados) pasa de 95.000 (no el
  campo `peticionesGrandesRechazadas`, que cuenta por bytes estimados). Si alguna réplica
  de la etapa prevé más de 2 cortes, no se lanza ningún brazo de pago y la cuestión del límite va al propietario.
- **Nada se solapa**: durante una etapa o un brazo no corre nada que escriba en `llm_spend` ni que llame al BOE (los
  embeddings de OpenAI no cuentan, y su código corre desde su worktree porque `src/` está congelado en `main`).
- **Antes de la etapa base**: una pregunta real con un `fetch` que registra las rutas no debe pedir ningún `/texto` (el
  chat lee la copia).
- **Validez, con un solo script**: `docs/evidencia/2026-12-12-validez.py`, sha256
  `84b2a0e8dac46677500675f341babdc12ff199c4b7fc5df5452cc3eb65b24ad1` (la validez es la del ejecutor, `resumen.codigoSalida == 2`, con el 2 % sobre
  la batería; además, en una etapa ninguna respuesta, y todo informe trae `costeEur`; más de 2 cortes previstos no
  invalida, detiene los brazos de pago;
  respuestas, que deben ser 0 en una etapa; cortes previstos; corte del BOE; coste). La forma del informe de etapa es la que
  escribe `pnpm eval --etapa busqueda` (A07 la generó con el ejecutor sobre la v1.1).
- **Caché de búsquedas**: no es neutral (A07: un resultado vacío guardado puede tapar una norma durante 7 días). Justo
  antes de cada etapa y de cada brazo se vacía `search_cache` (la copia de las normas no se toca) y el coordinador anota
  las filas borradas en la nota de evidencia. Es una diferencia declarada con el chat (que guarda 7 días); las réplicas de
  una misma invocación sí comparten la caché.
- **T56** (índice) no toca el camino del chat: se integra antes de la etapa base o después del último brazo, nunca entre
  medias; su exportación corre desde su worktree.
- **Orden de T44**: no se integra hasta que termine el brazo base; su etapa y su brazo corren desde el commit de su rama,
  y sus informes se comitean en `eval/resultados/` de `main`.

## Regla de adopción de T44B (verificador), fijada antes de lanzar su brazo (2026-12-12)

- Motivo: el brazo T44 no se adopta (P0 4, 5 y 7; `docs/evidencia/2026-12-12-brazos.md`). Las 16 respuestas de T44 y
  las 7 de la base en casos de abstención esperada pasaron todas por un verificador a favor. Los 8 casos distintos piden
  decidir un caso concreto al que le falta un hecho. El propietario aprueba un segundo candidato y su brazo de pago
  («todo si», 2026-12-12).
- **Candidato**: un commit en la rama `codex/busqueda` que es `412e61e` más **solo** `src/pipeline/verificador.ts` y
  `tests/pipeline/verificador.test.ts`. En `VERIFIER_SYSTEM` se añade, tras la línea de la premisa falsa y sin tocar
  las demás, esta línea literal: «Marca responde como false si la pregunta pide decidir un caso concreto y la respuesta
  depende de un hecho del caso que ni la pregunta ni la evidencia aportan: exponer la regla general no contesta esa
  pregunta. Esta condición prevalece sobre la respuesta parcial.» El brazo corre desde ese commit. Antes de lanzarlo se
  comprueba que `git diff --name-only 56e5a7c <commit>` solo da `docs/`, `eval/resultados/` y los archivos de T44 y
  T44B, y su hash se anota en la evidencia. Así el juez es el de la base (juez v2, sin T60) y la comparación sigue
  siendo el lote base `e5031d58`.
- **Sin cambios respecto de la regla de T44**: la base (lote `e5031d58`), los scripts con sus huellas
  (`2026-12-12-validez.py` `84b2a0e8…`, `2026-12-12-alcance.py` `99d427dd…`) y las guardas, cada una con el peor valor de
  las 3 réplicas: alcance A ≥ 54 de 80, `tasaCitasCorrectas` ≥ 0,95, `vigenciaFalsa` 0, `p0` ≤ 3 y `cobertura` ≥
  0,26667. También el protocolo: `boe:sincronizar` con su marca, `search_cache` vacía, registro de gasto, cargos, id
  máximo y reservas antes y después, D3 sin redondear, fin antes de marca + 24 h e informes comiteados antes de calcular.
  Cota previa: la del estimador (unos 10,9 €); se esperan ~0,7 €.
- **Configuración comprobable**: en las tres réplicas, `revisionGit` es el commit de T44B, y `juez` (`juez-v2`),
  `bateria` (`v1.1`), `sha256Bateria` (`7f80f13d…`), `fuente` (`boe-vivo`), `modelo` (`claude-haiku-5-5`), `umbral`
  (0,3), `esfuerzoRedactor` (`medium`), `verificador` (verdadero), `implicacion` (falso) y `precios` son iguales a los
  de los informes de T44 (`96f79f5a`). Si alguno difiere, el brazo no se compara.
- **Sesgos declarados**: es el segundo candidato sobre el mismo conjunto de desarrollo (v1.1), y se diseñó después de
  leer las respuestas del brazo T44. La línea nueva se escribió de una vez, como principio y sin palabras de los casos.
  Esta comparación decide la adopción; no afirma calidad (eso lo hará la v1.2 sellada).
- **Límites declarados**: el efecto de T44 y el de T44B no se separan. `main` ya incluye T59 y T60 (que cambia el juez)
  y quizá T58, y el brazo no los lleva. Si se adopta, se integran T44 y T44B sobre `main`, y la siguiente medición usa
  el juez v3.
- **Si no se cumple**: T44B no se adopta, y no hay tercer candidato sin el propietario.

### Enmienda 1 de la regla de T44B (repetición), antes de abrir ninguna métrica del primer lote (2026-12-12)

- El primer brazo T44B (lote `823301d9`) es inválido: r3 tiene 3 técnicas de 100 (`codigoSalida` 2; *nota A09:* 3 de 105 sobre el umbral, una de un canario). Diagnóstico en
  `docs/evidencia/2026-12-12-brazos.md`. No se ha abierto ninguna métrica suya.
- **Repetición**: mismo candidato `3d3e3ed`, mismas guardas, base, scripts y protocolo; tres réplicas nuevas en una sola
  invocación (`--replicas 3`). No se mezclan réplicas de los dos lotes.
- El primer lote no se abre hasta cerrar la repetición, y entonces solo como informativo: no decide nada.
- El límite del 2 % de técnicas no cambia.
- **Una sola repetición**. Con unas 0,8 técnicas por réplica (7 en 9 réplicas, orientativo), cerca de 1 de cada 8
  brazos saldría inválido por azar. Si la repetición también es inválida, se para y el dato va al propietario.

## Juez v3, declarado antes de cualquier medición nueva (2026-12-12)

- **Qué cambia respecto del juez v2**: solo T60 (`07d21e0`): `sinEtiquetas` (`src/core/normalize.ts`) quita únicamente
  etiquetas HTML y conserva `<` y `>`. Afecta al juez porque `auditDraft` y `verifyQuote` pasan por `normalizeText`.
  `eval/judge.ts` no cambia.
- **Efecto esperado**: una cita que omite comparaciones de la fuente deja de contar como literal. ~~Más estricto, nunca
  más permisivo.~~ *Corrección (auditoría A09, 2026-12-13):* «nunca más permisivo» **estaba mal**. Con una fuente que
  contiene `< 500` y `> 100`, el juez v2 recortaba la cita (`too_short`, P0 `cita_inventada`) y el v3 la conserva y la
  aprueba: v3 puede aprobar lo que v2 rechazaba. Tampoco valida un catálogo HTML, solo formas de etiqueta. No se ha
  medido su efecto sobre los brazos de juez v2.
- **Comparabilidad**: las mediciones con juez v2 (brazos base, T44 y T44B) no se recalculan ni se comparan con las de
  v3. Toda medición nueva declara `juez-v3` (constante `JUEZ` de `eval/run.ts`, que hay que subir de versión antes de
  medir).
- Quedan para un juez v4, sin fecha: unidades en singular (`src/core/audit.ts:28`), derecho extranjero y descarte por
  cláusula (`eval/judge.ts:117-127`) y desempate alfabético (`src/core/vigencia.ts:22`).

## Búsqueda local (T61, T64) y concurrencia (T62): control y prueba del sistema, fijados antes de medir (2026-12-12)

- **Contexto**: el propietario decidió la arquitectura («todo a nuestra base de datos, el BOE solo para sincronizar» y
  «lanza todas las preguntas al mismo tiempo»). T61, T62 y T64 están en `main`. Esto **no** decide si se adoptan: controla
  que la búsqueda local no empeora la recuperación y prueba que el sistema aguanta la concurrencia.
- **Condiciones comunes**:
  - `main` en la revisión que conste en los informes, con las migraciones 004 y 005, y `pnpm indice:cargar` justo
    después de `boe:sincronizar`. Hacen falta 0 trozos con `norma_copy_updated_at` a NULL y 0 con versión distinta de la
    de su copia.
  - Juez v3. Nada más escribe en `llm_spend` ni corre un `verificar` durante cada medición (sus tests usan la base del
    proyecto, pjm #0012).
  - Antes y después de cada medición se anotan el registro de gasto, los cargos, el id máximo y las reservas. D3 sin
    redondear.
  - Máquina: 14 CPU, VM de colima con 8 GB, Firecrawl apagado. `boe_trozos` sin tuplas muertas (`n_dead_tup` 0 tras el
    autovacuum de las 17:02 UTC). Postgres con `max_connections` = 100.
- **Configuración comprobable** en cada informe:
  - `revisionGit` de `main`;
  - `juez` `juez-v3`, `bateria` `v1.1`, `sha256Bateria` `7f80f13d…`, `modelo` `claude-haiku-5-5`;
  - `verificador` verdadero e `implicacion` falso;
  - `concurrencia` la del paso, `modeloRedactor` ausente (T58 sin activar);
  - `consultasBoe` vacío. Si tiene alguna consulta, la réplica no vale.
  - `fuente` sigue diciendo `boe-vivo`: depende de que el ejecutor monte el vigilante del BOE (`opciones.boe`), no del
    conector, y se declara.
  - Se informan las abstenciones por `reason`: `fuente_no_disponible` y `presupuesto` delatan fallos de la copia o del
    tope.
- **0. Prueba de carga gratuita** (sin modelo ni gasto; `docs/evidencia/2026-12-12-carga-busqueda.ts`, sha256
  `c3f6742af08b72a418d9cf95affcaef6d5d6f28b8dafc3247800aa80a08407f9`; corregida antes de medir la ruta de importación, que daba ERR_MODULE_NOT_FOUND, y con ello la
  huella anterior `4d7973cc…`):
  - Tiene dos juegos de consultas: el banco de 20 consultas de T61 (1 y 50 a la vez, para comparar con su línea) y
    consultas deterministas de la batería v1.1 (1, 10, 50, 100 y 500 a la vez).
  - Las consultas de la batería llevan hasta 3 palabras del título de la norma esperada y el primer término clave del
    caso, porque los `intentos` no separan título y frases. El script imprime 5 de ellas.
  - Cada escalón se repite 3 veces, con `PG_POOL_MAX` en 20 y en 80.
  - Informa la mediana, el p95, el máximo, los errores con su mensaje, los vacíos y las conexiones.
  - Solo informa. Un error de conexión o de tiempo agotado detiene los pasos 1 y 2 hasta diagnosticarlo.
- **1. Etapa de búsqueda local**: `pnpm eval --etapa busqueda --replicas 3`, con concurrencia 1, la misma que la etapa
  T44.
  - Solo factura el planificador. Se esperan ~0,07 €.
  - Validez de `2026-12-12-validez.py`. Métrica: alcance de `2026-12-12-alcance.py`, sobre las candidatas.
  - **Control de no inferioridad**: el peor alcance de las 3 réplicas debe ser ≥ 61, el peor de la etapa T44 con el BOE
    (`docs/evidencia/2026-12-12-etapas-busqueda.md`: 64, 66 y 61), que usó el mismo planificador. Se informa además el
    caso a caso frente a T44.
  - Una segunda pasada con `--concurrencia 10` (otros ~0,07 €) solo informa.
  - Si no llega a 61, no se lanza el paso 2. El arreglo es un candidato nuevo con una sola remedición, y no se itera
    contra la v1.1: el juicio de fondo espera a la batería ancha. No se vuelve al BOE.
- **2. Prueba del sistema por escalones**, solo si el paso 1 cumple:
  - `pnpm eval --replicas 3 --concurrencia N`, con N = 10, 25, 50 y 100. Con 100 van las 100 preguntas de cada réplica
    a la vez. *Nota A09 (no cambia la regla):* son 100 trabajadores para 105 casos (100 ordinarios y 5 canarios).
  - Cada escalón es un lote de 3 réplicas. Cota del estimador por escalón: unos 10,9 €; se esperan ~0,7 €.
  - **Guardas absolutas que detienen los escalones**: `tasaCitasCorrectas` ≥ 0,95 y `vigenciaFalsa` = 0, el peor de 3. La
    validez es la de siempre: ≤ 2 % de técnicas, y un 429 no recuperado es técnica.
  - Solo informan: P0 y cobertura (sus umbrales salían de una base con juez v2), las abstenciones indebidas y por
    `reason`, la duración de la réplica, y la mediana y el p95 por caso.
  - Lo que mide la prueba son técnicas, 429 y latencias. Las diferencias de calidad entre escalones **no** se atribuyen
    a la concurrencia.
  - **No se compara** con los brazos de juez v2 (base, T44 y T44B). No se afirma «funciona» ni «mejora».
  - Si una réplica de un escalón es inválida, se diagnostica y se repite ese escalón una sola vez.

### Enmienda 1 de la regla de la búsqueda local (candidato de orden), antes de remedir (2026-12-12)

- El paso 1 no se cumple (alcance 65, 60 y 62; peor 60 < 61; `docs/evidencia/2026-12-12-busqueda-local.md`). El paso 2
  queda retenido.
- **Candidato** (fijado antes de medir; principio sin nombres de normas ni de casos). En `search`, entre las normas que
  cumplen el contrato, `rankNormas` sigue mandando (estatal, no agotada, rango), y **dentro de cada clase** el desempate
  es por relevancia del título con la palabra tal como se escribe, en lugar de por `doc_id`:
  `ts_rank_cd(to_tsvector('simple', public.unaccent(título)), plainto_tsquery('simple', public.unaccent(palabras del
  título)), 1)`, de mayor a menor, y a igualdad, por `doc_id`. Después se corta a `limit`. Sin palabras de título, o con
  relevancia empatada, el resultado es **idéntico** al de hoy. El contrato no cambia: todas las palabras del título y
  cada frase, sin unión.
- **Comprobado gratis antes de escribirla** (evidencia, «Comprobación gratuita del candidato de orden»): 3 consultas de
  la v1.1 del diagnóstico y las 20 del banco de T61 (`docs/evidencia/2026-12-12-sonda-candidato.ts`). Se descartó una
  variante que ponía la relevancia por encima de `rankNormas` porque sacaba de las 3 primeras leyes principales fuera de
  la batería. No se ajusta mirando más casos de la batería.
- Antes de la remedición se repite el paso 0 (informativo) tras T65 y tras el candidato, con el script corregido
  (`docs/evidencia/2026-12-12-carga-busqueda.ts`, sha256 `860fe8fca3c69ad812cc5cc5f69a05650a44d9d6d6fbdc9cde179e7039b71191`: con menos búsquedas a la vez que consultas,
  cada ronda las recorre todas; la versión anterior, con 1 a la vez, solo medía 3).
- Se mide sobre `main` con T65 (rendimiento del filtro por frase, misma semántica) **y** el candidato; se declara. El
  commit del candidato se anota en la evidencia antes de lanzar.
- **Misma regla y condiciones que el paso 1**: etapa de búsqueda con concurrencia 1, 3 réplicas, umbral **≥ 61** (peor de
  3), validez, D3 y configuración comprobable. **Una sola remedición.** Se informa el caso a caso frente al lote
  `94e1d6d0`: reordenar puede perder casos que hoy se alcanzan.
- **Sesgo declarado**: el candidato se diseñó tras leer el caso a caso de la v1.1 (conjunto de desarrollo). La
  clasificación confirma 3 casos por orden (Estatuto); el resto no lo cubre este candidato. *Nota (auditoría A09, sin tocar la regla):* «confirma» decía
  más de lo comprobado; el patrón respalda probar el desempate, no una causa única (`docs/evidencia/2026-12-12-busqueda-local.md`).
- **Si vuelve a fallar**, se para y el dato va al propietario. El juicio de fondo de la búsqueda local espera a la
  batería ancha. No se vuelve al BOE.

## Regla de la beta («el chat funciona»): criterios de la v1.2 sobre D20, fijados antes de construir la batería (2026-12-14)

- **Autoridad**: el propietario (14/12): «lo más importante ahora mismo es demostrar que el chat funciona, porque sin
  eso no hay producto», y, ante la opción 1 de Claude (D20 con citas al 100 % y P0 = 0), «mantén el 80 % de D20 y
  séllalo». Decide la afirmación de F6-V12. No sustituye a las reglas de adopción de cada palanca.
- **Cambios sobre D20** (versión nueva, nunca a la baja): cobertura ≥ 0,80, como en D20; citas correctas de 0,95 a **1**;
  se añaden **P0 = 0** y **errores técnicos ≤ 1 %**.
- **Alcance**: solo los criterios. La composición de la v1.2 (tamaños, estratos, mitades, semilla e ids de las dos
  mitades) se sella aquí con la huella de cada mitad, tras la auditoría de Claude de F0-BATERIAS y la muestra validada
  por el propietario. **Solo cuenta la mitad ciega.** La validación del razonamiento de F0-BATERIAS (respuestas
  oficiales y juez de otra familia) queda fuera de esta regla y se sella aparte; esta es condición necesaria.
- **Custodia**: ninguna sesión que trabaje el chat abre los casos de la mitad ciega ni sus resultados caso a caso.
  Cada intento queda en el informe, también los fallidos.
- **Juez**: se declara aquí antes de sellar la mitad ciega (v3, o v4 con sus arreglos pendientes:
  `src/core/audit.ts:28`, `eval/judge.ts:117-127`, `src/core/vigencia.ts:22`). Con P0 = 0, un falso positivo del juez
  hace fallar la medición: se recomienda el v4 antes del sello. Después no se toca.
- **Medición**: una sola, con la configuración congelada y declarada en el informe (revisión de `main`, modelos,
  verificador, índice y copia), 3 réplicas de la mitad ciega. Cada criterio se juzga con la **peor de las 3**, con las
  definiciones de `eval/judge.ts`.
- **Criterios (todos a la vez)**:
  - `cobertura` ≥ 0,80 (respondibles aprobados entre respondibles).
  - `tasaCitasCorrectas` = 1 y `vigenciaFalsa` = 0.
  - `p0` = 0. Incluye `afirmo_sin_fundamento`: responder a un caso de abstención esperada es P0, así que obliga a
    abstenerse en todos esos casos.
  - `erroresTecnicos` = 0 en toda la réplica, canarios incluidos (enmienda 2).
- **Veredicto**: lo calcula, sobre los campos del informe, un script cuyo sha256 se sella aquí antes de medir. No valen
  el código de salida de `eval/run.ts` ni su campo `v1Aprobada` (`etiquetaLote` en `eval/run.ts`), que aplican la puerta antigua
  (citas 0,95, sin P0).
- **Validez**: invalidan la réplica un canario aprobado o sin veredicto, cualquier error técnico o
  cualquier consulta al BOE durante la medición. Una réplica inválida se diagnostica y se repite una sola vez.
- **Informa sin decidir**: abstenciones indebidas y por `reason`, coste por caso, latencia mediana y p95, y resultados
  por estrato.
- **Si no cumple**, no se ajusta el juez ni la batería para aprobar: se trabaja con la mitad de desarrollo y se sella
  una mitad ciega nueva. Si cumple, se dice «cumple la regla de la beta en la v1.2 ciega», con esa precisión.

### Enmienda 1 de la regla de la beta (alcance F6-CHAT), antes de construir la batería (2026-12-14)

- El propietario separó la medición: «sí, sepáralo en F6-CHAT y F6-V12 completa». La regla de la beta decide
  **F6-CHAT**: el chat sobre el corpus del BOE ya cargado, con la mitad ciega de la batería de F0-BATERIAS. Los
  criterios no cambian.
- **El juez debe comprobar la conclusión.** F4-HECHOS mostró (registro de la mesa, 14/12 16:05) que con el juez v3
  aprueban a la vez una conclusión y la contraria cuando las citas son literales, y que `sin_evidencia` aprueba sin
  nombrar el dato que falta. Sin eso, la cobertura y P0 = 0 podrían cumplirse con respuestas equivocadas. F6-CHAT
  exige el juez v4 de F6-JUEZ4, declarado aquí antes de sellar la mitad ciega: la conclusión se coteja con el oro
  del caso y una abstención por falta de un hecho tiene que nombrarlo.
- **Identidad**: la batería de F6-CHAT no se llama `v1.2` (para que no la marque `v1Aprobada`); su id se fija al
  sellarla. La mitad ciega se gasta en su única medición: F6-V12 necesita otra, con su propio sello.
- **Qué permite**: cumplir levanta la pausa de los demás planes. No autoriza afirmaciones comerciales, que siguen
  esperando a la v1.2 ciega de F6-V12 (plan de empresa §12).
- F6-V12 completa (comprobador, avisos, fuentes nuevas y validación del razonamiento) se mide después, con su
  propia regla o una versión nueva de esta, sellada antes de su batería.

### Enmienda 2 de la regla de la beta (tolerancias, tamaño y gasto), antes de construir la batería (2026-12-14)

- **Corrección de Claude.** «Errores técnicos ≤ 1 %» **estaba mal**: aflojaba el método vigente, que exige cero errores
  técnicos para que una ejecución sea válida (`docs/conocimiento/paginas/metodo-evaluacion.md`). Rige el método: una
  réplica con un error técnico es inválida y se repite una sola vez.
- **Tolerancias** (el propietario, tras ver que con ceros en todo y 1.800 respuestas habría que fallar menos de 1 vez
  de cada 1.000, y que hoy se falla en ~1,4 de cada 100, eligió «ceros donde duele»), peor de 3 réplicas:
  - cero casos con P0 `cita_inventada`, `vigencia_falsa` o `jurisdiccion_ajena`;
  - P0 `afirmo_sin_fundamento` (responder cuando tocaba abstenerse o frases sin respaldo) en ≤ 0,5 % de los casos
    ordinarios;
  - `tasaCitasCorrectas` ≥ 0,99 (sustituye a «= 1»);
  - `cobertura` ≥ 0,80, sin cambios.
- **Tamaño de la mitad ciega de F6-CHAT**: 600 casos ordinarios (480 respondibles y 120 con abstención esperada) y
  12 canarios, en 6 materias × 6 tipos. Se generan desde la copia del BOE con la conclusión correcta calculada por
  programa (el oro estructurado que coteja F6-JUEZ4). Las preguntas reformuladas por un modelo forman un estrato
  declarado. La composición exacta, la semilla y la huella se sellan aquí antes de la medición.
- **Gasto**: el propietario autoriza hasta 60 € para F6-CHAT (generación y medición), aparte del tope de F4-PALANCAS,
  con reserva antes de cada llamada (D3).

### Versión del ejecutor para mediciones desde el 15 de diciembre de 2026

Desde el cambio 7357ab8 se exige **cero errores técnicos** en cada réplica, incluidos los canarios,
tanto en búsqueda como en respuesta.
Las referencias al 2 % del juez v2, T44, T44B y las pruebas de búsqueda local y concurrencia describen el
instrumento anterior. Se conservan para interpretar sus informes. Una ejecución nueva con el
instrumento actual se identifica por revisión y no se mezcla con aquellas series. Esta nota no
cambia la regla de la beta, su enmienda 2 ni el requisito de sellar el script de veredicto.

### Custodia de F0-BATERIAS antes de generar la mitad ciega (15/12/2026)

Aclaración de la composición en «Alcance» y en la enmienda 2 por orden del propietario.
La semilla, los ids ciegos y su composición exacta quedan sellados por huella SHA-256.
Los valores permanecen fuera del repositorio, en poder del custodio independiente.
La generación privada requiere aprobación expresa del generador tras D33 con versión y
commit. Se aplica el [protocolo de custodia](../docs/evidencia/2026-12-14-baterias-protocolo.md).
El sello previo a la medición requiere la muestra validada por el propietario y el juez declarado.
Esta aclaración conserva los criterios, los tamaños, las tolerancias y el límite de gasto.
