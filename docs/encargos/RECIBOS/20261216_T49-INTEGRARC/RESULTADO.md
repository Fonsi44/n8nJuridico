# T49-INTEGRARC · #0165

## Skills usadas

- superpowers:test-driven-development para reproducir los tres hallazgos de B en el CLI de Git temporal, reparar y repetir después de simplificar el lector.
- superpowers:verification-before-completion para cotejar las huellas, la base, los códigos de salida, la suite, el producto y la conservación de la regresión Latin-1.
- cierre-de-sesion en su modalidad Codex para dejar constancia en este recibo. La auditoría e integración son del coordinador.

## Bloqueado

La suite de herramientas quedó en 418/419. El único fallo fue la prueba de Seatbelt de herramientas/lib/ctx-aislado.test.mjs. El entorno impidió aplicar el perfil de macOS con sandbox-exec (sandbox_apply: Operation not permitted), también en la ejecución aislada. No se modificó ni se omitió esa prueba.

## Cambiado

- `herramientas/codex.mjs` — sobre B, restaura las copias tras aceptar el reintento o crear el commit, valida los bytes de Git antes de decodificar nombres y reúne los vetos y rutas ajenas por tarjeta.
- `herramientas/lib/codex.test.mjs` — sobre el fixture de B, añade diez pruebas de rechazo, conservación del estado, diagnóstico e identidad de nombres.
- `tmp_codex/RESULTADO.md` — recoge la comprobación previa, las decisiones, los resultados y los límites de la verificación.

## Encontrado

### Base y fuentes

HEAD inicial y final `12db0a0b52a1156871b08cca1503d51050a58c8b` en `codex/t49-integrarc`, con `be33d3c` como ancestro. El árbol estaba limpio. El parche de B pasó la comprobación en esta base y se aplicó sin ajustes a los dos archivos permitidos. Se conservaron el diff binario de cierre, la prueba de Latin-1 y la petición de auditoría. Sin cambios en la entrega ni en el worktree de B.

Las cuatro sumas SHA256 coinciden con el encargo.

| Fuente | SHA256 |
| --- | --- |
| `docs/encargos/RECIBOS/20261215_T49-INTEGRARB/codex.diff` | `1361c797ec932880f66ec286a401223a4d3ab6f1095a4bc8eeaf3e58a8a9f899` |
| `tmp_codex/salidas/resto-t49b-revision.md` | `11cf75a57ad13d7bc7df3035e6240ade71039564894edfd765a5187533742f28` |
| `tmp_codex/salidas/coord-casos.mjs` | `326e16f2fbeeeb284d65f996d7d7f1f7007c2e8fada1c26e31738d4524d3fca1` |
| `tmp_codex/salidas/coord-casos.log` | `6baf7fea26a230d4fae18cc0c5f920a426089973fbd0f84685b0af456b8d1758` |

### Evidencia del CLI

El rojo reproducible de B fue de 7 fallos y 3 controles correctos (`rojo-cli.txt`). El verde final fue de 10 sobre 10 (`verde-final.txt`).

- Con cambios permitidos pendientes o con un trailer de autoría incompatible, B devolvía 1 pero sustituía las copias. Lo mismo ocurría al fallar el hook pre-commit antes de crear el commit. C comprueba el reintento completo y deja las copias intactas hasta la aceptación. Durante la preparación solo hace falta restaurar el resumen en el índice. Si se rechaza, recupera el archivo del índice completo de B. El hook conserva su diagnóstico «rechazo del hook».
- En los tres rechazos y en los controles de configuración preparada y origen ajeno se compararon HEAD, bytes del índice, `ls-files -v --stage`, bytes o ausencia de config.toml, hooks.json y summary.md, y contenido local de src/f1.ts. Se ejercitaron skip-worktree, preparación parcial, resumen preparado, bytes no UTF-8 y ficheros ausentes. Se exigieron main intacto, recibo con REVISION.md, worktree presente y ninguna puerta ejecutada.
- B aceptaba en las tres fases la salida sintética con 0xff y terminador NUL, devolvía 0 y cerraba la tarjeta. C valida el bloque con isUtf8 antes de decodificar, rechaza esa salida con la tarjeta y la causa UTF-8 y acepta la ruta literal `" nota �.md "`. Se conservan las dos rutas de los renombres mediante --no-renames. Un rechazo posterior al rebase conserva el commit en su rama, antes de publicar o cerrar.
- El veto de B mostraba solo stryker.config.json. Ahora se comprueban en una misma respuesta las dos configuraciones reservadas aunque estén autorizadas, `"ajena.md"` y `" ajena.md "`, con motivos separados y nombres entrecomillados.

