# T61-BUSQUEDA-LOCAL · Búsqueda de normas en nuestra copia de Postgres; el BOE solo para sincronizar

Complejidad: alta (migración con índice sobre 578.791 bloques, conector nuevo y cableado en el chat y el evaluador)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: decisión del propietario (2026-12-12): «todo a nuestra base de datos, el BOE solo para actualizaciones y sincronizar la copia»

## Antecedentes

- Hoy la búsqueda del chat va a la API del BOE (`src/server/deps.ts:63-66`: `withCache(createBoeConnector({ fetch }), …)`,
  y `search` en `src/sources/boe/client.ts:68-72`), con un limitador de una petición por segundo. Los textos ya salen
  de la copia (`getCopiaNorma`, `src/cache/repo.ts:182-198`, usada en `src/cache/cached-connector.ts:74`).
- Copia en Postgres: `source_docs` (12.504 normas BOE, `metadata` jsonb con `id`, `titulo`, `rango`, `ambito`,
  `fechaVigencia`, `fechaDerogacion`, …) y `source_blocks` (578.791 bloques, `versions` jsonb con `text`,
  `fechaVigencia`, `fechaPublicacion`). Las 8 normas esperadas de los 80 respondibles de la v1.1 están en la copia.
- Extensiones disponibles en la imagen `postgres:17`: `unaccent` y `pg_trgm` (no `vector`). Búsqueda de texto con la
  configuración `spanish`.
- Interfaz: `SourceConnector` (`src/sources/types.ts:9-16`): `search(q: SearchQuery, limit): Promise<NormaMeta[]>`,
  `getIndex`, `getBlock`, `getMetadata`, `getFullText`. `SearchQuery` lleva `tituloWords` y `textoPhrases`.

## Lo que hay que hacer

1. Migración `db/migrations/004_busqueda_local.sql` (idempotente): `CREATE EXTENSION IF NOT EXISTS unaccent`, una
   configuración de texto `es_unaccent` (spanish + unaccent), y columnas `tsvector` generadas o mantenidas para el
   título de la norma (`source_docs`) y para el texto de la versión más reciente de cada bloque (`source_blocks`), con
   índices GIN.
2. `src/sources/boe/local.ts`: `createLocalBoeConnector(pool, repo)` que implementa `SourceConnector` solo con
   Postgres. `search` ordena normas con `ts_rank`: las palabras de `tituloWords` contra el título (peso alto) y las
   frases de `textoPhrases` con `phraseto_tsquery` contra los bloques. Si nada casa con todas, cae a la unión (`|`) en
   lugar de devolver vacío. Excluye normas sin copia completa (`source_updated_at = copy_updated_at`) y devuelve
   `NormaMeta` validado con el mismo esquema que el repositorio. `getIndex`, `getBlock`, `getMetadata` y `getFullText`
   leen la copia; si la norma no está copiada, lanzan `SourceUnavailableError('boe', 404)`. Nunca llaman a `fetch`.
3. Cableado: `crearConectorBoe` (`src/server/deps.ts`) devuelve el conector local; `eval/cli.ts` lo importa, así que el
   evaluador lo hereda sin tocar ese archivo. El cliente remoto del BOE queda solo en `copia-cli.ts` (sincronización).
   Añade `PG_POOL_MAX` (entero ≥ 1, por defecto 20) al `pg.Pool` del chat.

## Comprobación previa

- Rojo observado en `main` con `tmp_codex/sonda-t61.ts` (pásala a tu `tmp_codex/`): `crearConectorBoe(pool, espía)` y
  `search` con unas `tituloWords` nuevas (fuera de la caché de 7 días) registran **1 petición a `www.boe.es`**. Con
  una búsqueda ya cacheada registran 0, así que el test debe usar términos nuevos o una caché vacía.
- Ninguna llamada real: el espía responde `{"data":[]}` sin salir a la red.

## Archivos que puedes tocar

`db/migrations/004_busqueda_local.sql`, `src/sources/boe/local.ts`, `src/server/deps.ts`, sus tests en
`tests/`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: con un `fetch` espía, una pregunta de punta a punta (proveedor falso) no hace ninguna petición al
  BOE; `search` con Postgres real encuentra la LAU (`BOE-A-1994-26003`) para `tituloWords ['arrendamientos','urbanos']`
  y para una frase de su artículo 11 sin título; sin coincidencias completas, cae a la unión; una norma sin copia
  completa no sale; `getBlock` de una norma no copiada lanza `SourceUnavailableError`.
- La migración se aplica dos veces sin error.
- **No apliques la migración a la base del proyecto** (`n8njuridico-db-1`, la de `.env.local`): la aplica el
  coordinador después de auditarla. Para los tests y las mediciones, crea una base temporal en el mismo servidor
  (`CREATE DATABASE t61_tmp`), aplica allí 001-004 y carga con `INSERT … SELECT` vía `dblink` o `pg_dump` solo las
  tablas `source_docs` y `source_blocks`. Bórrala al terminar.
- Órdenes, a 0 y pegadas: la migración en la base temporal (dos veces), `pnpm typecheck`, `pnpm lint`, `pnpm verificar --sin-mutantes` y
  Stryker focal de `src/sources/boe/local.ts` (≥ 85 %). Mide y pega, en la base temporal con la copia completa, la latencia de 20 búsquedas típicas (mediana y p95) y el
  tiempo de creación de los índices.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada al BOE ni a la API de Anthropic.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
