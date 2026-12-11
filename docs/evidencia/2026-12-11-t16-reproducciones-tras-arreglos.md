# Reproducciones de T16 contra main tras los arreglos (2026-12-11)

Guiones de la auditoría T16 (`juez-repro.ts`, `pipeline-repro.ts`, `pipeline-repro-cache.ts`), ejecutados contra
`main` en `82c14ae` con una aserción suave que anota «ya no se reproduce» en vez de abortar. Sin API ni red.

| Hallazgo | Resultado |
|---|---|
| P1-6 derogación sin fecha servida como vigente | Ya no se reproduce (abstención) |
| P1-7 caché que sirve una norma ya derogada | Ya no se reproduce (abstención dentro del TTL) |
| P2-9 ficha antigua que sobrescribe una nueva | Ya no se reproduce |
| P2-1 jurisdicción descartada como P0 | Ya no se reproduce |
| P2-3 verificador con cita ajena | **Sigue** (la afirmación anterior, «ya no se reproduce», era falsa; A01 lo refutó): el control exige que el fragmento esté en una referencia seleccionada, pero no comprueba que sea pertinente, y ante JSON inválido sigue con toda la evidencia |
| P1-2 cita literal con la conclusión contraria | **Sigue**: T25 (implicación) está desactivado hasta medirlo, y el juez v2 no detecta contradicciones |
| P1-8 tope de gasto tras el cargo | **Cerrado en parte con T20**: la reserva previa y atómica por llamada está hecha (`d4c2927`, `78a16c6`, `6d706e8`). **Sigue abierto** (auditoría A01, P1-3): la estimación del lote usa el coste medio histórico y una evaluación puede empezar y quedarse sin saldo a mitad. Queda como sospecha que el coste real supere la cota de una llamada |
| P1-3, P1-4 y P1-5 | Los guiones se cortan antes (el chat ahora se abstiene donde antes respondía); cubiertos por los tests en rojo de T18 y T19, pero no confirmados con el guion original |

Conclusión (corregida tras la auditoría A01): P1-3, P1-4 y P1-5 quedan confirmados con sus guiones originales en la
evaluación (P1-5 sigue abierto en el chat con el reloj real: T34). Siguen abiertos P1-2 (implicación por medir), P1-8 en
la estimación del lote y P2-3.

## Después de los arreglos de A01 (2026-12-11, noche)

- **Primera CI de `main` en una máquina limpia** (`b3d39f3`, run 48852670805, Postgres 17 vacío): 659 tests aprobados,
  ninguno omitido; `reserva.test.ts` (15 tests), `budget.test.ts` y `migrate.test.ts` incluidos. Es la primera
  confirmación independiente de la reserva por llamada de T20.
- **Coste del arreglo de cifras (T33)** sobre 197 respuestas reales guardadas de Haiku (569 líneas): 18 líneas más
  quitadas por `cifra_sin_respaldo` y 10 respuestas que pasan a abstenerse. En las 18, la cifra está en el bloque pero
  fuera de la cita. La lectura del coordinador es que la mayoría son afirmaciones verdaderas con una cita mal elegida
  (p. ej. «cuatro años» está en el encabezado del art. 66 LGT y la cita es solo el apartado a), pero es una lectura, no
  una prueba: el caso del 20 % de A01 tenía la misma forma y era falso. El remedio previsto está en el redactor (T37).
