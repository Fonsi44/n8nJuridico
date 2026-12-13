# F1-INDICE-CARGA · Todas las versiones del índice en una tabla propia de la copia local

Complejidad: media (migración nueva y un cargador; el chat no cambia)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- F1-INDICE (integrada) añadió al trozador y al exportador el modo de todas las versiones: id
  `norma#bloque#version#parte`, `version` = `fechaVigencia~sha12`, `vigenteDesde`, `vigenteHasta` (`src/indice/trozos.ts`,
  `src/indice/exportar.ts`).
- La copia local tiene `boe_trozos` (`db/migrations/004_busqueda_local.sql`, `005_frescura_por_norma.sql`), cargada por
  `src/indice/cargar.ts` y leída por la búsqueda del chat (`src/sources/boe/local.ts:40,57`). `eval/PRERREGISTRO.md:284`
  documenta mediciones sobre esa tabla.
- Decisión del coordinador: **`boe_trozos` y la búsqueda del chat no cambian**, para no alterar el chat ni las mediciones
  selladas. Las versiones van a una tabla nueva, `boe_trozos_versiones`, que consumirá F1-PROVEEDOR.
- Migraciones: existen 001 a 005; la nueva es `db/migrations/006_a_indice_versiones.sql` (H08: carril en minúscula y el
  siguiente número). Debe ser repetible como las demás (los tests la reaplican en un esquema aleatorio).

## Lo que hay que hacer

1. `db/migrations/006_a_indice_versiones.sql`: tabla `boe_trozos_versiones` con `id` (clave primaria), `norma_id`,
   `block_id`, `version`, `parte`, `vigente_desde` (date), `vigente_hasta` (date, nula), `texto`, `sha256`, `derogada`,
   `norma_copy_updated_at` y `tsv` (`boe_vector(texto)`, la función de la 004), con índice GIN sobre `tsv` y otro por
   `(norma_id, block_id, vigente_desde)`. Idempotente (`IF NOT EXISTS`). La spec del motor §6.8 pide un **índice léxico
   sobre todas las versiones con su intervalo** (`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md`, «6.8»):
   la consulta del consumidor (F1-PROVEEDOR) será texto + fecha jurídica → versiones cuyo intervalo contiene esa fecha.
2. `src/indice/cargar-versiones.ts`: carga completa de la tabla desde el modo de todas las versiones, en una
   transacción, con la misma frescura por norma que `cargar.ts`. Sin CLI en este encargo.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: la tabla `boe_trozos_versiones` no existe; un bloque con dos versiones no tiene dos filas en ninguna tabla.

## Archivos que puedes tocar

`db/migrations/006_a_indice_versiones.sql`, `src/indice/cargar-versiones.ts`, `tests/indice/cargar-versiones.db.test.ts`,
`tmp_codex/RESULTADO.md`.

## Tests

- `tests/indice/cargar-versiones.db.test.ts` (base temporal propia, esquema aleatorio como `tests/indice/copia.ts`): un
  bloque con tres versiones carga tres familias de filas con su intervalo; recargar deja el mismo contenido
  (idempotente); la migración se aplica dos veces sin error; `boe_trozos` no cambia tras cargar las versiones; un
  bloque con solo una versión futura tiene su fila; una consulta de ejemplo por `tsv` y fecha devuelve la versión cuyo
  intervalo contiene esa fecha.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/cargar-versiones.db.test.ts`, `pnpm verificar --sin-mutantes` (base
  temporal propia) y `pnpm mutar --mutate src/indice/cargar-versiones.ts` con el archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `cargar.ts`, `local.ts` y `boe_trozos` sin cambios. No apuntes nada a la base del proyecto. Solo cambian los archivos
  permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
