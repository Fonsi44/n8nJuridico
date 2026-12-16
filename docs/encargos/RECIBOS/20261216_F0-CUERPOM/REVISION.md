# F0-CUERPOM · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (sondas con cliente local, repetición focal y general, tres informes y contraste del inventario)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

1. P2. src/llm/anthropic.ts:249-259,270-294. Un Proxy de un array con una fila propia de asesor puede devolver una longitud estable de -1 o 0. Sin éxitos visibles se liquida el principal de 15 microeuros y se omiten los 15 de la fila. El control liquida 30. La comprobación de Array.isArray y de estabilidad de longitud no acredita el dominio de índices.
2. P3. src/llm/anthropic.ts:98-106,278-284,310-315. Si el getter de type de la fila lanza pg.DatabaseError, se conserva la reserva y se bloquea, pero el diagnóstico gasto/DatabaseError atribuye el fallo a la base de datos. El desglose debía dar gasto/Error.

Los dos casos requieren un cliente inyectado. No hay evidencia de incidencia en el JSON del proveedor. Para N se pide delimitar el dominio de contenedores fiables y separar la clasificación de los fallos de lectura de la de los fallos al liquidar.

## Verificación

Salida 0 y resultado presente. Parche cotejado sobre HEAD en el worktree, limitado al proveedor y su prueba de cuerpo. En tmp_codex/salidas/mesa16 del principal constan F0-CUERPOM.d32.md, sondaM2.cjs y sondaM2.log con la reproducción de ambos fallos y el caso adicional de longitud cero. sondak.M.log y sondaL2.M.log confirman las correcciones anteriores. pruebasm.log registra ambos oráculos, la sonda de J, 1001 focales y 3287 generales con una omitida, todo con salida 0.

m.py cotejó la fuente y el inventario con los tres informes conservados en m16.reportes. Coinciden los 352 mutantes. 172 errores de compilación, 169 muertos, 10 vivos y un agotado. Descontados tres muertos solo por tiempo de Vitest, 166/180 netos (92,22 %).

Aprendido: D34

## Commit

fix(llm): F0-CUERPOM, devolver por omisión de cargos y clasificación de errores del desglose
