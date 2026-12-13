# F1-PROVEEDOR · Proveedor del índice con versión y su contrato zod versionado

Complejidad: media (consulta nueva sobre la tabla de versiones y un contrato; el chat no cambia)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta F1-PROVEEDOR del Plan 5 (`docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md`): «el proveedor de índice
  devuelve norma, bloque, pasaje, intervalo y marca de copia (plan de empresa §27); contrato zod versionado para la web».
  Lo consumen P1-CONTRATOS (Plan 8, carril 0, que lo reexporta a la web) y E4-INDICE (Plan 3).
- Spec del motor §6.8: índice léxico sobre todas las versiones con su intervalo; el texto que se cita sale **siempre de la
  copia** en la versión vigente a la fecha jurídica (`src/core/vigencia.ts`), nunca del índice: el proveedor sirve para
  encontrar el artículo y su versión, no para citarlo.
- Ya en `main`: tabla `boe_trozos_versiones` (migración 006: `id`, `norma_id`, `block_id`, `version`, `parte`,
  `vigente_desde`, `vigente_hasta`, `texto`, `sha256`, `derogada`, `norma_copy_updated_at`, `tsv` con `boe_vector` y GIN),
  cargada en la base `chat` (673.221 filas); cargador `src/indice/cargar-versiones.ts`. `zod` 4.6.7 en el núcleo.
- Decisión del coordinador: el contrato vive en `src/indice/contrato.ts` (carril A), con `version: 1` literal; la web lo
  recibirá por P1-CONTRATOS.

## Lo que hay que hacer

1. `src/indice/contrato.ts`: esquemas zod de la consulta (`texto`, `fecha` ISO, `limite` 1-50) y de la respuesta
   (`version: 1`, lista de `{ normaId, blockId, version, parte, pasaje, vigenteDesde, vigenteHasta, derogada,
   marcaCopia }`), con sus tipos.
2. `src/indice/proveedor.ts`: `buscarEnIndice(pool, consulta)` valida la consulta con el contrato, busca por `tsv`
   (`websearch_to_tsquery` o `plainto_tsquery` con `es_unaccent`, explica la elección) las filas cuyo intervalo contiene
   la fecha (`vigente_desde <= fecha` y `vigente_hasta` nula o mayor), ordena por relevancia y desempata de forma estable,
   y valida la respuesta con el contrato antes de devolverla.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: no existe proveedor ni contrato del índice con versión.

## Archivos que puedes tocar

`src/indice/contrato.ts`, `src/indice/proveedor.ts`, `tests/indice/contrato.test.ts`, `tests/indice/proveedor.db.test.ts`,
`tmp_codex/RESULTADO.md`.

## Tests

- `contrato.test.ts`: consulta y respuesta válidas pasan; fecha no ISO, límite fuera de rango, campos de más o versión
  distinta de 1 se rechazan.
- `proveedor.db.test.ts` (base temporal propia, esquema aleatorio como `tests/indice/copia.ts`): un bloque con tres
  versiones devuelve solo la vigente en cada fecha probada (antes de la primera, en cada intervalo, en un empate de fecha,
  futura); una norma derogada sale con `derogada: true`; la consulta no toca `boe_trozos`; el orden es estable.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts`,
  `pnpm verificar --sin-mutantes` (base temporal propia) y `pnpm mutar --mutate src/indice/contrato.ts,src/indice/proveedor.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `boe_trozos`, `local.ts` y el chat sin cambios. No apuntes nada a la base del proyecto. Solo cambian los archivos
  permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
