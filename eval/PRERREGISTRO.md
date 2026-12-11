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
