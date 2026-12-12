# Revisión de T52-PRECIO

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Tarifa larga de Haiku por encima de 100.000 tokens de prompt (entrada, salida y caché) en el cobro y en la reserva. Stryker: anthropic.ts 93,33 %, provider.ts 93,41 %.

Aprendido: [[plataforma-claude]]

## Commit
fix(llm): tarifa larga de Haiku por encima de 100.000 tokens (T52-PRECIO)

Por qué: D3: Haiku 5.5 cobra toda la petición a 0,50/2,50 $ por millón si el prompt pasa de 100.000 tokens, y el chat
llega a 163.595 tokens; el registro la habría apuntado a una quinta parte.
Qué: tres variables nuevas (umbral, entrada y salida largas); cobro y reserva a la tarifa larga cuando la longitud del
prompt, caché incluida, pasa del umbral.
Prueba: tests contra Postgres real; Stryker anthropic.ts 93,33 % y provider.ts 93,41 % (medido por el coordinador).
