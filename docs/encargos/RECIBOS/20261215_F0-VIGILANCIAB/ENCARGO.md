# F0-VIGILANCIAB · Cortar una vigilancia ya bloqueada antes de validar
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0192 sobre el índice acumulado de F0-VIGILANCIA. Hallazgo P3 confirmado en /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fase0/F0-VIGILANCIA.d32.md. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261215_F0-VIGILANCIA/RESULTADO.md para repetir el cotejo.

## Lo que hay que hacer

1. Si la vigilancia del BOE ya está bloqueada al entrar, devuelve el corte HTTP de réplica antes de validar ningún caso, tanto en la ruta habitual como en busqueda. No atribuyas el corte previo al primer caso ni a un id de una ejecución anterior. Evita llamadas al conector, trabajos del pipeline y reintentos. Conserva el motivo HTTP y código 2 en el informe y el corte del lote antes de otras réplicas.
2. Mantén la atribución y el diagnóstico cuando la vigilancia se bloquea por primera vez mientras se valida un caso. Conserva también la atribución concurrente al caso que originó el primer corte, la parada de trabajos nuevos ante un bloqueo externo en vuelo y el comportamiento sin bloqueo. Reutiliza el mismo criterio de corte previo en las dos etapas.
3. En ejecutarEvaluacion o ejecutarReplicas, reproduce el hallazgo en la ruta habitual con vigilarBoe y transporte sintético. Reutiliza el control previo de busqueda y cruza ambas etapas con 403 y 429 y concurrencia 1 y 3. Comprueba con un conector observado que no se intenta validar siquiera el primer caso, que no se llama al pipeline ni se repite HTTP o espera, y que el informe persistido tiene corte sin caseId y código 2, sin segunda réplica. Conserva un control donde el bloqueo se origina al validar, con caseId correcto y una petición efectiva, y los controles concurrentes del acumulado. Conserva las pruebas Postgres con su guarda y ejecútalas por el envoltorio.

## Comprobación previa

D32 reprodujo que un 429 precargado en la ruta habitual se atribuye al primer caso, porque la validación empieza antes de reconocer el bloqueo ya existente. Obtén rojo con la aserción de cero intentos de validar y ausencia de caseId. Usa datos inventados, sin red, llamadas al modelo, gasto ni medición.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Postgres efímero a través del envoltorio.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```
Desde el inicio repite los cinco tramos del recibo, ajustados a los límites de la fuente final, con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Usa la configuración del acumulado y el inventario íntegro del instrumentador con el mismo mutador e ignoradores. Coteja fuente y multiconjunto de ruta, posiciones inicial y final, operador y reemplazo. Incluye los mutantes multilínea y excluye informes incompletos.

## Aceptación

Rojo inicial y verde posterior. Ambas etapas invalidan un bloqueo previo antes de validar y sin adjudicarlo a un caso. Quedan verdes la atribución cuando el BOE se bloquea durante la validación, los controles de concurrencia y las pruebas previas. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
