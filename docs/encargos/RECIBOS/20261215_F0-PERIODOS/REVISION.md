# F0-PERIODOS · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (177 focales, 2323 generales con una omitida en repetición, 294/304 estrictos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 detecta #0252. La segunda barra puede separar una fecha independiente. Reproduje 512 fallos de 640 en regla-separador.cjs frente a cero en main. Sí pasan 1920 controles de períodos y 2408 de años. El primer intento general arrojó 16 fallos de copia local, sin causa aislada. Repetí la orden intacta con éxito. Cotejo íntegro de 346 mutantes en seis tramos, 42 CompileError, 9 Survived, un RuntimeError contado en el denominador, cero descuentos por timeout.

Aprendido: nada nuevo

## Commit

fix(plan): distinguir la segunda tarifa de la fecha independiente

Se devuelve para corregir la pérdida de fecha con barra separadora.
