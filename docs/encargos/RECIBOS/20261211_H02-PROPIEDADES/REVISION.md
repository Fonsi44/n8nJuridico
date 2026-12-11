# Revisión de H02-PROPIEDADES

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `medium` durante 304 s.

## Lo que encontró fast-check (y se corrigió en la auditoría)

- `normalizeText` no era idempotente: `"<<>>"` → `"< >"` → `""`. Ahora quita etiquetas hasta que no queda ninguna
  (`sinEtiquetas`), y la propiedad general de idempotencia está activa.
- `resolveVigencia` dependía del orden de las versiones si coincidían las dos fechas (el P3 de T02). Ahora desempata
  por `idNorma` (la norma modificadora de id mayor) y después por el texto. La propiedad de permutación está activa,
  y hay dos tests de ejemplo que lo fijan en los dos órdenes.

## Comprobado

- `pnpm verificar` → 0, por la cola. Stryker 95,2 %. Los supervivientes de `vigencia.ts` son `>` → `>=` dentro de
  comprobaciones `!==` que ya excluyen la igualdad (equivalentes).
- Solo cambian `tests/core/propiedades.test.ts` (Codex) y, por la auditoría, `src/core/normalize.ts`,
  `src/core/vigencia.ts` y `tests/core/vigencia.test.ts`.

Aprendido: [[calidad]]
