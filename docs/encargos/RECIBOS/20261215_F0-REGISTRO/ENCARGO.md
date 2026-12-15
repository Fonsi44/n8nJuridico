# F0-REGISTRO · Mantener el error fijo si falla su registro
Complejidad: baja
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0189 (P3). Rama nueva desde main por coordinación. F0-ERRORES fija «Error interno del pipeline» y limita el evento de diagnóstico. Lee src/server/chat.ts como antecedente de aislamiento de la escritura.

## Lo que hay que hacer

1. En abstainOnError, aísla solo el intento de registrar un fallo inesperado. Intenta emitir el evento estructurado existente una vez. Aunque falle el registro, conserva el Error nuevo con el texto fijo, sin causa ni datos de ninguno de los dos fallos. Mantén las abstenciones tipadas, los errores de orden de artículos y el registro en la ruta normal. El registrador compartido queda fuera del encargo.
2. En ambas entradas públicas, runQuestion y createRunQuestion, cruza fallos inesperados de progreso y del modelo con escritura normal o stderr.write que lanza. Reproduce primero el fallo de planning con stderr defectuoso. Cada caso debe comprobar el Error fijo, ausencia de causa y de mensajes, pregunta y datos de ambos fallos en salida y pila, un único intento de escritura con campos permitidos, y que la ruta de progreso se detiene antes del modelo. Conserva un control tipado que atraviese la misma entrada sin convertirse en error interno. Restaura el espía siempre. Usa proveedor inventado y datos sintéticos.

## Comprobación previa

La incidencia #0189 se reproduce con runQuestion, emit que lanza durante planning y stderr.write que lanza al registrar. Sale el mensaje de stderr y puede acabar como motivo en el informe. Obtén rojo con la aserción del Error fijo antes de editar el producto.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `tests/pipeline/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. El envoltorio de producto usa Postgres efímero en las verificaciones que lo requieren.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
git diff --check
git diff --cached --check
```

## Aceptación

Rojo inicial y verde posterior en ambas entradas, con el mismo error fijo si falla el registro. Conserva el diagnóstico permitido y los controles previos. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
