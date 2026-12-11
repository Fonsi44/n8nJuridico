# T12-JUEZB · Cobertura del evaluador

## Skills usadas

- `superpowers:using-superpowers` para identificar las reglas y skills del encargo.
- `superpowers:test-driven-development` para comprobar el rojo del umbral de ramas con las pruebas anteriores y el verde con los casos añadidos. El código evaluado era preexistente.
- `superpowers:verification-before-completion` para comprobar pruebas, cobertura focal, comprobaciones estáticas y el resultado de la puerta común.
- `cierre-de-sesion` para comprobar la documentación y dejar este recibo según el encargo de Codex.

## Bloqueado

`pnpm verificar` salió a 1 al intentar crear el ticket de la cola común en `/Users/fonsi/.cache/n8njuridico/pesado/`. El sistema devolvió `EPERM: operation not permitted, open` antes de iniciar la verificación. El resultado se repitió en el propio worktree con la cola común. Stryker quedó sin ejecutar, por lo que faltan la puntuación de `eval/`, la puntuación global y la lista de `[Survived]`. El recibo de T12 correspondía a una configuración que mutaba solo `src/`.

## Cambiado

- `tests/eval/run.test.ts` cubre entradas ausentes o inválidas, sellado, casos sin evidencia vigente, motivos de rechazo, etiqueta de modelo predeterminada y escritura y limpieza del informe.
- `tests/eval/fixtures.test.ts` cubre el índice derivado de bloques sueltos, resultados vacíos por consulta vacía o cupo cero, búsqueda positiva normalizada, metadatos inválidos y archivos ausentes.
- `tmp_codex/RESULTADO.md` registra el alcance, la evidencia y el bloqueo de la puerta.

## Encontrado

| Archivo | Ramas con las pruebas anteriores | Ramas con las pruebas añadidas |
| --- | ---: | ---: |
| `eval/run.ts` | 75,00 % (27/36) | 97,22 % (35/36) |
| `eval/fixtures.ts` | 86,36 % (19/22) | 100 % (22/22) |

- La medición focal final usó las cuatro suites de `tests/eval/` y superó el umbral del 90 % en ambos archivos. Las 39 pruebas pasaron.
- En `eval/run.ts:80`, `validateCase` siempre devuelve un `motivo` de tipo cadena cuando `valid` es falso. El texto alternativo `El caso no supera los controles` es inalcanzable con el juez actual. Un cambio limitado a ese texto sería equivalente con los retornos actuales.
- En `eval/run.ts:51`, `candidatos` es un array denso de bloques. Su primer elemento solo puede ser `undefined` cuando el array está vacío, caso que ya rechaza `candidatos.length !== 1`. Eliminar únicamente la comprobación `block === undefined` preservaría ese comportamiento observable. Estas dos observaciones son de inspección estática, a la espera de la lista real de Stryker.
- Para reproducir un fallo de escritura con un sistema de archivos real, la prueba crea un directorio con el nombre final del informe y comprueba que, tras fallar `rename`, solo queda ese directorio en el destino.
- El recibo anterior se leyó desde el repositorio principal porque la ruta citada faltaba en este worktree. `pjm search 'T12-JUEZ'` devolvió `No matches.`.

## Órdenes ejecutadas

| Orden | Código y resultado |
| --- | --- |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0. Almacén y lockfile al día. `salidas/install.txt`. |
| `pjm brief` y `pjm search 'T12-JUEZ'` desde el repo principal | 0 cada una. `salidas/pjm-brief.txt` y `salidas/pjm-search.txt`. |
| `pnpm test tests/eval/run.test.ts -t <cinco pruebas preexistentes> --coverage.enabled --coverage.include=eval/run.ts --coverage.include=eval/fixtures.ts --coverage.reportsDirectory=tmp_codex/salidas/juezb-cobertura-base --coverage.reporter=text` | 1 esperado por los dos umbrales de ramas. El log conserva el filtro literal. `salidas/juezb-cobertura-base.txt`. |
| `pnpm test tests/eval --coverage.enabled --coverage.include=eval/run.ts --coverage.include=eval/fixtures.ts --coverage.reportsDirectory=tmp_codex/salidas/juezb-cobertura --coverage.reporter=json-summary --coverage.reporter=text` | 0. 39 pruebas, 57/58 ramas. `salidas/juezb-cobertura.txt` y `salidas/juezb-cobertura/coverage-summary.json`. |
| `pnpm test tests/eval` | 0. 39 pruebas en cuatro suites. `salidas/juezb-tests.txt`. |
| `pnpm typecheck --incremental false` y `pnpm lint` | 0 cada una. `salidas/juezb-typecheck.txt` y `salidas/juezb-lint.txt`. |
| `pnpm verificar` en la cola común | 1 en los tres intentos. El fallo inicial está en `salidas/juezb-rojo.txt` y el final en `salidas/juezb-verificar.txt`. |
| `node herramientas/saber.mjs lint` | 0. Once páginas válidas y aviso de tamaño de `DECISIONES.md`. `salidas/juezb-saber.txt`. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 cada una. Los únicos cambios visibles para Git son las dos pruebas en `tests/eval/`. |

Siguiente paso: ejecutar `pnpm verificar` desde una sesión con permiso de escritura en la cola común y auditar los supervivientes de `eval/`.
