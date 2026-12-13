# H11-GANCHO-ADVISOR · D32

## Skills usadas

- superpowers:systematic-debugging para cotejar el JSONL, la lectura inicial, el enrutamiento de PreToolUse y los fallos de regresión.
- superpowers:test-driven-development para reproducir los fallos, introducir la lectura inyectable y comprobar cada corrección.
- superpowers:verification-before-completion para repetir las cuatro comprobaciones sobre la entrega final y revisar el alcance.
- Revisé la aplicabilidad de las skills del repo. `encargo-codex` excluye al ejecutor y la integración y el cierre de sesión corresponden al coordinador.

## Bloqueado

Ningún bloqueo de implementación. El extracto conserva el orden final, pero no permite medir cuándo vio cada escritura el proceso del gancho. La carrera se reproduce con un doble de lectura. Sin sesión en vivo ni llamadas al advisor.

## Cambiado

- `herramientas/lib/advisor.mjs` conserva fecha e id de la última respuesta válida, resuelve avisos y relee con reloj y espera inyectables.
- `herramientas/lib/advisor.test.mjs` cubre avisos, compactación, metadatos, lectura tardía, límites, recibos y tercer fallo con índice ilegible.
- `herramientas/lib/normas.mjs` comparte entre Bash y ctx_execute shell las comprobaciones por orden y añade las de otros lenguajes.
- `herramientas/lib/normas.test.mjs` comprueba ausencia de espera, vigencia por tarjeta, órdenes compuestas, índice y código con lecturas y escrituras.
- `herramientas/gancho.mjs` enlaza la relectura y consulta el último commit del encargo limpio en el directorio de ejecución.
- `docs/conocimiento/paginas/gancho-advisor.md` documenta excepciones, vigencia, tiempos y alcance de ctx_execute en 49 líneas.
- `tmp_codex/RESULTADO.md` recoge el recibo. Sin commit ni cambios en la protección de advisor-off.

## Encontrado

- La lectura única previa podía perder la respuesta. Al procesar acumulativamente el extracto, los cuatro lanzamientos tienen consulta válida. El último (14596) reutiliza la respuesta de las 13:03:27.613Z de 14553 y aislado carece de respuesta propia. Para 13885 se copiaron ids y fechas de invocación y resultado al test. Un id en un tool_result no equivale al tool_use de la orden.
- En `advisor.mjs:18,64` se conservan los orígenes incluso después del tool_result. Los avisos sin id resoluble caducan. Solo se espera ante una orden pendiente de consulta, hasta 20 intervalos de 100 ms con tope de 2 s o tres de 300 ms sin id. Las relecturas no repiten Git si la fecha no cambia.
- En `gancho.mjs:116` se selecciona el último recibo como hace `codex.mjs:43`. Se exige archivo presente, sin cambios de índice ni de trabajo, y fecha estrictamente posterior al commit. Ante errores de Git se pierde esa excepción. Probé el gancho sobre el recibo real de H11 sin ejecutar el lanzamiento. El commit es de las 13:18:14Z, denegó con fecha sintética 13:18:13Z y permitió con 13:18:15Z tras un mensaje.
- En `normas.mjs:281,289` la excepción se evalúa por lanzamiento. Una segunda tarjeta, eval o escritura en la misma orden conserva su propio control. En otros lenguajes la coincidencia entre ruta y escritura es heurística y puede corresponder a destinos distintos. Es una guarda contra descuidos, no contra evasión.
- La primera verificación instaló automáticamente dependencias del lockfile desde el registro npm porque faltaba node_modules. Sin API de Anthropic, APIs de pago ni servicios de inferencia. Verificador local con GITHUB_ACTIONS y DATABASE_URL desactivadas, Postgres Docker 127.0.0.1:5433 y base temporal del verificador. Observé activa `verif_49985_1797168296780a457fdb65a59e593` y comprobé que ya no existía al terminar. Sin Stryker.

## Órdenes ejecutadas

