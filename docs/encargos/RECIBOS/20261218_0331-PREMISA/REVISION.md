# #0331 · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-conversación: `claude/premisa`, con `9a5f4b11` (la regla) y `7c1dc670` (arreglos). Revisión
independiente: `tmp_codex/mesas-claude/revision/20261218-1540-premisa-0331-64991c82.md` (un P2) y
`20261218-1645-premisa-0331-7c1dc670.md` (P2 cerrado).

## Evidencia y límites

- `src/pipeline/premisa.ts`, tras `auditarRespuesta`, quita en bucle los marcadores de confirmación («Sí,», «La premisa es
  correcta», «Correcto»…) al inicio de una línea. Lo hace solo si, en alguna unidad, la pregunta literal y las citas de
  esa línea traen cifras sin compartir ninguna, es decir, si la línea confirma una cifra que su propia cita contradice.
- En los 66 informes v1.1 guardados (2724 respuestas) dispara 5 veces, todas en `pre-lgt-plazo`, y las cinco quedan sin
  confirmación. En el resto dispara 0 veces.
- Pruebas: 157/157. La tabla de equivalencia del extractor con `auditDraft` tiene 50 frases. La mutación focal da el
  88,4 %, medida por la mesa.
- El extractor de cifras es una copia de `src/core/audit.ts`. Se copia para no cambiar la huella del instrumento, y la
  tabla de equivalencia evita que derive. jscpd lo marca como clon aceptado.
- P3:
  - solo mira `q.question`, no el historial;
  - el juez aprobaba esas confirmaciones (#0331 sigue abierto por el juez), así que el efecto se justifica por los
    disparos y no por una terna.

Aprendido: nada nuevo
