# F0-CORTE · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (97 pruebas del archivo, 2167 superadas y una omitida en la verificación general, omisión fuera del envoltorio y diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Sin hallazgos de coordinación ni de la revisión independiente. El corte en r2 o r3 después de liquidar 45 micros conserva 55 o 75 en el libro. Los pendientes reflejan solo las réplicas completas. El control negativo falla con la diferencia exacta de 45. La reserva ajena de 7 permanece intacta y los máximos admisibles son 38 y 18. No se repiten llamadas. Solo difiere la prueba, sin fuente que mutar.

Aprendido: nada nuevo

## Commit

test(eval): F0-CORTE, comprobar el gasto al interrumpir una réplica tras liquidar

Verifica con Postgres el cargo parcial, el saldo disponible y la persistencia de los informes anteriores. Cubre #0156.
