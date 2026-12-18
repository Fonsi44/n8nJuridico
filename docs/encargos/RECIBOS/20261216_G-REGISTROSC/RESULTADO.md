# G-REGISTROSC · #0273

## Skills usadas

- superpowers:test-driven-development para los controles de cobertura y los rojos aislados.
- encargo-codex consultada para comprobar el alcance. Está reservada al coordinador.
- superpowers:verification-before-completion para verificar el verde, las puertas finales y el alcance del diff.

## Bloqueado

Nada pendiente. Las seis comprobaciones finales terminaron con código 0.

## Cambiado

- `web/pruebas/errores-web.test.ts` añade un control del 503 al final de las dos secuencias y documenta la conversión de routeType.
- `tmp_codex/RESULTADO.md` recoge el avance y las comprobaciones.

## Encontrado

El blob integrado coincide con el previsto. El contrato instalado limita routeType a render, route, action y proxy. Se usan las dependencias ya instaladas, sin instalación ni cambios de lockfile. Cola común sin modificar.

En los dos grupos de rechazos, omitir el 503 dejó 0 llamadas frente a 1 esperada. Al restituirlo e introducir una llamada previa, ambas comprobaciones de silencio detectaron 1 frente a 0. Sin sondas, el mismo espía acumula una única llamada de un argumento con el evento exacto y el estado 503. Se conservan todas las aserciones originales, incluidos los casos de Next.js y la limpieza del esquema real en finally. Sin cambios de producción, no procede medir mutación.

## Órdenes ejecutadas

En cada tanda se exportaron `pnpm_config_offline=true`, `pnpm_config_verify_deps_before_run=false` y `TMPDIR="$PWD/tmp_codex"`. El límite por comprobación incluye la espera en cola.

- `pwd`, `git status --short --branch`, `ls -ld tmp_codex web/node_modules web/node_modules/next`, `git hash-object web/pruebas/errores-web.test.ts`, `wc -l` y `command -v pnpm timeout` — 0. `ls tmp_codex/RESULTADO.md` — 1 por ausencia inicial. `command -v gtimeout` — 1, disponible timeout.
- Lecturas con `python3` de AGENTS raíz y web, docs/README, auditoría 8363f37, trampas-encargos, instrumentación y tipos instalados, skills y test — 0. `git diff --stat 8363f37f HEAD`, `git ls-files`, `grep` de la cola y del registro, `node -p` de scripts, `sed`, `ls` de temporales y dependencias y `command -v pjm` — 0. `ls -ld tmp_codex/salidas` — 1, directorio innecesario. Consulta filtrada `pjm search "0273" | grep -iE '0273|errores-web' | head -c 500` desde el repo principal — 0 sin coincidencias impresas.
- `cat >tmp_codex/RESULTADO.md` — 0.
- Edición con python3 para comprobar los dos historiales sin la invocación positiva — 0.
- Primer envoltorio python3 — 1 por comillas incorrectas al contar fallos. Se corrigió antes de lanzar Vitest.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` — Rojo por falta del 503 terminó con código 1 en 0.0 s. No llegó a Vitest.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` — Diagnóstico del primer rojo terminó con código 1 en 0.0 s.
- Diagnóstico con node -v, pnpm -v, timeout con node -v, ls, grep, tail, pwd y command -v de node, pnpm, timeout y context-mode — 0. command -v ctx — 1. test -w de la cola común — 1 desde ctx_execute y 0 desde la terminal. EPERM al crear la ficha de cola en ctx_execute. Se mantiene la misma cola desde la terminal con salida reducida a conteos y procesada en ctx_execute.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` — Rojo sin invocación positiva terminó con código 1 en 14.0 s. Test Files  1 failed (1) · Tests  2 failed | 11 passed (13) · Historial vacío frente a una llamada en 2 casos. Fallos de silencio en 0 casos.
- Edición con python3 — 0. Se restituye el 503 y se añade una llamada sintética antes de cada aserción de silencio.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` — Rojo por llamada prematura terminó con código 1 en 182.8 s. Test Files  1 failed (1) · Tests  2 failed | 11 passed (13) · Historial vacío frente a una llamada en 0 casos. Fallos de silencio en 2 casos.
- Lectura de la skill de verificación con python3, tail, node herramientas/pesado.mjs estado filtrado, git diff --stat HEAD y grep — 0.
- Retirada de las dos llamadas sintéticas con python3 — 0.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` — Verde focal terminó con código 0 en 16.6 s. Test Files  1 passed (1) · Tests  13 passed (13)
- `pnpm -C web typecheck` — Tipos terminó con código 0 en 4.2 s.
- `pnpm -C web lint` — Lint terminó con código 0 en 4.3 s.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` — Suite completa terminó con código 0 en 89.8 s. Test Files  69 passed (69) · Tests  951 passed (951)
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` — Build terminó con código 0 en 140.9 s. Compilación completa.
- `git diff HEAD --check` — Diff terminó con código 0 en 0.6 s.
- Revisión con git diff -U0, git status --short, grep, ls y python3 sobre el recibo — 0.
- Comprobación final con python3, git status --short y git diff HEAD --numstat — 0. Solo se modificó el test versionado, con 9 líneas añadidas y 0 eliminadas. Los dos controles siguen inmediatamente al silencio. No quedan sondas.
- Actualizaciones y cierre de este recibo con python3 — 0.

Siguiente paso: el coordinador puede auditar el cambio de prueba y cerrar #0273.
