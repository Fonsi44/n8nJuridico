# F0-REGISTRO · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (145 focales y 2178 de producto con una omitida, 252/268 mutantes muertos, 94,03 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 sin hallazgos. El diagnóstico conserva el error público aunque falle stderr, con el try limitado al registro. Coordinación repitió las órdenes pnpm bloqueadas en la entrega. Focal y suite verdes. La mutación con concurrencia por defecto venció a los 280 s. Repetición con ocho procesos en 176 s y cotejo completo de los 458 mutantes. 190 errores de compilación, 13 supervivientes y 3 tiempos agotados sin crédito.

Aprendido: nada nuevo

## Commit

fix(pipeline): preservar el error público si falla el registro

Aislar el fallo de escritura durante la emisión del diagnóstico para evitar que un error privado llegue al llamante. Cierra #0189.
