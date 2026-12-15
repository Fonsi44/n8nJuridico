# F0-VIGILANCIAE · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (135 focales, 2208 generales y una omitida, cotejo 1180 exactos, 642/732 estrictos, D32)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

La separación entre vigilancias y el mensaje del primer corte responden a #0224 y #0225. D32 detectó dos defectos confirmados en el código. #0230 P1 en run.ts:674–679 publica la excepción envuelta de otro caso que también recibió la denegación. #0231 P2 en run.ts:38–46 se expone el intento mutable y sus consultas a través del error transitorio. La regla F separa la atribución del corte de la obligación de sanear cada rechazo y exige estado privado.

Aprendido: nada nuevo

## Commit

fix(eval): aislar vigilancias y proteger los diagnósticos concurrentes

Pendiente de reparar #0230 y #0231 en el acumulado.
