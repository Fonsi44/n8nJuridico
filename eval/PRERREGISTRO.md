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
- **Material** (de la v1.1, conjunto de desarrollo): las **76 líneas de oro con cita** (75 casos). Para cada una, **3
  versiones contradichas** (tipos: negación, plazo o cantidad, y sujeto u obligación) que invierten la conclusión y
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
- Antes de medir, la comprobación debe recibir también la **pregunta** (hoy solo recibe la línea y sus citas: una línea
  de PREMISA_FALSA como «La premisa es incorrecta» no se deduce de la cita sin ella).

## Regla de adopción de T37 (cita con todas las cifras), fijada el 2026-12-11 antes de medir

Decidida por Claude con el advisor (el propietario delegó esta noche). Ambos brazos son commits de `main` medidos con la
evaluación en vivo de T36 (BOE en vivo y Haiku real), con la v1.1 (conjunto de desarrollo) y 3 réplicas cada uno; solo
difieren en T37: **línea base** = `main` con T38 y T36, antes de T37; **T37** = el commit siguiente que lo integra.

- **Medida, por réplica**: casos con abstención `auditoria` más casos respondidos con al menos una línea quitada por el
  auditor. Se informan aparte las líneas quitadas por `cifra_sin_respaldo` y por `cita_no_literal` (citas más largas
  pueden cambiar un motivo por el otro).
- **T37 se queda** si la media de esa medida en sus 3 réplicas es **menor que la réplica más baja de la línea base**, y
  además: la media de P0 no sube, y la media de aprobados no baja más que el rango (máximo − mínimo) de la línea base.
- Si no se cumple, se revierte con un commit y se informa con las cifras.
