# D1-PLANTILLASB — Recuperar borradores con citas ausentes

## Skills usadas

- `superpowers:test-driven-development` para reproducir `CitaAusente` en la composición y el render con datos de Postgres antes de tocar el producto.
- `superpowers:verification-before-completion` para contrastar el verde focal, el chequeo de tipos, el lint y las comprobaciones en cola.

## Bloqueado

- La configuración versionada de Vitest no resuelve `@/` en la ruta real de borrador. El comando focal solicitado falla al cargar la nueva prueba. Con `resolve.tsconfigPaths: true` en una configuración temporal en `tmp_codex/`, pasan las cuatro suites focales (14 pruebas).
- La suite completa y Stryker agotaron el plazo de 285 s incluyendo la espera en la cola compartida. Stryker instrumentó las tres fuentes con 290 mutantes. El reintento de ambas con resolución de alias agotó el plazo en espera. El umbral del 85 % queda sin verificar en `escrito.ts`, `Redactor.tsx` y `Hoja.tsx`.

## Cambiado

- `web/lib/redaccion/escrito.ts` admite el modo de editor, mantiene el comportamiento estricto por defecto y numera solo las citas resueltas.
- `web/componentes/redaccion/Redactor.tsx` cuenta todas las referencias del escrito, detecta y ordena las ausentes y condiciona el guardado y la exportación.
- `web/componentes/redaccion/Hoja.tsx` marca la cita ausente en su posición y ofrece retirada por ordinal con el enfoque existente.
- `web/pruebas/redactor-cita-ausente.test.tsx` cubre composición, numeración, inmutabilidad, límite, foco, persistencia y acceso con Postgres real, y rechazo en la frontera de salida.

## Encontrado

- La recuperación conviene antes de integrar un cambio de disponibilidad de biblioteca de #0158. La consulta de memoria devolvió el vínculo con #0171.
- La prueba retira dos referencias repartidas entre apartados, comprueba que la fila histórica sigue intacta antes del guardado y reabre la versión nueva por la ruta existente. Una cuenta ajena recibe 404.
- El rechazo de salida se comprueba en `prepararEscrito`, antes de producir o entregar el archivo.
- La prueba usa un esquema aleatorio y un doble para la sesión y para transportar la petición del navegador a la ruta. Los datos se leen y escriben en Postgres.

## Órdenes ejecutadas

- `pjm search 'CitaAusente'` y `pjm search '0158'`, desde el repo principal → 0 en ambas.
- `pnpm -C web install --offline --frozen-lockfile` → 1 por tarball ausente. `pnpm -C web install --frozen-lockfile --store-dir "$PWD/tmp_codex/pnpm-store"` → 0.
- `GIT_DIR=/nonexistent pnpm -C web test pruebas/redactor-cita-ausente.test.tsx` → 1 al resolver alias, antes de modificar el producto.
- `GIT_DIR=/nonexistent pnpm -C web test --config ../tmp_codex/vitest.config.mts pruebas/redactor-cita-ausente.test.tsx` → rojo 1, dos fallos por `CitaAusente`, uno en el compositor y el otro al renderizar `Redactor` con el borrador leído de Postgres.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-cita-ausente.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts` → 1. Tres suites y 12 pruebas pasan. La nueva suite falla al cargar la ruta con alias.
- `GIT_DIR=/nonexistent pnpm -C web test --config ../tmp_codex/vitest.config.mts pruebas/redactor-cita-ausente.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts` → verde 0, 14 pruebas en cuatro suites.
- `pnpm -C web typecheck` → 0 tras completar los campos del destino de prueba.
- `pnpm -C web lint` → 0.
- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web build` → 0.
- `GIT_DIR=/nonexistent timeout 285 node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web test` → 124. Vitest arrancó antes del vencimiento.
- `GIT_DIR=/nonexistent timeout 285 node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web mutar --mutate lib/redaccion/escrito.ts,componentes/redaccion/Redactor.tsx,componentes/redaccion/Hoja.tsx` → 124. Instrumentación completada, sin puntuación.
- `GIT_DIR=/nonexistent timeout 285 node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web test --config ../tmp_codex/vitest.config.mts` → 124 en espera, sin iniciar Vitest.
- `GIT_DIR=/nonexistent timeout 285 node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web mutar ../tmp_codex/stryker-alias.json --mutate lib/redaccion/escrito.ts,componentes/redaccion/Redactor.tsx,componentes/redaccion/Hoja.tsx` → 124 en espera, sin iniciar Stryker.
- `git diff --check` → 0.

Siguiente paso: resolver los alias de Vitest en la configuración común y repetir la suite y la mutación antes de integrar #0171 y después #0158.
