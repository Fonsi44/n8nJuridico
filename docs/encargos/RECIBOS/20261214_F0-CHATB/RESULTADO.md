# F0-CHATB · #0167

## Skills usadas

- superpowers:test-driven-development para reproducir los dos hallazgos antes de corregirlos y comprobar el verde.
- superpowers:verification-before-completion para contrastar salidas, omisiones, mutantes e índice.

## Bloqueado

Sin bloqueos pendientes. En el primer intento pnpm trató de descargar dependencias y recibió EPERM antes de Vitest. Comprobé que los lockfiles coinciden, copié las dependencias del principal al worktree y continué en modo offline.

## Cambiado

- src/server/chat.ts — registrarFallo aísla la excepción síncrona de registrar en los dos caminos. Mantiene evento, sitio y clase, con un intento y sin registrar el fallo de stderr.
- tests/server/chat.test.ts — fuerza el fallo de stderr con restauración mediante using, comprueba los terminales y el fin de lectura, observa la cancelación y condiciona la prueba de reversión a DATABASE_URL y N8N_VERIFICAR === '1' antes de crear los Pool.

## Encontrado

- Rojo de Postgres sobre el índice original, 1 fallo por ECONNREFUSED en 127.0.0.1:1 y 28 omitidas por filtro. Rojo de registro con el handler original, 29 aprobadas y 3 fallidas. El guardado producía error en lugar de final, runQuestion dejaba la lectura vacía y tras cancelar se intentaba registrar dos veces (chat.appendExchange y chat.stream).
- Verde con envoltorio y GIT_DIR=/nonexistent, 32 de 32 aprobadas. Tras cancelar se espera el intento de registro y un turno de Node para que Vitest detecte rechazos sin manejar. Ningún rechazo sin manejar ni llamada posterior a enqueue o close. El espía lanza una vez y permite observar posibles reintentos.
- Con URL ficticia sin marca, 32 omitidas (31 por filtro y la de Postgres por skipIf). Confirmación nominal con reporter verbose, ↓ fuera y ✓ dentro del envoltorio (1 aprobada y 31 filtradas). Se conservan el esquema efímero y las comprobaciones de reversión.
- Verificación general sin mutantes, 87 archivos aprobados, 2021 pruebas aprobadas y 3 omitidas en trabajador-aislado.test.ts por plataforma y disponibilidad de sandbox-exec. Chat ejecutó las 32.
- Stryker solo sobre src/server/chat.ts. De 134 mutantes, 45 no compilan. Primera ejecución, 73 muertos de 89 (82,02 %), 13 tiempos agotados, 2 supervivientes y 1 sin cobertura. Repetí con --timeoutMS 9000. Resultado conservador 78/89 = 87,64 %, con los 8 tiempos agotados en el denominador y ninguno contado como muerto. Sobreviven las líneas 60 y 118, sin cobertura la 37. El 96,63 % que imprime Stryker incluye los tiempos agotados.
- Índice original intacto, blobs 1a828d2 y 997e7a1. Sin commit. REVISION.md se leyó desde el principal porque falta en el worktree.

## Órdenes ejecutadas

Preparación y consultas breves (menos de 2 s por tanda salvo las cronometradas abajo).

- rc 0 — ctx_resume, pwd, mkdir -p tmp_codex/salidas, git status --short, git ls-files -s src/server/chat.ts tests/server/chat.test.ts, git diff --stat.
- rc 0 — export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0. Antes de cada prueba, test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local.
- rc 0 — lectura con wc, grep, head, tail, find, sed, cat y ls de AGENTS.md, docs/README.md, revisión y recibo anterior, skills, guía route-handlers.md de Next, fuentes, pruebas, configuración y salidas. Sondeos sin coincidencias de grep rc 1 y rutas ausentes con ls y wc rc 1 (revisión local, dependencias, log aún no creado).
- rc 0 — desde /Users/fonsi/Documents/n8nJuridico, pjm search "0167" y pjm precheck src/server/chat.ts.
- rc 0 — command -v timeout pnpm, command -v docker, node -v, which pnpm, uname -s, df -h ., uptime, date, cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml.
- rc 0 — tras el primer intento, export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false npm_config_offline=true npm_config_verify_deps_before_run=false N8N_PESADO_DIR="$PWD/tmp_codex/pesado". pnpm config get offline y pnpm config get verifyDepsBeforeRun.
- rc 0 — apply_patch en dos tandas de pruebas y una de corrección. cp reports/mutation/mutation.json tmp_codex/salidas/chatb-mutacion1.json y recuento por estado y línea con node -e sobre los dos informes.
- rc 0 — git diff --check y git diff --cached --check en ambas comprobaciones.

Código de salida | duración de pared | nombre de salida en tmp_codex/salidas | orden

```
1 | 75 s | chatb-pg-rojo | timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta'
0 | 42 s | timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
1 | 3 s | chatb-pg-rojo2 | timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta'
1 | 4 s | chatb-rojo | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat.test.ts
0 | 62 s | chatb-pg-verde | timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta'
0 | 3 s | chatb-verde | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat.test.ts
0 | 79 s | chatb-verificar | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 | 148 s | chatb-mutar | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/server/chat.ts
0 | 174 s | chatb-mutar2 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/server/chat.ts --timeoutMS 9000
0 | 1 s | chatb-detalle5 | timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta' --reporter=verbose
0 | 2 s | chatb-detalle6 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta' --reporter=verbose
```

Siguiente paso: auditar el diff acumulado de los dos archivos y decidir su integración.
