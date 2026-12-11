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

# T06-CACHE · Caché en Postgres para las fuentes

Complejidad: media (interfaces dadas y lógica de caché sencilla; el riesgo está en la idempotencia, los TTL y la serialización de fechas)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 6 (interfaces y reglas exactas). Spec §6.3 y §7.

## Antecedentes

- Integrados: los tipos (`src/domain/types.ts`, con `IsoDate` de marca), `SourceConnector` y `SourceUnavailableError`
  (`src/sources/types.ts`) y el conector del BOE (`src/sources/boe/`). `NormaMeta.fechaActualizacion` es la cadena
  del BOE (`20261113T084105Z`).
- Las tablas de la spec §7:
  - `conversations(id, created_at, title)`;
  - `messages(id, conversation_id, role, content, created_at, audit jsonb)`, preparada para añadir `user_id` más tarde;
  - `source_docs(source, doc_id, metadata jsonb, fetched_at, source_updated_at)`;
  - `source_blocks(source, doc_id, block_id, versions jsonb, fetched_at)`, con clave primaria `(source, doc_id, block_id)`;
  - `search_cache(source, query_hash, results jsonb, expires_at)`;
  - además, `llm_spend` como dice el plan.
- `pg` 8.23 (`import pg from 'pg'`; `new pg.Pool({ connectionString })`; `pool.query(text, values)` devuelve `{ rows }`).
  Los `jsonb` vuelven como objetos y los `timestamptz`, como `Date`. Las fechas `IsoDate` de dentro del JSON vuelven
  como cadenas: valídalas al leer con `parseIsoDate` (frontera; sin `as IsoDate`). Comprueba otras API en los `.d.ts`
  de `node_modules/@types/pg`. Codex no tiene Context7 (D22).
- **En tu sandbox no hay Docker ni Postgres.** El test de integración se salta sin `DATABASE_URL`, y lo ejecuta el
  coordinador en su auditoría con `docker compose up -d db`. Escríbelo de forma que pase contra un Postgres 17 vacío.
- `pnpm verificar` incluye cobertura ≥ 90 % por archivo de `src/` y Stryker con corte del 85 %. Como el repositorio de
  Postgres no se ejecuta sin base de datos, deja la lógica pura (decisiones de TTL, hash de la consulta,
  serialización) en funciones aparte que sí se prueben sin base de datos. Si aun así un archivo no llega al 90 %
  solo por el código de `pg`, dilo en RESULTADO.md, sin bajar el umbral.

## Lo que hay que hacer

1. `docker-compose.yml`, `db/migrations/001_init.sql`, `src/cache/repo.ts` y `src/cache/cached-connector.ts`, con las
   interfaces **exactas** del plan (`CacheRepo`, `createPgCacheRepo`, `createMemoryCacheRepo` y `withCache`).
2. Reglas:
   - **`withCache.getBlock`**: la regla del plan, tal cual. Si el bloque está en caché pero la ficha no, se pide la
     ficha.
   - **`withCache.getMetadata`**: usa `putNorma` y `getNorma` con la misma comprobación de `normaCheckTtlMs`.
   - **`withCache.search`**:
     - `queryHash` = sha256 de `JSON.stringify({ tituloWords, textoPhrases, limit })`, con los arrays tal cual
       vienen. Va en una función pura exportada.
     - La caché vale `searchTtlMs`; caducada → `null`.
   - **`getIndex` y `getFullText`** pasan sin caché al conector interno. Dilo en un comentario; la caché del texto
     completo llega después.
   - **`putBlock`, `putNorma` y `putSearch`** son upserts idempotentes (`ON CONFLICT … DO UPDATE`).
   - La caché en memoria se comporta igual que la de Postgres, reloj incluido (`now` inyectable).
3. **Migraciones**:
   - `src/cache/migrate.ts` exporta `migrate(pool, dir)`, que aplica los `.sql` de `dir` en orden de nombre, cada uno
     en una transacción, y anota cada aplicado en `schema_migrations(nombre text primary key, aplicada timestamptz)`.
     Repetirlo no hace nada.
   - La lógica pura (qué archivos faltan y en qué orden) va aparte y se prueba sin base de datos.
   - Script de `package.json`: `"db:migrate": "tsx src/cache/migrate.ts"`, que se ejecuta con `DATABASE_URL` cuando el
     archivo se lanza directamente.
4. `docker-compose.yml`:
   - servicio `db` con `postgres:17`, puerto `5433:5432`, usuario, contraseña y base de datos `chat`, y volumen con
     nombre;
   - un `healthcheck` con `pg_isready`.
   - `DATABASE_URL` ya está en `.env.example` (`postgres://chat:chat@127.0.0.1:5433/chat`).
5. Comentario de cabecera `// NUEVO-PORQUE: ...` en cada archivo nuevo de TypeScript (en el SQL, `-- NUEVO-PORQUE: ...`).

## Archivos que puedes tocar

`docker-compose.yml`, `db/migrations/001_init.sql`, `src/cache/repo.ts`, `src/cache/cached-connector.ts`,
`src/cache/migrate.ts`, `tests/cache/cached-connector.test.ts`, `tests/cache/migrate.test.ts`,
`tests/integration/repo.db.test.ts`, `package.json` (solo el script `db:migrate`), `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

Primero en rojo:
- Los 4 del Step 1 del plan, con la caché en memoria.
- `getBlock` con el bloque en caché y la ficha sin cachear → pide la ficha y, si coincide `fechaActualizacion`, no
  pide el bloque.
- `getMetadata` dentro del TTL → no llama a `inner.getMetadata`.
- `queryHash`: estable para la misma consulta y distinto si cambia el orden de las palabras o el `limit`.
- Un error del conector interno (`SourceUnavailableError`) se propaga y no se guarda nada en caché.
- `migrate`, la parte pura: orden por nombre y solo las que faltan.
- `tests/integration/repo.db.test.ts` (se salta sin `DATABASE_URL`):
  - aplica las migraciones dos veces;
  - un `putBlock`/`getBlock` de ida y vuelta con un bloque real del fixture `tests/fixtures/boe/lau-a9.xml`
    (usa `parseBlock`) devuelve versiones idénticas, con fechas válidas;
  - un upsert repetido deja 1 fila;
  - una búsqueda caducada devuelve `null`.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/cache` (primero en rojo; copia la línea del fallo)
- `pnpm verificar` (por la cola; incluye Stryker)

## Aceptación

- Las órdenes de «## Tests» salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida, la puntuación de
  Stryker de `src/cache/` y cualquier archivo que no llegue al 90 % de cobertura por depender de `pg`.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `as IsoDate`, `@ts-ignore` ni `eslint-disable`. Los datos que vienen de la base de datos
  se validan al leerlos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
