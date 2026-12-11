// NUEVO-PORQUE: expone el punto donde se conectará el handler SSE del chat.
import type { createChatHandler } from '../../../src/server/chat';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// El coordinador conectará aquí getChatHandler() de src/server/deps.ts.
const handleChat: ReturnType<typeof createChatHandler> = async () =>
  Response.json({ message: 'Servicio sin configurar' }, { status: 503 });

export async function POST(request: Request) {
  return handleChat(request);
}
