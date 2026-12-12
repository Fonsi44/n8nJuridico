# Revisión de T46-CHAT

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Pregunta y respuesta se guardan juntas al terminar, con bloqueo de la conversación y clock_timestamp por fila; un pipeline que falla no guarda nada (decisión registrada en projectmem). Stryker: chat.ts 90 %, conversations.ts 97,5 %.

Aprendido: [[trampas-encargos]]

## Commit
fix(server): dos consultas solapadas no desordenan el historial de la conversación (T46-CHAT)

Por qué: auditoría A03 (P2, T10): dos pestañas con el mismo id dejaban pregunta 1, pregunta 2, respuesta 2, respuesta 1.
Qué: appendExchange guarda el par en una transacción al terminar, con bloqueo de la conversación y clock_timestamp por
fila; si el pipeline falla no queda ninguna pregunta suelta.
Prueba: tests en rojo contra Postgres real; Stryker chat.ts 90 % y conversations.ts 97,5 % (medido por el coordinador).
