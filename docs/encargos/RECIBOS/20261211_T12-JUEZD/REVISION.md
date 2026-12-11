# Revisión de T12-JUEZD

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- Los tres `test.fails` de T12-JUEZC pasan a tests normales y pasan: el juez vuelve a auditar la respuesta final
  (cada línea que el auditor quitaría es un P0) y marca `jurisdiccion_ajena`.
- Con la batería v1.0 ya en `main`, cada oro aprueba y cada corrupta suspende con las reglas nuevas (131 tests de eval).
- `pnpm verificar` → 0; `eval/judge.ts` al 97,9 % en Stryker.
- Solo cambian `eval/judge.ts` y `tests/eval/*`.

Aprendido: [[calidad]]
