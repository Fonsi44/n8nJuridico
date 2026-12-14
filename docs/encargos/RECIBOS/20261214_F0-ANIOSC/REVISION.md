# F0-ANIOSC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (111 focales, 2071 pasan y una omitida, 259/271 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. Los 2016 casos originales pasan y los seis tramos coinciden con la instrumentación completa, 95,57 % incluyendo un error de ejecución.
- D32 P2 confirmado. «a partir de 2018 o 900 euros» pierde la ambigüedad y «multa de 2018 o 1.500 euros en 2015» pierde la fecha independiente. Amplié regla-anios.md y su oráculo a 2408, 272 rojas. Exigir indicio positivo de cantidad para de/del y aceptar la segunda cantidad con agrupación convencional de millares.

Aprendido: nada nuevo

## Commit

fix(pipeline): F0-ANIOSC, reconocer la unidad de la segunda alternativa

Pendiente de cerrar los millares agrupados y la evidencia cuantitativa.
