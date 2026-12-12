# T51-INTEGRAR-A04

## Skills usadas

- superpowers:using-superpowers y superpowers:brainstorming para revisar el alcance y las decisiones ya fijadas en el encargo.
- superpowers:test-driven-development para reproducir los cinco casos y verificar la corrección.
- superpowers:systematic-debugging para identificar los fallos de resolución de módulos de la primera suite.
- superpowers:verification-before-completion para repetir ambas suites y el lint.
- cierre-de-sesion para documentar la entrega conforme a los límites del encargo.

## Bloqueado

- Ninguna comprobación solicitada quedó pendiente. Las pruebas de integración usan repositorios temporales y un doble del informe de Stryker.

## Cambiado

- `herramientas/codex.mjs` — Guarda puntuaciones por archivo y huella, las recupera al acertar la caché, reintenta con verificación completa si faltan y aplica el 85 % a las rutas del lote cubiertas por `mutate`. Las dos comprobaciones de limpieza excluyen los recibos.
- `herramientas/lib/codex.mjs` — Incluye descendientes por ruta con separador y excluye prefijos vecinos.
- `herramientas/lib/codex.test.mjs` — Añade los cinco casos de integración y de búsqueda de procesos con fixtures.
- `herramientas/verificar.mjs` — Propaga `push --forzar-producto` a la verificación de cada árbol.
- `herramientas/lib/verificar.mjs` — Centraliza el directorio de marcas y permite ignorar una marca para una ejecución completa.
- `herramientas/lib/verificar-producto.test.mjs` — Comprueba que forzar ejecuta la verificación y conserva la marca previa si falla.
- `tmp_codex/RESULTADO.md` — Registra los cambios y las comprobaciones.
- `tmp_codex/salidas/` — Conserva registros y el resolutor temporal de `fast-check`.

## Encontrado

- Leí los hallazgos 5 y 6 del recibo A04 desde el repositorio principal. El worktree no contiene ese recibo.
- `N8N_VERIFICADOS_DIR` configura el directorio compartido por ambas herramientas. Por defecto, las puntuaciones se publican de forma atómica junto a las marcas de T47, en `~/.local/state/n8njuridico/verificados/`. Las pruebas usan directorios temporales.
- Si falta una puntuación válida para una ruta del lote, se vuelve a verificar. Un resultado válido inferior al 85 % conserva el rechazo. Git sigue comprobando si el avance de main puede sobrescribir cambios locales.
- La primera suite detectó que las pruebas de frontera copian solo las dependencias de `lanzar`. La carga de la biblioteca de verificación quedó dentro de `integrar`.
- El worktree carece de `node_modules`. Las suites finales resolvieron `fast-check` desde la instalación existente del repositorio principal mediante `NODE_OPTIONS=--import=$PWD/tmp_codex/salidas/resolver-fast-check.mjs`. Esto no requirió instalar paquetes.

## Órdenes ejecutadas

- `pjm brief`, `pjm search "huella producto Stryker"` y `pjm precheck herramientas/codex.mjs` desde el repo principal — rc 0 cada una.
- `node --test herramientas/lib/codex.test.mjs` en rojo — rc 1, cinco fallos esperados. Tres por el informe ausente, uno por la limpieza de main y uno por el nieto omitido.
- `node --test herramientas/lib/codex.test.mjs` tras el cambio — rc 0, 31 pruebas pasadas.
- Primeras suites completas, normal y con `GIT_DIR=/nonexistent` — rc 1 cada una. Los registros iniciales quedan en `salidas/tests.txt` y `salidas/tests-sin-git.txt`.
- `node --test herramientas/lib/*.test.mjs` con el resolutor temporal — rc 0. `tests 200 · pass 200 · fail 0 · skipped 0`.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` con el mismo resolutor — rc 0. `tests 200 · pass 200 · fail 0 · skipped 0`.
- `node herramientas/saber.mjs lint` — rc 0. `ok: 17 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30).
- `git diff --check` — rc 0.

Siguiente paso: el coordinador audita el diff y decide su integración.
