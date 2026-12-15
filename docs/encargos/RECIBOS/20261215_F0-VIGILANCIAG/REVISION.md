# F0-VIGILANCIAG · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (192 focales, 2265 generales y una omitida, 644/737 estrictos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 #0253. La denegación del caso filtra el mensaje de una abstención devuelta porque solo se reconstruye el diagnóstico en catch. En eval/run.ts las líneas 685 y 511 publican el mensaje del conector. Extender la regla a la salida en memoria y disco. Cotejé los 1196 mutantes en cinco tramos sin diferencias. Excluí 459 CompileError y desconté cuatro Killed por tiempo agotado de Vitest. Los cuatro Timeout cuentan en el denominador.

Aprendido: nada nuevo

## Commit

fix(eval): proteger el diagnóstico ante denegaciones concurrentes

Se devuelve para cubrir la abstención devuelta por el conector.
