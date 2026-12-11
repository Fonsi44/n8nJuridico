# T34-FECHA

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo del encargo.
- `superpowers:brainstorming` para resolver el alcance a partir del contrato ya fijado. El encargo autorizaba decidir sin preguntar y acotaba los archivos.
- `superpowers:systematic-debugging` para leer las reproducciones y rastrear por qué se aceptaba «hoy» antes de cotejar el texto del usuario, y por qué D31 devolvía dos conjuntos vacíos indistinguibles.
- `superpowers:test-driven-development` para reproducir ambos fallos antes de cambiar producción. Primer rojo con 10 fallos, luego verde del área con 377 pruebas pasadas.
- `superpowers:verification-before-completion` para verificar el sello, la regresión con reloj real y la ejecución de las puertas del encargo.
- `cierre-de-sesion` para revisar el diff, ejecutar el lint documental y entregar este recibo.

## Bloqueado

- La puerta completa `pnpm verificar` quedó en 124 por el límite de tiempo del encargo. Pasaron TypeScript, ESLint, 674 pruebas con Postgres, cobertura y duplicados. Stryker alcanzó 61 de 3503 mutantes y estimaba unos 30 minutos restantes. La mutación focal se ejecutó por separado.

## Cambiado

- `src/pipeline/plan.ts` compara la fecha del plan con el día, mes o año explícito del mensaje pertinente, y usa `today()` si no hay mención temporal.
- `src/pipeline/run.ts` pide precisar la fecha antes de consultar el BOE si el plan discrepa, y quita las frases ante un veredicto de implicación inválido.
- `src/pipeline/contrato.ts` añade el motivo `fecha_por_precisar`.
- `src/pipeline/implicacion.ts` devuelve `veredicto` con los índices rechazados o `salida_invalida`.
- `tests/pipeline/run.test.ts` reproduce la consulta histórica de A01 con el reloj de producción y cubre la prioridad temporal, el historial y las tres referencias normativas.
- `tests/pipeline/implicacion.test.ts` reproduce D31 y comprueba el rechazo, la aprobación y la invalidez del veredicto.
- `tests/eval/bateria.test.ts` comprueba la aceptación temporal de las 105 filas selladas de v1.1.

## Encontrado

- Se conserva la prioridad de la pregunta actual y, después, del mensaje de usuario más reciente con una fecha entre los seis turnos que recibe el planificador. Una fecha procedente solo del asistente o de la reformulación no cambia la referencia. Si el mismo mensaje da varias fechas, el plan debe concordar con alguna. El mes y año admiten un día de ese mes, y un año sin mes admite una fecha de ese año.
- Una fecha explícita posterior al reloj actual supera el filtro si coincide con el plan. El filtro temporal sigue siendo previo a la comprobación de vigencia.
- El motivo `fecha_por_precisar` describe una abstención por falta de precisión temporal. El juez existente ya admite motivos de abstención mediante el tipo compartido, por lo que no necesitó cambios. El contrato de D31 deja a la futura medición reconocer un resultado inválido.
- Stryker dio 86,81 % en los rangos focales frente al umbral global configurado del 85 %. En los rangos de `plan.ts` dio 83,33 %. El JSON conserva el detalle de los 12 mutantes supervivientes. [Informe](salidas/mutacion-focal.json)
- La auditoría A01 está en el repo principal. Sus guiones `t16-pipeline-actual.ts` y `metodo-eval.mjs`, y las dos salidas, se leyeron del worktree de auditoría. El caso real usaba el art. 9 LAU. Con el reloj de Madrid a 2026-12-11, el plan para hoy permitía «cinco años» ante una pregunta del 2014-01-01. Con fecha concordante, el control devuelve la cita histórica de «tres años». D31 devolvía `Set{}, Set{}` para un rechazo válido y un JSON inválido.
- Incidencia de red. `pnpm` reinstaló dependencias automáticamente al lanzar el rojo y el segundo intento de `pnpm verificar` en la copia. El registro confirma descargas del registro npm pese al intento inicial de instalación offline y, en el segundo caso, a las variables offline de entorno. Se incumplió la restricción de red. Las pruebas usaron fixtures y dobles, sin llamar a las API de Anthropic o del BOE. Los logs preservan ambos episodios.

### Aceptación

| Punto | Prueba | Código |
| --- | --- | --- |
| Plan que propone hoy para una pregunta de 2014 con reloj real | `tests/pipeline/run.test.ts:174` | `src/pipeline/run.ts:237`, `src/pipeline/contrato.ts:26` |
| Plan histórico concordante recupera la cita de 2014 | `tests/pipeline/run.test.ts:187` | `src/pipeline/plan.ts:69`, `src/pipeline/run.ts:67` |
| Consulta sin fecha con reloj real conserva hoy | `tests/pipeline/run.test.ts:197` | `src/pipeline/plan.ts:74` |
| Día exacto, mes, año, fecha posterior e historial del usuario | `tests/pipeline/run.test.ts:206`, `tests/pipeline/run.test.ts:226` | `src/pipeline/plan.ts:51`, `src/pipeline/plan.ts:69` |
| Ley 39/2015 | `tests/pipeline/run.test.ts:215` | `src/pipeline/plan.ts:51` |
| Real Decreto 1/2010 | `tests/pipeline/run.test.ts:216` | `src/pipeline/plan.ts:51` |
| Reglamento (UE) 2016/679 | `tests/pipeline/run.test.ts:217` | `src/pipeline/plan.ts:51` |
| v1.1 con la fecha de cada caso como reloj de evaluación | `tests/eval/bateria.test.ts:26` | `src/pipeline/plan.ts:69` |
| D31 distingue rechazo válido de JSON inválido | `tests/pipeline/implicacion.test.ts:10` | `src/pipeline/implicacion.ts:39` |
| D31 invalida índices incorrectos y el chat se abstiene | `tests/pipeline/implicacion.test.ts:29`, `tests/pipeline/run.test.ts:393` | `src/pipeline/implicacion.ts:54`, `src/pipeline/run.ts:193` |

