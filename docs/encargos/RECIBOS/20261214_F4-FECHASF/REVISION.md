# F4-FECHASF · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (1050 pruebas y tres sondas de 112, 512 y 128 controles, cotejo de mutación y reproducción independiente)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y reproducción

P1 #0139, src/pipeline/plan.ts:287,291-301,341. En «¿Qué pagos exige la ley a 2028-07-14, fecha del vencimiento?» se acepta la fecha pese al vínculo con el hecho. El revisor confirmó una búsqueda y el pasaje serie-1 en runQuestion. Al quitar el inciso se pide precisión.

P2 #0140 y #0141, líneas 125-141, 166-173, 193-208 y 215-222. Se admite el opaco zupimiento. Con versión vigente explícita se pierde la fecha si el plazo es de retracto o el artículo de determinación de saldos. Sin P3 adicional.

Repetí líneas 97-128 de la revisión y las tres sondas de ENCARGO. En reglas-f4/fechasf.sh obtuve 56 discrepancias en 108 ejecuciones al variar sujeto, cierre, puntuación y contexto. Rediseñar según la función temporal y su alcance antes de admitir el día.

Las 690 claves coinciden con la instrumentación tras convertir a base uno y los cinco JSON con la fuente. 453 muertos, 30 supervivientes, uno sin cobertura, 54 agotados y 152 errores de compilación. Excluyendo agotados da 453/484. Incluidos solo en el denominador da 453/538, 84,20 %. El 94,24 % del informe cuenta agotados como muertos.

Revisión única en tmp_codex/salidas/fechasf-independiente.md. Las sondas adicionales se guardan bajo tmp_codex/salidas/coord-relevo.

Aprendido: nada nuevo
