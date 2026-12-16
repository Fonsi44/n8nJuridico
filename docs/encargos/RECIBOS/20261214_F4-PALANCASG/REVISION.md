# F4-PALANCASG · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (100 focales, 2044 generales con una omitida y dos contraejemplos reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P2. Un callback de drafting que lanza LlmUnavailableError con sitio etapa_busqueda y clase etapa_parcial permite cerrar como válida la comparación sin acreditar el corte. Exigir evidencia del propio brazo sobre la etapa en que falló.

P2. Con contador rechazado y una traza inválida pendiente de guardar, otra posición aún entra en control. La sonda observó dos llamadas al proveedor en vez de una. Invalidar y liberar antes de esperar el guardado y preservar el resultado previsto para contador_tokens.

El índice coincide con el diff del recibo. Informe del autor con 331 mutantes, 130 errores de compilación y 25 de ejecución excluidos, 155/176 eliminados (88,07 %). Los 21 supervivientes no acreditan el cierre de las dos ventanas reproducidas. Mi repetición agotó los 280 segundos en 180/331 y no certifica el porcentaje.

Aprendido: nada nuevo

## Commit

F4-PALANCASG: devolver por falso corte de búsqueda y control concurrente

Las sondas reproducen dos decisiones inválidas en una comparación que debía cerrarse ante el fallo.
