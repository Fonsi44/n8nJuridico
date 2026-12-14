// NUEVO-PORQUE: valida las consultas y transmite el progreso y el resultado del pipeline.
import { z } from 'zod';
import { registrar } from '../core/registro';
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

const MAX_BODY_BYTES = 16 * 1024;
type ChatBody = z.infer<typeof chatBody>;

function registrarFallo(sitio: string) {
  try {
    registrar('error_inesperado', { sitio, clase: 'fallo' });
  } catch {
    // Un fallo de stderr no debe impedir la entrega del evento terminal.
  }
}

function cuerpoExcesivo() {
  return Response.json({ message: 'El cuerpo no puede superar los 16 KiB' }, { status: 413 });
}

async function leerTextoAcotado(body: ReadableStream<Uint8Array> | null) {
  if (!body) return '';
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let texto = '';
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return texto + decoder.decode();
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return undefined;
      }
      texto += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function leerSolicitudChat(request: Request): Promise<ChatBody | Response> {
  const longitud = request.headers.get('content-length');
  if (longitud !== null && Number(longitud) > MAX_BODY_BYTES) return cuerpoExcesivo();

  let body: unknown;
  try {
    const texto = await leerTextoAcotado(request.body);
    if (texto === undefined) return cuerpoExcesivo();
    body = JSON.parse(texto);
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
  return parsed.data;
}

export function createChatHandler({ runQuestion, conversations, historyLimit = 6 }: ChatDeps) {
  return async (request: Request | ChatBody): Promise<Response> => {
    const solicitud = request instanceof Request ? await leerSolicitudChat(request) : request;
    if (solicitud instanceof Response) return solicitud;
    const { conversationId, question } = solicitud;
    const encoder = new TextEncoder();
    let closed = false;
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const emit = (event: string, data: unknown) => {
          if (!closed) controller.enqueue(encoder.encode(toSse(event, data)));
        };
        let sitio = 'chat.createConversation';
        try {
          const id = conversationId ?? await conversations.createConversation();
          sitio = 'chat.getHistory';
          const history = await conversations.getHistory(id, historyLimit);
          sitio = 'chat.runQuestion';
          const answer = await runQuestion({ question, history }, (evento) => {
            if (evento.type === 'candidata' || evento.type === 'evidencia') return;
            sitio = 'chat.stream';
            emit('progress', evento);
            sitio = 'chat.runQuestion';
          });
          sitio = 'chat.stream';
          const content = answer.kind === 'answer' ? answer.text : answer.message;
          try {
            await conversations.appendExchange(id, question, content, answer);
          } catch {
            registrarFallo('chat.appendExchange');
          }
          emit('final', { ...answer, conversationId: id });
        } catch {
          registrarFallo(sitio);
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
