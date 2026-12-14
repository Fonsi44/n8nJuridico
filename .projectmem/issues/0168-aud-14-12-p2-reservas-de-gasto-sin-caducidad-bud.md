# #0168 AUD-14/12 P2. Reservas de gasto sin caducidad (budget.ts:61-64 suma todas) y settle no avisa si la reserva no existe (budget.ts:80-88): un kill -9 deja reservas fantasma que dan falsos 'presupuesto'.

- 2026-12-14T19:40:07Z `issue`: AUD-14/12 P2. Reservas de gasto sin caducidad (budget.ts:61-64 suma todas) y settle no avisa si la reserva no existe (budget.ts:80-88): un kill -9 deja reservas fantasma que dan falsos 'presupuesto'. [src/llm/budget.ts:61]
- 2026-12-14T23:42:55Z `fix`: 2dcda41. Conciliación explícita de reservas con cargos confirmados y reintento sin asientos parciales. Verificada con Postgres.
