# F2-REFERENCIASC · Revisión de coordinación

integrar la rama: NO
verificado: NO (árbol retirado, sin nueva ejecución de pruebas ni mutación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P1. En referencias.ts, líneas 59–75 y 95–107, «septdecies» queda fuera de ambos patrones. «LAU 9 septdecies» admite el prefijo 9. En las líneas 70–73 y 130–141 el ordinal de «arts. 9, 12.º y 10 LECrim» consume la conjunción y desliga la norma del primer artículo. Ambos ejemplos proceden de la revisión del 14/12.

P2. META registra vencimiento y salida 143. El resultado parcial carece de mutación completa.

Cotejado el diff de 50a1d6f con la huella de la revisión independiente ya realizada el 14/12. Se conserva el recibo histórico. El plan de fuentes y comprobador retiró esta serie. Trasladar los casos a la gramática cerrada y sus consumidores.

Aprendido: nada nuevo

## Commit

F2-REFERENCIASC: descartar la identificación por prefijo

El análisis permite asociar una cita al artículo equivocado. Se documenta el rechazo sin integrar código.
