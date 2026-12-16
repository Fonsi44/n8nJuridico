# T49-INTEGRARD · #0165

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:systematic-debugging y superpowers:test-driven-development para aislar las operaciones de Git, reproducir los rechazos sobre C y repetirlos tras la reparación.
- superpowers:verification-before-completion para comprobar la base, los casos y las puertas.
- cierre-de-sesion en modalidad Codex para este recibo. La auditoría y la integración corresponden al coordinador.

## Bloqueado

La suite completa de herramientas terminó con 429/430. Único fallo en `herramientas/lib/ctx-aislado.test.mjs`: el control Unix sin perfil pasó, pero macOS impidió aplicar Seatbelt (`sandbox-exec: sandbox_apply: Operation not permitted`). No se relajaron los controles. El resto de puertas pasó.

El primer intento de producto venció en cobertura. No pude confirmar la retirada de su base temporal. La consulta de solo lectura al catálogo de Postgres Docker local encontró tres bases verif_ inactivas de esa ventana compartida, sin datos para atribuirlas a este encargo. No borré ninguna manualmente. El verificador recoge automáticamente las huérfanas de más de seis horas. El último intento terminó normalmente.

## Cambiado

- `herramientas/codex.mjs` — acumulado de C, cotejo previo del reintento y diagnóstico de las dos causas si falla la recuperación.
- `herramientas/lib/codex.test.mjs` — pruebas de C, diez casos nuevos del CLI y captura de índice, marcas, referencias, archivos y recibo sin refrescar el índice.
- `docs/conocimiento/paginas/trampas-encargos.md` — D21, fecha 2026-12-16 y dos fuentes añadidas. Conserva el título, las 23 fuentes anteriores y los casos. 59 líneas y 5990 bytes.
- `tmp_codex/RESULTADO.md` — decisiones, resultados y límites de la comprobación.

## Encontrado

Base limpia `f9c77920cbcc1e813ebb43d1cb903027f5c062dd` en `codex/t49-integrard`, con `be33d3c` como ancestro. El SHA256 de `docs/encargos/RECIBOS/20261216_T49-INTEGRARC/codex.diff` coincidió con `8cb48b0138974824aecdb4a2c20f5fb0050b1cfabae8ada31b168ae948764e4e`. Se aplicó sin ajustes en este árbol. El CLI de integración solo se ejercitó en repositorios desechables.

| Caso | Sobre C | Sobre D |
| --- | --- | --- |
| Blob B en índice, HEAD y archivo A | 0 y retirada del árbol | 1 antes de preparar, B intacto |
| Baja preparada con archivo repuesto | 0 y retirada | 1, baja intacta |
| Alta preparada sin archivo | 0 y retirada | 1, alta intacta |
| Ajena solo en índice | 0 y retirada | 1 por alcance, ruta identificada |
| Cambio local, archivo nuevo y autoría incompatible | Los tres rechazaban después de modificar el índice | Los tres rechazan sin llegar a restore ni add |
| Resumen versionado preparado | 0 | 0, se conserva la versión de HEAD en main |
| Reponer índice con writeFileSync | 1, se pierde el diagnóstico del CLI | 1, rechazo del hook y error de reposición |
| Retirar índice con rmSync | 1, se pierde el diagnóstico del CLI | 1, rechazo del hook y error de retirada |
| Preparación parcial y rechazo normal del hook | 1 | 1, error original e índice idéntico byte a byte |

El primer rojo reveló dos detalles del fixture. Tras `rm --cached`, Git muestra la baja en `diff HEAD` aunque la copia repuesta coincida con HEAD. En ese caso se comprueban también los contenidos. Sin índice, Git enumera las rutas de HEAD como bajas. Para alcanzar el hook en ese caso se creó una base desechable sin las configuraciones de Stryker y se autorizaron sus archivos. El segundo rojo ya alcanza ambos fallos de recuperación. El módulo de prueba se carga solo en el CLI hijo, tras identificar la ruta del índice, y falla solo cuando el hook deja su marca. La impresión directa del hook en stderr por sí sola no acredita que el CLI conserve el rechazo.

