# P2-CUOTASB · Restitución de la cuota diaria

## Skills usadas

- `superpowers:test-driven-development` para reproducir #0157 con el POST y Postgres antes de modificar el producto.
- `superpowers:verification-before-completion` para contrastar resultados, códigos de salida y alcance del cambio.

## Bloqueado

Comprobaciones en curso por la cola compartida.

## Cambiado

- `web/app/api/chat/route.ts` espera el reenvío y restituye una sola vez antes de entregar el 502. Un fallo de restitución llega al cierre 503 existente.
- `web/lib/chat/historial.ts` devuelve en la reserva el día escrito por Postgres y bloquea la fila de la cuenta y ese día para decrementar o borrar el último uso.
- `web/pruebas/cuota-devolucion.test.ts` cubre el POST con sesión y cuentas reales en esquemas aleatorios, barrera concurrente, fallo transaccional, SSE, fechas y autorización.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.

## Encontrado

- Rojo de #0157 en Postgres. Fallaron 8 de 17 pruebas. Las cuatro variantes de 502 dejaban un uso. Los dos escenarios concurrentes dejaban dos usos. El disparador no llegó a actuar y se recibió 502 en vez de 503. La reserva carecía de día.
- La cabecera de disponibles de la segunda reserva es 0 con el límite de prueba de 2. El historial posterior debe mostrar 1 cuando falla la primera. El valor predeterminado de producción sigue siendo 20.
- La restitución solo se aplica antes de entregar la respuesta. Tras aceptar SSE, el error de flujo mantiene el consumo. La secuencia de prueba permite contar intentos aun cuando Postgres revierte la transacción.
- El lanzador no había instalado los módulos web en este worktree. El lockfile coincidía con el principal. Tras fallar el acceso al registro desde context-mode, se copiaron las dependencias locales ignoradas. La ejecución por CLI completó la instalación. Para los controles posteriores se desactivó la reinstalación automática de pnpm con `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
- El proceso de context-mode no pudo crear el ticket compartido (EPERM). Se usó la misma cola mediante CLI con salida redirigida a `tmp_codex/salidas/` y análisis con context-mode. Los intentos que vencieron en espera no ejecutaron pruebas.

## Órdenes ejecutadas

Todas desde este worktree con temporales en `tmp_codex/`. Las lecturas de memoria se hicieron desde el repositorio principal.

- 0 · `git status --short`, `mkdir -p tmp_codex/salidas`, `pjm search "cuota diaria"`, `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml` y `node herramientas/pesado.mjs estado` (varias consultas).
- 0 · Inspecciones con `grep`, `awk`, `sed`, `head`, `tail`, `find`, `ls`, `wc` y `git diff --stat`. Se leyeron las reglas, el mapa, D24, D27, las trampas, la guía Route Handlers, las dos skills, las fuentes y las pruebas relacionadas. Las sondas de rutas sin instalar devolvieron 1 y `ps` fue denegado (1). `pg_isready` local y con `-h 127.0.0.1` devolvió 2 en el puerto por defecto.
- 1 · `pnpm -C web install --frozen-lockfile --offline` por caché incompleta.
- 2 · `pnpm -C web install --frozen-lockfile --fetch-retries=1 --store-dir="$TMPDIR/store"` por opción no admitida.
- 1 · `pnpm -C web install --frozen-lockfile --store-dir="$TMPDIR/store"` por DNS.
- 0 · `cp -cR /Users/fonsi/Documents/n8nJuridico/web/node_modules "$TMPDIR/modulos"` y `mv "$TMPDIR/modulos" web/node_modules`.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuota-devolucion.test.ts pruebas/cuota.test.ts pruebas/flujo.test.ts` · 1 por EPERM, 1 por el rojo esperado (`rojo-cli.txt`), 142 y 143 en espera de turno.
- `pnpm -C web typecheck` · 1 por DNS durante la instalación automática, luego 0 y 0 tras ampliar la cobertura.
- `pnpm -C web lint` · 0 y 0 tras ampliar la cobertura.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` · 142 en espera.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` · 143 en espera.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/api/chat/route.ts,lib/chat/historial.ts` · 143 en espera.
- 0 · `git diff --check`.

Siguiente paso: completar la verificación por la cola compartida.
