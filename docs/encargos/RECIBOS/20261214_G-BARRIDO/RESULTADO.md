# G-BARRIDO · #0056 · Base 4704391

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo y `encargo-codex` para comprobar el alcance del ejecutor. Preparación e integración quedan en coordinación.
- `superpowers:systematic-debugging` para contrastar #0056, el flujo de administración y el aislamiento de las pruebas.
- `superpowers:test-driven-development` para demostrar la falta de espera antes de modificar el barrido y comprobar después el cambio mínimo.
- `superpowers:verification-before-completion` para cotejar las salidas, el alcance y la limpieza tras las pruebas.

## Bloqueado

Nada pendiente dentro del alcance. Las cuatro órdenes finales dieron rc 0. Sin commit ni cambios en el índice.

## Cambiado

- `tests/expediente/bd/entorno.ts` exporta la guarda de mantenimiento y toma el candado de sesión (185273099, 56) al entrar en el barrido, con liberación en finally.
- `tests/expediente/bd/entorno.db.test.ts` añade la regresión concurrente con dos administradores reales, dos roles caducados y comprobación de limpieza por nombre exacto.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y resultados. Las salidas auxiliares están en `tmp_codex/salidas/`.

## Encontrado

El plan del motor (líneas 47–56), el diseño §7 y los recibos de G-AISLAMIENTO y G-APROBACION-PERSISTIR confirman que los esquemas se aíslan por base pero los roles son compartidos por el clúster. La consulta de projectmem devolvió #0056. El error histórico de catálogo al borrar el mismo OID es un antecedente. Esta prueba demuestra la ausencia de exclusión directamente en Postgres, sin atribuirse una nueva reproducción de aquel error.

El ayudante conserva la misma sesión admin en /postgres para enumerar, aplicar el umbral estricto de una hora, descartar sesiones activas y ejecutar todos los borrados. La liberación se ejecuta también si barrer lanza. CREATE DATABASE, los roles, el uso y el cierre quedan fuera. Sin transacción, reintentos, cambios de firma, guardas o política de limpieza. La salida excepcional de barrer se revisó en el código, sin inyectar una avería de catálogo.

### Pruebas y limpieza

- Rojo, rc 1 dos veces (`rojo.txt`, `rojo-final.txt`). Antes de tocar el barrido solo se exportó mantenimiento para compartir sus guardas. Tras endurecer la comprobación de PID y la limpieza se repitió el rojo. En ambos intentos falló 1/1 por «dos administradores esperando el barrido», con `expected [ null ] to deeply equal [ false, false ]`. La sesión observada no esperaba el candado. El número de sesiones que logra terminar sin protección puede variar.
- Verde, rc 0 (`verde.txt`). 1/1, sin saltos, 280 ms. En `grupo.txt` pasaron 246/246 en cinco archivos sin saltos, 1,18 s. Ambas órdenes usaron GIT_DIR=/nonexistent y el verificador local con verif_* en Docker 127.0.0.1:5433. No se usó la base del proyecto.
- El control retiene el candado antes de crear dos NOLOGIN con sufijo común de dos horas y 64 bits aleatorios. Se comprueba que siguen los dos mientras los dos PID de PGAPPNAME único figuran en espera. Se sondea durante un máximo de 4 s. El control suelta en finally antes de esperar el resultado conjunto. Se acotó también la espera de candados del control a 10 s y la de los arranques a 12 s con PGOPTIONS temporal por si una regresión retuviera el candado hasta el cierre. La prueba dispone de 30 s.
- Ambas promesas se manejan desde el inicio con allSettled. En verde desaparecieron los dos roles sembrados antes de la limpieza, ambas bases distintas respondieron en paralelo y los mismos administradores ya carecían del candado antes del cierre. Se restauran las variables y se esperan todos los cierres, incluso con éxito parcial. Solo se retiran de forma adicional los dos nombres sembrados si su creación tuvo éxito. Se verificaron cero bases y cero roles propios al final y se cerró el control. No se infiere el estado de otros procesos.
- `verificar.txt`, rc 0. TypeScript y ESLint correctos. 81/81 archivos, 1704 pruebas aprobadas y 4 omitidas en la suite general. Cobertura global de líneas 99,96 %. jscpd informó dos coincidencias ajenas al cambio (cache/indice y salida), dentro del umbral. Sin Stryker por tratarse solo de pruebas fuera de src y eval.
- `git diff --check` dio 0. El archivo nuevo sigue sin preparar, se comprobó también por separado que carece de espacios finales. El estado muestra únicamente los dos archivos permitidos de pruebas.

## Órdenes ejecutadas

