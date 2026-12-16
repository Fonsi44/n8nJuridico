# D3-CONFLICTOS-REGLASB

## Skills usadas

- `superpowers:using-superpowers` para identificar el flujo aplicable al encargo.
- `superpowers:test-driven-development` para reproducir los dos fallos antes de cambiar el comparador.
- `superpowers:verification-before-completion` para verificar las salidas de Vitest, TypeScript, ESLint, build y Stryker.
- `cierre-de-sesion` para revisar el alcance y dejar el recibo de Codex sin integrar ni actualizar projectmem.

## Bloqueado

Ninguna comprobación pendiente. La instalación desde el registro falló por DNS. Usé una copia local de las dependencias del repositorio principal tras comprobar que `web/package.json` y `web/pnpm-lock.yaml` eran idénticos. La cola compartida denegó la creación del ticket con EPERM. Usé la opción `N8N_PESADO_DIR="$TMPDIR/pesado"` de la misma herramienta dentro del worktree, sin coordinación con otras colas.

## Cambiado

- `web/lib/clientes/conflictos.ts` admite cualquier conjunto menor de términos válidos si está contenido por completo en el mayor.
- `web/pruebas/clientes-conflictos.test.ts` convierte los dos negativos históricos en positivos y cubre ambos sentidos, repeticiones, tildes, subcadenas y formas sociales.
- `web/pruebas/clientes-revision.test.ts` comprueba por POST el aviso exacto, la revisión nueva, el 409 para la anterior y la ausencia de decisiones guardadas.
- `tmp_codex/RESULTADO.md` recoge el alcance, las comprobaciones y las incidencias del entorno.

## Encontrado

- La validación exige al menos un término tras quitar SL, SA y SLU. Quitar el umbral de dos palabras conserva la inclusión completa para los nombres más largos. Se mantienen documento, grupo, orden de motivos y revisión profesional obligatoria.
- Con Postgres real y el `prepararEsquema(aleatorio())` de la batería, «Sol» frente a «Sol Prado» da solo `nombre` en un aviso genérico. Al sustituir el antecedente por «Solana Prado» desaparece el motivo y cambia la huella. La prueba tiene un plazo propio de 30 s. Sigue pasando el aislamiento de reservados y de otro despacho, incluido el 404 directo.
- #0169 sigue abierta. Las fichas históricas no declaran documento ni grupo. El índice restringido y el contrato de datos quedan para D3-ANTECEDENTES-BASE.

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"`. Tras recuperar las dependencias se usaron `pnpm_config_verify_deps_before_run=false` y `pnpm_config_offline=true`. Los registros de comprobación están en `tmp_codex/salidas/`.

| Orden o comprobación | Código | Resultado |
| --- | --- | --- |
| `git status --short`, lecturas con `grep`, `sed`, `rg`, `head` y `wc` | 0 | Reglas, skills, documentación citada, guía Next de Vitest y rutas, implementación y pruebas. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "antecedentes de cliente y asunto"` | 0 | #0169. |
| `node -v`, `pnpm -v` | 0 | Node 24.22.2, pnpm 12.8.1. |
| `pg_isready`, `pg_isready -h 127.0.0.1` | 2 | Sin respuesta en los destinos predeterminados. La conexión de las pruebas sí funcionó. |
| `ls -d web/node_modules` | 1 | Faltaban las dependencias al empezar. |
| `pnpm -C web install --frozen-lockfile` | 1 | Error DNS de registry.npmjs.org. |
| `cmp -s` de los dos manifiestos de web con los del principal | 0 | Ambos idénticos. |
| `cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules "$TMPDIR/deps"` y `mv tmp_codex/deps web/node_modules` | 0 | Primera copia. |
| `pnpm -C web exec vitest --version` | Sin código individual registrado | El intento de reinstalación dejó incompleta la primera copia. |
| `cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules "$TMPDIR/copias"`, `mv web/node_modules tmp_codex/incompletos`, `mv tmp_codex/copias web/node_modules`, `pnpm -C web exec vitest --version` | 0 | Vitest 5.1.2 en modo sin conexión. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts` | 1 | EPERM en la cola compartida, sin ejecutar Vitest. |
| Misma orden con cola local, rojo | 1 | 19 pasaron y 2 fallaron. Tanto el comparador como el POST devolvieron `revision_necesaria` sin motivos en vez de `posible_coincidencia` con `nombre`. |
| Misma orden con cola local, verde | 0 | 21 de 21 en 2 archivos. |
| `pnpm -C web typecheck` | 0 | Sin errores. |
| `pnpm -C web lint` | 0 | Sin avisos ni errores. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 891 de 891 en 67 archivos, 174,56 s. |
| `undefined` | 0 | Compilación y 27 de 27 páginas estáticas. |
| `node herramientas/saber.mjs lint` | 0 | 29 páginas. Avisos de topes de CLAUDE.md y DECISIONES.md. |
| `git diff --check`, `git diff --stat`, `git status --short` | 0 | Solo los tres archivos de web autorizados en el diff. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/conflictos.ts` | 0 | **98,68 %** en conflictos.ts frente al 85 % exigido, 3 min 29 s. |
| `node` sobre `web/reports/mutation/mutation.json` | 0 | 107 mutantes. 65 detectados por pruebas, 10 por tiempo agotado, 31 no compilaban y 1 superviviente. |

El único superviviente cambia `<=` por `<` al elegir el conjunto menor. Con tamaños iguales, la inclusión en cualquiera de los sentidos equivale a igualdad. Ningún mutante de `coincideNombre` agotó el tiempo.

Siguiente paso: auditar e integrar el cambio de criterio y mantener #0169 abierta para D3-ANTECEDENTES-BASE.
