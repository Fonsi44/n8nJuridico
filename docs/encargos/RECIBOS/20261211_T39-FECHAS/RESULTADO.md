# T39-FECHAS · Reapertura

## Skills usadas

- `superpowers:using-superpowers`, `brainstorming` y `systematic-debugging` para encuadrar la corrección y contrastar las sondas con el validador y D30. La reapertura ya fijaba el diseño.
- `superpowers:test-driven-development` para fijar las expectativas y ejecutar el rojo antes de editar el código de producto.
- `superpowers:verification-before-completion` para ejecutar los controles sobre el árbol final y revisar sus códigos de salida.
- `cierre-de-sesion` para comprobar el estado, el lint documental y elaborar este recibo.

## Bloqueado

`pnpm verificar` quedó pendiente en la mutación global. Pasaron typecheck, lint, cobertura y duplicados. El límite de 285 s devolvió rc 124 con 1470 de 3976 mutantes procesados en la última línea de progreso.

## Cambiado

- `src/pipeline/plan.ts` deduplica las fechas normalizadas de la pregunta y los turnos del usuario, y devuelve `null` si hay varias.
- `tests/pipeline/run.test.ts` cubre A02 y las sondas de la reapertura con reloj real y reloj D30, incluido el rechazo antes de consultar el BOE.
- `tests/eval/bateria.test.ts` exige la fecha sellada con D30 caso por caso, con las dos excepciones detectadas, y comprueba su rechazo también con reloj real.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia local.

## Encontrado

- El reloj solo interviene cuando el detector T34 devuelve cero fechas. Con una fecha distinta se conserva la coincidencia del plan según la precisión detectada. La misma fecha repetida cuenta una vez.
- Se mantuvo la ventana existente de seis turnos que recibe el planificador. La ruta de abstención se ejecuta antes de recuperar evidencia.
- El censo extrae la función `fechasExplicitas` directamente de `plan.ts` y la aplica a la pregunta y el historial de usuario de las 105 filas selladas. Con reloj D30, el filtro acepta 103 casos (98 ordinarios y 5 canarios) con su fecha de referencia y pide precisar en estos dos casos ordinarios:
  - `temp-lsc-capital-original` contiene `2012-02` y `2010`.
  - `temp-lsc-formulacion-anterior` contiene `2016` y `2017-03-02`.
- El tercer caso con dos años visibles, `der-ley30-objeto`, contiene `2024` y `Ley 30/1992`. T34 solo detecta `2024`, por lo que este caso conserva su fecha.
- El rojo inicial de A02 estaba en `salidas/rojo-focal-offline.txt` al recibir la reapertura. En el rojo nuevo, la versión parcial devolvía una respuesta o llegaba al auditor tras abrir una búsqueda. Las dos excepciones de la batería seguían pasando con reloj real.
- El SHA-256 de `eval/cases/v1.1.jsonl` es `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`.
- Las tres rutas de código y pruebas ya tenían cambios preparados en el índice al empezar. Las ediciones de la reapertura quedan en el árbol de trabajo y se verificaron contra el contenido efectivo.
- En la primera orden de pruebas, pnpm inició automáticamente descargas del registro para completar dependencias. Fue una infracción de la restricción de red. Las órdenes posteriores de pnpm se ejecutaron con `npm_config_offline=true` y `npm_config_verify_deps_before_run=false`. Se usaron fixtures y dobles locales durante las pruebas.

## Órdenes ejecutadas

Las salidas de prueba están en `tmp_codex/salidas/`. Se fijó `TMPDIR` en `tmp_codex/` y la cola de las verificaciones en `tmp_codex/salidas/cola`.

| Orden o comprobación | rc | Salida resumida |
|---|---:|---|
| `pjm brief`, `pjm search 'validarFechaDelPlan'` y `pjm precheck src/pipeline/plan.ts` desde el repo principal | 0 cada una | Sin coincidencias para el símbolo y sin avisos en el precheck. |
| Censo de v1.1 con Node y el detector T34 extraído de `plan.ts` | 0 | `Total: 105`. Dos filas con varias fechas. Véase `t39-censo.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline/run.test.ts tests/eval/bateria.test.ts`, rojo inicial de la reapertura | 1 | `Tests 5 failed | 88 passed (93)`. Véase `t39-rojo.txt`. |
| Misma orden focal, repetida sin conexión y con la sonda de reloj D30 antes de editar producto | 1 | `Tests 6 failed | 88 passed (94)`. Véase `t39-rojo-offline.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline tests/eval` | 0 | `Test Files 15 passed (15)`. `Tests 368 passed | 1 skipped (369)`. Véase `t39-verde.txt`. |
| `pnpm typecheck` | 0 | `$ tsc --noEmit`. Véase `t39-typecheck.txt`. |
| `pnpm lint` | 0 | `$ eslint --max-warnings 0`. Véase `t39-lint.txt`. |
| `timeout -k 5s 285s pnpm verificar` | 124 | `Test Files 39 passed (39)`, `Tests 780 passed (780)`, cobertura de líneas 99,84 % y `Found 0 clones`. Stryker quedó en `1470/3976 tested (112 survived, 3 timed out)`. Véase `t39-verificar.txt`. |
| Vitest en copia local sin `.git`, con `GIT_CEILING_DIRECTORIES` | 0 | `Test Files 15 passed (15)`. `Tests 368 passed | 1 skipped (369)`. Véase `t39-sin-git.txt`. |
| Stryker focal sobre `src/pipeline/plan.ts:69-75`, con límite de 110 s | 0 | Puntuación 100,00 %, 4 mutantes eliminados por pruebas, 5 descartados con error y 0 supervivientes. Véase `t39-mutacion-focal.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de topes 40/40 en CLAUDE.md y 30/30 en docs/DECISIONES.md. |
| `shasum -a 256 eval/cases/v1.1.jsonl` | 0 | SHA-256 indicado arriba. |
| `git diff --check HEAD` | 0 | Sin errores de espacios. |

Siguiente paso: El coordinador puede auditar el diff de trabajo y completar la mutación global en una tanda con margen suficiente.
