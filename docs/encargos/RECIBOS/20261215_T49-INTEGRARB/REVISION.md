# T49-INTEGRARB · #0165

integrar la rama: NO
verificado: SÍ (94 casos focales, 378 de herramientas, verificar --sin-mutantes con 2170 aprobados y uno omitido, saber lint. Las cuatro órdenes dieron 0 al repetirlas. CLI fuera del patrón de mutación.)

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P2. En herramientas/codex.mjs, líneas 503–510, se restauran configuración y resumen antes de validar el reintento. Si se rechaza, solo se recupera el índice. La sonda de coordinación confirmó la pérdida del resumen local.
- P2. En las líneas 37 y 426–429, la lectura UTF-8 de nombres sustituye bytes inválidos por U+FFFD. Podría confundirse una ruta distinta con la autorizada. Validar los bytes antes del cotejo en las tres fases.
- P3. En las líneas 443–450, el primer veto de Stryker oculta las demás rutas prohibidas. La sonda con una configuración reservada y ajena.md confirmó el diagnóstico incompleto.

Solo se tocaron los dos archivos autorizados de herramientas. Se conserva la entrega para la corrección C.

Aprendido: [[encargos-codex]]

## Commit

fix(herramientas): T49-INTEGRARB, comprobar el alcance de cada integración

Propuesta devuelta por pérdida de estado local y cotejo incompleto.
