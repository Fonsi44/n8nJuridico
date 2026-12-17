# F4-SINCITA

integrar la rama: SÍ
verificado: SÍ (63 focales, 3767 generales y una omitida, mutación neta 100 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

Cotejé los dos archivos contra codex.diff. El redactor debe elegir el pasaje antes de afirmar, mantener la cita y su marcador en la línea y comprobarlos. Las pruebas fijan el lugar de la instrucción y comprueban ejemplos con el juez. No demuestran por sí mismas mejora en el modelo. El auditor literal puede admitir una paráfrasis contradictoria junto a la cita correcta (#0324, reproducido fuera del cambio sin implicación).

Autor, contrato en rojo y luego 29/29, general 3764 y cuatro omitidas. Repetí prompts y judge en cola compartida sin descargas, 63/63. Verificación general sin mutantes 3767 de 3768 con una omitida. Registro en tmp_codex/salidas/mesa16/sc17.check. No atribuyo causa a las tres omisiones adicionales del autor.

Cotejé fuente completa e inventario del informe de prompts.ts. Las 31 claves tienen multiplicidad uno. Cinco errores de compilación quedan fuera. Los 26 puntuables murieron, sin agotamientos implícitos, motivos vacíos, supervivientes ni mutantes sin cobertura. Neto 26/26.

## Commit

fix(pipeline): F4-SINCITA, elegir el pasaje antes de redactar cada afirmación
