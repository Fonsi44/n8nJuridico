# T66-ORDEN-RELEVANCIA · La búsqueda local desempata por relevancia del título dentro de cada clase de rankNormas

Complejidad: media (cambia el orden de los resultados de `search`; regla sellada con una sola remedición)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: `.projectmem/plan.md`, plan 2, bloques B y E; regla en `eval/PRERREGISTRO.md`, «Enmienda 1 de la regla de la búsqueda local»

## Antecedentes

- La etapa de búsqueda local no cumple el control (alcance 65, 60 y 62; peor 60 < 61;
  `docs/evidencia/2026-12-12-busqueda-local.md`). En 3 casos del Estatuto de los Trabajadores, la consulta de solo título
  «Estatuto Trabajadores» casa también con la Ley 20/2007 (raíz «trabaj»), y sin relevancia el desempate por `doc_id` la
  pone primera; `collectCandidates` (`src/pipeline/run.ts:132-144`) se para al llenar 8 plazas, así que el primer puesto
  lo decide todo.
- Hoy (`src/sources/boe/local.ts`): las normas que cumplen el contrato se ordenan por `doc_id`, se aplica `rankNormas`
  (`src/sources/boe/parse.ts:189-195`, estable: estatal, no agotada, rango) a todas y se corta a `limit`.
- Comprobación gratuita del coordinador (`docs/evidencia/2026-12-12-sonda-candidato.ts`, variante B): con el desempate
  por relevancia dentro de cada clase, las 2 consultas solo de frase del banco de T61 salen idénticas y ninguna ley
  principal sale de las 3 primeras.

## Lo que hay que hacer

1. En `src/sources/boe/local.ts`, el orden previo a `rankNormas` pasa de `ORDER BY d.doc_id` a
   `ORDER BY <relevancia> DESC, d.doc_id`, con
   `<relevancia> = ts_rank_cd(to_tsvector('simple', public.unaccent(d.metadata->>'titulo')),
   plainto_tsquery('simple', public.unaccent($1)), 1)` cuando hay palabras de título, y sin relevancia (`ORDER BY d.doc_id`,
   como hoy) cuando no las hay. `rankNormas` (estable) y el corte a `limit` siguen igual y en el mismo orden. Así la
   relevancia solo decide dentro de cada clase de `rankNormas`.
2. Copia literal de la fórmula sellada en la enmienda (`f903302`). Si no puedes copiarla literal (por ejemplo, si
   `public.unaccent` no resuelve en el esquema de los tests), **para y dilo** en RESULTADO.md: no la cambies.
3. Nada más cambia en `src/`.

## Comprobación previa

- **Verificación aislada obligatoria** (pjm #0012; prevalece sobre la regla general «Postgres del proyecto»): base
  temporal propia (`CREATE DATABASE t66_tmp`, migraciones 001-005) para `vitest`, `pnpm mutar` y
  `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes`. Bórrala al terminar. No toques la base del proyecto.
- Sin migración.

## Archivos que puedes tocar

`src/sources/boe/local.ts`, `tests/sources/local.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: dos normas de la misma clase (estatal, vigente, mismo rango) que casan con el título; la que contiene
  las palabras exactas del título sale primera aunque su `doc_id` sea mayor que el de la que solo comparte raíces.
- Con solo frases (sin título), y con relevancia empatada, el resultado es idéntico al de antes del cambio. El test de
  solo frases debe usar una frase cuyas palabras estén en el **título** de otra norma de la misma clase con `doc_id`
  mayor, para que falle si alguien aplica la relevancia sin título.
- `rankNormas` sigue mandando: una norma de clase mejor sale primera aunque su relevancia sea menor.
- El corte a `limit` va después de `rankNormas`.
- Órdenes, a 0 y pegadas: `pnpm exec vitest run --maxWorkers=2 tests/sources/local.db.test.ts tests/indice`,
  `pnpm typecheck`, `pnpm lint`, `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes` y Stryker focal de
  `src/sources/boe/local.ts` (≥ 85 %), todo contra `t66_tmp`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada al BOE ni a la API de Anthropic. `t66_tmp` borrada.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
