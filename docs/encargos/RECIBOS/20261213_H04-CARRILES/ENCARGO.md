# H04-CARRILES · `codex.mjs` trabaja por carriles: carril declarado, archivos dentro de su carril, modo web y puertos propios

Complejidad: alta (cambia el lanzador y la comprobación de todos los encargos que vendrán en paralelo)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Plan de ejecución en paralelo (`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`): carriles 0 y A a E, cada
  uno con sus directorios propios (tabla «Carriles»), archivos compartidos que solo toca el coordinador y regla de que
  `comprobar` rechace un encargo que se salga de su carril (D28). Tarjeta H04-CARRILES del Plan 8.
- La web está en `main` (`daf9142`) como aplicación aparte: `web/package.json`, su lockfile, `web/migraciones/`, base y
  rol `web`, un esquema por archivo de pruebas. Sus recorridos de Playwright usan puertos fijos: `next start` en 3100
  (`web/playwright.config.ts:7,30`) y el servidor de grabaciones en 3199 (`:25-26,61`); `web/recorridos/acceso.local.ts`
  y `web/package.json` (`dev`, `start`) también fijan 3100.
- Hoy las reglas fijas de `lanzar` (`herramientas/lib/codex.mjs:17-50`) solo hablan del núcleo: 8f (Postgres del núcleo)
  y 8g (Stryker focal). Un encargo de la web no tiene `web/.env.local` en su worktree y no puede pasar sus tests.
- H02 (`8d476af`) ya escribe un `web/.env.local` mínimo con solo `WEB_DATABASE_URL`, `WEB_BOE_DATABASE_URL` y un
  `WEB_ALMACEN_DIR` temporal, leído de `N8N_WEB_ENV` (por defecto `web/.env.local` del repositorio principal), sin
  copiar ningún secreto: reutiliza esa función.

## Lo que hay que hacer

1. **Mapa de carriles** en `herramientas/carriles.json`: para cada carril (`0`, `A`, `B`, `C`, `D`, `E`), sus prefijos
   de ruta propios y su puerto (A 3101, B 3102, C 3103, D 3104, E 3105; el 0 no tiene). Cópialos de la tabla «Carriles»
   del plan de ejecución. Añade la lista de **archivos compartidos** que ningún encargo puede tocar: `package.json`,
   `pnpm-lock.yaml`, `web/package.json`, `web/pnpm-lock.yaml`, `db/migrations/`, `web/migraciones/`,
   `docs/DECISIONES.md`, `CLAUDE.md`, `eval/PRERREGISTRO.md` y `.projectmem/`.
2. **`comprobar`** exige una línea `Carril: <id>` válida y rechaza el encargo si algún archivo de «## Archivos que puedes
   tocar» no está bajo los prefijos de su carril (salvo `tmp_codex/RESULTADO.md`) o es un archivo compartido. Los
   encargos de auditoría (`A<nn>-AUDITORIA…`) quedan exentos.
3. **Modo web en `lanzar`:** si el carril tiene archivos bajo `web/`, las reglas fijas cambian 8f y 8g por reglas de la
   web (tests con `pnpm -C web test`, que usa la base `web` y un esquema por archivo; sin Stryker en la web) y `lanzar`
   escribe en el worktree el `web/.env.local` mínimo de H02 antes de abrir la sesión, sin imprimir nada de él.
4. **Puertos por carril:** `web/playwright.config.ts` lee el puerto de la web y el del servidor de grabaciones de
   variables de entorno (por defecto 3100 y 3199, sin cambio para quien no las ponga); `lanzar` las fija según el
   carril (puerto del carril para la web y puerto del carril + 100 para las grabaciones).
5. Documentar en `docs/conocimiento/paginas/encargos-codex.md` sin pasar de 60 líneas.

## Comprobación previa

- Rojo: hoy `comprobar` acepta un encargo sin `Carril:` y con un archivo de otro carril; `lanzar` antepone 8f y 8g
  también a un encargo de la web.
- La calibración de `costeMB` y la tabla por archivo de Stryker que la tarjeta del Plan 8 también nombra **no** entran
  aquí: la primera exige una pasada completa de Stryker (más de 5 minutos) y la hace el coordinador; la segunda ya se
  comparó (37 filas idénticas, `docs/evidencia/2026-12-13-tanda-0.md`).

## Archivos que puedes tocar

`herramientas/carriles.json`, `herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`,
`web/playwright.config.ts`, `docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: encargo sin `Carril:` rechazado; carril inexistente rechazado; archivo fuera del carril rechazado;
  archivo compartido rechazado aunque esté bajo un prefijo del carril; auditorías exentas; reglas de la web en lugar de
  8f y 8g solo para carriles con `web/`; `web/.env.local` del worktree con solo las tres variables; puertos según el
  carril y los de siempre sin variables.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`,
  `pnpm -C web typecheck` y `pnpm -C web lint` (la configuración de Playwright no debe romper los tipos).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs. El coordinador prueba de verdad `comprobar` y `lanzar`
  con un encargo de la web antes de integrar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
