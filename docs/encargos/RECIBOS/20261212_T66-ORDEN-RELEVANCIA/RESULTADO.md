# T66-ORDEN-RELEVANCIA

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables. La skill encargo-codex excluye al ejecutor y las otras dos del repositorio son de integración y cierre del coordinador.
- superpowers:test-driven-development para reproducir el desempate incorrecto antes de tocar el SQL.
- superpowers:verification-before-completion para contrastar salidas, aislamiento y alcance del diff.

## Bloqueado

Nada pendiente de la aceptación técnica. Las dos órdenes pesadas terminaron con código 0 tras reintentos por falta de CPU libre en la cola. Se eliminó t66_tmp y se comprobó su ausencia.

## Cambiado

- `src/sources/boe/local.ts` aplica el orden por relevancia descendente y doc_id si hay título, y solo doc_id en otro caso. Se conservan filtros y `rankNormas(fila.normas).slice(0, limit)`.
- `tests/sources/local.db.test.ts` cubre raíces frente a palabras exactas, igualdad de puntuación, prioridad estatal y límite, y solo frase con coincidencia literal en el título de Z.
- `tmp_codex/RESULTADO.md` recoge decisiones y comprobaciones.

## Encontrado

La enmienda de f903302 y la expresión SQL de la sonda coinciden. En t66_tmp ambas fichas pasan el filtro español. «Estatuto del trabajo» puntúa 0 y «Estatuto de los trabajadores» 0,020711165. Antes del cambio salía A antes de B. Ahora B y C empatan y preceden a A. La autonómica D tiene la misma puntuación que B, pero queda detrás de A y fuera del límite de tres. En la consulta de solo frase las dos copias contienen el mismo texto y se conserva LAU antes de Z.

Se siguió pjm #0012. Se derivó DATABASE_URL de .env.example sustituyendo la base y se comprobó 127.0.0.1:5433/t66_tmp antes de ejecutar. TMPDIR y la cola de trabajos pesados se ubicaron en tmp_codex. Sin remedir el banco, consultar el BOE ni llamar a Anthropic.

## Órdenes ejecutadas

Salidas extensas en `tmp_codex/salidas/`. Códigos entre paréntesis. Límite por comprobación de 280 segundos.

- Lecturas con head, tail, grep, rg, sed y git show de AGENTS.md, docs/README.md, plan 2 B y E, prerregistro, sonda, guía Vitest de Next, scripts, migraciones y código (0). Sin coincidencias específicas en el registro de memoria (1).
- Desde el principal, `pjm brief`, `pjm search relevancia`, `pjm precheck src/sources/boe/local.ts` y `pjm precheck tests/sources/local.db.test.ts` (0 cada una, ambos precheck sin avisos). Se corrigieron una invocación de search con argumentos unidos (2) y dos redirecciones fallidas (1).
- `docker ps` y consulta de pg_database desde postgres (0). No existía t66_tmp. `docker exec n8njuridico-db-1 psql -U chat -d postgres -v ON_ERROR_STOP=1 -c 'CREATE DATABASE t66_tmp'` (0).
- Sondeos de node_modules local y ruta antigua de la guía (1). `pnpm install --offline --frozen-lockfile --ignore-scripts` (1, faltaba @inquirer/core). `diff -q pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` (0), `cp -R ../n8nJuridico/node_modules/. node_modules/` (0). pnpm completó la instalación local.
- `pnpm db:migrate` (0). Consultas psql sobre t66_tmp (0), schema_migrations registra 001–005 y public.unaccent resuelve. Comprobados también los lexemas y las puntuaciones.
- Edición de las pruebas (0). `pnpm exec vitest run --maxWorkers=2 tests/sources/local.db.test.ts tests/indice` en rojo (1, rojo.txt). 1 failed, 39 passed. Esperaba B,C,A,D y recibió A,B,C,D.
- Parche del SQL (0). `pnpm exec vitest run --maxWorkers=2 tests/sources/local.db.test.ts tests/indice` (0, verde.txt). 4 files passed, 40 tests passed.
- `GIT_DIR=/nonexistent pnpm exec vitest run --maxWorkers=2 tests/sources/local.db.test.ts tests/indice` (0, sin_git.txt). 4 files passed, 40 tests passed.
- `pnpm typecheck` (0, tsc --noEmit). `pnpm lint` (0, eslint --max-warnings 0).
- `node herramientas/pesado.mjs estado` (0). Sondeo auxiliar ps denegado por el entorno (1).
- `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes` (124, 124, 0). Los dos primeros intentos agotaron 280 s en cola. Salida de verificar3.txt, 49 files passed, 1022 tests passed. Cobertura de sentencias 99,69 %, ramas 98,17 %, funciones 99,68 %, líneas 99,95 %. Duplicados detectó un bloque entre cache/migrate.ts e indice/cargar.ts, ambos ajenos al cambio.
- `pnpm mutar --mutate src/sources/boe/local.ts` (124, 124, 0). Primer intento en cola 280 s. El segundo llegó a 4/54 al agotar el límite reducido de 160 s. Tercero completo en 60 s, mutar3.txt. Un archivo, 174 pruebas iniciales, 54 mutantes, puntuación 100,00 % ≥ 85 %. Lectura con Node de reports/mutation/mutation.json (0), 27 Killed y 27 CompileError excluidos del cálculo, 0 supervivientes.
- `docker exec n8njuridico-db-1 psql -U chat -d postgres -v ON_ERROR_STOP=1 -c 'DROP DATABASE t66_tmp'` (0). Recuento posterior en pg_database (0), cero filas con ese nombre.
- `git diff --check`, `git diff --stat`, `git status --short` y `git check-ignore tmp_codex/RESULTADO.md` (0). Solo aparecen los dos TypeScript permitidos. El recibo está ignorado. Redacción del recibo (0).

Siguiente paso: el coordinador puede auditar el diff antes de integrar y reservar la única remedición para el protocolo sellado.
