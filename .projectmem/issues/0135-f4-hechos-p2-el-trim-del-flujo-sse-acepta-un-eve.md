# #0135 F4-HECHOS P2. El trim del flujo SSE acepta un evento final sin delimitador completo y devuelve las 136 filas.

- 2026-12-14T17:15:08Z `issue`: F4-HECHOS P2. El trim del flujo SSE acepta un evento final sin delimitador completo y devuelve las 136 filas. [eval/diagnostico-hechos.ts:155]
- 2026-12-14T18:12:07Z `fix`: 7b5215e rechaza el último evento SSE sin delimitador. Reproducción sintética confirmada.
