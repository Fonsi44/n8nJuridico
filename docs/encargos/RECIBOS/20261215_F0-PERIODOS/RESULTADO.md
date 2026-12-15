# F0-PERIODOS · #0228

## Skills usadas

- `superpowers:test-driven-development` para reproducir el fallo del validador con las pruebas nuevas antes de cambiar la expresión regular.
- `superpowers:verification-before-completion` para contrastar Vitest, los oráculos, la verificación de producto y el inventario de mutación.

## Bloqueado

- Ningún bloqueo pendiente.

## Cambiado

- `src/pipeline/plan.ts` rechaza el período tarifario si lo sigue otra barra, incluso si hay blancos intermedios. El resto de indicios cuantitativos sigue pasando por sus controles existentes.
- `tests/pipeline/plan.test.ts` reproduce las 1920 comprobaciones del oráculo y añade 8000 combinaciones de unidad, pareja ordenada de períodos y espacios alrededor de las barras, con ocho comprobaciones por combinación.

## Encontrado

- El rojo devolvió código 1 con 8 pruebas fallidas y 169 aprobadas. Por ejemplo, «3000 €/día /mes» devolvió hoy y la variante con fecha explícita devolvió esa fecha. Ambas debían pedir precisión.
- Para cada unidad y cada una de las 64 parejas ordenadas de períodos, 25 configuraciones cubren todas las parejas de posiciones de espacios. Los cinco valores son vacío, espacio normal, no separable, estrecho no separable y tabulación. Las pruebas contrastan un período válido, porcentajes, importes, decimales, alternativas y fechas explícitas en el mismo turno y en otro.
- La primera verificación completa señaló complejidad 11 en el traslado del oráculo. Se mantuvieron los mismos casos y se usó una tabla de turnos para quitar las ramas redundantes del test.
- `pjm search '#0228'` devolvió código 0 sin coincidencias. El hallazgo figura en `tmp_codex/mesa/hallazgos.md`.

- Los oráculos terminaron con 1920 comprobaciones de períodos y 2408 controles de años sin discrepancias. La focal normal, la focal con Postgres temporal y la ejecución en seco final de Stryker coincidieron en 177 pruebas. Esta última también confirmó los 346 mutantes.
- `pnpm verificar --sin-mutantes` pasó en 89 archivos, con 2320 pruebas aprobadas y 4 omitidas. El control de duplicados informó 2 coincidencias y devolvió 0. Ambas comprobaciones de `git diff --check` devolvieron 0. Solo hay cambios versionables en los dos archivos permitidos.
- El inventario íntegro coincide con los seis informes por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Son 346 mutantes, incluidos 17 multilínea. El denominador de 304 puntuables incluye 9 supervivientes y 1 error de ejecución. Quedan fuera 42 errores de compilación. Murieron **294 de 304 (96,71 %)**. Hubo 0 tiempos agotados de Stryker y 0 eliminaciones atribuibles solo a Vitest por tiempo agotado.
- El tramo 1–50 devolvió 1 por su umbral individual de 65,22 %. El informe quedó íntegro y el total supera el 85 % exigido. Los otros cinco tramos devolvieron 0.
- Context-mode devolvió `EPERM` al abrir un ticket del gestor en la verificación completa. El reintento usó la terminal ordinaria con la misma cola, gestor y variables, conforme al encargo.

| Tramo | Instrumentados | Muertos válidos | Puntuables |
| --- | ---: | ---: | ---: |
| 1–50 | 36 | 15 | 24 |
| 51–52 | 83 | 82 | 83 |
| 53–59 | 66 | 65 | 65 |
| 60–97 | 68 | 47 | 47 |
| 98–107 | 70 | 69 | 69 |
| 108–121 | 23 | 16 | 16 |

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Las órdenes de verificación, sus códigos y sus tiempos se registran en `tmp_codex/salidas/ordenes-periodos.txt`.

- Lectura de AGENTS.md, docs/README.md, antecedentes de mesa, guía de Vitest de Next, oráculos y ambas skills. Código 0.
- `timeout -k 2 20 pjm search '#0228'` desde el repo principal. Código 0.
- Copia local de las dependencias instaladas desde el repositorio principal con `timeout -k 8 100 cp -cRP`. Código 0. La comprobación de ausencia de `.env.local` y `web/.env.local` devolvió 0 antes de las pruebas.
- `node herramientas/pesado.mjs estado` para consultar la cola compartida durante la espera. Código 0.
- El primer inventario y el primer cotejo devolvieron 1 por detalles de los scripts auxiliares. Se corrigieron la importación de la utilidad de Stryker y el recuento compatible con el Python instalado. Los reintentos devolvieron 0.

```text
rojo rc=1 1s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run --config tmp_codex/vitest.focal.mts
verde rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run --config tmp_codex/vitest.focal.mts
regla-periodos rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-periodos.cjs
regla-anios rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
producto rc=0 15s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verificar rc=1 8s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
seco rc=0 16s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json
mutar-1-50 rc=1 29s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
inventario rc=1 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario-periodos.mjs
inventario-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario-periodos.mjs
mutar-51-52 rc=0 36s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-52 tmp_codex/focal.json
sintaxis-cotejo rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent python3 -c from pathlib import Path; p=Path("tmp_codex/cotejar-periodos.py"); compile(p.read_text(), str(p), "exec")
mutar-53-59 rc=0 32s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:53-59 tmp_codex/focal.json
mutar-60-97 rc=0 67s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:60-97 tmp_codex/focal.json
mutar-98-107 rc=0 263s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:98-107 tmp_codex/focal.json
mutar-108-121 rc=0 105s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:108-121 tmp_codex/focal.json
diff rc=0 0s git diff --check
diff-index rc=0 0s git diff --cached --check
verificar-final rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
cotejo rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-periodos.py
cotejo-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-periodos.py
verificar-terminal rc=0 71s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
producto-final rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
seco-final rc=0 11s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json
focal-final rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run --config tmp_codex/vitest.focal.mts
```

Siguiente paso: auditar e integrar F0-PERIODOS.
