# Revisión de T66-ORDEN-RELEVANCIA

integrar la rama: SÍ
verificado: SÍ (rama `codex/orden-relevancia`, base `3fa4a36`)

Auditado por Claude el 2026-12-12.

- Solo cambian los dos archivos permitidos. La fórmula es la sellada en la enmienda 1 (`f903302`), copiada literal:
  con palabras de título, `ORDER BY ts_rank_cd(to_tsvector('simple', public.unaccent(título)), plainto_tsquery('simple',
  public.unaccent($1)), 1) DESC, d.doc_id`; sin ellas, `ORDER BY d.doc_id`. `rankNormas` y el corte a `limit` quedan igual.
- **Comprobado por el coordinador sobre la copia completa** (`tmp_codex/audita-t66.ts`, solo lectura; ya no se puede
  ejecutar, porque importaba el worktree de T66, cerrado al integrar): las 20 consultas
  del banco de T61 dan los mismos identificadores que la columna «candidato» de
  `docs/evidencia/2026-12-12-sonda-candidato.ts`, y las 118 frases sin título de la v1.1 dan los mismos identificadores
  y en el mismo orden que `main`.
- Repetido por el coordinador: `vitest` de `tests/sources/local.db.test.ts` y `tests/indice` 40/40; `tsc` y `eslint` a 0.
  Codex: Stryker de `local.ts` 100 % (0 supervivientes); `verificar --sin-mutantes` 1.022/1.022 en una base temporal,
  borrada. El test de solo frases usa una frase que está en el título de otra norma de la misma clase.
- P3: el candidato no mueve la Ley Orgánica (rango 0 en `rangos`) ni el Código Civil (Real Decreto). Son defectos de
  `rankNormas`, aparte.

Aprendido: nada nuevo

## Commit

T66-ORDEN-RELEVANCIA: la búsqueda local desempata por relevancia del título dentro de cada clase de rankNormas

Por qué: enmienda 1 de la regla de la búsqueda local. Sin relevancia, con solo título, ganaba una ley que comparte raíces
(«Estatuto Trabajadores» → Ley 20/2007) por su doc_id menor, y collectCandidates se para en la primera norma.
Qué: ORDER BY ts_rank_cd(título con la palabra exacta) DESC, doc_id cuando hay título; rankNormas y el corte, igual.
Prueba: 20 consultas del banco con los identificadores previstos y 118 frases sin título idénticas a main sobre la
copia completa; 40/40 tests; Stryker local.ts 100 %; verificar --sin-mutantes 1.022/1.022.
