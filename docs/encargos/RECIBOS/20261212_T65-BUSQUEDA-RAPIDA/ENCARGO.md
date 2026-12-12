# T65-BUSQUEDA-RAPIDA · El filtro por frase de la búsqueda local vuelve a calcularse una sola vez (regresión de T64)

Complejidad: baja (una consulta SQL de un archivo y un test; mismo resultado, otro plan)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: `.projectmem/plan.md`, plan 2, bloque C; evidencia `docs/evidencia/2026-12-12-busqueda-local.md`, paso 0

## Antecedentes

- T64 cambió el filtro por frase de `src/sources/boe/local.ts:38-42` a
  `(d.doc_id, d.copy_updated_at) IN (SELECT t.norma_id, t.norma_copy_updated_at FROM boe_trozos t WHERE …)`.
  Postgres lo planifica como un Nested Loop Semi Join que recorre el GIN de trozos una vez por cada título candidato.
- `EXPLAIN ANALYZE` en la base del proyecto (528.303 trozos) para el título «seguridad social» y la frase
  «incapacidad temporal»: **737,6 ms** (297 recorridos del GIN). T61 ya había resuelto este mismo problema con
  `= ANY(ARRAY(SELECT DISTINCT …))`: 6,8 ms, sin comprobar la versión.
- Forma propuesta y medida por el coordinador (mismas 93 normas, **39,9 ms** con otra medición en marcha):
  `d.doc_id = ANY(ARRAY(SELECT DISTINCT t.norma_id FROM boe_trozos t JOIN source_docs v ON v.source = 'boe' AND
  v.doc_id = t.norma_id AND v.copy_updated_at = t.norma_copy_updated_at WHERE t.tsv @@ phraseto_tsquery('es_unaccent', $n)))`.
- Prueba de carga con el banco de T61 a 50 a la vez: p95 de 298-395 ms ahora, frente a 48 ms antes de T64.

## Lo que hay que hacer

1. En `src/sources/boe/local.ts`, sustituye el filtro por frase por la forma propuesta (o una equivalente que calcule
   el conjunto de normas una vez por frase y siga exigiendo que el trozo sea de la versión actual de su norma). La
   semántica no cambia: los mismos resultados para todas las consultas.
2. Nada más cambia en `src/`.

## Comprobación previa

- El rojo es de rendimiento, no de resultado: los tests actuales pasan con las dos formas. Añade un test que fije una
  propiedad **estructural** del plan, que no dependa de las estadísticas de la tabla de fixtures: que el subplan sobre
  `boe_trozos` sea un `InitPlan` (se ejecuta una sola vez por consulta, `loops=1`). Comprueba que falla con la forma
  actual.
- Antes de cerrar, compara **identificadores**, no recuentos, entre la forma actual y la nueva sobre la copia completa
  en una base temporal con los datos (como en T61): las 20 consultas del banco de T61 y las consultas de
  `docs/evidencia/2026-12-12-carga-busqueda.ts`. Deben coincidir y en el mismo orden.
- Siguen valiendo todos los tests de T64 (frescura por norma, norma reformada que no casa por frase, índice nunca
  cargado).
- **Verificación aislada obligatoria** (pjm #0012; prevalece sobre la regla general «Postgres del proyecto»): crea una
  base temporal propia (`CREATE DATABASE t65_tmp`, migraciones 001-005) y usa siempre `DATABASE_URL` de `t65_tmp` en
  `vitest`, `pnpm mutar` y `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes`. Bórrala al terminar. No toques la base del
  proyecto.

## Archivos que puedes tocar

`src/sources/boe/local.ts`, `tests/sources/local.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: el test del plan falla con la forma actual.
- Órdenes, a 0 y pegadas: `pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts`,
  `pnpm typecheck`, `pnpm lint`, `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes` y Stryker focal de
  `src/sources/boe/local.ts` (≥ 85 %), todo contra `t65_tmp`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada al BOE ni a la API de Anthropic. `t65_tmp` borrada.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
