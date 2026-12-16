# #0242 P2. CUERPOG src/llm/anthropic.ts:117,148 El estado HTTP sin validar filtra texto en diagnóstico y libera saldo sin rechazo acreditado. Capturar una sola vez, solo 400 a 599 enteros, usar el mismo valor en todas las decisiones.

- 2026-12-15T06:06:39Z `issue`: P2. CUERPOG src/llm/anthropic.ts:117,148 El estado HTTP sin validar filtra texto en diagnóstico y libera saldo sin rechazo acreditado. Capturar una sola vez, solo 400 a 599 enteros, usar el mismo valor en todas las decisiones.
- 2026-12-16T13:10:42Z `fix`: F0-CUERPOH f568c14 lee el estado HTTP una sola vez y valida su valor antes de decidir sobre el saldo y el reintento.
