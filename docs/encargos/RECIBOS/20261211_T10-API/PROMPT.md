# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