El alcance se comprueba antes de rechazar por preparación pendiente. Para la autoría del reintento cuentan los cambios del commit previo. La excepción del resumen versionado solo se aplica al índice y a la copia local. Se mantienen los cotejos tras preparar y rebasar. La primera entrega admite preparación parcial. Si la recuperación falla queda pendiente intervenir en el índice indicado. Se comprueban el contenido preparado residual, las referencias, el recibo, las copias y la ausencia de verificación y cierre.

## Órdenes ejecutadas

Códigos al principio de cada línea. Se agrupan las lecturas y repeticiones. Se exportaron `pnpm_config_offline=true pnpm_config_verify_deps_before_run=false` desde la primera orden. Sin instalación, red, mutación global ni cambios de cola. Salidas en `tmp_codex/salidas/`.

- 0 · `pwd`, `git status --short`, `git rev-parse HEAD`, `git branch --show-current`, `git merge-base --is-ancestor be33d3c HEAD`, `mkdir -p tmp_codex/salidas`, `node -v`, `which node pnpm` y `which timeout`.
- 0 · Consultas locales con `ls`, `head`, `tail`, `wc`, `grep`, `rg`, `sed` y `python3` de instrucciones, decisiones D21/D24/D27, páginas, recibo C, fuentes, scripts, cola y resultados. La búsqueda inicial por encabezados no encontró decisiones. Se leyeron las filas de la tabla de DECISIONES.md.
- 0 · `shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARC/codex.diff`, `git apply --check`, `git apply` y `git apply --stat` con ese parche.
- 0 · Ediciones con `python3` por tandas y `node --check herramientas/lib/codex.test.mjs`.
- 1, 1, 0 · `GIT_DIR=/nonexistent node --test --test-name-pattern='reintento previo|recuperación fallida|frontera —' herramientas/lib/codex.test.mjs`. Primer montaje 6/15, rojo confirmado 6/15 y verde 15/15. Véanse rojo.txt, rojo2.txt y verde.txt.
- 0 · `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs` en cli.txt. 116/116, incluidos UTF-8 en tres fases, U+FFFD literal, espacios, renombres, vetos, rebase y cierre binario Latin-1.
- 0 · `node herramientas/saber.mjs lint` en saber.txt. 29 páginas. Avisos de CLAUDE.md (40/40) y DECISIONES.md (30/30).
- 1 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs` desde context-mode. EPERM al escribir en la cola común, antes de lanzar pruebas (herramientas.txt). Reintento por CLI con la misma cola y lectura del registro por context-mode.
- 124, 124, 1 · `GIT_DIR=/nonexistent timeout 285s node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`. Los dos primeros agotaron el plazo contando la cola, con dos cancelaciones en cada uno (suite_cli.txt y suite_2.txt). En suite_3.txt terminaron las 430, con 429 aprobadas, un fallo de Seatbelt y ninguna cancelada ni omitida.
- 124, 124, 0 · `timeout 285s pnpm verificar --sin-mutantes`, que encola internamente el producto con Postgres Docker temporal en 127.0.0.1:5433. Primer corte en cobertura y segundo en espera (producto.txt y producto_2.txt). En producto_3.txt pasaron tipos, lint, cobertura y duplicados. 92 archivos, 3015 pruebas aprobadas y 4 omitidas. Cobertura de líneas del 99,92 %. jscpd informó de dos coincidencias en TypeScript fuera del encargo.
- 0 · `node --input-type=module` con `docker-compose ... exec -T db psql` para contar bases temporales inactivas de la ventana del primer corte en el catálogo administrativo. Lectura sin tocar la base del proyecto.
- 0 · `python3` para retirar los cinco directorios de fixtures interrumpidos en tmp_codex/salidas, cotejar fuentes y casos de D21 y redactar este recibo. `date`, `find`, `du` y `wc -lc` para comprobar los temporales y los límites.
- 0 · `git diff --check`, `git diff --stat`, `git diff --numstat`, `git diff --cached --exit-code --stat`, `git status --short` y `git rev-parse HEAD`. Solo los tres archivos versionados permitidos, índice sin cambios y mismo HEAD. Sin commit.

Siguiente paso: auditar el acumulado de D y repetir la suite en un macOS que permita aplicar el perfil de Seatbelt.
