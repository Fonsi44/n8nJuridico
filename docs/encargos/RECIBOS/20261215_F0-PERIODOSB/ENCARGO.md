# F0-PERIODOSB · Separar la fecha independiente del segundo período tarifario

Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-PERIODOS.resultado.md y F0-PERIODOS.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de PERIODOS. Cierra **#0252 P3** de projectmem y conserva #0228. Lee `F0-PERIODOS.d32.md` y el RESULTADO de A. La repetición de coordinación dio 177 focales, 2323 generales con una omitida y mutación estricta 294/304.

## Lo que hay que hacer

1. Un segundo período tarifario reconocido invalida la tarifa con cualquier espaciado antes o después de ambas barras. Cuando la barra separa una fecha independiente reconocida por la gramática temporal existente tras una tarifa válida, conserva esa fecha. `3000 €/mes / Fecha 12/07/2015` con propuesta `2015-07-12` devuelve `2015-07-12`. Conserva el comportamiento anterior a PERIODOS para otros sufijos fuera de esa familia, incluidos el vacío y los prefijos de período que no son una unidad válida. Conserva el tratamiento de porcentajes de LOCUCIONESB. Mantén fechas y artículos, cantidades y alternativas inequívocas, y el vocabulario actual. `parsePlan` queda fuera del alcance.
2. En TDD traslada las 640 comprobaciones de `regla-separador.cjs` al validador real y amplía las propiedades por ejes. Cruza todas las unidades del oráculo, períodos reconocidos en singular y plural y las cuatro formas de fecha del oráculo. Varía de forma independiente los cuatro espacios adyacentes a barras, con espacio común, tabulación, no separable y estrecho no separable, y sin espacio donde aún haya una fecha independiente. Contrasta cada familia con el segundo período y con una fecha explícita en otro turno. Fija controles en 81b3a3a para sufijos fuera de la familia, como `mensual`, `meses_extra` y un sufijo vacío, pegados y espaciados. Conserva el comportamiento de cantidades y alternativas por indicio propio, los casos de LOCUCIONESB y las propiedades de `regla-periodos.cjs` y `regla-anios.cjs`.

## Comprobación previa

Ejecuté `regla-separador.cjs` con tsx sobre main y el worktree de A. Main dio 640 verdes. A dio 512 rojos de 640, incluido `3000 €/día / Fecha 12/07/2015`, que devuelve `null`. En main comprobé además el contraste de `/mensual`, `/meses_extra` y la barra sin sufijo frente a sus variantes espaciadas. Reproduce el rojo focal antes de corregir.

## Archivos que puedes tocar

- src/pipeline/plan.ts
- tests/pipeline/plan.test.ts

## Tests

Conserva las pruebas acumuladas y el focal final. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-separador.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-periodos.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Mantén `tmp_codex/vitest.focal.mts`, `vmThreads` y `related: false`, sin fijar `testFiles` de Stryker. Coteja el recuento en seco con la focal normal y las pruebas nuevas con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json`. Escribe RESULTADO parcial antes de los tramos y actualízalo al terminar cada uno.

Usa los seis tramos completos del focal acumulado, ajustados sin huecos a la fuente final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

#0252 pasa de rojo a verde y #0228 conserva la ambigüedad tarifaria. Los tres oráculos pasan y el seco coincide con el focal real. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Cambios en los dos archivos permitidos. Cero red, coste y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