```text
v1.1: 100/100 ordinarios y 5/5 canarios aceptados por el filtro temporal
Reloj real de Madrid: 2026-12-11; histórico: 2014-01-01; consulta sin fecha: 2026-12-11
```

## Órdenes ejecutadas

| Orden | Código y salida resumida |
| --- | --- |
| `git status --short --branch`, lectura de reglas, guiones y recibo A01 | Worktree `codex/fecha` inicialmente limpio. La lectura del recibo en este worktree dio 1 por ruta ausente, y la lectura desde el principal dio 0. |
| `pjm brief`, `pjm search 'T34 T19 fecha D31 implicacion'`, `pjm search 'fecha de referencia'`, `pjm precheck` de los cuatro archivos de producción | 0 desde el principal. Búsquedas sin coincidencias. [Salidas](salidas/) |
| `pnpm install --offline --frozen-lockfile --store-dir "$PWD/.pnpm-store"`, `cp -cR` de las dependencias del principal | 1 en la instalación offline, `ERR_PNPM_NO_OFFLINE_TARBALL` para `isarray@2.0.5`. Copia local 0. [Instalación](salidas/install-local.txt) |
| `pnpm test tests/pipeline/run.test.ts tests/pipeline/implicacion.test.ts tests/eval/bateria.test.ts` antes de editar producción | Vitest imprimió `2 failed \| 1 passed`, `10 failed \| 79 passed (89)` y `ELIFECYCLE Test failed`. El proceso exterior salió a 130 por SIGINT durante el intento de detener las descargas automáticas. [Rojo](salidas/rojo.txt) |
| `pnpm test tests/pipeline tests/server tests/ui tests/eval` | 0 en ambas ejecuciones, antes y después del ajuste de lint. `Test Files 20 passed (20)`, `Tests 377 passed \| 1 skipped (378)`. [Salida final](salidas/area.txt) |
| `GIT_DIR=/nonexistent pnpm test tests/pipeline tests/server tests/ui tests/eval` | 0. `Test Files 20 passed (20)`, `Tests 377 passed \| 1 skipped (378)`. [Salida](salidas/area-sin-git.txt) |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` y `pnpm typecheck` dentro de `pnpm verificar` | 0. `$ tsc --noEmit --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` en la ejecución individual y `$ tsc --noEmit` en la copia. [Salida individual](salidas/typecheck.txt) |
| `pnpm lint` | Primer intento 1 por complejidad 11 en dos funciones. Tras el ajuste, 0. `$ eslint --max-warnings 0`. [Salida final](salidas/lint.txt) |
| `shasum -a 256 eval/cases/v1.1.jsonl` | 0. `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`, coincide con el prerregistro. |
| `node --import tsx --input-type=module` con el control temporal sobre el sello | 0. `100/100 ordinarios y 5/5 canarios`. [Salida](salidas/aceptacion-fecha.txt) |
| `initdb` con datos efímeros y segundo intento con `mmap`, `pg_ctl start`, `docker-compose … ps db` | 1 en ambos `initdb` por `shmget: Operation not permitted`. `pg_ctl` dio 1 porque el directorio de datos no se creó. Compose dio 0, con Postgres 17 existente y sano. |
| `git archive HEAD` con los siete archivos de este encargo superpuestos en `tmp_codex/salidas/verificar-arbol` y cotejo de bytes con Node | 0, para que los artefactos generados por `pnpm verificar` queden en temporales. El cotejo confirmó 7/7 archivos idénticos al worktree. |
| `pnpm verificar` en la copia con dependencias enlazadas | 1 antes de encolar, `workspace hoist directory is not a real directory`. Se repitió con un directorio de dependencias real. [Salida](salidas/verificar-deps-enlace.txt) |
| `pnpm verificar` en la copia con dependencias locales | 124 tras el límite de 280 s, incluida la espera de la cola. `Test Files 38 passed (38)`, `Tests 674 passed (674)`, ramas 98,12 %, líneas 99,83 %, `Found 0 clones`. Stryker `61/3503 tested` al cortar. [Salida](salidas/verificar.txt) |
| `node herramientas/pesado.mjs ejecutar -- … stryker run --mutate 'src/pipeline/plan.ts:51-75,src/pipeline/run.ts:65-68,src/pipeline/run.ts:191-195,src/pipeline/run.ts:236-240,src/pipeline/implicacion.ts:54-62'` | 0. En 3 min y 1 s, 86,81 % de mutación focal, 79 eliminados, 12 supervivientes, 39 errores de compilación de mutantes y 0 por tiempo. [Salida](salidas/mutacion-focal.txt) |
| `node herramientas/saber.mjs lint` | 0. `ok: 15 páginas`, avisos de topes 40/40 en CLAUDE.md y 30/30 en DECISIONES.md. [Salida](salidas/saber-lint.txt) |
| Copia del JSON de mutación focal y retirada de la copia temporal de verificación | 0. Se conservan el informe JSON y los logs en `tmp_codex/salidas/`. |
| `git diff --check` y `git status --short --untracked-files=all` | 0. Solo se modificaron los siete archivos de código y pruebas autorizados y los temporales del encargo. |

Siguiente paso: completar la mutación global en una ventana autorizada que permita ejecutar la puerta completa antes de integrar.
