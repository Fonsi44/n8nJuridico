# F0-RECUPERACIONC

## Skills usadas

- `superpowers:test-driven-development` para reproducir los tres fallos sobre B antes de modificar el cálculo.
- `superpowers:verification-before-completion` para verificar el cálculo final, la integridad del inventario y los códigos de salida.
- `cierre-de-sesion` para el recibo de Codex y la comprobación documental.

## Bloqueado

Ninguno pendiente. La corrida íntegra agotó su plazo y la verificación se completó con cuatro tramos exhaustivos sobre el mismo focal. El `EPERM` de context-mode se resolvió ejecutando las órdenes con el gestor normal desde la terminal ordinaria.

## Cambiado

- `eval/recuperacion.ts` exige exactamente una fila por identidad completa y documenta que la captura emitirá esa fila una sola vez aunque se repitan visitas o aciertos.
- `tests/eval/recuperacion.test.ts` comprueba ambos órdenes del fallo de B, las 341 listas ordenadas, las permutaciones de aciertos de dos identidades y el uso de una fila por varios aciertos.

## Encontrado

- Sobre B, las dos permutaciones exacta e incompleta devolvían respectivamente 1 y `no_observado`. La prueba exhaustiva detectó además que dos filas exactas idénticas devolvían 1 y la prueba con dos identidades detectó que un duplicado en la segunda se aceptaba.
- El criterio de unicidad cuenta filas completas o incompletas de esa identidad. Tras esa comprobación se mantienen las validaciones de B. Una posición inexistente en la partición conocida aporta cero, una entrada existente sin metadatos produce `no_observado` y la lista vacía de aciertos aporta cero.
- #0218 conserva la misma referencia validada, congelada recursivamente y cotejada después de cada llamada. Al cambiar únicamente la visita exacta por la anterior, nDCG@10 baja de 1 a 1/3 y `todos10` pasa a falso.
- Las dos altas de B ya estaban preparadas en el índice. Los cambios de C están en el árbol de trabajo sobre esas mismas rutas.

## Órdenes ejecutadas

- `ctx_resume`, `ctx_batch`, `ctx_execute` y consultas locales de rutas, antecedentes, reglas, guías, skills y estado del repositorio. La consulta de enlaces a páginas de conocimiento en los antecedentes devolvió 1 sin coincidencias.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm brief && pjm search '0226 particiones recuperación'` y `pjm precheck` de los dos archivos desde esa misma raíz. Todas devolvieron 0. La búsqueda no devolvió coincidencias. El precheck de `eval/recuperacion.ts` recordó #0226 y el de las pruebas quedó limpio.
- `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` dio 0. En las comprobaciones se usaron `TMPDIR="$PWD/tmp_codex"`, `GITHUB_ACTIONS=false` y `N8N_LIVE=0`.
- El intento inicial de `pnpm exec vitest run tests/eval/recuperacion.test.ts` con `GIT_DIR=/nonexistent` activó la comprobación automática de dependencias de pnpm. La descarga fue denegada por el entorno y se canceló la sesión. Registro en `c-rojo.txt`. Se restauraron las dependencias ignoradas desde la instalación local del repositorio principal con el mismo lockfile, mediante `cp -cRP` y una copia de enlaces y scripts con Python. Ambas copias y `cmp -s` de los lockfiles dieron 0. Desde entonces se usó `pnpm_config_verify_deps_before_run=false`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node_modules/.bin/vitest run tests/eval/recuperacion.test.ts` dio 1 antes del cambio. Tres fallos por el motivo esperado y 22 pruebas aprobadas. Registro en `c-rojo-puro.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-particiones.cjs` dio 0. El oráculo acreditó 341 listas. Registro en `c-oraculo.txt`.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts` dio 1 inicialmente en context-mode por `EPERM` al crear el ticket de la cola. La misma orden desde la terminal ordinaria dio 0 antes y después del ajuste de TypeScript. Las dos ejecuciones aprobaron 25 pruebas, incluida #0218. Registros en `c-focal-contexto.txt`, `c-focal.txt` y `c-focal-final.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` dio 2 en el primer intento por `noUncheckedIndexedAccess`. Se corrigió el acceso al primer elemento con encadenamiento opcional. Registro en `c-verificar.txt`.

- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` dio 1 en el segundo intento porque ESLint midió complejidad 12 sobre un máximo de 10 en `medirTrozos`. Se extrajo la búsqueda de la fila única a una función. Registro en `c-verificar-final.txt`.
- La misma orden después de extraer la búsqueda dio 0. Typecheck, ESLint, cobertura y duplicados pasaron. Vitest registró 90 archivos aprobados, 2317 pruebas aprobadas y 4 omitidas. Registro en `c-verificar-refactor.txt`.

- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json` dio 124. Stryker instrumentó una ruta y 363 mutantes. La ejecución inicial aprobó las 25 pruebas y el último avance antes del plazo registró 247 mutantes procesados. Registro en `c-mutar.txt`.

- `sh tmp_codex/c-mutar-tramo.sh 1-113` dio 0. La orden anterior se ejecutó con `--mutate eval/recuperacion.ts:1-113` y el mismo focal. De 80 mutantes, 66 `Killed`, 1 `Timeout`, 1 `Survived` y 12 `CompileError`.
- `sh tmp_codex/c-mutar-tramo.sh 114-150` dio 1 por 82,42 % en el tramo. El informe quedó completo. De 107 mutantes, 75 `Killed`, 14 `Survived`, 2 `NoCoverage` y 16 `CompileError`.
- `sh tmp_codex/c-mutar-tramo.sh 151-186` dio 0. De 63 mutantes, 29 `Killed` y 34 `CompileError`.
- `sh tmp_codex/c-mutar-tramo.sh 187-233` dio 0. De 113 mutantes, 34 `Killed` y 79 `CompileError`. Los cuatro informes están en `tmp_codex/salidas/c-mutacion-*.json` y las salidas y códigos en `tmp_codex/salidas/c-mutar-*`. Se conservaron el gestor, los permisos y las variables de la cola.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/c-cotejar-mutacion.mjs tmp_codex/salidas/c-mutacion-{1-113,114-150,151-186,187-233}.json` dio 0. Coincidieron los 363 mutantes del inventario íntegro, incluidos 55 multilínea, por ruta, posición inicial y final, operador, reemplazo y multiplicidad. El inventario y el cotejo están en `c-inventario.json` y `c-cotejo.txt`.
- La mutación ajustada dio **204 muertos de 222 puntuables (91,89 %)**. El denominador incluye 1 `Timeout` de Stryker, 15 `Survived` y 2 `NoCoverage`. Hubo 0 `Killed` cuyo único fallo fuera un timeout de Vitest y 141 `CompileError` fuera del denominador.
- Se repitió la focal mediante el envoltorio sobre el código final, tras extraer la búsqueda. Dio 0 con 25 pruebas aprobadas, incluida #0218. Registro en `c-focal-refactor.txt`.
- `timeout -k 8 280 node herramientas/saber.mjs lint` dio 0 con 28 páginas. Avisos de tope en CLAUDE.md (40/40) y DECISIONES.md (30/30). Registro en `c-saber.txt`.
- `git diff --check`, `git diff --cached --check`, `git status --short` y `git diff --name-only` dieron 0. Las dos rutas autorizadas son las únicas modificadas.

Siguiente paso: auditar e integrar C y registrar el cierre de #0226.
