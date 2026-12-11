// NUEVO-PORQUE: valida las consultas y transmite el progreso y el resultado del pipeline.
import { z } from 'zod';
import type { RunQuestion } from '../pipeline/contrato';
import type { Conversations } from './conversations';
import { toSse } from './sse';

const chatBody = z.object({
  conversationId: z.uuid().optional(),
  question: z.string().trim()
    .min(1, 'La pregunta no puede estar vacía')
    .max(4000, 'La pregunta no puede superar los 4.000 caracteres'),
});

interface ChatDeps {
  runQuestion: RunQuestion;
  conversations: Conversations;
  historyLimit?: number;
}

export function createChatHandler({ runQuestion, conversations, historyLimit = 6 }: ChatDeps) {
  return async (request: Request): Promise<Response> => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ message: 'JSON inválido' }, { status: 400 });
    }
    const parsed = chatBody.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const message = issue?.code === 'too_small' || issue?.code === 'too_big'
        ? issue.message
        : 'Solicitud de chat inválida';
      return Response.json({ message }, { status: 400 });
    }

    const { conversationId, question } = parsed.data;
    const encoder = new TextEncoder();
    let closed = false;
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const emit = (event: string, data: unknown) => {
          if (!closed) controller.enqueue(encoder.encode(toSse(event, data)));
        };
        try {
          const id = conversationId ?? await conversations.createConversation();
          const history = await conversations.getHistory(id, historyLimit);
          await conversations.appendMessage(id, 'user', question);
          const answer = await runQuestion({ question, history }, (progress) => emit('progress', progress));
          const content = answer.kind === 'answer' ? answer.text : answer.message;
          await conversations.appendMessage(id, 'assistant', content, answer);
          emit('final', { ...answer, conversationId: id });
        } catch {
          emit('error', { message: 'No se pudo completar la consulta' });
        } finally {
          if (!closed) controller.close();
          closed = true;
        }
      },
      cancel() {
        closed = true;
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  };
}
