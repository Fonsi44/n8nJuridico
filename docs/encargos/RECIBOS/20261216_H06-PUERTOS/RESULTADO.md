# H06-PUERTOS · Carril E

Base local `c60d378df99d50fef27e7dfbd5dfa36157bcc0f7` en `codex/h06-puertos`. Sin commits ni cambios de rama.

## Skills usadas

- `superpowers:systematic-debugging` para reproducir los destinos fijos en C y E, rastrear sus consumidores y diagnosticar la admisión en la cola.
- `superpowers:test-driven-development` para observar el rojo antes de cambiar las fuentes y contrastarlo con la implementación.
- `superpowers:verification-before-completion` para revisar los resultados, los códigos de salida y el alcance del diff.
- `cierre-de-sesion` para comprobar los avisos documentales y dejar este recibo. La integración y el registro en projectmem corresponden al coordinador.

## Bloqueado

- Sigue pendiente acreditar la pasada base del Plan 8. El SHA anterior identifica el código inspeccionado. No hay aquí un rc ni una relación de fallos de recorridos con servidores. El encargo reserva su ejecución a coordinación. La comparación previa de URLs solo importó la configuración.
- La ruta del chat sigue permitiendo únicamente el receptor histórico cuando hay esquema de prueba. Hasta integrar A y E y verificar los recorridos, mantener la ejecución de Playwright con servidores en un solo carril.

## Cambiado

- `web/pruebas/puertos.test.ts` cubre parejas, exclusividad, entradas inválidas, configuración recargada y entorno restaurado, aislamiento de esquema y almacén, escucha interceptada y montaje con esbuild local y Page simulado.
- `web/lib/puertos.ts` resuelve la lista cerrada y las tres URLs sin leer el entorno ni importar dependencias.
- `web/playwright.config.ts` resuelve el carril al importar y lo propaga a ambos procesos. Usa la URL base exacta también para comprobar Next. Conserva claves efímeras, esquema, almacén, servicios y rechazo de servidores preexistentes.
- `web/recorridos/grabaciones.mjs` importa el módulo TypeScript por su extensión bajo Node 24 y conserva la escucha exclusiva en 127.0.0.1.
- `web/recorridos/taller/componentes.ts` calcula la URL de estado en cada llamada a montar.
- `tmp_codex/RESULTADO.md` recoge evidencia y entrega para coordinación.

## Encontrado

- Apliqué el mismo ordinal a 3100 y 3199. Ausencia y `0` conservan 3100/3199. A, B, C, D y E reciben respectivamente 3101/3200, 3102/3201, 3103/3202, 3104/3203 y 3105/3204. No se normalizan entradas. Los orígenes OAuth, el filtro HTTP, la configuración de acceso y los arranques locales permanecen intactos.
- Aprendido: la configuración, la escucha y el taller fijaban destinos por separado. El chequeo previo dio 3100/3199 en C y E. Después, C dio `http://[::1]:3103`, `http://127.0.0.1:3202/estado`, `http://127.0.0.1:3202/api/chat`. E dio `http://[::1]:3105`, `http://127.0.0.1:3204/estado`, `http://127.0.0.1:3204/api/chat`.
- `docs/PLANES.md` marca hechas G-MFA-UI, H13-STRYKER-WEB-PUERTA, P1-INVITACION-UI y P1-INVITACION-UIB. En la consulta de 30 ramas con worktree, solo H06 tocaba la configuración y sus consumidores del carril E. `codex/p2-cuotasb` tenía cambios locales en `web/app/api/chat/route.ts`. Revalidar antes de integrar.
- **Entrega a la mesa del chat, carril A.** En `web/app/api/chat/route.ts`, dentro de la rama de `WEB_ESQUEMA_PRUEBA`, comparar el destino por igualdad exacta con `puertosPrueba(process.env.WEB_CARRIL).chat`. Denegar cualquier otro destino, incluido el de otro carril y el histórico fuera de 0. Probar en A la aceptación del propio, el rechazo del resto y que un carril inválido no pueda producir un reenvío. Conservar la política fuera de pruebas.

