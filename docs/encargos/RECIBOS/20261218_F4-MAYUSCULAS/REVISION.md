# F4-MAYUSCULAS · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-auditoría: `claude/mayusculas`, `c50619ed`. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1600-mayusculas-c50619ed.md`, sin P1.

## Evidencia y límites

- Añade una línea a `WRITER_SYSTEM`: copiar cada cita con sus mayúsculas originales y no citar nunca el encabezado de la
  evidencia.
- En e975eb40 hay 4 retiradas atribuidas por `cita_no_literal`.
  - En 3 de ellas, la cita solo difiere en la primera letra. La revisora lo comprobó en `source_blocks`.
  - En la cuarta, la cita copia el encabezado.
- Pruebas: 36/36. Con el prompt anterior falla 1. La mutación focal de `prompts.ts` da 26 de 26.
- **Autorización por escrito (P2-1 de la revisora).** `tests/pipeline/prompts.test.ts` importa el juez y recibe 43
  líneas de testigos. La coordinadora lo autoriza: no cambian el juez, `src/core/` ni la batería.
- **P3:** son 4 casos en una sola terna, así que la regla medirá por mecanismo con el clasificador v2.

Aprendido: nada nuevo
