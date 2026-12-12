# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T61-BUSQUEDA-LOCAL · Búsqueda de normas en nuestra copia de Postgres; el BOE solo para sincronizar

Complejidad: alta (tabla e índice nuevos sobre la copia, conector nuevo con el mismo contrato que el BOE y cableado en el chat)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: decisión del propietario (2026-12-12): «todo a nuestra base de datos, el BOE solo para actualizaciones y sincronizar la copia»

## Antecedentes

- Hoy `crearConectorBoe` (`src/server/deps.ts:63-66`) devuelve `withCache(createBoeConnector({ fetch }), …)`: la
  búsqueda va a la API del BOE (`src/sources/boe/client.ts:68-72`) con una caché de 7 días en `search_cache`, y los
  textos salen de la copia si está al día (`src/cache/cached-connector.ts:73-75`, `getCopiaNorma` en
  `src/cache/repo.ts:182-198`). El evaluador lo importa (`eval/cli.ts`), así que hereda el cambio.
- Contrato de búsqueda del BOE que hay que reproducir (`src/sources/boe/parse.ts:177-195`): `buildQueryString` une con
  `and` `titulo:<palabra>` por cada palabra de `tituloWords` y `texto:"<frase>"` por cada frase de `textoPhrases`
  (todas deben cumplirse). `rankNormas` ordena: estatal primero, luego no agotadas, luego por rango (Ley, RDL y RDley 3;
  RD 2; Orden 1). Si nada cumple todo, devuelve vacío, y entonces el orquestador relaja la consulta
  (`relajaciones` en `src/pipeline/run.ts`): **no** caigas a la unión.
- Copia: `source_docs` (12.504 normas BOE) y `source_blocks` (578.791 bloques; el texto más largo de una versión mide
  5.020.127 caracteres). Postgres 17 (documentación oficial, «Text Search Limitations»): un `tsvector` debe medir menos
  de 1 MB y las posiciones no pasan de 16.383. Por eso el índice **no** va sobre los bloques, sino sobre los trozos de
  T56 (`src/indice/trozos.ts`, `crearTrozador(fecha)`, como máximo 8.000 bytes; los embeddings de T57 son de esos
  mismos trozos).
- Extensiones disponibles en la imagen `postgres:17`: `unaccent` y `pg_trgm` (no `vector`).

## Reanudación (2026-12-12, 15:05 UTC)

La primera ejecución se cortó a los 13 minutos por un reinicio del Mac (exit 143). Tu worktree conserva sus
cambios sin comitear: revísalos antes de seguir, no los des por buenos, y termina el encargo. La base temporal
`t61_tmp`, si la usabas, se ha borrado.

Las extensiones son de la base, no del esquema: con un esquema por test, `CREATE EXTENSION IF NOT EXISTS unaccent` no
hace nada si ya vive en otro esquema, y borrar un esquema en cascada puede llevársela. Fija dónde vive (`public` o
`pg_catalog`) y referencia la función con su esquema; pruébalo con dos archivos de test en paralelo. La base del
proyecto tendrá `unaccent` cuando el coordinador aplique la 004: ajusta así la aceptación («sin tablas ni columnas
nuevas, salvo la extensión que aplicará el coordinador»). Mide en una máquina con 14 CPU y 8 GB para la VM de Docker
(colima), y anótalo junto a las latencias.

## Lo que hay que hacer

1. Migración `db/migrations/004_busqueda_local.sql`, idempotente. `CREATE EXTENSION IF NOT EXISTS unaccent`; una
   configuración de texto `es_unaccent` (spanish + unaccent, con su función inmutable para poder usarla en columnas
   generadas); tabla `boe_trozos` (`id`, `norma_id`, `block_id`, `parte`, `texto`, `sha256`, y `tsv` **generada** desde
   `texto`) con índice GIN; columna generada `titulo_tsv` sobre `source_docs.metadata->>'titulo'` con su GIN; y una
   tabla de una fila `boe_trozos_marca` con la marca de la copia (`boe_copy_checkpoint.started_at`) con la que se
   cargaron los trozos.
2. `src/indice/cargar.ts` y su CLI `pnpm indice:cargar` (añade el script en `package.json`): genera los trozos de la
   copia con `crearTrozador` a la fecha de hoy y los carga en `boe_trozos` en una transacción (borra y reinserta) que
   también escribe `boe_trozos_marca`. Es idempotente.