TMPDIR se fijó en `$PWD/tmp_codex`. Salidas largas en `tmp_codex/salidas/`. Se agrupan las repeticiones de lectura y edición con igual resultado.

- rc 0 · `mkdir -p tmp_codex/salidas`, `rg`, `grep`, `head`, `tail`, `sed -n`, `wc`, `cat`, `cp`, `ls`, `command -v`, `which node`, `node -v`, `uname -s`, `pnpm --version`, `pnpm store path`, `git check-ignore node_modules/`, `git status --short`, `git diff --stat`, `git diff --numstat` y `git diff --check`. El sondeo inicial de node_modules y de sus guías dio rc 1 por ausencia. Se consultó la guía del principal y después la local.
- rc 0 · Desde el principal, `pjm brief`, `pjm search D32` y `pjm precheck herramientas/gancho.mjs`. Aviso de cambios frecuentes. Los dos últimos dieron rc 2 en el primer intento por expansión de argumentos de zsh y se repitieron literalmente.
- rc 0 · Edición con `cat`, `python3`, `sed` y `mv`. `docker ps` y `docker exec n8njuridico-db-1 … psql` para comprobar el aislamiento y la retirada. `ps -Ao pid,etime,comm` denegado por el entorno (tubería rc 0), sin efecto en las pruebas.
- rc 0 · `git log -1 --format=%cI -- 'docs/encargos/RECIBOS/*_H11-GANCHO-ADVISOR/ENCARGO.md'` y `node --input-type=module` para el extracto y PreToolUse. Un primer corte por índices no coincidió con el segundo separador. Se repitió por separadores y con historial acumulado.
- rc 1 → 1 → 0 · `node --test --test-name-pattern='D32 distingue|D32 conserva|D32 lee|D32 termina|una lectura sin|D32 vincula|ctx_execute' herramientas/lib/{advisor,normas}.test.mjs`. Fallaron 8 inicialmente, 7 con lectura única y pasaron los 8 tras los cambios.
- rc 0 → 1 → 0 · `node --test --test-name-pattern=PreToolUse herramientas/lib/advisor.test.mjs`. Pasó ctx_execute, falló la excepción del recibo al añadir el caso y luego pasaron ambos.
- rc 1 → 0 · `node --test --test-name-pattern='índice ilegible|PreToolUse comprueba|otros lenguajes' herramientas/lib/{advisor,normas}.test.mjs`. Tres fallos reproducidos y corregidos, incluido el encargo ausente.
- rc 1 → 0 · `node --test --test-name-pattern='otros lenguajes|A02 P3-8' herramientas/lib/{frontera,normas}.test.mjs`. Recuperada la indicación de llamada posterior y cubierto open con Path anidado.

### Aceptación final

Las dos suites de Node dieron inicialmente rc 1 con 256/257 por A02 P3-8, que exige indicar la llamada posterior en la guía. Se corrigió el texto y se repitieron completas. El aviso de zsh al ajustar la prioridad de procesos en paralelo no impidió su ejecución. Límites externos de 275 s para Node y 280 s para pnpm.

- `node --test herramientas/lib/*.test.mjs` · rc 0 · tests 257, pass 257, fail 0, skipped 0, 52,69 s. `final-tests.txt`.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` · rc 0 · tests 257, pass 257, fail 0, skipped 0, 52,69 s. `final-tests-sin-git.txt`.
- `node herramientas/saber.mjs lint` · rc 0 en ambas ejecuciones · ok: 19 páginas. Avisos de CLAUDE.md 40/40 y docs/DECISIONES.md 30/30. `final-lint.txt`.
- `pnpm verificar --sin-mutantes` · rc 0 en ambas ejecuciones · typecheck y lint correctos, Test Files 49 passed (49), Tests 1022 passed (1022), cobertura de líneas 99,95 %, un clon dentro del umbral. `final-verificar.txt`.
- `git diff --check` y `git status --short` · rc 0 · seis archivos versionados permitidos y recibo local ignorado.

Siguiente paso: el coordinador puede auditar el diff y contrastar la relectura en la próxima sesión real antes de integrar.
