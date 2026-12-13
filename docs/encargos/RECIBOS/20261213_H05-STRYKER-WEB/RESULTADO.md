# H05-STRYKER-WEB

## Skills usadas

- superpowers:test-driven-development. Antes de editar comprobé con Node que existieran la configuración y la exclusión de reports. Falló con AssertionError. Repetí la misma aserción tras editar. No ejecuté Stryker sin configuración.
- superpowers:verification-before-completion. Verifiqué la selección de archivos, exclusiones, ejecución focal, recuentos en PostgreSQL, suite y estado final.

## Bloqueado

La focal terminó con rc 1 por 69,57 % frente al 85 % exigido. Se admite este resultado en la prueba focal, pero no se cumple la aceptación literal de todas las órdenes a cero. No cambié pruebas, producto ni umbrales.

## Cambiado

- `web/stryker.config.json` configura Vitest, checker TypeScript, ámbito, exclusiones, informes, limpieza y umbrales 95/85/85.
- `web/eslint.config.mjs` excluye los árboles .stryker-tmp y reports en globalIgnores.
- `web/tsconfig.json` excluye ambos directorios del proyecto TypeScript.
- `tmp_codex/RESULTADO.md` recoge decisiones y evidencia. Los registros están en tmp_codex/salidas.

## Encontrado

- Activé `vitest.related` porque escrito.test.ts, escrito-nube.test.ts y exportacion.test.ts importan directamente ../lib/redaccion/escrito. Vitest ejecutó 16 pruebas en la pasada inicial. La opción depende del grafo de importaciones. Una prueba que solo llegue por HTTP puede quedar fuera.
- El sandbox contenía un archivo llamado .env.local según find -type f durante la ejecución. No leí ni imprimí su contenido. El setup ejecutó loadEnvFile con ruta relativa.
- Con concurrencia 2 Stryker anunció un checker y un runner. Vitest limita maxWorkers a 1. En pruebas/aislamiento.ts se usan 12 bytes aleatorios, CREATE SCHEMA y DROP SCHEMA en la limpieza. escrito-nube.test.ts:24 llama a prepararEsquema(aleatorio()). En 35 consultas durante la focal observé 4 huellas distintas de esquemas temporales. Esto acredita rotación, sin demostrar dos runners de Vitest simultáneos.
- El corte de Stryker se aplica al conjunto de la ejecución. Para exigirlo por archivo hay que invocar --mutate por archivo como en la focal. La pasada global queda al coordinador.

## Órdenes ejecutadas

Con TMPDIR="$PWD/tmp_codex". Códigos entre paréntesis. Consultas de lectura agrupadas.

- mkdir -p tmp_codex/salidas, git status --short, cat/grep/head/tail de AGENTS.md, web/AGENTS.md, docs/README.md, encargos-codex.md, skills, guía Next de Vitest, modelo raíz, configuración y pruebas web (0). Búsqueda en MEMORY.md sin coincidencias (rg 1). pjm brief y pjm search stryker en el principal (0, D27).
- ls inicial de dependencias y artefactos (1, ausentes), test -f web/.env.local (0). node -v, pnpm -v y pnpm -C web store path (0). pnpm -C web install --offline --frozen-lockfile --store-dir "$TMPDIR/store" (1, ERR_PNPM_NO_OFFLINE_TARBALL). cmp de lockfiles y cp -R de web/node_modules desde el principal (0). pnpm -C web exec stryker --version (0, pnpm reinstaló dependencias automáticamente, 10.1.1).
- psql -X -d web por socket (2), pg_isready en 5432 (2), initdb bajo TMPDIR (1, shmget no permitido, sin clúster). pg_isready -h 127.0.0.1 -p 5433 (0), docker compose ps --services (1), psql -Xw en 5433 (2, requiere contraseña), docker ps (0). Usé el contenedor del proyecto para consultar web.
- node -e 'const fs=require("fs");require("assert")(fs.existsSync("web/stryker.config.json") && require("./web/tsconfig.json").exclude.includes("reports"))' (1 antes, 0 después). cat y sed para la configuración (0).
- node --input-type=module en web con globSync, ESLint.isPathIgnored y ts.parseJsonConfigFileContent (0). Selección estática de 106 archivos de lib, 34 de app y 80 de componentes. Ambas exclusiones comprobadas.
- node herramientas/pesado.mjs estado (0). find del archivo en sandbox y muestreo docker exec con SELECT md5(nspname) (0).
- pnpm -C web typecheck (0) → $ tsc --noEmit
- pnpm -C web lint (0) → $ eslint . --max-warnings 0
- node herramientas/saber.mjs lint (0)

```text
aviso: CLAUDE.md: 40/40 pasa del 80 % del tope
aviso: docs/DECISIONES.md: 30/30 pasa del 80 % del tope
ok: 19 páginas
```

- node herramientas/pesado.mjs ejecutar -- pnpm -C web test (0)
- GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test (0)

```text
test
 Test Files  36 passed (36)
      Tests  206 passed (206)
   Duration  8.90s (tests 62%, import 23%, environment 8%, transform 4%, setup 2%, worker 1%)
test-sin-git
 Test Files  36 passed (36)
      Tests  206 passed (206)
   Duration  8.41s (tests 66%, import 23%, environment 7%, setup 2%, transform 1%, worker 1%)
```

- Antes y después de la focal, docker exec n8njuridico-db-1 psql -X -U chat -d web -Atc "select current_database(),count(*) from pg_namespace where nspname like 'web_prueba_%'" (0 en ambas). Antes `web|0`, después `web|0`. Tras ambas suites también `web|0`.
- timeout 265 node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/redaccion/escrito.ts --concurrency 2 (1 por corte). Stryker tardó 152 s para 131 mutantes, 1,16 s por mutante instrumentado. Con cola y arranque fueron 154 s, 1,18 s por mutante.

```text
            | % Mutation score |          |           |            |          |          |
File        |  total | covered | # killed | # timeout | # survived | # no cov | # errors |
------------|--------|---------|----------|-----------|------------|----------|----------|
All files   |  69.57 |   69.57 |       48 |         0 |         21 |        0 |       62 |
 escrito.ts |  69.57 |   69.57 |       48 |         0 |         21 |        0 |       62 |
------------|--------|---------|----------|-----------|------------|----------|----------|
```

- node -e sobre web/reports/mutation/mutation.json (0). Los 62 de la columna errors son CompileError con diagnósticos TS en los mutantes. El checker rechazó modificaciones que no compilan. No hubo RuntimeError, fallos del checker, sandbox o base. Puntuación 48 / (48 + 21). El único ERROR del registro fue el corte.
- git diff --check, git status --short, git check-ignore de informes, sandbox y recibo, test ! -e web/.stryker-tmp (0). Solo aparecen los tres archivos de configuración en Git. Sin commit.

Siguiente paso: reforzar las pruebas de los 21 supervivientes de escrito.ts en otro encargo y repetir la focal antes de la pasada completa.
