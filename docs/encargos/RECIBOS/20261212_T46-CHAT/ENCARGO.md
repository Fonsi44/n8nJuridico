# T46-CHAT · Dos consultas solapadas en la misma conversación no desordenan el historial

Complejidad: media (historial que recibe el pipeline en las repreguntas)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

Auditoría A03, P2 (T10, `src/server/chat.ts:85-90` en HEAD): el manejador guarda la pregunta antes de ejecutar el
pipeline y la respuesta al terminar. Dos peticiones con el mismo `conversationId` (dos pestañas) dejan el historial como
`pregunta 1, pregunta 2, respuesta 2, respuesta 1`, y la repregunta siguiente recibe pares descolocados.

## Lo que hay que hacer

Pregunta y respuesta se guardan **juntas, en una sola transacción, al terminar** (un método nuevo del almacén, p. ej.
`appendExchange(id, question, content, answer)`), de modo que el historial quede siempre en pares completos
(`p2, r2, p1, r1` en el caso solapado). Si el pipeline falla, no se guarda nada (hoy queda la pregunta suelta). El
historial que recibe cada consulta es el que había al empezar. Nada más cambia.

**Cuidado con el orden** (comprobado por el coordinador): `getHistory` ordena por `created_at DESC, id DESC`, con `id`
uuid aleatorio y `created_at DEFAULT now()`. Dentro de una transacción `now()` es el mismo para las dos filas, así que
el par quedaría en orden aleatorio, y dos transacciones solapadas pueden intercalar sus marcas. Mecanismo: dentro de la
transacción, bloquea la fila de la conversación (`SELECT … FROM conversations WHERE id = $1 FOR UPDATE`) e inserta la
pregunta y la respuesta con `created_at = clock_timestamp()` (la respuesta, posterior). El almacén en memoria, igual de
ordenado. **Sin migraciones y sin tocar el esquema `public`.** Guardar nada si el pipeline falla es una decisión de
producto: explícala en RESULTADO.md (el coordinador la registrará).

## Archivos que puedes tocar

`src/server/chat.ts`, `src/server/conversations.ts`, `tests/server/chat.test.ts`,
`tests/integration/conversations.db.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También
`node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: con un doble del pipeline que retrasa solo la primera respuesta, el historial queda en pares; con un
  pipeline que falla, no queda ninguna pregunta suelta. Contra **Postgres real** (esquema propio): dos intercambios solapados en la misma conversación quedan en pares adyacentes
  y en orden pregunta-respuesta.
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, Stryker de los dos archivos (≥ 85 %) y `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
