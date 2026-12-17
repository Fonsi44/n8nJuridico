# F4-PALANCASUB

integrar la rama: NO
verificado: SÍ (179 focales, 3758 generales y una omitida, 133/146 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: [[trampas-encargos]]

La clonación estructurada recorre el estado interno incluso con el prototipo cambiado.

## Comprobaciones y hallazgos

Repetición local sin red. Suite del autor 3755 y cuatro omitidas. Cotejada fuente contra informe, 300 generados, 154 CompileError, 12 vivos, un agotado excluido del numerador. Sondas de U corregidas. D32 NO, ambos P2 reproducidos con sondaUBP17.cjs en coordinación.

- eval/observacion-articulo.ts:69-81. Pool con query propia y proxy como prototipo acepta la variante y cierra válido, en contra del punto 6.
- eval/observacion-articulo.ts:43-65. Un Map con Object.prototype en extra de la respuesta y getter dentro de un valor ejecuta el getter una vez al copiar. El cierre inválido llega tarde.

Segunda devolución. Regla y contraejemplos en 20261217-061912-regla-uc.md. Recuperar diff para UC.

## Commit

docs(encargos): devolver PALANCASUB por dos fallos de aislamiento