### Entorno

Faltaba node_modules. Se usó una copia desechable bajo tmp_codex con los archivos de trabajo enumerados por Git, sin .git, y dependencias locales copiadas tras cotejar manifiesto y lockfile. Las pruebas del CLI también se ejecutaron directamente en este worktree. El verificador usó la cola vigente y Postgres Docker temporal en 127.0.0.1:5433. Sin Stryker global ni mutación del ejecutable, fuera del patrón. Las operaciones de Git de las pruebas se limitaron a sus repositorios desechables.

## Órdenes ejecutadas

Los códigos se indican al principio de cada línea. Se agrupan las repeticiones. Temporales bajo `TMPDIR=$PWD/tmp_codex`, salidas en `tmp_codex/salidas/` y plazos de pruebas y puertas de 240 o 275 s. Las salidas extensas se resumieron con context-mode.

- 0 · ctx_resume y consultas ctx_execute. Lecturas y filtros con pwd, ls, wc, grep, sed, head, tail, cat, du, date, command -v, which, node -v, pnpm --version y git --version. Las consultas de los directorios node_modules del worktree dieron 1 por ausencia.
- 0 · Desde el principal, pjm brief, pjm search "T49" y pjm precheck para herramientas/codex.mjs y herramientas/lib/codex.test.mjs en modo consulta.
- 0 · git status --short --branch, git rev-parse HEAD, git log -1 --oneline, git merge-base --is-ancestor be33d3c HEAD, cálculo SHA256 de las cuatro fuentes, git apply --stat, git apply --check y git apply del codex.diff de B.
- 0 · Edición por tandas con python3. node --check herramientas/lib/codex.test.mjs y node --check herramientas/codex.mjs.
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern='frontera|identidad|veto conjunto' herramientas/lib/codex.test.mjs. Primer intento con 8 fallos en rojo.txt. Se corrigió el PATH del doble para que el control pudiera hacer git show fuera del proceso del CLI.
- 1 · Misma orden antes de modificar el ejecutable, 7 fallos esperados y 3 controles correctos en rojo-cli.txt.
- 0 · Misma orden tras la corrección y tras eliminar el envoltorio redundante gitCrudo, 10/10 en verde-cli.txt y verde-final.txt.
- 0 · GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs, 106/106 en codex.txt y codex-final.txt, incluidos reintento válido, rebase y cierre Latin-1.
- 0 · node herramientas/saber.mjs lint, 29 páginas en lint.txt y lint-final.txt. Avisos de longitud de CLAUDE.md y docs/DECISIONES.md.
- 0 · cmp de package.json y pnpm-lock.yaml con el principal. mktemp -d, git ls-files -z y tar para la copia. cp -cR de node_modules, cp de la simplificación final y cmp de ambos archivos de código.
- 1 · GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs en la copia desde context-mode. 418/419 en suite.txt. EPERM en el control Unix de ctx-aislado.test.mjs.
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern=Seatbelt herramientas/lib/ctx-aislado.test.mjs por CLI. El control Unix pasó y sandbox_apply devolvió Operation not permitted en seatbelt.txt.
- 1 · pnpm verificar --sin-mutantes en la copia desde context-mode. EPERM al escribir en la cola compartida en verificar.txt.
- 0 · pnpm verificar --sin-mutantes por CLI con pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true en la misma copia y cola. Typecheck, lint, cobertura y duplicados pasaron en producto-cli.txt y producto-final.txt. 90 archivos, 2335 pruebas aprobadas y 4 omitidas.

- 1 · GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs por CLI en la copia final, 418 aprobadas, 1 fallo de Seatbelt y 0 omitidas en suite-final.txt.
- 0 · git show de los originales y cotejo por python3 del cierre binario y la prueba Latin-1. git diff --stat, git diff --numstat, git diff --unified=0, git diff --unified=1 herramientas/codex.mjs, git diff --check y git status --short.
- 0 · rm -rf de la copia temporal creada con mktemp, escritura de RESULTADO.md con cat y python3 y comprobación de sus secciones.

Siguiente paso: auditar T49-INTEGRARC y repetir la prueba de Seatbelt en un macOS que permita aplicar el perfil.
