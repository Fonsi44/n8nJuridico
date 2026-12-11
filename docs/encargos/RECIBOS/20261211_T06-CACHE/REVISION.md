# Revisión de T06-CACHE

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 6, la spec §6.3 y §7 y el ENCARGO. Codex trabajó con
`gpt-6.2-sol` en `medium` durante 498 s. Su sandbox no tiene Docker: la base de datos real la probó el auditor.

## Comprobado por el auditor, con Postgres 17 real (colima + `docker-compose up -d db`)

- `pnpm db:migrate` dos veces → 0; la segunda no aplica nada. Hay 7 tablas: `conversations`, `messages`, `source_docs`,
  `source_blocks`, `search_cache`, `llm_spend` y `schema_migrations`.
- `tests/integration/repo.db.test.ts` con `DATABASE_URL` → verde: ida y vuelta de un bloque real del a9, upsert
  idempotente y búsqueda caducada.
- `pnpm verificar` por la cola → 0. Stryker 94,2 % en total; en `src/cache`, `cached-connector` 93 %, `migrate` 92 %
  y `repo` 85 %.
- Solo cambian los archivos permitidos.

## Decisiones de Codex aceptadas

- Sin ficha previa, el bloque cacheado se reutiliza solo si se capturó después de la última actualización del BOE.
- `putNorma` invalida los bloques de la norma cuando cambia su `fechaActualizacion`.

## Hallazgos

- P3: `repo.ts` está justo en el corte del 85 % de Stryker. Sus supervivientes, en la parte que solo se ejecuta
  con base de datos, se reforzarán al llegar a la Tarea 9.
- Entorno: aquí Compose es la orden suelta `docker-compose` (Homebrew), no `docker compose`.

Aprendido: [[dependencias-js]]
