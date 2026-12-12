# T65-BUSQUEDA-RAPIDA

## Skills usadas

- superpowers:test-driven-development para reproducir el plan de T64 antes de modificar SQL.
- superpowers:verification-before-completion para verificar el plan, los identificadores y las salidas de las órdenes.

## Bloqueado

El volcado íntegro con las 12.504 fichas de T61 exigiría leer la BD del proyecto. Respeté «No toques la base del proyecto» y usé la exportación local de los 528.303 trozos. No puedo acreditar con ella el orden real por rango y ámbito ni las 68 fichas sin trozos.

## Cambiado

- `src/sources/boe/local.ts` forma un array de identificadores únicos por frase y comprueba la versión contra la ficha BOE del mismo identificador.
- `tests/sources/local.db.test.ts` captura la consulta del conector y examina EXPLAIN (ANALYZE, FORMAT JSON). Excluye el InitPlan exterior y exige que el acceso a boe_trozos esté bajo otro InitPlan con una sola ejecución.
- `tmp_codex/RESULTADO.md` documenta pruebas y límites.

## Encontrado

La clave primaria de source_docs es (source, doc_id). Por eso el JOIN de la frase comprueba la versión de la misma fila que el filtro exterior, que conserva copy_updated_at = source_updated_at. Se mantiene la instantánea única y el control de índice nunca cargado.

Solo utilicé el servicio del proyecto en 127.0.0.1:5433. La exportación ~/.local/state/n8njuridico/trozos/boe-2026-12-12.jsonl coincide con su manifiesto por SHA-256 (8865f4ec68bec71747bdfa9a2005481b505b0480290ad0f16fafdaef901cee34). Reconstruí 12.436 fichas a partir del prefijo de título del trozo y asigné una versión común sintética a fichas y trozos. PostgreSQL avisó de palabras de más de 2.047 caracteres omitidas al indexar. La frescura se prueba aparte con los fixtures de T64.

En «seguridad social» con «incapacidad temporal» obtuve 93 identificadores. EXPLAIN ANALYZE muestra InitPlan 1, Bitmap Index Scan on boe_trozos_tsv_gin con rows=1936 loops=1 y 14,260 ms totales. Medición puntual con carga concurrente.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/`. TMPDIR apunta a tmp_codex. DATABASE_URL apunta a t65_tmp en todas las pruebas. N8N_LIVE=0.

| Orden | rc | Salida resumida |
|---|---:|---|
| pjm brief, pjm search T61, pjm precheck src/sources/boe/local.ts desde el principal | 0 cada una | T61 integrado, precheck sin avisos. Primer bucle con argumentos unidos falló con 2, 2 y 1. |
| docker ps, psql en postgres para CREATE DATABASE t65_tmp | 0 | n8njuridico-db-1, CREATE DATABASE |
| psql -v ON_ERROR_STOP=1 -f para cada migración 001–005 | 0 cada una | Tablas y configuración creadas |
| pnpm install --offline --frozen-lockfile --ignore-scripts | 1 | ERR_PNPM_NO_OFFLINE_TARBALL |
| cp -R ../n8nJuridico/node_modules . y pnpm exec vitest --version | 0, 0 | pnpm completó la instalación, Vitest 5.1.2 |
| pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts antes del cambio | 1, 1 | 37 pasan, falla solo el plan. Tras precisar la aserción sobre la relación, expected false to be true |
| pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts | 0 | 4 ficheros, 38 pasan |
| GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts | 0 | 4 ficheros, 38 pasan |
| pnpm typecheck | 0 | tsc --noEmit |
| pnpm lint | 0 | eslint --max-warnings 0 |
| psql DROP INDEX temporal y python3 leyendo JSONL por tubería a psql COPY | 0 | COPY 528303 |
| Espera de carga, luego psql para fichas, marca, CREATE INDEX y ANALYZE | 1, 0 | Expiró la espera previa. Tras finalizar COPY se crearon 12.436 fichas y el GIN |
| GITHUB_ACTIONS=true pnpm verificar --sin-mutantes (primer intento) | 130 | Interrumpido en cola por el límite de tiempo. ps y kill devolvieron 1 por permisos, se usó Ctrl+C de la sesión |
| node --import tsx --input-type=module-typescript con las líneas 3–4, 7–8 y 12–35 de docs/evidencia/2026-12-12-carga-busqueda.ts | 0 | 20 del banco y 80 de la batería, 100/100 secuencias de identificadores iguales en la reconstrucción. Salida en salidas/compara.txt |
| node herramientas/pesado.mjs estado | 0 | Otra verificación de push ocupaba la cola |
| timeout -k 4 282 pnpm mutar --mutate src/sources/boe/local.ts y GITHUB_ACTIONS=true timeout -k 4 282 pnpm verificar --sin-mutantes | 124 cada una | Sin plaza durante la espera |
| GITHUB_ACTIONS=true timeout -k 4 285 pnpm verificar --sin-mutantes | 1 | 1.016 pasan y 4 fallan con relation "conversations" already exists. Al aplicar los SQL directamente quedó vacío schema_migrations |
| psql INSERT INTO schema_migrations(nombre) para los cinco SQL aplicados y pnpm exec tsx src/cache/migrate.ts | 0, 0 | Cinco registros en t65_tmp y migrador idempotente |
| timeout -k 4 285 pnpm mutar --mutate src/sources/boe/local.ts | 0 | local.ts 100,00 % frente al 85 % exigido. 25 eliminados, 0 supervivientes, 0 sin cobertura, 0 timeout. Node confirmó 27 CompileError excluidos del cálculo (rc 0) |
| GITHUB_ACTIONS=true timeout -k 4 285 pnpm verificar --sin-mutantes | 0 | 49 archivos, 1.020 pruebas superadas. Cobertura de sentencias 99,69 %, ramas 98,17 %, funciones 99,68 %, líneas 99,95 %. Duplicados detectó un clon dentro del umbral |
| psql DROP DATABASE t65_tmp y consulta de pg_database desde postgres | 0, 0 | DROP DATABASE y 0 coincidencias |
| git diff --check y git status --short | 0, 0 | Solo local.ts y local.db.test.ts en el diff. Recibo ignorado por Git |

La comparación ejecutó el conector dos veces con límite 100.000. En el segundo pase se sustituyó el filtro por el obtenido de git show HEAD:src/sources/boe/local.ts y se comprobó que las consultas con frase usaban IN. Se compararon los arrays completos de id con assert.deepEqual tras rankNormas. Al faltar rango y ámbito en la exportación, el orden observado conserva doc_id. Sin llamadas al BOE ni a Anthropic y sin commit.

Siguiente paso: repetir el cotejo sobre un volcado aislado con las 12.504 fichas originales para acreditar el orden con todos los metadatos.
