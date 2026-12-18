# F4-PREMISAACOTADA · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-auditoría: `claude/premisa-acotada`, `a53a2c0c`. En main es `7d993b31`. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1715-premisa-acotada-a53a2c0c.md`, sin P1.

## Evidencia y límites

- `WRITER_SYSTEM` deja de prescribir «di que la premisa es incorrecta» en la línea de la cifra ajena. La fórmula queda
  limitada a cuando la pregunta afirma o da por supuesto algo que la cita contradice. Si solo pregunta, «Sí» o «No» y la
  cita.
- Motivo: fuera de PREMISA_FALSA, las respuestas que empiezan por la fórmula pasaron de 2 (`b64091cb`) a 10 (`05cb1c0f`)
  y a 13 (`e975eb40`), y 16 de 23 eran preguntas de sí o no. El juez no lo ve.
- Pruebas: 231/231. Con el prompt anterior fallan 2 de 40. La mutación de `prompts.ts` da el 100 %.
- **Autorización por escrito.** `tests/pipeline/prompts.test.ts` importa el juez. La coordinadora lo autoriza: no
  cambian el juez, `src/core/` ni la batería.
- **P3:** muchas preguntas de PREMISA_FALSA tienen forma de sí o no, así que la terna vigila sus aprobaciones.

Aprendido: nada nuevo
