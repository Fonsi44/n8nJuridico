# D3-CLIENTESB · #0198

## Skills usadas

- `superpowers:test-driven-development` para reproducir el rechazo del antecedente y el 503 antes del cambio y repetir las dos baterías después.
- `superpowers:verification-before-completion` para contrastar resultados, códigos de salida, alcance del diff y mutación.
- `cierre-de-sesion` para el cierre de Codex con este recibo. La integración y el registro en projectmem corresponden al coordinador.

## Bloqueado

El primer intento desde el proceso aislado de context-mode dio EPERM al escribir el turno en la cola compartida. Se recuperó ejecutando la misma cola desde la CLI del worktree, con salida a ficheros resumida mediante context-mode. Sin redefinir la cola.

## Cambiado

- `web/lib/clientes/conflictos.ts` admite el nombre de ficha en antecedentes y exige al menos un término en el conjunto menor para coincidir por nombre.
- `web/pruebas/clientes-conflictos.test.ts` cubre SA, el guion largo, motivos independientes, coincidencias posteriores y validación estricta incluso después de una coincidencia completa.
- `web/pruebas/clientes-revision.test.ts` comprueba en Postgres el alta manual en otros asuntos, la consulta HTTP, la retirada de SA y la confirmación humana con la huella vigente.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.

## Encontrado

- La base `a9523ff8` ya incluye D3-CONFLICTOS-REGLASB (`0852455c`). Se conserva la inclusión de una sola palabra y el filtrado de formas sociales. #0169 sigue abierta para documento, grupo e índice restringido.
- La lista reutilizaba el esquema de una consulta nueva. Solo se sustituye el campo nombre en el esquema estricto del antecedente. El caso anterior que esperaba rechazo de «...» usaba un nombre válido para ficha. Ahora se prueban infracciones reales del contrato. Una consulta sin términos sigue siendo inválida. El conjunto menor vacío impide coincidencias incluso con ambos conjuntos vacíos.
- Rojo previo al cambio en producción, 4 fallos y 20 aciertos. ZodError en [0, "nombre"] con SA y —, y HTTP 503 en lugar de 200.
- Verde en Postgres real con `prepararEsquema(aleatorio())` y prueba de 30 s. SA y — dejan la revisión obligatoria sin motivos. Luna SL aporta nombre y representante. La respuesta se compara completa con el aviso genérico y la huella. Retirar SA cambia la huella aunque el aviso siga igual. La anterior da 409 sin guardar y la actual da 201 con una única decisión persistida mientras — sigue presente.
- Siguen pasando aislamiento, sobre inválido, clave ausente y consumo único. Sin cambios en alta, HTTP, visibilidad, cálculo de vigencia, cifrado, bloqueo ni migraciones.

## Órdenes ejecutadas

Entorno común desde el inicio con `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false` y `export TMPDIR="$PWD/tmp_codex"`. Sin instalaciones ni red externa. Salidas de comprobación en `tmp_codex/salidas/`. Límite por ejecución de 280 o 285 segundos.

| Orden o grupo de consultas de lectura | Salida | Resultado |
| --- | ---: | --- |
| `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short --branch`, `git log`, `git rev-parse --short HEAD`, `git merge-base --is-ancestor 0852455c HEAD` | 0 | Base comprobada |
| `wc`, `grep`, `awk`, `sed`, `find`, `ls`, `head`, `tail`, `paste`, `cut`, `python3` mediante context-mode | 0 | Lecturas filtradas de instrucciones, mapa, fase 3, revisión, skills, guía Vitest de Next, fuentes, pruebas, configuración y salidas |
| `cd /Users/fonsi/Documents/n8nJuridico` y consultas `pjm brief`, `pjm search "0198"`, `pjm precheck web/lib/clientes/conflictos.ts` | 0 | Tanda de solo lectura, búsqueda sin coincidencias |
| `command -v node`, `command -v pnpm`, `command -v timeout`, `node -v`, `pnpm -v` | 0 | Node 24.22.2, pnpm 12.8.1 |
| `apply_patch` en ambas pruebas | 0 | Regresiones antes de la implementación |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts` | 1 | EPERM de cola en proceso aislado, rojo.txt |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts` | 1 | Rojo verificado, rojo2.txt |
| `apply_patch` en conflictos.ts | 0 | Corrección mínima |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts` | 0 | 24/24 en dos archivos, verde.txt |
| `pnpm -C web lint` | 0 | Sin avisos, lint.txt |
| `pnpm -C web typecheck` | 0 | Sin errores, typecheck.txt |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 954/954 en 69 archivos, suite.txt |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | 27/27 páginas estáticas, build.txt |
| `node herramientas/saber.mjs lint` | 0 | 29 páginas. Avisos de topes existentes en CLAUDE.md y DECISIONES.md, saber.txt |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/conflictos.ts` | 0 | conflictos.ts 100,00 % según Stryker frente al 85 % exigido. 71 eliminados por pruebas, 12 por tiempo agotado, 31 errores de compilación excluidos, 0 supervivientes y 0 sin cobertura. mutacion.txt |
| `python3` sobre el JSON de Stryker | 0 | Los 7 mutantes de las líneas modificadas se eliminaron por pruebas |
| `git diff --check`, `git diff --stat`, `git diff --name-only`, `git status --short` | 0 | Solo los tres archivos web permitidos en el diff |
| `cat` para escribir y completar el recibo | 0 | tmp_codex/RESULTADO.md |

Siguiente paso: auditar e integrar D3-CLIENTESB para cerrar #0198.
