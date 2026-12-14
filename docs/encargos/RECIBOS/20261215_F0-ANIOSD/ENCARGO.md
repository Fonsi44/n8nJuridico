# F0-ANIOSD · Exigir indicio de cantidad y reconocer millares en la alternativa
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0172. Cierre acotado de la ampliación de tmp_codex/mesa/coordinador/regla-anios.md y regla-anios.cjs. Parte del diff acumulado de F0-ANIOSC en el índice del worktree. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F0-ANIOSC/RESULTADO.md para repetir la verificación por tramos.

## Lo que hay que hacer

1. En src/pipeline/plan.ts, al clasificar dos alternativas con unidad compartida, exige un indicio cuantitativo positivo. Reconoce los sustantivos de importe o magnitud que rigen «de» o «del» conforme a la regla (multa, recargo, SMI, alquiler, importe, salario, cuantía, precio, tipo) y los límites cuantitativos ya reconocidos. Con «de/del» sin ese indicio, conserva la ambigüedad. Aplica la regla por presencia del indicio cuantitativo, sin enumerar locuciones temporales. «SMI a partir de 2018 o 900 euros» bloquea la propuesta 2018-01-01. Conserva los contextos inequívocos del acumulado.
2. En la segunda cantidad del grupo, admite las cifras sin agrupar que ya reconoce C y la notación de millares con grupos completos de tres cifras, separados por punto, espacio normal, fino, inseparable o inseparable estrecho. Conserva la coma decimal y la unidad por período opcional. Consume la cantidad entera sin tomar una fecha completa ni su prefijo como importe. «multa de 2018 o 1.500 euros en 2015» conserva 2015-07-12 y rechaza 2018-01-01. Sin año independiente devuelve hoy. Limita la edición a estas dos familias. Mantén parsePlan, el reconocimiento de fechas completas, los artículos y el historial.
3. En tests/pipeline/plan.test.ts fija hoy = 2026-12-14 para las dos regresiones. Extiende las propiedades con contexto cuantitativo positivo, preposición sin ese indicio, notación agrupada y sin agrupar, decimal, unidad por período y fecha independiente. Cubre los cinco separadores, cantidades con dos o más grupos y controles negativos con fechas completas numéricas y artículos. Mantén los casos y propiedades de A a C. Comprueba el oráculo ampliado sin depender del reloj ni de un modelo.

## Comprobación previa

Coordinación confirmó ambas regresiones sobre C. El oráculo ampliado ejecutó 2408 comprobaciones con 272 discrepancias. Ejecuta las propiedades nuevas primero sobre el acumulado y registra el rojo.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Pruebas focales del clasificador puro. La verificación completa utiliza Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Empieza la mutación directamente por los seis tramos completos de C (1–50, 51, 52–58, 59–91, 92–101 y 102–115), ajustados a los límites de D. Reutiliza tmp_codex/focal.json y el cotejador del acumulado. Por tramo ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`, con los números de línea correspondientes. Coteja por multiplicidad contra la instrumentación completa, incluidos mutantes multilínea. Excluye ejecuciones parciales.

## Aceptación

El indicio cuantitativo permite consumir la alternativa con millares sin ocultar la fecha independiente. Ante contexto ambiguo se pide precisión. Pasan el oráculo ampliado, las propiedades y los controles anteriores. Mutación ≥ 85 % en plan.ts sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