### Pasadas exclusivas de coordinación

1. Antes de aplicar el cambio en la base ya construida, aislada, sin otros carriles activos y con la configuración anterior, registrar `git rev-parse HEAD`, ejecutar `node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test` con WEB_CARRIL ausente y guardar orden, rc y fallos previos.
2. Tras integrar A y E, repetir la base y comprobar en dos worktrees distintos ya construidos con Postgres real. En uno ejecutar `WEB_CARRIL=C node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test` y en el otro `WEB_CARRIL=E node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test`. Registrar SHA, rc y diferencias respecto a la base antes de habilitar el paralelismo.

## Órdenes ejecutadas

Temporales y salidas resumidas en `tmp_codex/` y `tmp_codex/salidas/`. TMPDIR apunta al primero. Órdenes largas limitadas con timeout a 270 o 278 segundos, con gracia de 5 o 6 segundos.

- rc 0 en las consultas de contexto, `git status --short --branch`, `git rev-parse HEAD`, `node -v` (24.22.2), `pnpm -v` (12.8.1), lecturas de reglas, skills, documentación, fuentes y guías locales de Next sobre Playwright y CLI. `rg -ni 'H06-PUERTOS' docs/` rc 0. Desde el principal, `pjm brief`, `pjm search "puertos"` y `pjm precheck web/playwright.config.ts` rc 0 cada una.
- Sondeos iniciales con `ls` rc 1 por falta de dependencias, directorio de salidas y ruta antigua de guías. `mkdir -p tmp_codex/salidas`, `cmp` de manifiesto y lock con el principal, `mkdir -p "$TMPDIR/store/v11"`, `cp -cR` del índice y archivos de la caché local de pnpm y `pnpm -C web install --offline --frozen-lockfile --store-dir "$TMPDIR/store"` rc 0. Sin descargas. Para las comprobaciones se desactivaron la comprobación automática de dependencias de pnpm y la telemetría de Next, con pnpm offline.
- Antes y después, rc 0 en `for c in C E; do WEB_CARRIL="$c" node --input-type=module -e 'import config from "./web/playwright.config.ts";console.log(process.env.WEB_CARRIL,config.use.baseURL,config.webServer[0].url,config.webServer[1].env.CHAT_API_URL)' || exit; done`.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/puertos.test.ts` rc 1 por EPERM de context-mode en la cola común. Repetición por CLI con redirección y análisis en context-mode, rc 1 con 42 fallos de 47 por módulo ausente, configuración fija, vacío aceptado, escucha y taller fijos. `node herramientas/pesado.mjs estado` rc 0. `test -w` de la cola rc 1 en context-mode y 0 por CLI. `ps` rc 127 por restricción del entorno.
- Aserciones con `node --input-type=module` antes del cambio, rc 1 para C con escucha interceptada y rc 1 por módulo ausente. Tras el cambio, `GIT_DIR=/nonexistent node --input-type=module` rc 0 en siete importaciones con escucha interceptada, siete esquemas distintos y nueve valores inválidos rechazados.
- `pnpm -C web typecheck` rc 0 tanto con las primeras pruebas como después del cambio. `pnpm -C web lint` rc 0, sin avisos.
- `WEB_CARRIL=C pnpm -C web exec playwright test --list` rc 0 y `WEB_CARRIL=E pnpm -C web exec playwright test --list` rc 0. Descubrimiento de 159 pruebas en 32 archivos por carril. Ningún recorrido ejecutado.
- `node herramientas/saber.mjs lint` rc 0, 29 páginas y avisos de topes en CLAUDE.md (40/40) y DECISIONES.md (30/30).
- `git worktree list --porcelain`, `git diff --name-only HEAD...<rama>`, `git -C <worktree> status --porcelain` sobre las rutas afectadas y `git diff --check` rc 0.
