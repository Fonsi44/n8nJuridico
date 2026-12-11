# T10-API · Endpoint SSE de chat y persistencia de conversaciones

Complejidad: media (HTTP en streaming y SQL sencillo, con contratos ya fijados)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 10. Spec §5.1 y §7.

## Antecedentes

- **En paralelo con T07 (proveedor), T08 (plan), T11 (interfaz) y T12 (evaluador).** El orquestador `runQuestion` (T09)
  todavía no existe. Construye contra el **contrato** ya integrado `src/pipeline/contrato.ts` (`RunQuestion`,
  `ProgressEvent`, `FinalAnswer` y `Turno`) e inyecta `runQuestion`. **No crees `src/server/deps.ts`**: el cableado con
  `process.env` (proveedor, conector y caché) lo hace el coordinador cuando T07 y T09 estén integradas.
- Tablas de T06 ya migradas: `conversations(id, created_at, title)` y
  `messages(id, conversation_id, role, content, created_at, audit jsonb)`. Mira `db/migrations/001_init.sql` para los
  tipos exactos de `id`.
- Next 16, comprobado con Context7 por el coordinador: un route handler `app/api/chat/route.ts` exporta
  `export async function POST(request: Request)` y puede devolver `new Response(readableStream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive' } })`.
  Añade `export const runtime = 'nodejs'` y `export const dynamic = 'force-dynamic'`.
- Postgres de verdad: no hay en tu sandbox. Los tests de `conversations.ts` contra la base de datos se saltan sin
  `DATABASE_URL`; el coordinador los ejecuta con Postgres 17.

## Lo que hay que hacer

1. `src/server/sse.ts`: `toSse(event, data)` → `event: <e>\ndata: <json>\n\n`. Si el JSON tuviera saltos de línea,
   cada línea va con su `data: `.
2. `src/server/chat.ts`: `createChatHandler(deps: { runQuestion: RunQuestion; conversations: Conversations; historyLimit?: number }): (request: Request) => Promise<Response>`.
   1. Valida el cuerpo con zod:
      - `{ conversationId?: string (uuid); question: string }`;
      - `question` de 1 a 4.000 caracteres tras `trim`;
      - vacía → 400 con `{ message: 'La pregunta no puede estar vacía' }`;
      - más de 4.000 → 400 con un mensaje claro;
      - JSON inválido → 400.
   2. Crea la conversación si no viene el id, lee el historial (`getHistory`, 6 por defecto) y guarda el mensaje del
      usuario.
   3. Ejecuta `runQuestion` y emite:
      - `progress` por cada `ProgressEvent`;
      - al final, `final` con el `FinalAnswer` **y** el `conversationId`. Guarda el mensaje del asistente con `audit` =
        el `FinalAnswer` completo y `content` = el texto de la respuesta o el mensaje de la abstención.
   4. Cualquier excepción → evento `error` con `{ message }` genérico, sin detalles internos, y se cierra el stream.
      El stream **siempre** termina con `final` o `error`.
3. `src/server/conversations.ts`: `interface Conversations { createConversation(title?): Promise<string>; appendMessage(convId, role, content, audit?): Promise<void>; getHistory(convId, limit): Promise<Turno[]> }`,
   con dos implementaciones:
   - `createPgConversations(pool)`;
   - `createMemoryConversations()`, para los tests.

   `getHistory` devuelve los **últimos** `limit` mensajes en orden cronológico.
4. `app/api/chat/route.ts`: el `POST` que delega en el handler. Lleva un import **de tipo** del cableado futuro
   (`getChatHandler()` de `src/server/deps.ts`, que aún no existe). Para no romper el typecheck, el `route.ts` de esta
   tarea exporta `POST` con un handler que responde 503 `{ message: 'Servicio sin configurar' }`, y lleva un comentario
   que dice que lo sustituye el cableado. Es un único punto, fácil de cambiar.
5. Cabecera `// NUEVO-PORQUE: ...` en cada archivo. Complejidad ≤ 10.

## Archivos que puedes tocar

`src/server/sse.ts`, `src/server/chat.ts`, `src/server/conversations.ts`, `app/api/chat/route.ts`, `tests/server/sse.test.ts`,
`tests/server/chat.test.ts`, `tests/integration/conversations.db.test.ts`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

Los del Step 1 del plan, primero en rojo, y además:
- `final` lleva el `conversationId`.
- Una excepción de `runQuestion` → `event: error` y no se filtra el mensaje interno.
- El historial que recibe `runQuestion` son los últimos mensajes, en orden.
- Se guardan los mensajes del usuario y del asistente, este con su `audit`.
- Un `conversationId` que no es uuid → 400.
- `tests/integration/conversations.db.test.ts` (se salta sin `DATABASE_URL`): ida y vuelta, y `getHistory` con límite.

Para leer el stream en los tests: `await new Response(res.body).text()`.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/server` (primero en rojo)
- `pnpm verificar` (por la cola; incluye Stryker)

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida y la puntuación de Stryker de `src/server/`.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
