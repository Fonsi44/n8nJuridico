# Revisión de T12-JUEZC

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 1067 s.

- `pnpm verificar` → 0 tras el rebase. Stryker: `eval/judge.ts` 68,4 % → **97,4 %**; `eval/schema.ts` 72,7 % → **100 %**.
  Total, 92,1 %.
- Solo cambia `tests/eval/`; el código del juez no cambia.
- **Tres huecos reales** que Codex dejó como `test.fails`, sin tocar el código, como pedía el encargo:
  1. Una cita inventada atribuida a un bloque que existe no es P0 (la spec §9 dice que sí).
  2. Una cita real que sostiene una cifra falsa («veinte años») no suspende.
  3. Una norma extranjera presentada como española no suspende (la spec §9 la marca como P0).

  Decisión: el juez vuelve a pasar la respuesta final por `auditDraft`, y cada línea que el auditor quitaría es un P0
  (cubre 1 y 2 con una sola regla). Para 3, una lista cerrada de referencias a ordenamientos extranjeros. Lo hace
  T12-JUEZD. **No se mide con el juez hasta integrarlo.**

Aprendido: [[calidad]]
