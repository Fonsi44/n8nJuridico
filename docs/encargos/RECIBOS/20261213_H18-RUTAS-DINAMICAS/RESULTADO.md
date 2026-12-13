# H18-RUTAS-DINAMICAS · aceptación bloqueada

## Skills usadas

- superpowers:systematic-debugging para separar la selección de archivos de la selección de pruebas.
- superpowers:test-driven-development para reproducir el rojo antes del cambio.
- superpowers:verification-before-completion para contrastar la CLI, los logs de Stryker y las comprobaciones finales.

## Bloqueado

`node herramientas/codex.mjs puntuar-web 'web/app/api/expedientes/[id]/route.ts'` devuelve 1 antes y después, con «web: Stryker no produjo informe (1)». No hay puntuación oficial. La CLI silencia el diagnóstico del hijo en herramientas/codex.mjs:520-529.

## Cambiado

- herramientas/lib/mutacion-web.mjs:49 escapa la apertura con [[], dejando el cierre literal. El corte sigue en 85 %.
- herramientas/lib/mutacion-web.test.mjs comprueba [id], [...auth], dos segmentos y rechazo de comas antes de mutar.
- tmp_codex/RESULTADO.md recoge evidencia y límites. Sin commit.

## Encontrado

En copia de HEAD, Stryker 10.1.1 con ambos patrones, [[]id[]] y [[]id], imprime «Found 1 of 396 file(s) to be mutated» e «Instrumented 1 source file(s) with 15 mutant(s)». El patrón anterior también era exacto. FileMatcher del paquete real descarta la barra invertida, ?id? incluye XidY y * incluye otros nombres. El nuevo patrón pasó contra tres rutas y señuelos.

El fallo ocurre después. Con web/stryker.config.json:10 (related activado), «Vitest failed to find test files related to mutated files» y «No tests were executed». No encontré importación de expedientes/[id]/route en web/pruebas. Ampliar el glob puede atraer pruebas de otra ruta. Mantuve la selección exacta y el rechazo sin informe. Hace falta una prueba que importe y ejercite la ruta, fuera del alcance permitido.

La primera reproducción usó el entorno predeterminado de la CLI, sin verificar previamente el destino de sus variables web. Vitest no encontró pruebas que ejecutar. Para las repeticiones usé N8N_WEB_ENV en tmp_codex con ambas URL apuntando a verif_h18_17131 en Docker 127.0.0.1:5433. No consulté datos del proyecto.

## Órdenes ejecutadas

Salidas resumidas en tmp_codex/salidas. TMPDIR=$PWD/tmp_codex.

- Lecturas locales de AGENTS.md, docs/README.md, skills y código, git status, git diff --check, pjm search "mutacion-web" desde el principal, rc 0 (sin coincidencias). ls inicial de node_modules rc 1, ausente.
- pnpm install --offline --frozen-lockfile rc 1 (ERR_PNPM_NO_OFFLINE_TARBALL). cmp de lockfiles y copia local de node_modules rc 0.
- docker ps y createdb verif_h18_17131 rc 0.
- node herramientas/codex.mjs puntuar-web 'web/app/api/expedientes/[id]/route.ts' rc 1 en ambas pasadas (red.txt, real.txt).
- node --test herramientas/lib/mutacion-web.test.mjs rc 1 (dos discrepancias de patrón), luego 0 (8/8).
- git archive HEAD web | tar -xf - y pnpm install --frozen-lockfile en copia rc 0.
- pnpm mutar --mutate 'app/api/expedientes/[[]id[]]/route.ts' rc 1 (old.txt) y pnpm mutar --mutate 'app/api/expedientes/[[]id]/route.ts' rc 1 (debug.txt). Mismo diagnóstico arriba.
- node --input-type=module con FileMatcher y puntuarWeb rc 0. Ensayo programático con .run() rc 1 (método inexistente), corregido a .runMutationTest() con vitest.related=false rc 1 porque pruebas/normas.test.ts necesita source_docs en la temporal vacía (full2.txt).
- node --test herramientas/lib/*.test.mjs rc 0, 303 pass, 0 fail.
- GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs rc 0, 303 pass, 0 fail.
- node herramientas/saber.mjs lint rc 0, ok: 21 páginas. Avisos de tamaño CLAUDE.md 40/40 y docs/DECISIONES.md 30/30.
- pnpm verificar --sin-mutantes rc 0 en dos pasadas, 66 archivos, 1208 passed | 1 skipped (1209), Found 1 clones.
- Stryker.runMutationTest con related=false en la copia, solo ruta solicitada, rc 1 en cada ensayo. testFiles con exclusión y lista explícita, ignorePatterns sin normas y sin normas ni cita-documento (partial*.txt) encontraron dependencias de source_docs o del rol web. Solo agenda.test.ts dio error fuera de prueba.
- Mismo ensayo con testFiles=["pruebas/contratos.test.ts"] rc 1 por umbral. «Final mutation score 0.00 under breaking threshold 85». En 31 s produjo salidas/mutation.json. Lectura Node con extraerPuntuaciones rc 0, única clave app/api/expedientes/[id]/route.ts, 0.00 %. Solo demuestra selección y lectura con una prueba ajena a la ruta. No sustituye a puntuar-web.
- La revisión automática rechazó la limpieza conjunta por rm -rf. Se conservó la copia temporal en salidas/probe. mv del informe, dropdb verif_h18_17131, rm de los dos .env.local temporales, git diff --check y git status --short rc 0.

Siguiente paso: autorizar una prueba web que importe y ejercite la ruta y repetir puntuar-web en una temporal con el rol web requerido.
