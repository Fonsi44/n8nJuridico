# Reproducciones de T16 contra main tras los arreglos (2026-12-11)

Guiones de la auditoría T16 (`juez-repro.ts`, `pipeline-repro.ts`, `pipeline-repro-cache.ts`), ejecutados contra
`main` en `82c14ae` con una aserción suave que anota «ya no se reproduce» en vez de abortar. Sin API ni red.

| Hallazgo | Resultado |
|---|---|
| P1-6 derogación sin fecha servida como vigente | Ya no se reproduce (abstención) |
| P1-7 caché que sirve una norma ya derogada | Ya no se reproduce (abstención dentro del TTL) |
| P2-9 ficha antigua que sobrescribe una nueva | Ya no se reproduce |
| P2-1 jurisdicción descartada como P0 | Ya no se reproduce |
| P2-3 verificador con cita ajena | Ya no se reproduce |
| P1-2 cita literal con la conclusión contraria | **Sigue**: T25 (implicación) está desactivado hasta medirlo, y el juez v2 no detecta contradicciones |
| P1-8 tope de gasto tras el cargo | **Sigue abierto**: T20 no está integrado |
| P1-3, P1-4 y P1-5 | Los guiones se cortan antes (el chat ahora se abstiene donde antes respondía); cubiertos por los tests en rojo de T18 y T19, pero no confirmados con el guion original |

Conclusión: no se puede decir que los P1 estén cerrados. Faltan P1-2 (diseño pendiente de medir) y P1-8 (T20), y
P1-3, P1-4 y P1-5 solo tienen la prueba de sus tests.
