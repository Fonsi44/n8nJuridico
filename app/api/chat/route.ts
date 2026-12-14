// NUEVO-PORQUE: POST /api/chat (SSE). El handler se monta una vez, desde el entorno, en src/server/deps.ts.
import { crearContadorEntrada } from '../../../src/llm/provider';
import { leerSolicitudChat } from '../../../src/server/chat';
import { crearChatHandler } from '../../../src/server/deps';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let handler: ReturnType<typeof crearChatHandler> | undefined;

export async function POST(request: Request) {
  const solicitud = await leerSolicitudChat(request);
  if (solicitud instanceof Response) return solicitud;
  try {
    handler ??= crearChatHandler(process.env, {
      fetch,
      contarEntrada: crearContadorEntrada(process.env.ANTHROPIC_API_KEY),
    });
  } catch {
    // Configuración incompleta (clave, precios o base de datos): se dice sin detalles internos.
    return Response.json({ message: 'Servicio sin configurar' }, { status: 503 });
  }
  return handler(solicitud);
}
