## Skills usadas

- superpowers:test-driven-development para reproducir el diagnóstico ausente y aplicar el cambio mínimo.
- superpowers:verification-before-completion para comprobar las pruebas y registrar los fallos de entorno.

## Bloqueado

- La suite de herramientas con `GIT_DIR=/nonexistent` tuvo tres fallos. Una prueba de `codex.test.mjs` transmite ese valor a `git init` y dos suites requieren el paquete `fast-check`, ausente en el worktree.
- La verificación de producto requiere crear una base temporal en Docker. El socket de Colima devolvió permiso denegado.

## Cambiado

- `herramientas/lib/tarjetas.mjs` da prioridad al plan del ID completo y aplica la excepción por sufijo solo a IDs sin alta.
- `herramientas/lib/tarjetas.test.mjs` prueba dos planes sintéticos con el ID completo en su plan, una reparación legítima sin alta y una definición duplicada en el plan de la base.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.

## Encontrado

- La incidencia #0178 coincide con el rojo observado. La lista era vacía y se esperaba `primero.md: F5-EURLEXB no figura en la tabla con plan primero`.
- El cotejo de tarjetas se ejecuta en memoria. La verificación de producto fue la única comprobación con dependencia de Postgres.

## Órdenes ejecutadas

- `pjm search 'exención de reparaciones de cotejarPlanes'` desde el repo principal → 0, localizada #0178.
- `GIT_DIR=/nonexistent node --test herramientas/lib/tarjetas.test.mjs` → rojo 1 por diagnóstico ausente. Verde 0 con 22 pruebas aprobadas.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` → 1, 334 aprobadas y 3 fallidas.
- `GIT_DIR=/nonexistent node herramientas/saber.mjs lint` → 1, saber requiere git. La orden pedida `node herramientas/saber.mjs lint` → 0, 28 páginas y dos avisos de longitud.
- `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs producto sh -c 'pnpm typecheck && pnpm lint && pnpm test:cobertura && pnpm duplicados'` → 1, permiso denegado al socket de Docker.
- `git diff --check` → 0.
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/tarjetas.mjs` → 1, pnpm intentó instalar dependencias y falló la resolución DNS del registro npm.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- stryker run stryker.herramientas.json --concurrency 4 --mutate herramientas/lib/tarjetas.mjs`, con el binario instalado en el repo principal → 1, la suite completa falló durante la ejecución inicial.
- Stryker con configuración temporal y solo la suite de tarjetas, manteniendo la mutación de todo `tarjetas.mjs` → 1 inicialmente, 84,82 % (313 de 369). El informe señaló que faltaba probar un sufijo con una letra seguida de una cifra. Se añadió `F5-EURLEXA2` a los casos de rechazo.
- `pnpm verificar --sin-mutantes` → 1, fallo de DNS durante la instalación automática de dependencias. La ejecución directa de la etapa de producto confirmó el bloqueo de Docker.
- Reintento de la orden de mutación por pnpm con los binarios del repo principal en el PATH → 1, mismo bloqueo de DNS.
- `GIT_DIR=/nonexistent node --test herramientas/lib/tarjetas.test.mjs` tras ampliar el caso de sufijos → 0, 22 aprobadas.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- stryker run tmp_codex/stryker-h09.json --concurrency 6 --mutate herramientas/lib/tarjetas.mjs` → 0, **85,09 %** (314 de 369), mutando el archivo completo con la suite de tarjetas.

Siguiente paso: auditar el cambio y repetir las comprobaciones generales en un entorno con dependencias instaladas y acceso al Postgres Docker.
