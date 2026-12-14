# F0-JUEZB

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos de publicación y de selección de Postgres sobre el índice antes de corregirlos.
- superpowers:verification-before-completion para contrastar salidas, códigos, cobertura y mutantes con la aceptación.

## Bloqueado

Ningún bloqueo pendiente. Las ejecuciones completas de Stryker se sustituyeron por tramos de funciones completas después del límite de 280 s.

## Cambiado

- `eval/run.ts` registra cada destino al enlazarlo, conserva las causas con sus rutas y agota las retiradas propias antes de propagar el fallo.
- `tests/eval/run.test.ts` prueba el control v1.2 aprobado, los dos fallos de retirada y la colisión con limpieza fallida. Exige URL y marca del envoltorio para los dos casos de cargos.
- El índice previo permanece intacto. Incluye también `eval/judge.ts` y `tests/eval/judge.test.ts` con el umbral de cero errores técnicos y las pruebas de deriva.

## Encontrado

- En rojo quedaron r2 en el primer caso y r1 y r2 en el segundo. La colisión con limpieza fallida devolvía solo EACCES. La URL ficticia produjo dos ECONNREFUSED.
- En verde, la omisión selectiva dio 87 omitidos (85 fuera del filtro y dos por la condición). Con el envoltorio pasaron 128 de 128 en tres archivos, incluidos los dos de cargos y el coste preexistente. Se conservan colisiones, archivos ajenos y concurrencia.
- La primera verificación detectó TS2532 al indexar el control. Las tres réplicas usan las mismas respuestas deterministas. Se compara cada pendiente con los veredictos de la primera, garantizada por el tipo. Después pasaron tipos, lint, cobertura y duplicados (dos clones). 87 archivos, 2024 pruebas aprobadas, 3 omitidas. Cobertura de sentencias 99,70 %, ramas 98,62 %, funciones 99,60 % y líneas 99,91 %.
- EEXIST mantiene su código. Los errores contextualizados conservan el original en cause. Si el sistema impide retirar r1, queda ese definitivo y se informa de la ruta. Un temporal cuya retirada falla también puede seguir en disco. En todos los casos de fallo al publicar se conservan los pendientes.
- pnpm intentó reinstalar dependencias y falló la descarga. Se restauró node_modules desde el repo principal y se desactivó la reinstalación automática para las pruebas. Sin cambios de dependencias versionadas.
- Mutación estricta calculada con Killed dividido entre el total menos CompileError. Timeout permanece en el denominador. Las dos ejecuciones completas agotaron 280 s. Instrumentación íntegra mediante Instrumenter de Stryker y cotejo por fuente, inicio y fin con columnas, operador y reemplazo, respetando multiplicidades.

- judge.ts alcanzó 337/391 (86,19 %). 505 mutantes, 52 multilínea, 114 errores de compilación, 54 supervivientes, cero tiempos agotados. El primer cotejo dio 325/391 (83,12 %, rc=1, <1 s) con 23 tiempos agotados. Se repitieron ambos tramos con 45 s de margen por mutante. Los primeros informes están en salidas/primer-juez.
- run.ts alcanzó 624/703 (88,76 %). 1096 mutantes, 171 multilínea, 393 errores de compilación, 71 supervivientes, 4 sin cobertura y 4 tiempos agotados. Se usó un margen de 30 s por mutante.
- Los dos multiconjuntos coinciden con la instrumentación completa, sin claves de más ni de menos. Stryker devuelve 1 en judge.ts 1-154 y run.ts 271-384 por el umbral local del tramo. Ambos archivos superan el 85 % exigido por fuente. Los recuentos por tramo están en salidas/b-cotejo-{judge,run}.txt.

## Órdenes ejecutadas

Desde la raíz, TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, antes de cada prueba (0). Desde la segunda copia, pnpm_config_verify_deps_before_run=false y N8N_PESADO_DIR="$PWD/tmp_codex/cola". Salidas en tmp_codex/salidas/b-*.txt. Códigos y segundos de pared por orden en el registro siguiente.

```text
ctx_resume y lecturas locales de instrucciones, guía Vitest, fuentes, pruebas e informes, rc=0 por tanda (<1 s de ejecución). Una consulta de inspección con sustitución de proceso falló en sh (2, <1 s) y se repitió con tubería (0, <1 s).
Ediciones mediante python3 y preparación de temporales por tandas, rc=0 (<1 s por tanda).
node --input-type=module con Instrumenter.instrument sobre eval/run.ts y eval/judge.ts, rc=0 (0,7 s). Copias locales de informes JSON, rc=0 (<1 s por informe).
rojo-pg rc=1 76s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
deps rc=0 29s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. ./node_modules/
rojo-pg2 rc=1 75s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
deps2 rc=0 16s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. ./node_modules/
rojo-pg3 rc=1 2s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
rojo rc=1 6s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
rojo-doble rc=1 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts -t 'errores de enlace'
pg rc=0 2s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
verde rc=0 6s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
verificar rc=2 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar2 rc=0 15s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
judge rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts
run rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
judge-1-154 rc=1 156s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:1-154
judge-155-263 rc=0 131s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:155-263
judge-1-154 rc=1 148s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:1-154 --timeoutMS 45000
judge-155-263 rc=0 99s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:155-263 --timeoutMS 45000
cotejo-judge rc=0 0s python3 tmp_codex/cotejar-b.py judge
run-1-270 rc=0 102s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:1-270 --timeoutMS 30000
run-271-384 rc=1 61s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:271-384 --timeoutMS 30000
run-385-511 rc=0 52s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:385-511 --timeoutMS 30000
run-512-660 rc=0 83s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:512-660 --timeoutMS 30000
run-661-812 rc=0 83s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:661-812 --timeoutMS 30000
cotejo-run rc=0 0s python3 tmp_codex/cotejar-b.py run
pg-final rc=0 1s timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
verde-final rc=0 6s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
diff rc=0 0s git diff --check
indice rc=0 0s git diff --cached --check
```

Siguiente paso: Auditar los dos cambios del worktree junto con el acumulado del índice antes de integrar.
