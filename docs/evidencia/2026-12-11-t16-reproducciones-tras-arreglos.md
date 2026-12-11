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
| P1-8 tope de gasto tras el cargo | **Cerrado con T20**: la reserva se hace antes de cada llamada y es atómica en Postgres (`d4c2927`; tests de ramas en `78a16c6`; gasto liquidado en la evaluación en `6d706e8`). Sus tests D3 (`D3_CRUCE_5_EUROS`, `D3_DOS_INSTANCIAS`) corren contra Postgres real: con `DATABASE_URL` y `N8N_VERIFICAR=1`, `test:cobertura` dio 656 tests aprobados en el worktree de T20. La CI de `main` aún no los ha ejecutado sobre un Postgres vacío |
| P1-3, P1-4 y P1-5 | Los guiones se cortan antes (el chat ahora se abstiene donde antes respondía); cubiertos por los tests en rojo de T18 y T19, pero no confirmados con el guion original |

Conclusión: P1-8 queda cerrado con T20. Siguen abiertos P1-2 (la implicación está pendiente de medir con la prueba de
contradicciones) y la confirmación de P1-3, P1-4 y P1-5 con sus guiones, que comprueba la auditoría A01.
