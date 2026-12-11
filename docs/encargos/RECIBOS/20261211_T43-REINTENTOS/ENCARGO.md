# T43-REINTENTOS · Reintentos de la API de Anthropic, con reserva por intento, y causa del error registrada

Complejidad: alta (dinero real y disponibilidad del chat)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Primera réplica en vivo (`eval/resultados/2026-12-11T21-33-51.166Z-…-r1.json`): 12 de 105 casos acabaron en
  `llm_no_disponible` («El modelo no responde»), repartidos por la réplica y siempre después del planificador. El
  coordinador volvió a preguntar esos 12: **ninguno repite el error** (fallos pasajeros).
- `src/llm/provider.ts:58` crea el cliente con `maxRetries: 0`, y `src/llm/anthropic.ts` convierte `APIConnectionError`
  (incluido el tiempo agotado) en `LlmUnavailableError` sin registrar la causa. Hay otros dos sitios que lanzan
  `LlmUnavailableError` (`anthropic.ts:110` y `:114`).
- T20: cada llamada **reserva** su coste máximo antes de llamar y lo liquida después. Un reintento es otro intento
  facturable.

## Lo que hay que hacer

1. **Reintentos propios** (el SDK sigue con `maxRetries: 0`, para que la reserva los vea): ante error de conexión, tiempo
   agotado, 429, 500, 502, 503 o 529, hasta **2 reintentos** con espera creciente con variación aleatoria (respetando
   `retry-after` si viene). **Cada intento reserva** su coste máximo antes de llamar y **libera** su reserva si falla sin
   facturar. Un 400, 401, 403 o un rechazo (`refusal`) no se reintentan. Sin reintentos si no queda presupuesto.
2. **Causa registrada**: cuando al final se lanza `LlmUnavailableError`, lleva la clase, el estado HTTP y el sitio
   (conexión, gasto o límite de salida), sin la clave ni datos del usuario; se escribe en el log del servidor y llega al
   informe de la evaluación como causa técnica de esa abstención.
3. Los otros dos sitios (`:110` y `:114`) llevan su propia causa distinguible.

## Archivos que puedes tocar

`src/llm/*`, `src/pipeline/run.ts` (solo para pasar la causa), `src/pipeline/contrato.ts` (si la causa va en la
abstención), `eval/run.ts` (solo `describirRespuesta`), `tests/llm/*`, `tests/pipeline/*`, `tests/eval/run.test.ts`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: un error de conexión seguido de éxito → respuesta, con **dos reservas** y una sola liquidación (la
  primera liberada); tres errores seguidos → `LlmUnavailableError` con su causa y ninguna reserva colgada; un 400 no se
  reintenta; sin presupuesto no se reintenta. Contra **Postgres real** en lo que toque el registro de gasto (esquema propio).
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, Stryker de `src/llm/anthropic.ts` (≥ 85 %) y `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
