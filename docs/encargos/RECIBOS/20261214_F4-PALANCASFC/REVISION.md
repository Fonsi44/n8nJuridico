# F4-PALANCASFC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (60 pruebas y las dos sondas de sello con directorio corregido, cotejo de mutación y reproducción independiente)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y reproducción

P1 #0142, eval/copia-oro.ts:71-78,93-109,113-127,165-168. En la sección propia se admite una firma dentro de un comentario abierto tras texto, código en línea multilínea o una segunda firma indentada. Se ejecuta una consulta en cada caso. Repetí líneas 92-158 de la revisión en memoria y amplié la matriz en reglas-f4/palancasfc.sh. Nueve controles fallidos incluyendo variantes solapadas. La sección ajena y el positivo funcionan.

#0133 corregido en el parche. Un microsegundo futuro invalida el lado correspondiente. No se integra por procedencia. Exigir firma única visible y cero consultas al fallar, según reglas-f4/README.md. Sin P2 o P3 nuevo.

Cotejé fuentes con mutC3, mutOA y mutOB. Las 624 claves de oro coinciden con mutO. Oro 424 muertos, 22 supervivientes, uno sin cobertura, tres agotados y 174 errores de compilación. Copia 169 muertos, 21 supervivientes, uno sin cobertura y 61 errores de compilación. Ambas superan 85 % incluso contando agotados solo en el denominador.

Revisión única en tmp_codex/salidas/palancasfc-independiente.md. Las sondas adicionales se guardan bajo tmp_codex/salidas/coord-relevo.

Aprendido: nada nuevo