Desde la raíz, con `export TMPDIR="$PWD/tmp_codex"`. El registro indica el rc del comando o bloque antes de resumir su salida. Las lecturas de diagnóstico se hicieron con head, tail, sed, grep y rg sobre las salidas locales. En la búsqueda inicial de la guía de Vitest el patrón antiguo no coincidió (rc 1). Se localizó con rg en app/guides/testing y se leyó antes de editar. La búsqueda inicial de ambos nombres de candado en entorno.ts dio rc 1, sin coincidencias. Las ediciones se aplicaron con apply_patch.

```text
rc  orden
0   pwd, mkdir -p tmp_codex/salidas, export TMPDIR="$PWD/tmp_codex"
0   git status --short, git rev-parse --short HEAD, which pnpm node pjm
0   cat AGENTS.md docs/README.md docs/conocimiento/paginas/trampas-encargos.md
0   sed -n '47,56p' docs/superpowers/plans/2026-12-12-motor-expedientes.md
0   sed -n '214,228p' docs/superpowers/specs/2026-12-12-motor-expedientes-design.md
0	cat .agents/skills/encargo-codex/SKILL.md /Users/fonsi/.codex/plugins/cache/superpowers-dev/superpowers/6.3.0/skills/{using-superpowers,systematic-debugging,test-driven-development}/SKILL.md
0	cd /Users/fonsi/Documents/n8nJuridico && pjm brief && pjm search "0056" && pjm precheck tests/expediente/bd/entorno.ts
0	cat tests/expediente/bd/{entorno.ts,aislamiento.db.test.ts} herramientas/lib/postgres.mjs herramientas/verificar.mjs
0	rg -n 'entorno.ts|roles|barrido' docs/encargos/RECIBOS/20261213_G-{AISLAMIENTO,APROBACION-PERSISTIR}/{RESULTADO,REVISION}.md
0	cat node_modules/next/dist/docs/app/guides/testing/vitest.md vitest.config.ts eslint.config.mjs
0	tail -54 tmp_codex/salidas/vitest.txt | tail -38; rg -n 'target|lib' tsconfig.json; rg -n 'sin-mutantes|verificar|test"' package.json | head -8
0	rg -n 'options' node_modules/pg/lib/connection-parameters.js; grep -A19 'import { configDefaults' tmp_codex/salidas/vitest.txt | head -18; git status --short
0	head -12 tmp_codex/salidas/rojo.txt | grep -vE '://|PASSWORD|clave='; git diff --stat; git status --short; rg -n 'lock_timeout' node_modules/@types/pg/index.d.ts; head -25 node_modules/pg/lib/connection-parameters.js | tail -15
1	GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts
0	grep -A10 'AssertionError' tmp_codex/salidas/rojo.txt; git diff -- tests/expediente/bd/entorno.ts
1	GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts
0	GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts
0	cat /Users/fonsi/.codex/plugins/cache/superpowers-dev/superpowers/6.3.0/skills/verification-before-completion/SKILL.md
0	GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm test tests/expediente/bd/entorno.db.test.ts tests/expediente/bd/aislamiento.db.test.ts tests/expediente/bd/aprobaciones.db.test.ts tests/expediente/bd/cola.db.test.ts tests/expediente/adaptadores/claves-postgres.db.test.ts
0	git diff --check && git status --short --untracked-files=all; grep -vE '://|PASSWORD|clave=' tmp_codex/salidas/verificar.txt | tail -9; head -17 tmp_codex/salidas/ordenes.txt | cut -c1-105
0	timeout 285 pnpm verificar --sin-mutantes
0	grep -E 'Test Files|Tests +[0-9]|Duration|All files|Clone found|src/|eval/' tmp_codex/salidas/verificar.txt | grep -v '://' | head -15; git diff --check; git status --short --untracked-files=all; grep -nE '^[[:space:]]*\S.*[[:blank:]]+$' tests/expediente/bd/entorno.db.test.ts || test $? -eq 1
0	grep -A2 'Clone found' tmp_codex/salidas/verificar.txt | cut -c1-145; grep -n 'skipped\|↓' tmp_codex/salidas/verificar.txt | cut -c1-140 | head -6; grep -n '0056' tmp_codex/salidas/pjm.txt | tail -6 | cut -c1-150; git diff --check
0	sed -n '30,31p' tmp_codex/salidas/pjm.txt | cut -c1-1000; git diff -- tests/expediente/bd/entorno.ts | tail -16
0	git diff --check
0	git status --short --untracked-files=all
```

Siguiente paso: auditar e integrar G-BARRIDO desde coordinación, incluyendo la prueba nueva sin preparar.
