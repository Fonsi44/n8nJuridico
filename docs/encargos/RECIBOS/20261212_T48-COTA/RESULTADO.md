# T48-COTA

## Skills usadas

- `superpowers:using-superpowers` para cargar las instrucciones del encargo.
- `superpowers:systematic-debugging` para seguir el error del envoltorio hasta la abstención del pipeline y el JSON del informe.
- `superpowers:brainstorming` para acotar la solución al envoltorio y reutilizar el transporte de T43, según el diseño ya fijado en el encargo.
- `superpowers:test-driven-development` para reproducir los cortes y las causas ausentes antes de editar el evaluador y verificar después cada regresión.
- `superpowers:verification-before-completion` para contrastar las salidas y los códigos de las comprobaciones.
- `cierre-de-sesion` para la comprobación documental y este recibo.

## Bloqueado

Ningún bloqueo pendiente. Stryker focal superó el umbral del 85 %.

## Cambiado

- `eval/run.ts` amplía a 192 KiB el límite que comparten el guarda y el cálculo de la cota previa. Las causas del envoltorio llegan al informe mediante el contrato de T43.
- `tests/eval/run.test.ts` verifica las cuatro causas en el JSON, que los cortes de cota preceden a la llamada al proveedor, los tamaños de 100 y 200 KiB y el límite exacto. Ajusta el saldo simulado de una prueba de microeuros para que la nueva cota quepa.
- `tmp_codex/RESULTADO.md` recoge el resultado y los comandos. `tmp_codex/salidas/` contiene las trazas y la receta local de estimación.

## Encontrado

- Las cuatro variantes llegaron en rojo al JSON como `llm_no_disponible` sin `causaTecnica`. La petición de 100 KiB se cortó con el límite anterior. La de 200 KiB sigue cortándose y deja `cota_entrada`, el tamaño estimado y el límite de 196.608 bytes.
- Para `cota_salida`, `clase` distingue `advisor` y `maxTokens`. La causa incluye el máximo solicitado y el presupuestado cuando el sistema tiene uno. Las otras causas son `verificador_invalido` e `implicacion_invalida`. Las cuatro llevan `estadoHttp: null`.
- `LlmFailureCause.sitio` enumera los sitios del proveedor en `src/`. Para cumplir el alcance se mantiene una aserción de tipos localizada en el constructor del error del evaluador. Las pruebas ejercitan la captura y la serialización reales de las cuatro causas.
- La primera prueba de área detectó que el saldo sintético de 1 € era menor que la nueva cota de 1,3512 € en el test de saldo exacto. Se elevó su tope simulado a 2 € y se conservó el cálculo exacto en microeuros.
- ProjectMem señaló alto churn en `eval/run.ts`. La búsqueda del tema no tuvo coincidencias. Se reutilizó el Postgres Docker del proyecto en `127.0.0.1:5433`; el test liquida en un esquema `t20_eval_*` aislado.
- **Cota previa por réplica v1.1 en modo vivo, calculada sin red**. El estimador leyó el sello y los 105 casos, incluidos 5 canarios. Se inyectó un conector inerte para detenerse después de estimar y antes del pipeline. Se usaron las tarifas locales de `claude-haiku-5-5` (0,10 €/MTok de entrada, 0,01 de lectura de caché, 0,125 de escritura y 0,50 de salida) con implicación desactivada.

| Configuración | Cota por réplica | Máximo por caso |
| --- | ---: | ---: |
| Verificador activado | **6,285744 €** | 0,060052 € |
| Verificador desactivado | **3,652764 €** | 0,034976 € |

## Órdenes ejecutadas

Las comprobaciones usaron `TMPDIR="$PWD/tmp_codex"` y `N8N_LIVE=0`. Se fijó la URL local de Docker para las pruebas de área y mutación. Las llamadas al modelo y al BOE se simularon con dobles locales. La cola de pruebas se ubicó en `tmp_codex/salidas/cola`. Las trazas completas están en `tmp_codex/salidas/`.

| Orden | rc | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'cota entrada causa técnica evaluador'`, `pjm precheck eval/run.ts` desde el repo principal | 0 cada una | Sin advertencias activas; sin coincidencias; alto churn, respectivamente |
| `cmp -s pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` y `cp -R ../n8nJuridico/node_modules node_modules` | 0 cada una | Lockfile idéntico, dependencias copiadas desde la instalación local |
| `docker ps --format '{{.Names}} {{.Ports}}'` | 0 | `n8njuridico-db-1` publica 5433 |
| `pnpm exec vitest run tests/eval/run.test.ts -t 'conserva la causa técnica .*envoltorio\|petición de 100 KiB\|bloquea la entrada sobredimensionada\|justo el límite'` antes del cambio | 1 | `Tests 7 failed \| 50 skipped (57)`; causas ausentes, 100 KiB y límite nuevo rechazados (`rojo.txt`) |
| Misma orden después del cambio | 0 | `Test Files 1 passed (1)`; `Tests 7 passed \| 50 skipped (57)` (`verde.txt`) |
| `pnpm test tests/eval`, primera pasada | 1 | `1 failed \| 259 passed (260)`; saldo de prueba insuficiente (`test-eval.txt`) |
| `pnpm test tests/eval`, pasada final | 0 | `Test Files 12 passed (12)`; `Tests 260 passed (260)` (`test-eval-final.txt`) |
| `pnpm typecheck --incremental false` | 0 | `$ tsc --noEmit --incremental false` (`typecheck-final.txt`); se desactiva la escritura de `.tsbuildinfo` |
| `pnpm lint` | 0 | `$ eslint --max-warnings 0` (`lint-final.txt`) |
| `pnpm exec tsx tmp_codex/salidas/estimar-cota.mts` | 0 | 105 casos, 6,285744 €/3,652764 € por réplica, cero consultas y respuestas (`estimar-cota.txt`) |
| `pnpm mutar --mutate eval/run.ts --vitest.dir tests/eval --tempDirName tmp_codex/salidas/stryker-tmp --reporters clear-text,progress --cleanTempDir always` | 1 | `unknown option '--vitest.dir'` (`stryker.txt`) |
| `node herramientas/pesado.mjs ejecutar --max-min 4.4 -- sh -c 'exec pnpm exec stryker run tmp_codex/salidas/stryker-cota.json --concurrency "${N8N_PESADO_PROCESOS:-2}"'` con `vitest.dir` en la configuración temporal | 1 | Sin tests descubiertos en el sandbox (`stryker-focal.txt`) |
| Misma orden con `vitest.related: true` y `mutate: ["eval/run.ts"]` | 0 | `Initial test run succeeded. Ran 75 tests`; `run.ts`: **90,80 %**, 450 eliminados, 4 timeouts, 44 supervivientes, 2 sin cobertura y 253 en la columna `# errors`; `Done in 3 minutes and 5 seconds` (`stryker-final.txt`) |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`; avisos de topes 40/40 y 30/30 (`saber-lint.txt`) |
| `git diff --check` | 0 | Sin errores de espacios |

Siguiente paso: entregar el diff al coordinador para su auditoría e integración.
