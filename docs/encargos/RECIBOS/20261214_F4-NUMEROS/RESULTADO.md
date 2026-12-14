## Skills usadas

- `superpowers:test-driven-development` para escribir el oráculo, comprobar el rojo y corregir el detector.
- `superpowers:verification-before-completion` para repetir las pruebas, verificar el alcance del diff y cotejar el impacto con `main`.

## Bloqueado

- La condición de que la fila 9 no cambie respecto a `main` es incompatible con su resultado esperado. En `main` (`b7dba62`) devuelve `null`. La rama devuelve `2015-06-30`, como exige el oráculo. Las filas 10–14 coinciden con `main`.

## Cambiado

- `src/pipeline/plan.ts` descarta artículos, sus enumeraciones e importes en la alternativa del año aislado.
- `tests/pipeline/plan.test.ts` cubre las 14 filas, dos antecedentes del usuario, límites de contexto y una propiedad de 1.000 ejecuciones con semilla `20261214`.
- `tests/pipeline/run.test.ts` comprueba que las dos consultas buscan y recuperan evidencia con la fecha de hoy. Para el artículo 1902 usa un bloque sintético numerado a partir de la fixture de `setup()`.

## Encontrado

- `pjm search '1902'` confirmó la incidencia #0152. `pjm precheck` señaló incidencias anteriores y cambios recientes en `plan.ts`.
- Impacto con hoy = `2026-12-14`, usando la pregunta y los turnos de usuario de los seis últimos mensajes, como en `runQuestion`.

| Batería | Casos que cambian | Ids |
| --- | ---: | --- |
| `v1.0.jsonl` | 0 de 105 | Ninguno |
| `v1.1.jsonl` | 0 de 105 | Ninguno |

## Órdenes ejecutadas

- `pnpm install --frozen-lockfile --offline --ignore-scripts` → 1, faltaba un paquete en el almacén local. `pnpm install --frozen-lockfile --ignore-scripts` → 0.
- Desde el repo principal, `pjm brief`, `pjm search '1902'` y `pjm precheck src/pipeline/plan.ts` → 0 cada una.
- `pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts` → 1 en rojo. Tras redirigir la cola a `tmp_codex/pesado` por el error de permisos de la cola predeterminada, fallaron las 19 pruebas de regresión esperadas y pasaron 166. La propiedad falló con `[1000,"artículo"]` y ambas consultas se abstuvieron antes de buscar.
- `node herramientas/verificar.mjs producto pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` → 0, 268 pruebas en 4 archivos con Postgres Docker temporal en `127.0.0.1:5433`.
- La misma orden con `env GIT_DIR=/nonexistent` antes de `pnpm test` → 0, 268 pruebas en 4 archivos.
- `pnpm typecheck` → 0. `pnpm lint` → 0. Se corrigió el exceso de complejidad detectado en la primera pasada de lint.
- `pnpm verificar --sin-mutantes` → 0, 2.010 pruebas pasaron y 3 se omitieron en 87 archivos. Pasaron los umbrales de cobertura y duplicación. El informe de cobertura queda en `tmp_codex/salidas/cobertura/`.
- `git show main:src/pipeline/plan.ts > tmp_codex/salidas/main/pipeline/plan.ts` y `pnpm exec tsx tmp_codex/salidas/impacto-fechas.ts` → 0 cada una. La salida queda en `tmp_codex/salidas/impacto-fechas.txt`.
- `git diff --check` → 0. `git status --short` → 0, solo aparecen los tres archivos autorizados.
- `node herramientas/verificar.mjs producto pnpm mutar tmp_codex/stryker-focal.json --mutate src/pipeline/plan.ts` → 0 en 4 min 1 s. Stryker midió 95,41 % con umbral del 85 % en el único archivo mutado. De 249 mutantes, 179 murieron, 29 agotaron el tiempo, 10 sobrevivieron y 31 dieron error de compilación. Se guardaron la salida y el JSON en `tmp_codex/salidas/`. La configuración temporal solo redirige el directorio de trabajo y el informe de Stryker. El primer intento devolvió 142 por el límite de 240 s. Se eliminó su base temporal y se repitió con límite de 285 s.

Siguiente paso: auditar e integrar el encargo con el resultado del oráculo en la fila 9.
