# Revisión de T03-CITAS

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 3, la spec §5.3, el Review Focus 4 y el ENCARGO. Es la primera
auditoría con Stryker (D27). Codex trabajó con `gpt-6.2-sol` en `medium` durante 162 s.

## Comprobado por el auditor (en el worktree, tras rebase sobre main)

- `pnpm verificar` → 0: typecheck, lint con complejidad ≤ 10, cobertura ≥ 90 % por archivo, 0 duplicados y Stryker.
- Solo cambian los cuatro archivos permitidos. Codex añadió por su cuenta quitar las comillas exteriores de la cita;
  es correcto, porque lo exige el caso «» del encargo.
- Stryker: 83,6 % al recibirlo; 97,1 % tras la auditoría. `normalize.ts` y `quotes.ts` quedan al 100 %. Los 4
  supervivientes que quedan son los equivalentes ya justificados de `vigencia.ts` (ver [[calidad]]).

## Cambios del auditor

- `quotes.ts`: las comillas exteriores se quitan **después** de `normalizeText`, con una sola regla (`^"…"$`), en
  vez de cuatro alternativas antes de normalizar. Es menos código y deja sin sitio a 16 mutantes.
- Tests nuevos:
  - los cuatro estilos de comillas exteriores;
  - una comilla en un solo extremo y comillas interiores que llegan a un extremo, que no se quitan;
  - `normalizeArticleNumber` con «art  9», «art.9», « 9 », «100» (sin perder ceros intermedios), «007», «9 foo»
    y «Artículo» solo.

## Hallazgos

- P3: la elipsis `...` también corta una cita que contenga tres puntos literales; la spec lo acepta así.

Aprendido: [[calidad]]
