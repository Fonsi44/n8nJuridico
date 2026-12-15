# F0-VIGILANCIAF · Sanear denegaciones concurrentes y privatizar el estado del intento
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAE.resultado.md y F0-VIGILANCIAE.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de VIGILANCIAE. Cierra #0230 P1 y #0231 P2 de F0-VIGILANCIAE.d32.md. Aplica la extensión F de regla-vigilancia.md y su oráculo. Lee el RESULTADO de E.

## Lo que hay que hacer

1. Marca en privado el intento que recibe un 403/429 propio o afronta una llamada rechazada porque su vigilancia ya está bloqueada. Incluye la segunda respuesta HTTP ya en vuelo. Al registrar un error de un intento afectado usa el motivo HTTP fijo aun si el conector relanza otro error sin `cause`. Conserva el diagnóstico de un error independiente cuyo intento no recibió ni encontró la denegación. El estado terminal y la atribución siguen correspondiendo al primer bloqueo, con id y tiempos solo del causante. Conserva el aislamiento entre vigilancias, ejecuciones, validación, réplicas e intentos de E.
2. Asocia internamente las excepciones transitorias y sus intentos con un `WeakMap` privado. La excepción entregada al conector no debe referenciar el estado mutable del intento, la medición ni los historiales por ninguna propiedad, incluidos símbolos y descriptores no enumerables. `esTransitorio` debe conservar su comportamiento para el intento dueño, sin exponer ese vínculo ni aceptar marcas ajenas. Mantén reinicios, historial, clasificación y reintentos.
3. En TDD usa la vigilancia real, un transporte sintético y dos casos en vuelo coordinados por barreras. Solo A inicia el bloqueo. En B fuerza una llamada al fetch tras el corte y, por separado, la segunda respuesta 403/429 de una llamada ya en vuelo. Cruza ambos escenarios con 403/429 y con error envuelto con y sin `cause`. Afirma que el motivo fijo llega al error afectado, que ningún centinela de B queda en `erroresPipeline`, JSON, corte o mensaje, y que solo A recibe atribución. Verifica que la llamada posterior no llega al transporte, que la que estaba en vuelo sí cuenta y que el bloqueo inicial se conserva, incluso en un control con un segundo estado distinto del primero. Sustituye la llamada de B por un error independiente como control de diagnóstico. Conserva la validación común en etapa completa y los controles de réplica en respuesta habitual y búsqueda.
4. Captura en el conector la excepción de un 503 propio emitida por la vigilancia real. Inspecciona la excepción con JSON, `Reflect.ownKeys` y los descriptores, y comprueba que no hay referencia mutable al intento. Intenta la alteración de transitorio e historial del contraejemplo, prueba que una propiedad `intento` añadida desde fuera no altera la clasificación y contrasta con una corrida sin ese intento de alteración. Afirma mismos reintentos, clasificación e historial. Conserva el transitorio ajeno y los controles con dobles de E.

## Comprobación previa

D32 identifica dos rojos al revisar E. Con 429 de A, la excepción envuelta de B que llama después del bloqueo acaba en `erroresPipeline` y JSON. Un 503 propio expone `error.intento` y permite alterar transitorio e historial. Reproduce ambos sobre las rutas reales antes de corregir. En mesa pasaron 27 ventanas, 280 intercalados, 48 combinaciones de identidad y corte y 12 escenarios de privacidad concurrente.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Conserva las pruebas de E. Usa el envoltorio con Postgres efímero. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Una orden cada vez, hasta cinco minutos. No cambies gestor, permisos ni variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa el focal acumulado y tramos completos desde el inicio. Parte de 1–314, 315–432, 433–570, 571–732 y 733–896 de E, ajustados a la fuente final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

Los dos rojos de E pasan a verde por las rutas reales. Los cortes afectados quedan saneados, solo el primer causante recibe atribución y el transitorio sigue siendo privado. Controles de E y mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo los dos archivos permitidos. Sin red, coste ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