3. `src/sources/boe/local.ts`: `createLocalBoeConnector(pool)` implementa `SourceConnector` **solo con Postgres**.
   - `search`: normas cuyo título casa con **todas** las palabras de `tituloWords` y que tienen, para **cada** frase de
     `textoPhrases`, algún trozo con esa frase (`phraseto_tsquery`). Ordena con `rankNormas` y corta en `limit`. Sin
     coincidencia completa, devuelve `[]`. Excluye las normas sin copia completa (`source_updated_at = copy_updated_at`).
     Una frase no puede casar a caballo entre dos trozos: decláralo.
   - `getIndex`, `getBlock`, `getMetadata` y `getFullText` leen la copia con los esquemas del repositorio.
   - Si la norma no está copiada, o si `boe_trozos_marca` es anterior a la marca de la copia, lanza
     `SourceUnavailableError('boe', 503)`: el orquestador se abstiene con `fuente_no_disponible`. Nunca llama a `fetch`.
4. `crearConectorBoe(pool, fetch)` mantiene su firma (la usa `eval/cli.ts`) y devuelve el conector local, **sin**
   `withCache` ni `search_cache`. Quita las constantes de TTL que queden sin uso y sus tests, y añade `PG_POOL_MAX`
   (entero ≥ 1, por defecto 20) al `pg.Pool` del chat.

## Comprobación previa

- Rojo observado en `main` con `tmp_codex/sonda-t61.ts` (ya está en tu `tmp_codex/`): `crearConectorBoe(pool, espía)` y
  `search` con unas `tituloWords` nuevas registran **1 petición a `www.boe.es`**. Con una búsqueda ya cacheada registran
  0, así que el test debe usar términos nuevos. El espía responde `{"data":[]}` sin salir a la red.
- Las reglas de `lanzar` e `integrar` verifican contra la base del proyecto, que **no** tendrá la 004 hasta que el
  coordinador la aplique, y la CI no tiene la copia. Por eso los tests deben ser autocontenidos.

## Archivos que puedes tocar

`db/migrations/004_busqueda_local.sql`, `src/indice/cargar.ts`, `src/sources/boe/local.ts`, `src/server/deps.ts`,
`package.json` (solo el script `indice:cargar`), tests nuevos en `tests/sources/`, `tests/indice/` y
`tests/server/deps.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Autocontenidos: cada test crea un esquema propio (`CREATE SCHEMA t61_<aleatorio>`, con `search_path`), aplica allí
  las migraciones 001-004, carga los textos de `tests/fixtures/boe/` y borra el esquema al terminar.
- Primero en rojo: con un `fetch` espía, una pregunta de punta a punta (proveedor falso) no hace ninguna petición al
  BOE; `search` encuentra la LAU (`BOE-A-1994-26003`) para `tituloWords ['arrendamientos','urbanos']` y para una frase
  de su artículo 11 con su título; una palabra de título ausente da `[]` (sin unión); el orden es el de `rankNormas`;
  una norma sin copia completa no sale; con `boe_trozos_marca` atrasada, `search` lanza `SourceUnavailableError`;
  `indice:cargar` dos veces deja el mismo contenido.
- **No apliques la migración a la base del proyecto** (`n8njuridico-db-1`, la de `.env.local`): la aplica el
  coordinador después de auditarla. Para medir con datos reales, crea una base temporal en el mismo servidor
  (`CREATE DATABASE t61_tmp`), aplica allí 001-004, copia `source_docs`, `source_blocks` y `boe_copy_checkpoint`
  (`pg_dump -t … | psql t61_tmp`), ejecuta `indice:cargar` y mide; bórrala al terminar. No toques `llm_spend`.
- Mide y pega en `t61_tmp`: trozos cargados, tiempo de carga y de creación de los índices, y latencia de 20 búsquedas
  típicas (mediana y p95), con 1 y con 50 búsquedas a la vez.
- Órdenes, a 0 y pegadas: la migración en `t61_tmp` dos veces, `pnpm typecheck`, `pnpm lint`,
  `pnpm verificar --sin-mutantes` y Stryker focal de `src/sources/boe/local.ts`, `src/indice/cargar.ts` y
  `src/server/deps.ts` (≥ 85 % cada uno).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada al BOE ni a la API de Anthropic.
- La base del proyecto queda igual: sin `004` en `schema_migrations`, sin tablas ni columnas nuevas, y sin `t61_tmp`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
