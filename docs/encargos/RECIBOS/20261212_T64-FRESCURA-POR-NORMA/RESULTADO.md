# T64 · Frescura por norma

## Skills usadas

- superpowers:test-driven-development para cotejar el rojo y el verde de la ejecución interrumpida con el cambio preparado sobre 2a9e301.
- superpowers:verification-before-completion para repetir todas las puertas en una base aislada y verificar la limpieza.

## Bloqueado

Nada pendiente de aceptación técnica. La decisión sobre chat.public corresponde al coordinador. Según la nota de reanudación y projectmem #0012, la ejecución anterior de verificar aplicó la 005 allí y dejó 528.303 trozos con la nueva columna a NULL. No consulté ni modifiqué esa base al reanudar. Esos trozos quedan excluidos de las frases hasta reconstruir el índice.

## Cambiado

Revisé los seis archivos ya preparados y conservé sus cambios sin modificar el índice Git.

- db/migrations/005_frescura_por_norma.sql añade la columna text nullable con IF NOT EXISTS. SHA256 congelado 1986840024c525defd9bccaa1cfc436e12e2bd823db417d793bc8536877ca9f9.
- src/indice/cargar.ts guarda la versión de la copia en cada trozo dentro de la misma instantánea.
- src/sources/boe/local.ts exige coincidencia de identificador y versión por frase, conserva la marca como requisito de primera carga y lee directamente de la copia.
- tests/indice/copia.ts actualiza el comentario del esquema aislado que aplica todas las migraciones.
- tests/indice/cargar.db.test.ts verifica versiones y reaplica la 005 con datos sin alterar las filas.
- tests/sources/local.db.test.ts cubre sincronización vacía, reforma de una entre dos normas, título, recarga, cuatro lecturas y ausencia de marca.
- tmp_codex/RESULTADO.md recoge la reanudación y las pruebas.

## Encontrado

El rojo previo en salidas/red.txt muestra SourceUnavailableError 503 en local.ts:56 al avanzar únicamente la marca. Se conserva el 503 previo para un bloque inexistente, exigido por el test de getBlock. El filtro por pares deja disponible el GIN textual de la 004. No se midió rendimiento en la base real. La verificación detecta siete líneas duplicadas entre cache/migrate.ts y el arranque CLI de indice/cargar.ts, fuera del cambio. Sin llamadas al BOE ni a Anthropic, sin commit.

## Órdenes ejecutadas

Evidencia heredada en tmp_codex/salidas/rc y logs correspondientes. Vitest focal dio rc 1 en red y red2 (4 fallos en red2), rc 1 en green (una lectura aún daba 503) y rc 0 en green2 (37/37). La verificación anterior sin aislar dio 0 y se descarta para aceptación. El intento aislado anterior recibió SIGTERM sin rc registrado.

Reanudación con TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=true y DATABASE_URL de t64_tmp en 127.0.0.1:5433 para todas las pruebas. Cada puerta se limitó con timeout 280. Resúmenes y códigos en tmp_codex/salidas/*64.txt.

| Orden | rc | Salida resumida |
|---|---:|---|
| git status --short, git rev-parse --short HEAD, git diff --cached, git diff --cached --check, shasum -a 256 db/migrations/005* | 0 cada una | 2a9e301, solo seis rutas permitidas, hash intacto |
| pjm brief, pjm search "boe_trozos", pjm precheck src/sources/boe/local.ts desde el principal | 0 cada una | #0012, precheck sin avisos |
| pg_isready -h 127.0.0.1 -p 5433 | 0 | acepta conexiones |
| psql sobre postgres para comprobar existencia | 1 y 0 | datname ambiguo, corregido con d.datname, sin fila |
| psql CREATE DATABASE t64_tmp, pnpm db:migrate, psql SELECT current_database(),count(*) FROM schema_migrations | 0 cada una | t64_tmp con 001 a 005 |
| pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts | 0 | 4 archivos, 37/37 |
| GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts | 0 | 4 archivos, 37/37 |
| pnpm typecheck | 0 | tsc --noEmit sin errores |
| pnpm lint | 0 | eslint --max-warnings 0 sin avisos |
| GITHUB_ACTIONS=true DATABASE_URL="$DATABASE_URL" pnpm verificar --sin-mutantes | 0 | 49 archivos, 1019/1019, cobertura de líneas 99,95 %, duplicación 0,11 % |
| pnpm mutar --mutate src/sources/boe/local.ts,src/indice/cargar.ts --testFiles tests/sources/local.db.test.ts,tests/indice/cargar.db.test.ts --tempDirName tmp_codex/stryker --reporters clear-text | 0 | local.ts 100 %, cargar.ts 91,67 %, global 95,08 %, umbral 85 %, tres supervivientes en cargar.ts |
| psql DROP DATABASE t64_tmp y recuento en pg_database | 0 cada una | DROP DATABASE, 0 bases con ese nombre |

Siguiente paso: auditar el cambio y coordinar la recarga del índice con la nueva versión para poblar los trozos anteriores.
