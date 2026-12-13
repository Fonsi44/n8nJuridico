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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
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

# H04-CARRILES · `codex.mjs` trabaja por carriles: carril declarado, archivos dentro de su carril y modo web

Complejidad: alta (cambia el lanzador, la comprobación y la integración de todos los encargos que vendrán en paralelo)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Plan de ejecución en paralelo (`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`): carriles 0 y A a E con
  sus directorios propios (tabla «Carriles», sacada de `git ls-tree`), archivos compartidos que solo toca el coordinador
  y regla de que `comprobar` rechace un encargo que se salga de su carril (D28). Tarjeta H04-CARRILES del Plan 8.
- La web está en `main` (`daf9142`): aplicación aparte con `web/package.json`, su lockfile, `web/migraciones/`, base y
  rol `web`; cada archivo de pruebas usa un esquema propio de nombre aleatorio (`web_prueba_<24 hex>`,
  `web/pruebas/aislamiento.ts:7`), así que dos carriles no chocan en la base.
- Las reglas fijas de `lanzar` (`herramientas/lib/codex.mjs:17-50`) solo hablan del núcleo: 8f (Postgres) y 8g (Stryker
  focal). Un encargo de la web no tiene `web/.env.local` en su worktree y no puede pasar sus tests.
- H02 (`8d476af`) escribe un `web/.env.local` mínimo (solo `WEB_DATABASE_URL`, `WEB_BOE_DATABASE_URL` y un
  `WEB_ALMACEN_DIR` temporal, leído de `N8N_WEB_ENV`) dentro de `herramientas/verificar.mjs`, que se ejecuta al
  importarse: hay que moverla a `herramientas/lib/verificar.mjs` y exportarla para reutilizarla sin duplicar (jscpd).
- Decisión del propietario (13/12/2026): la web también lleva Stryker al 85 % por archivo; se configura en otra tarjeta
  (H05-STRYKER-WEB). Los puertos de Playwright por carril, también en otra tarjeta: no entran aquí.

## Lo que hay que hacer

1. **Mapa** `herramientas/carriles.json`: por carril (`0`, `A`, `B`, `C`, `D`, `E`), los prefijos propios de la tabla
   «Carriles» del plan de ejecución, más estas reglas que fija el coordinador:
   - `tests/<x>/` es del carril dueño de `src/<x>/`; `tests/herramientas/` y la configuración de la raíz
     (`eslint.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `stryker*.json`, `next.config.ts`, `knip.json`,
     `.jscpd.json`, `lefthook.yml`, `.github/`) son del carril 0; los archivos sueltos de la raíz de `web/` son del E.
   - **Directorios planos** (`web/pruebas/`, `web/recorridos/`, `docs/conocimiento/`, `docs/evidencia/`): cualquier carril
     puede listar un archivo, pero `comprobar` lo rechaza si ya lo lista otro encargo con worktree vivo.
   - **Compartidos** (solo el coordinador): `package.json`, `pnpm-lock.yaml`, `web/package.json`, `web/pnpm-lock.yaml`,
     `db/migrations/`, `web/migraciones/`, `.env.example`, `web/.env.example`, `docs/README.md`, `docs/PLANES.md`,
     `docs/DECISIONES.md`, `CLAUDE.md`, `eval/PRERREGISTRO.md`, `.projectmem/` y `herramientas/carriles.json`.
2. **`node herramientas/codex.mjs carriles`**: comprueba sobre `git ls-files` que cada ruta cae en un solo carril, en un
   directorio plano o en compartidos, y lista las que no.
3. **`comprobar`** exige `Carril: <id>` válido y rechaza un archivo de «## Archivos que puedes tocar» fuera de su carril,
   compartido, o de un directorio plano ya listado por otro encargo vivo (salvo `tmp_codex/RESULTADO.md`). Los encargos
   de auditoría (`A<nn>-AUDITORIA…`) quedan exentos.
4. **Modo web en `lanzar`** (carril con archivos bajo `web/`): en lugar de 8f y 8g, estas reglas, literales:
   - «No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.»
   - «No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.»
   - «Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y
     `build` por la misma cola. Stryker de la web con su configuración cuando exista (H05-STRYKER-WEB).»
   Y `lanzar` escribe en el worktree el `web/.env.local` mínimo con la función exportada de H02, sin imprimir nada.
5. **`integrar`** funciona cuando un lote solo toca `web/` (H02 no ejecuta el núcleo y puede no haber `mutation.json`):
   el corte del 85 % por archivo solo se aplica a las rutas con informe.
6. Documentar en `docs/conocimiento/paginas/encargos-codex.md` sin pasar de 60 líneas.

## Comprobación previa

- Rojo: hoy `comprobar` acepta un encargo sin `Carril:` y con un archivo de otro carril; `lanzar` antepone 8f y 8g
  también a un encargo de la web; `integrar` espera un `mutation.json` siempre.
- Fuera de esta tarjeta: puertos de Playwright por carril, configuración de Stryker en la web (H05-STRYKER-WEB) y
  calibración de `costeMB` (la hace el coordinador con una pasada completa).

## Archivos que puedes tocar

`herramientas/carriles.json`, `herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`,
`herramientas/verificar.mjs`, `herramientas/lib/verificar.mjs`, `herramientas/lib/verificar.test.mjs`,
`herramientas/lib/verificar-producto.test.mjs`, `herramientas/lib/frontera.test.mjs`,
`docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: encargo sin `Carril:` rechazado; carril inexistente rechazado; archivo fuera del carril rechazado;
  compartido rechazado; archivo plano ya listado por otro encargo vivo rechazado y aceptado si no; `tests/<x>/` aceptado
  para el dueño de `src/<x>/`; auditorías exentas; reglas de la web en lugar de 8f y 8g solo para carriles con `web/`;
  `web/.env.local` del worktree con solo las tres variables; `integrar` sin `mutation.json` cuando el lote solo toca
  `web/`; `carriles` detecta una ruta sin dueño (con una lista de rutas de prueba, sin depender del `.git`).
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs. Antes de integrar, el coordinador ejecuta
  `codex.mjs carriles` sobre el repositorio real y lleva una tarjeta trivial solo de la web por `comprobar`, `lanzar` e
  `integrar`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
