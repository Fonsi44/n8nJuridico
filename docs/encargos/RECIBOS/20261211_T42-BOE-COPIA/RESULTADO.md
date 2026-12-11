# T42-BOE-COPIA · Reapertura del pre-commit

## Skills usadas

- `superpowers:using-superpowers` para cargar las habilidades aplicables al encargo.
- `superpowers:systematic-debugging` para reproducir `ERR_MODULE_NOT_FOUND` con Node puro y rastrear el import desde `herramientas/boe-copia.mjs` hasta `src/cache/repo.ts`.
- `superpowers:test-driven-development` para probar primero la ausencia de la entrada, moverla a TypeScript y comprobar los códigos de salida, el informe y el cierre de Postgres.
- `superpowers:verification-before-completion` para comprobar los scripts con fixtures, las pruebas con Postgres, la cobertura por archivo, Stryker y el control sobre un índice preparado.
- `cierre-de-sesion` para ejecutar el lint de documentación y dejar este recibo según el encargo de Codex.

## Bloqueado

- `git add -A` en el worktree devolvió 128. El entorno impide crear `index.lock` en el directorio Git del repositorio principal. El índice original conserva la preparación anterior y su pre-commit reproduce el fallo histórico.
- Ejecuté el mismo pre-commit sobre un clon local temporal preparado con `git add -A` a partir del árbol de trabajo y la misma base. Allí pasaron todas las etapas. No se modificó el índice original ni se hizo commit.
- `pnpm verificar` pasó typecheck, lint, cobertura y duplicados. El límite de 285 segundos interrumpió Stryker global con código 124. Último avance registrado: 418 de 4603 mutantes evaluados y una estimación de 47 minutos restantes. La puerta global de mutación queda pendiente.

## Cambiado

- `src/sources/boe/copia-cli.ts` conecta los dos modos de copia con Postgres, imprime el informe, devuelve 0/1/2 y cierra el pool.
- `herramientas/boe-copia.mjs` eliminado del árbol de trabajo.
- `package.json` ejecuta la entrada TypeScript con `tsx --env-file=.env.local` en ambos comandos.
- `tests/sources/boe/copia-cli.test.ts` prueba los argumentos, el cableado, el informe, los códigos de salida y el cierre del pool sin peticiones reales.
- `docs/conocimiento/paginas/boe-api.md` documenta `.env.local` para la copia y la exportación de `DATABASE_URL` para migrar.
- `db/migrations/003_boe_copy.sql` conserva la migración preparada antes de la reapertura para marcar la revisión y el avance.
- `src/cache/repo.ts` conserva las consultas y transacciones de la copia que ya estaban preparadas.
- `src/cache/cached-connector.ts` conserva el uso de la copia local dentro del TTL de ficha que ya estaba preparado.
- `src/sources/boe/copia.ts` conserva la descarga, reanudación, sincronización e informe que ya estaban preparados.
- `tests/cache/boe-copia.test.ts` conserva las pruebas con Postgres real y la transición a norma derogada que ya estaban preparadas.
- `tests/sources/boe/copia.test.ts` conserva las pruebas con fixtures que ya estaban preparadas.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo, las salidas y los temporales de verificación.

## Encontrado

