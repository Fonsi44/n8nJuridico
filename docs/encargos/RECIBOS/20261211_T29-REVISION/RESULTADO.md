# T29-REVISION

## Skills usadas

- `superpowers:using-superpowers` para localizar las instrucciones del encargo.
- `superpowers:test-driven-development` para reproducir los 12 fallos sin Git y el fallo de la nueva prueba de la guarda antes de modificar el código.
- `superpowers:verification-before-completion` para contrastar las salidas y los códigos de retorno.
- `cierre-de-sesion` para el recibo, la revisión del árbol y el lint documental. Las operaciones de integración corresponden al coordinador.

## Bloqueado

La orden completa `pnpm verificar` llegó al límite de tiempo del encargo durante Stryker. Typecheck, lint, los 637 tests con Postgres, cobertura y duplicados terminaron. La cobertura fue 99,82 % en líneas y 98,08 % en ramas. La mutación focal de todo `eval/run.ts` obtuvo 73,47 % frente al umbral de 85 %. El resultado focal no permite atribuir los supervivientes al parche ni verificar el umbral global.

## Cambiado

- `eval/run.ts` recibe `revisionGit` como opción obligatoria para evaluaciones y réplicas, elimina los subprocesos Git y expone la comprobación pura del estado.
- `eval/cli.ts` resuelve HEAD una vez y consulta el estado de las tres rutas antes de configurar Postgres o crear el proveedor.
- `tests/eval/run.test.ts` inyecta una revisión literal, la comprueba en el informe y cubre estado limpio, cambios preparados, cambios sin preparar y archivos sin seguimiento.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` conservan el recibo y los registros de ejecución.
- `node_modules/` se preparó con las dependencias del checkout principal mediante copia local.

## Encontrado

- La guarda consulta `src/`, `eval/` y `tests/fixtures/` completas. Un informe nuevo sin seguimiento en `eval/resultados/` también impedirá la siguiente medición hasta que el árbol vuelva a estar limpio.
- Se conserva `sha256CambiosGit` para mantener el formato del informe y ahora representa el SHA-256 de un diff vacío. El alcance de la guarda sigue las tres rutas del encargo. Los cambios en manifiestos de dependencias quedan fuera de ese alcance.
- La comprobación de Git se realiza al arrancar. La ejecución presupone que el checkout permanece estable durante la medición.
- Se ejecutó el CLI sobre este árbol sucio y se observó su salida antes de inicializar el proveedor. Las pruebas de evaluación usan dobles del pipeline.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief && pjm search "revisión evaluación"` desde el repo principal | 0 | Sin avisos activos. La búsqueda devolvió `No matches.` |
| `pjm precheck` para los tres archivos de código y pruebas, desde el repo principal | 0 cada una | Aviso `HIGH CHURN` en los tres archivos. Registros en `tmp_codex/salidas/precheck.txt`. |
| `cp -cRP ../n8nJuridico/node_modules node_modules` | 0 | Dependencias copiadas localmente. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval` (rojo) | 1 | `Tests 13 failed \| 160 passed (173)`. Doce fallos por `fatal: not a git repository: '/nonexistent'` y uno por la ausencia de `comprobarArbolEvaluacion`. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval` (verde) | 0 | `Test Files 8 passed (8)`. `Tests 173 passed (173)`. |
| `pnpm exec tsx eval/cli.ts` (árbol sucio) | 2 | `Evaluación cancelada: hay cambios sin comitear en src/, eval/ o tests/fixtures/.` |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test` | 0 | `Test Files 33 passed \| 3 skipped (36)`. `Tests 633 passed \| 4 skipped (637)`. |
| `pnpm typecheck` | 0 | `$ tsc --noEmit`. |
| `pnpm lint` | 0 | `$ eslint --max-warnings 0`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 13 páginas`. Avisos de tope en CLAUDE.md (40/40) y DECISIONES.md (30/30). |
| `git diff --check` | 0 | Sin salida. |
| `pnpm verificar` | 142 | Límite externo de 290 s. `Tests 637 passed (637)`, `Found 0 clones.` Último avance registrado de Stryker: `2102/3392 tested (147 survived, 4 timed out)`. |
| `kill -TERM 80218` | 1 | El sandbox denegó la señal directa. El límite externo terminó la orden principal. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- node herramientas/verificar.mjs producto pnpm mutar --mutate eval/run.ts --tempDirName tmp_codex/salidas/stryker-eval --reporters clear-text,progress` | 1 | Stryker terminó en 3 min 4 s. `Final mutation score 73.47 under breaking threshold 85`. 215 eliminados, 1 timeout, 65 supervivientes y 13 sin cobertura. |
| `git status --short --ignored` | 0 | Cambios de código limitados a los tres archivos autorizados. Los artefactos generados por las comprobaciones se trasladaron a `tmp_codex/salidas/`. |

Siguiente paso: el coordinador puede ejecutar la mutación global en una tanda con un límite superior a cinco minutos y auditar el parche antes de integrar.
