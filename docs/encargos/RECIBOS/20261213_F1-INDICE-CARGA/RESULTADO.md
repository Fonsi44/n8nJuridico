# F1-INDICE-CARGA

## Skills usadas

- superpowers:using-superpowers para seleccionar el flujo. Consulté encargo-codex y descarté su ejecución porque solo aplica al coordinador.
- superpowers:test-driven-development para reproducir la falta de tabla y de filas antes de implementar cada parte.
- superpowers:verification-before-completion para contrastar resultados, mutaciones, aislamiento y archivos.

## Bloqueado

Aceptación parcial. Dos órdenes literales salen a 1 por la misma aserción en `tests/indice/cargar.db.test.ts:22-26`, fuera del alcance de edición. Enumera todos los GIN del esquema y exige exactamente dos. La 006 añade el tercero obligatorio, `boe_trozos_versiones_tsv_gin`. El diff observado añade solo ese nombre. La orden con `--` llega a Vitest con ese separador y ejecuta los 54 archivos. El test nuevo pasa también por separado. Conservé el GIN y la prueba existente intactos.

## Cambiado

- `db/migrations/006_a_indice_versiones.sql` crea la tabla histórica, vector generado, GIN y B-tree por norma, bloque y fecha inicial.
- `src/indice/cargar-versiones.ts` exporta cargarIndiceVersiones(pool), sustituye la tabla en una transacción y devuelve el número de partes.
- `tests/indice/cargar-versiones.db.test.ts` comprueba migración repetible, índices, intervalos, versión larga, futura, búsqueda, recarga, aislamiento del chat, reversión y frescura en varias tandas.
- `tmp_codex/RESULTADO.md` recoge la entrega y los resultados.

## Encontrado

- §6.8 distingue recuperación y cita. Uso crearTrozador(hoyEnMadrid(), 'todas') para mantener el contexto de encabezados del cargador actual. La búsqueda de prueba incluye desde y excluye hasta. Una fecha final nula deja abierto el intervalo.
- Solo entran bloques posicionados del BOE cuya norma tiene la copia al día. Conservo copy_updated_at como texto y derogada por norma. El cursor ordenado de 128 bloques y la sustitución comparten instantánea. Descartar la conexión revierte una carga fallida. No se escribe la marca del chat ni se añade CLI.
- projectmem #0012 y #0013 advirtieron del aislamiento y las normas futuras. Verifiqué herramientas/lib/postgres.mjs y usé GITHUB_ACTIONS=true para conservar DATABASE_URL explícita en todas las pruebas, N8N_LIVE=0. Docker n8njuridico-db-1, 127.0.0.1:5433, base propia f1_carga_b099ab5bf683, esquema public y esquemas aleatorios de copia.ts. Administración desde postgres. Base temporal eliminada y ausencia comprobada. Sin conexiones a la base del proyecto ni llamadas a APIs del producto. pnpm descargó paquetes del registro automáticamente al ejecutar el primer test.
- Sin commit. Los únicos archivos visibles en git status son los tres nuevos de producto y pruebas. Salidas en tmp_codex/salidas/.

## Órdenes ejecutadas

Códigos de salida entre paréntesis. Consultas de lectura agrupadas por operación. TMPDIR apuntó a tmp_codex y las órdenes pesadas llevaron timeout 280.

- (0) pwd, git status --short, mkdir -p tmp_codex/salidas, rg en MEMORY.md, cat/head/tail/grep de AGENTS.md, docs/README.md, skills, spec §6.8, migraciones, cargadores, pruebas y configuración.
- (0) pjm brief desde el principal. (2 cada una) primeras invocaciones de search y precheck con argumentos unidos por el shell. (0 cada una) pjm search boe_trozos y pjm precheck src/indice/cargar-versiones.ts corregidas desde el principal.
- (0) which, pnpm --version, node -v, docker ps, pg_isready -h 127.0.0.1 -p 5433 -d postgres, uuidgen. (1) ls de node_modules y búsqueda inicial de la guía ausente. (0) find y head de la guía Next app/guides/testing/vitest.md.
- (1) pnpm install --offline --frozen-lockfile --ignore-scripts por falta de is-plain-obj en almacén local. (0 cada una) cmp de package.json y pnpm-lock.yaml con el principal, cp -cR ../n8nJuridico/node_modules/. node_modules/ y lectura de la guía local.
- (0) createdb --maintenance-db=postgres f1_carga_b099ab5bf683 y psql con current_database(), current_schema(), to_regclass, sin tabla histórica inicial.
- (0) escrituras con cat y python3 de las pruebas, migración y cargador en las fases correspondientes.
- (1) `pnpm test -- tests/indice/cargar-versiones.db.test.ts` en rojo, 42P01 relation "boe_trozos_versiones" does not exist. 1059 pasaron.
- `pnpm test tests/indice/cargar-versiones.db.test.ts` por fases. (0) migración 1/1. (1) falta el módulo. (1) lector provisional sin carga, expected +0 to be 5. (0) implementación 2/2.
- (0) `GIT_DIR=/nonexistent pnpm test tests/indice/cargar-versiones.db.test.ts` con el caso de 150 normas, 3/3.
- (1) `pnpm test -- tests/indice/cargar-versiones.db.test.ts` final, Test Files 1 failed | 53 passed (54), Tests 1 failed | 1061 passed (1062). Único fallo en cargar.db.test.ts:26. Ver literal.txt.
- (1) `pnpm verificar --sin-mutantes` pasó tsc --noEmit y eslint --max-warnings 0, falló cobertura al ejecutar la misma prueba, 1061/1062. Ver verificar.txt.
- (0) `pnpm mutar --mutate src/indice/cargar-versiones.ts` solo ese archivo, 100.00 % frente a 85 %, 21 instrumentados, 15 muertos, 3 tiempos agotados, 3 errores de compilación de mutantes, 0 supervivientes, 0 sin cobertura. Ver mutar.txt y lectura con node del informe JSON (0).
- (0) `pnpm duplicados` por separado, 7 líneas duplicadas (0,09 %).
- (1) `pnpm test:cobertura --coverage.reportOnFailure` mismo único fallo de inventario GIN.
- (0) `pnpm test:cobertura tests/indice/cargar-versiones.db.test.ts --coverage.include=src/indice/cargar-versiones.ts` 3/3, 19/19 sentencias, 2/2 ramas, 3/3 funciones, 16/16 líneas.
- (0) git diff --check, git diff --exit-code para cargar.ts, local.ts, 004 y 005, git status --short.
- (0) psql comprobó tabla y cero esquemas t61 pendientes, dropdb --maintenance-db=postgres f1_carga_b099ab5bf683 y psql -d postgres comprobó cero bases con ese nombre.

Siguiente paso: el coordinador debe ampliar la expectativa GIN de tests/indice/cargar.db.test.ts:26 al tercer índice y repetir las dos órdenes pendientes antes de integrar.