- La prueba de `--help` de D23 ejecuta cada herramienta con Node puro. La entrada anterior cargaba el producto TypeScript, cuyos imports se resuelven por `tsx`. La entrada se ubicó en `src/`, que ya figura en el mapa de `docs/README.md`.
- El archivo nuevo sigue incluido en las reglas vigentes de cobertura y mutación. Cobertura focal del 100 % en líneas, sentencias, funciones y ramas. Stryker eliminó 19 mutantes, descartó 16 por comprobación de tipos y registró cero supervivientes.
- La prueba con los scripts de `package.json`, fixtures HTTP y Postgres en un esquema temporal cargó un ejemplar de 90 bloques, guardó después la derogación del 2026-12-11 y verificó salida 2 para HTTP 403 y 429. La selección de candidatas del chat sigue usando la búsqueda del BOE.
- Un primer ensayo con `pnpm` y un enlace a `node_modules` activó por error la instalación automática y descargó dependencias del registro de paquetes. Ese ensayo no hizo peticiones al BOE. Los enlaces de Vitest quedaron inconsistentes y los primeros intentos del área, de cobertura global y de `pnpm verificar` fallaron en la carga de las suites. Reconstruí `node_modules` desde el almacén local con el lockfile congelado. La salida de esa reconstrucción indica 643 paquetes reutilizados y 0 descargados. Después repetí las comprobaciones y ejecuté los scripts contra fixtures con el `tsx` instalado.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'T42 copia BOE D13 TypeScript'`, `pjm precheck src/sources/boe/copia-cli.ts` | 0 / 0 / 0 | Memoria del repositorio principal en solo lectura. La consulta específica no dio coincidencias y el precheck no dio avisos. |
| `node --test herramientas/lib/*.test.mjs` antes del cambio | 1 | 168 pasaron, 1 falló. `ERR_MODULE_NOT_FOUND` al importar `src/domain/types`. `reapertura-node-rojo.txt`. |
| `pnpm exec vitest run tests/sources/boe/copia-cli.test.ts` antes del cambio | 1 | 9 fallaron por `Cannot find module '/src/sources/boe/copia-cli'`. `reapertura-cli-rojo.txt`. |
| `pnpm exec vitest run tests/sources/boe/copia-cli.test.ts --coverage --coverage.include=src/sources/boe/copia-cli.ts --coverage.reportsDirectory=tmp_codex/salidas/reapertura-cobertura-cli` | 0 | 9 pasaron. Cobertura 17/17 sentencias, 10/10 ramas, 1/1 funciones y 16/16 líneas. `reapertura-cli-verde.txt`. |
| `node --test herramientas/lib/*.test.mjs` después del cambio | 0 | `tests 169`, `pass 169`, `fail 0`. `reapertura-node-verde.txt`. |
| `git add -A` en el worktree | 128 | `index.lock: Operation not permitted`. `reapertura-git-add.txt`. |
| `node herramientas/verificar.mjs commit` con el índice original | 1 | Reproduce `ERR_MODULE_NOT_FOUND` al probar la herramienta anterior. `reapertura-commit-original.txt`. |
| `git clone --shared --no-checkout`, `git --work-tree=<worktree> add -A`, `git checkout-index -a` en el clon temporal | 0 / 0 / 0 | Diez archivos preparados a partir de la base `1d5d6b9`. `reapertura-indice-preparacion.txt`. |
| `node herramientas/verificar.mjs commit` con el índice preparado en el clon temporal | 0 | `herramientas`, `saber`, `gitleaks`, `tamaño`, `documentacion` y `lychee` en `ok`. `verificar commit: ok`. `reapertura-commit-copia.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de topes vigentes de `CLAUDE.md` y `docs/DECISIONES.md`. `reapertura-saber.txt`. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/reapertura.tsbuildinfo` | 0 | `tsc --noEmit`. `reapertura-typecheck.txt`. |
| `pnpm lint` | 0 | `eslint --max-warnings 0`. `reapertura-lint.txt`. |
| `pnpm duplicados` | 0 | `Found 0 clones`. `reapertura-duplicados.txt`. |
| `pnpm boe:copiar --concurrencia 0` en el primer directorio temporal | 1 | La instalación automática de pnpm falló con `workspace hoist directory is not a real directory`. `reapertura-smoke-copiar.txt`. |
| `pnpm test tests/sources tests/cache`, `vitest run` directo del área y con cobertura global, `pnpm verificar` antes de reconstruir las dependencias | 1 / 1 / 1 / 1 | Vitest encontró dos instancias del runner. `reapertura-area.txt`, `reapertura-area-directa.txt`, `reapertura-cobertura-global.txt` y `reapertura-verificar.txt`. |
| `pnpm install --offline --frozen-lockfile --store-dir "$PWD/node_modules/.pnpm-store"` antes y después de apartar los módulos inconsistentes | 0 / 0 | Reconstrucción efectiva en el segundo intento, 643 paquetes reutilizados y 0 descargados. `reapertura-deps-offline.txt`, `reapertura-deps-reconstruccion.txt`. |
| Scripts de `package.json` con `--concurrencia 0` y `.env.local` de prueba, invocados con `tsx` | 1 / 1 | Salida esperada `La concurrencia debe ser un entero positivo`. `reapertura-smoke-offline-*.txt`. |
| `sh tmp_codex/salidas/reapertura-cli-fixture.sh` | 0 | Copia y sincronización procesaron 1 norma y 90 bloques cada una. Fecha persistida `2026-12-11`. HTTP 403 y 429 devolvieron 2. `reapertura-cli-fixture.txt`. |
| `pnpm test tests/sources tests/cache` con `DATABASE_URL` de `.env.example` | 0 | `Test Files 8 passed (8)`, `Tests 90 passed (90)`. Incluye derogación sobre Postgres real. `reapertura-area-final.txt`. |
| `pnpm exec vitest run --coverage --coverage.reportsDirectory=tmp_codex/salidas/reapertura-cobertura-global-final --maxWorkers=3` con Postgres | 0 | `Test Files 43 passed (43)`, `Tests 828 passed (828)`, cobertura de ramas global 98,30 %. `reapertura-cobertura-global-final.txt`. |
| `pnpm exec stryker run --mutate src/sources/boe/copia-cli.ts --testFiles tests/sources/boe/copia-cli.test.ts --reporters clear-text,progress --concurrency 2 --tempDirName tmp_codex/salidas/reapertura-stryker-cli` | 0 | `copia-cli.ts`: 100 %, 19 eliminados, 16 descartados por tipos, 0 supervivientes. `reapertura-mutacion-cli.txt`. |
| `timeout -k 5s 285s pnpm verificar --tempDirName tmp_codex/salidas/reapertura-stryker-global-final` | 124 | Typecheck, lint, cobertura con 828 pruebas y duplicados a 0. Stryker global interrumpido al alcanzar el límite. `reapertura-verificar-final.txt`. |
| `git diff --check`, `git diff --cached --check` sobre el índice del clon | 0 / 0 | Los diez archivos preparados coinciden con el worktree. El diff del índice verificado está en `reapertura-copia-preparada.diff`. |

Siguiente paso: preparar el índice original desde la sesión del coordinador, repetir allí el pre-commit y cerrar la verificación global.
