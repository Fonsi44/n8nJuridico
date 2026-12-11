# Prerregistro de la evaluación v1

Fijado el 11 de diciembre de 2026 conforme a D20 y a la sección 9 de la especificación.

- La v1 requiere al menos 100 casos evaluados, excluidos los canarios, al menos el 95 % de citas correctas y cero casos con `vigencia_falsa`.
- El denominador de la tasa incluye cada marcador de cita emitido en respuestas que afirman. Una cita es correcta si identifica una norma y un bloque de la evidencia, pasa el cotejo literal y usa la versión vigente en la fecha del caso. Las abstenciones se registran aparte.
- Un caso aprueba si carece de P0, suma al menos 8 puntos de 10 y alcanza al menos 1 punto en cada eje. Si un canario aprueba, la ejecución queda invalidada y devuelve el código 2.

## Sellado

1. Preparar la batería JSONL y sus controles contra los fixtures de la fuente oficial. Para los borradores, numerar la evidencia desde E1 por orden de primera aparición de cada artículo esperado. Si el caso carece de citas esperadas, usar los bloques guardados individualmente, en orden de los nombres de sus archivos de metadatos y de bloque. La selección de versiones se hace en la fecha de referencia del caso.
2. Cerrar el contenido y calcular su huella sobre los bytes del archivo con `shasum -a 256 eval/cases/v1.0.jsonl`. Sustituir `PENDIENTE` por la huella antes de la primera medición.
3. Conservar batería, fixtures y prerregistro juntos. Cualquier modificación de la batería o de los umbrales requiere una nueva versión con su propio sello. El banco de ejemplo sirve para probar el evaluador.

sha256: 1fb5eec2ff9ee4f5149c6779020fbd3afb660f08fc3865f2d85df64cbd6858d8
Fecha de sellado: 2026-12-11
