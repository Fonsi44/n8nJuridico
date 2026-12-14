# F4-HECHOSB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (456 pruebas focales, 1980 del núcleo con una omitida, oráculo y mutación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia y límites

Revisión independiente favorable. Sin hallazgos bloqueantes. Repetí ENCARGO de HECHOS, líneas 39-204, y la perturbación de HECHOSB, líneas 21-23. Las 136 filas coinciden con el oráculo, 68 por canal, sin red. Las dos redacciones alteradas permiten observar las 136 filas y el SSE truncado se rechaza por completo. En eval/diagnostico-hechos.ts:154-163,190-226 se conservan el delimitador final y la redacción efectiva. Resueltos #0134 y #0135 en el parche.

Persisten en la simulación 16 P0 por canal, cuatro pares de conclusiones opuestas aprobadas y cuatro rechazos genéricos. El diagnóstico usa una frase por borrador y no corrige el comportamiento del producto ni el juez.

mutacion2.json coincide con la fuente. 372 identificadores distintos, 215 muertos, 16 supervivientes, dos sin cobertura y 139 errores de compilación. Sin tiempos agotados. 215/233, 92,27 %.

Dictamen único en tmp_codex/salidas/hechosb-independiente.md. Comprobaciones de coordinación en tmp_codex/salidas/coord-* del árbol revisado.

Aprendido: nada nuevo

## Commit

test(eval): F4-HECHOSB, contrastar redacción efectiva y cierre del flujo del chat
