# F0-CUERPOK · Contar éxitos y cargos del asesor por posiciones propias

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulada P2 #0271 tras NO de J. Coordinación aporta sobre ccac2620 el parche docs/encargos/RECIBOS/20261216_F0-CUERPOJ/codex.diff, SHA-256 f21fa2b896b1296b025df55fa7a9a53c0e2e5301238bad03cae69bfcd201c93f, y los dos oráculos de I. Conserva el acumulado. Los dos P2 de D32 requieren cliente inyectado con arrays personalizados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En src/llm/anthropic.ts:262-294 de J, advisorSuccesses y advisorCharges deben usar las posiciones propias de content e iterations. Verifica Array.isArray, toma la longitud inicial y recorre índices desde cero hasta longitud menos uno con Object.hasOwn antes de leer cada posición una vez. Un hueco, índice heredado o lectura fallida invalida el desglose. Nunca invoques el iterador ni métodos del array recibido para contar o cobrar. No reutilices una fila para dos éxitos ni deduzcas duplicidad por igualdad de importes.
2. Mantén los discriminantes de node_modules/@anthropic-ai/sdk/resources/beta/messages/messages.d.ts:167-230,286-304,4239. Cuenta advisor_result y advisor_redacted_result en advisor_tool_result, sin leer texto ni cifrado. advisor_tool_result_error no acredita éxito. Liquida cada advisor_message válido una vez. message, compaction y fallback_message no respaldan éxitos. Conserva errores por tipos desconocidos, modelo o contadores inválidos, null o ausencia sin éxitos y la comprobación de filas suficientes. Mantén lectura única de discriminantes y uso durante la liquidación.
3. En fallo de desglose conserva gasto/Error, reserva retenida, cero settle y release y segundo intento RegistroGastoBloqueado sin reservar o enviar. Preserva validación del cargo base antes del getter iterations. Con base válida y getter que lanza conserva el mismo error tras recepción y reserva sin bloqueo. Mantén diagnósticos acotados, saldos y controles de J. No cambies la extracción de texto ni el transporte.

## Comprobación previa

Repetí node --require tsx/cjs con sondaj.cjs de coordinación en J. El script imprime resultados, rc 0 incluso en rojo. Reproduce en la suite permitida mediante cliente inyectado, dos complete beta con reserva disponible, base y fila de asesor de 10 tokens de entrada y 1 de salida, precios input 1 y output 5, sin cachés. Importes en µ€.

- Dos éxitos en content y una fila en iterations con Symbol.iterator que produce dos veces this[0]. Dos envíos y dos liquidaciones [15,15,15].
- Un éxito en content[0] con Symbol.iterator vacío e iterations null. Dos envíos y dos liquidaciones [15].
- Sin iteradores especiales, un éxito y una fila dieron dos envíos y dos [15,15]. Sin fila hubo un envío y bloqueo sin liquidación. Cero release en los cuatro casos. Ambos rojos deben terminar como el último control.

## Archivos que puedes tocar

- src/llm/anthropic.ts
- tests/llm/anthropic-cuerpo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/llm/anthropic-cuerpo.test.ts:583-630 de J. Con directo, libro y comprobarBloqueo prueba ambas sondas y controles, también éxito opaco. Añade hueco con índice heredado en cada array. En positivo usa dos posiciones propias de igual consumo y dos éxitos. Instala en ambos arrays un getter de Symbol.iterator que lanza y verifica cero accesos, un cargo base y dos de asesor. Cuenta lecturas de filas y discriminantes de consumo. Contrasta los dos rojos con saldo real en Postgres temporal usando el montaje de J, con saldo suficiente para distinguir bloqueo de agotamiento.

Conserva las pruebas acumuladas, incluyendo las dos expectativas de G en `provider.test.ts`. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de empezar los tramos escribe `tmp_codex/RESULTADO.md` parcial con cambios, rojo y verde, órdenes y estados ya observados. Actualízalo al terminar cada tramo, incluyendo bloqueos y pendientes. Usa focal acumulado y tramos completos desde el inicio. Ajusta 1–102, 103–217 y 218–345 de J a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

Ambos rojos corregidos y controles intactos. Focal y verificación verdes, mutación neta ≥ 85 % por fuente. Registra huellas, órdenes, rc, tiempos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
