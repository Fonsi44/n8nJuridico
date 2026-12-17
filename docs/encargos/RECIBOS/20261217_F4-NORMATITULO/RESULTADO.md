# F4-NORMATITULO

## Skills usadas

- superpowers:test-driven-development para diseñar el rojo con dobles.
- superpowers:verification-before-completion para el contraste final.

## Bloqueado

El worktree arrancó sin node_modules. Instalación resuelta sin red al copiar el almacén local y usar el lockfile congelado. La cola común dio EPERM en el proceso de context-mode. La CLI del worktree sí tiene permiso para esa misma cola. Las órdenes de prueba se ejecutan por CLI con redirección y se analizan mediante ctx_execute, sin mover la cola ni saltar controles. El verificador pasó. La primera mutación se agotó a los 280 s con 130/564 procesados en el último parte, 3 supervivientes y 2 agotados. No constituye una puntuación. Se repite por tandas con el mecanismo incremental nativo de Stryker desde un fichero propio inexistente, sin excluir mutantes ni modificar umbrales, pruebas o controles.

## Cambiado

- src/pipeline/run.ts consulta el título completo una vez por búsqueda BOE elegible y conserva el resultado o fallo para su paso. Compara palabras consecutivas normalizadas y antepone solo la primera norma ausente.
- tests/pipeline/run.test.ts añade dobles y casos de prioridad, exclusiones, orden, trazas, fallos, reutilización y topes.
- tmp_codex/RESULTADO.md recoge el avance y las salidas en tmp_codex/salidas.

## Encontrado

Base fbafb870 limpia. SourceId y el plan validado admiten solo BOE. No se toca el esquema. Las alertas de projectmem incluyen HECHOSE revertido y #0183, #0318, #0326 y #0328, fuera de alcance. No se mide el efecto jurídico.

Rojo de producto en rojo4 (13 fallos, 165 aciertos) y rojo5 (14 y 166). La secundaria consumía los ocho huecos. Verde inicial con un fallo de expectativa en el test nuevo. El contrato de error inesperado sanea el mensaje en runQuestion. Se comprobó el rechazo público exacto y que no hubiese lectura previa. Verde2 con 182/182. La prueba de otra fuente simula parsePlan porque el esquema de entrada solo acepta BOE. Se considera significativo el texto con alguna palabra o número tras el mismo filtrado. Con tope cero se conserva el recorrido ordinario.

La verificación sin mutantes terminó con 94 archivos, 3783 pruebas aprobadas y 4 omitidas de 3787. Pasaron tipos, lint, cobertura y duplicación (2 clones, 0,11 % de líneas). Cobertura de run.ts en orden sentencias, ramas, funciones y líneas de 99,31 %, 97,16 %, 100 % y 99,79 %.

## Órdenes ejecutadas

TMPDIR=$PWD/tmp_codex, GITHUB_ACTIONS=false, N8N_LIVE=0, pnpm_config_offline=true. Los nombres de salida corresponden a salidas/<nombre>.txt.

| Orden | Código | Tiempo | Salida |
| --- | --- | --- | --- |
| pwd, mkdir -p tmp_codex/salidas, git status --short, git rev-parse --short HEAD, which, wc, head, lecturas con Python y consultas locales con rg, sed y awk | 0 | <2 s por tanda | inspección inicial |
| pjm brief, pjm search searchForEvidence, pjm precheck src/pipeline/run.ts, pjm precheck tests/pipeline/run.test.ts desde el principal | 0 cada una | 3 s en conjunto | brief-brief, search-searchForEvidence, precheck-run.ts, precheck-run.test.ts |
| ls, head y find de la guía Vitest en node_modules ausente | 1 | <1 s | guía consultada después en el principal (0) |
| node --version, pnpm --version, pnpm store path, git check-ignore node_modules/.bin/vitest | 0 | <1 s | Node 24.22.2, pnpm 12.8.1 |
| `timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts` | 1 | 0 s | instalar |
| `timeout -k 8 280 rsync -a --exclude=/.cache --exclude=/.vite --exclude=/.vite-temp --exclude=/.vitest-cache /Users/fonsi/Documents/n8nJuridico/node_modules/ node_modules/` | 0 | 36 s | dependencias |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 8 s | rojo |
| `timeout -k 8 280 cp -cR /Users/fonsi/Library/pnpm/store/v11/files /Users/fonsi/Library/pnpm/store/v11/index.db node_modules/.pnpm-store/v11/` | 0 | 23 s | almacen |
| `timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts` | 0 | 7 s | instalar2 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 0 s | rojo2 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 0 s | rojo3 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 4 s | rojo4 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 3 s | rojo5 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 1 | 2 s | verde |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 0 | 2 s | verde2 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 61 s | verificar |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts` | 124 | 280 s | mutar |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts --incremental --incrementalFile tmp_codex/salidas/stryker-norma.json` | 124 | 280 s | mutar2 |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts --incremental --incrementalFile tmp_codex/salidas/stryker-norma.json` | 124 | 280 s | mutar3 |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts --incremental --incrementalFile tmp_codex/salidas/stryker-norma.json` | 0 | 99 s | mutar4 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts` | 0 | 59 s | focal-final |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 47 s | verificar-final |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts` | 0 | 260 s | mutar-final |
