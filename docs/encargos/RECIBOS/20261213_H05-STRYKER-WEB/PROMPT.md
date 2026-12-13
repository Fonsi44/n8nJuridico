# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola. Stryker de la web con su configuración cuando exista (H05-STRYKER-WEB).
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

# H05-STRYKER-WEB · Configuración de Stryker en la web, probada en un archivo

Complejidad: media (configuración nueva con base de datos por prueba; sin cambiar el código de la web)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Decisión del propietario (13/12/2026, D27): la web lleva Stryker con el corte del 85 % por archivo, como el núcleo.
- Ya en `main` (coordinador): `@stryker-mutator/core`, `typescript-checker` y `vitest-runner` 10.1.1 en
  `web/package.json` (peer `vitest >=2.0.0`; la web usa 5.1.2), overrides de `minimatch` y `qs` en
  `web/pnpm-workspace.yaml` y el script `pnpm -C web mutar` = `stryker run` (`822e5a3`, `8c9e8ec`).
- Modelo: `stryker.config.json` del núcleo (vitest-runner, typescript-checker, umbrales high 95 / low 85 / break 85,
  `ignorePatterns`, reporter json).
- La web: `web/vitest.config.mts` (`setupFiles: ./pruebas/entorno.ts`, `include: pruebas/**/*.test.{ts,tsx}`,
  `maxWorkers: 1`); cada archivo de prueba usa su propio esquema aleatorio `web_prueba_<24hex>` en la base `web`
  (`web/pruebas/aislamiento.ts:7`); `pruebas/entorno.ts` carga `.env.local` con ruta relativa.

## Lo que hay que hacer

1. `web/stryker.config.json` con el esquema del núcleo: `testRunner: vitest`, checker `typescript` con
   `web/tsconfig.json`, `mutate` = `lib/**/*.ts`, `app/**/*.ts` y `componentes/**/*.ts(x)` salvo pruebas y tipos
   (`!**/*.test.*`, `!**/*.d.ts`), umbrales 95/85/85, `ignorePatterns` (`.next`, `node_modules`, `pruebas/recorridos`,
   `test-results`, `reports`, `tmp_codex`, `.stryker-tmp`), reporters `clear-text`, `progress` y `json`,
   `incremental: false`, `cleanTempDir: "always"` y `vitest.configFile` apuntando a `vitest.config.mts`. Opciones
   comprobadas por el coordinador en la documentación de Stryker 10.1.1 (Context7): `vitest.configFile`,
   `vitest.related`, `cleanTempDir` (`boolean | 'always'`) y rangos de líneas en `mutate` (`"lib/x.ts:1-11"`). Decide
   `vitest.related` según si las pruebas importan el código directamente y explícalo.
2. Que funcione en sandbox: comprueba que `.env.local` llega al sandbox **sin abrirlo ni imprimirlo** (regla 8f) y que
   la concurrencia de Stryker no comparte esquemas (cada archivo crea el suyo). `web/.stryker-tmp/` y `web/reports/`
   ya están en `web/.gitignore`; añádelos a `globalIgnores` de `web/eslint.config.mjs` y a `exclude` de
   `web/tsconfig.json` para que el lint y `tsc` no los barran.

## Comprobación previa

- Configuración nueva, sin rojo previo observado (no se ejecuta Stryker sin configuración).

## Archivos que puedes tocar

`web/stryker.config.json`, `web/eslint.config.mjs`, `web/tsconfig.json`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba focal, menos de 5 minutos: `pnpm -C web mutar --mutate lib/redaccion/escrito.ts --concurrency 2` (si no cabe,
  un rango de líneas, `lib/redaccion/escrito.ts:1-60`) sale a 0 o con la puntuación por debajo del corte, pero sin
  errores de sandbox, de base de datos ni de checker; pega la tabla y los segundos por mutante.
- Recuento de esquemas `web_prueba_%` en la base `web` antes y después de la prueba focal: el mismo (pega ambos).
- Órdenes, a 0 y pegadas: `pnpm -C web typecheck`, `pnpm -C web lint`, `pnpm -C web test` y `node herramientas/saber.mjs
  lint`. La pasada completa de la web (más de 5 minutos) la hace el coordinador.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md, con la puntuación focal.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs. No cambias el código ni las pruebas de la web.
- `web/.stryker-tmp/` no queda en disco al terminar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
