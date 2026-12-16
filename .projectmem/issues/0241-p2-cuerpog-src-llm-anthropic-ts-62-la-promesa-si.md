# #0241 P2. CUERPOG src/llm/anthropic.ts:62 La promesa simple ya resuelta sigue en fase simple y libera indebidamente si falla el acceso a usage.iterations. Marcar recepción al resolver antes de inspeccionar.

- 2026-12-15T06:06:39Z `issue`: P2. CUERPOG src/llm/anthropic.ts:62 La promesa simple ya resuelta sigue en fase simple y libera indebidamente si falla el acceso a usage.iterations. Marcar recepción al resolver antes de inspeccionar.
- 2026-12-16T13:10:42Z `fix`: F0-CUERPOH f568c14 conserva la reserva después de resolverse la promesa simple si falla la lectura posterior.
