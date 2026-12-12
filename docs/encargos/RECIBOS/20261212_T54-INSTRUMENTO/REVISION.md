# Revisión de T54-INSTRUMENTO

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Eventos `candidata` y `evidencia` (este, al entrar el bloque en la evidencia, tras la vigencia y antes del
  verificador); el informe guarda en cada caso `candidatasPipeline`, `bloquesPrevios` y el veredicto del verificador.
  154 tests del área, repetidos por el coordinador. Los mutantes por archivo los exige `integrar` al verificar el lote.

Aprendido: [[recuperacion]]

## Commit
feat(eval): el informe guarda en cada caso las candidatas y los bloques previos al verificador (T54-INSTRUMENTO)

Por qué: plan de medición de la recuperación (A05, P1): sin las candidatas y los bloques de cada caso, un rechazo del
verificador o un olvido del redactor contarían como fallo de búsqueda.
Qué: eventos candidata y evidencia en el pipeline; candidatasPipeline, bloquesPrevios y veredictoVerificador en todas las
respuestas del informe, también en la etapa de búsqueda.
Prueba: 154 tests de eval y pipeline contra el Postgres real (repetidos por el coordinador).
