# F0-VIGILANCIAE · Aislar vigilancias y acotar el motivo del corte BOE
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAD.resultado.md y F0-VIGILANCIAD.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-VIGILANCIAD. Cierra #0224 y #0225 de F0-VIGILANCIAD.d32.md. Aplica la ampliación de regla-vigilancia.md y su oráculo. Lee el RESULTADO de D.

## Lo que hay que hacer

1. Vincula cada intento a su vigilancia, ejecución y etapa. Una llamada a B dentro de A queda en el origen de B. No puede leer ni modificar el estado transitorio o el id del caso de A. El estado terminal de B solo corta B. Aplica esa comprobación a lecturas, escrituras y reinicios del intento, durante validación y réplica. Conserva el aislamiento de D con una sola vigilancia compartida y los dobles que solo exponen el array.
2. Cuando un 403 o 429 corta la validación común o una réplica, genera el motivo fijo `BOE respondió HTTP 403` o `BOE respondió HTTP 429` a partir del estado terminal de esa vigilancia. Conserva el id y los tiempos únicamente si pertenecen al intento causante. Incluso si el conector relanza una excepción con causa, no tomes su mensaje para el corte, el informe ni el mensaje final. Conserva la política de diagnósticos ajenos a este corte.
3. En TDD usa dos instancias reales de `vigilarBoe` con transportes sintéticos. Llama a B dentro de A con éxito, error de transporte, 503, 403 y 429 en validación y réplica. Si el caso de A captura el 503 de B y devuelve `llm_no_disponible`, conserva esa causa y verifica cero reintentos de fuente en A. Comprueba historial y contadores de las dos vigilancias, sin transmisión de id ni de corte entre ellas. Haz el contraste con estados propios de A, incluido 503 con reintento. Conserva las llamadas anteriores y el orden y multiplicidad de consultas propias.
4. Prueba que el conector envuelve un 403 y un 429 propios con texto y causa sintéticos en la validación común de etapa completa y en réplicas tanto de respuesta habitual como de búsqueda, que sigue omitiendo la validación común. Afirma código de corte, motivo HTTP fijo, atribución local y ausencia de centinelas en el objeto del informe, JSON y mensaje. Mantén controles de corte externo, bloqueo previo, validación común, réplicas, concurrencia con mismo id y reloj, e informes aptos sin bloqueo. Usa barreras en los intercalados, sin temporización para sincronizar.

## Comprobación previa

D32 identifica dos rojos en D. El 503 de B contamina el intento de A, que cambia `llm_no_disponible` y reintenta. El 403 de B adquiere el id de A. El 429 propio con excepción envuelta publica el texto de esa excepción en corte y mensaje. Reproduce los casos con la implementación real antes del cambio. En mesa, el oráculo ampliado pasó 27 ventanas, 280 intercalados y 48 combinaciones de identidad y corte.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Conserva las pruebas de D. Una orden cada vez, hasta cinco minutos. Usa Postgres efímero mediante el envoltorio. Si añades una prueba que abre Pg, exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Usa el gestor normal con su configuración intacta. No definas ni cambies `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR`, `N8N_PESADO_PROCESOS` ni ninguna variable de la cola, aun ante EPERM. Si impide verificar, comunícalo en RESULTADO y conserva la evidencia obtenida.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa el focal acumulado y tramos completos desde el inicio. Parte de 1–290, 291–408, 409–546, 547–709 y 710–872 de D, ajustados al archivo final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Coteja todos los informes completos con el inventario del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo fue el tiempo agotado de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador, como en D.

## Aceptación

Los dos rojos de D pasan a verde por las rutas reales de eval. El estado se mantiene local a la vigilancia correcta, el corte propio informa HTTP sin texto del conector y se conservan los controles de D. Mutación ≥ 85 % de muertos sobre puntuables. Registra órdenes, tiempos, recuentos, descuentos y bloqueos en RESULTADO. Solo los dos archivos permitidos. Sin red, coste ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
