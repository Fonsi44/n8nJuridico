# F0-CUERPOE · Retener la reserva desde que el SDK recibe la respuesta
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-CUERPOD.resultado.md y F0-CUERPOD.d32.md, además de las reglas y oráculos de la tarjeta.

Cierra #0217 y #0188 y conserva el saneamiento de #0193 sobre el índice acumulado de F0-CUERPOD. Aplica la última regla de regla-cuerpo.md, «Regla vigente tras el dictamen 033816». Este borrador sustituye el anterior de CUERPOE. Lee el dictamen agrupado 20261215-033816-bloque-referencias-cargos.md y el RESULTADO de D.

## Lo que hay que hacer

1. Elimina íntegramente el observador de json, su instrumentación de descriptores y la clasificación que dependía de observar el cuerpo. Usa en normal y beta la misma APIPromise del SDK. Registra la frontera por intento cuando resuelve asResponse y espera la promesa original. Conserva receptor, metadatos, número de accesos y comportamiento del SDK. No leas ok ni status de Response ni escribas en ella. Conserva el uso de asResponse que desactiva el reenvío del SDK al fallar la lectura y exige una reserva por cada intento facturable.
2. Una vez resuelto asResponse, cualquier fallo anterior a liquidar conserva la reserva para conciliación. Sustituye expresamente las expectativas de liberar ante fallo de request-id, de iteraciones beta y ante los demás fallos internos posteriores a un 2xx. Mantén su tratamiento interno sin atribuirlos a JSON, incluso si se manifiestan como SyntaxError o como APIError ajeno a la familia de conexión. Tras la frontera, solo APIConnectionError sigue la política de reintento, siempre con nueva reserva antes de otra llamada y sin liberar las anteriores. Conserva la política HTTP explícita antes de resolver asResponse, incluidos los reintentos vigentes y los controles de liberación. Mantén el saneamiento de #0193, incluidos timeout, clase fija y ausencia de mensaje, nombre privado, cuerpo y cabeceras en el diagnóstico. Un éxito válido liquida una vez. Conserva la gestión de errores de contabilidad y las salidas posteriores a la liquidación.
3. En TDD, reproduce desde D los fallos después del 2xx. Cubre normal y beta con SDK real y transporte sintético para cuerpo inválido, nulo, fallo en request-id tras JSON válido, un APIError con código reintentable lanzado después de la frontera y corte de lectura convertido por el SDK en conexión. En beta fuerza un fallo al leer o procesar iteraciones antes de liquidar. Demuestra rechazo interno diferenciado y ninguna liberación, asiento ni reintento fuera de la familia de conexión. Conserva el contraste con rechazo HTTP explícito anterior, éxito posterior a conexión, agotamiento, falta de saldo y la equivalencia del transporte en los tres oráculos. Comprueba los contraejemplos de D sobre setter, ok, status, escrituras del transporte y descriptores no modificados.
4. Con Postgres efímero y guarda DATABASE_URL y N8N_VERIFICAR = 1, amplía «cuerpo ilegible con reserva en Postgres». Acredita los estados precisos de reserva, libro y saldo tras request-id, iteraciones y APIError posterior. Comprueba ausencia de reintento en esos casos, una reserva exacta por intento en conexión, éxito liquidado una vez, denegación sin llamada tras agotar el saldo y conciliación con acreditación externa simulada. Conserva la guarda y las garantías acumuladas de contabilidad. Sin API, gasto ni datos reales.

## Comprobación previa

El dictamen 033816 identifica en el diff de D tres expectativas de liberar tras recibir respuesta y confirma en el SDK instalado la frontera de asResponse y la desactivación del reenvío al leer. D32 reprodujo las divergencias de descriptor en normal y beta. Los tres oráculos sin red pasaron en mesa con 48, 48 y 12 combinaciones. Usa las nuevas regresiones por la interfaz real para comprobar la frontera en D y en E.

## Archivos que puedes tocar

- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Reutiliza el focal de D con anthropic-cuerpo.test.ts, provider.test.ts y reserva.test.ts. Usa el gestor de turnos normal, sin definir N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Desde el inicio ejecuta todos los tramos con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Usa los tramos de D como referencia y redelimítalos tras quitar el observador. Coteja los informes completos con el inventario de Instrumenter.instrument() de la fuente íntegra con los mismos ajustes. Compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea.

## Aceptación

Las regresiones pasan de rojo a verde, pasan los tres oráculos y se demuestra la guarda Pg. Tras recibir respuesta, ningún fallo previo a liquidar libera saldo. Conexión reintenta con reserva propia y el resto conserva su tratamiento y privacidad. Mutación ≥ 85 % de muertos sobre puntuables. Los tiempos agotados no acreditan muertes. Registra en RESULTADO códigos, tiempos, recuentos y skills usadas.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
