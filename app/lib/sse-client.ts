// NUEVO-PORQUE: consume el flujo incremental del chat desde el navegador.
import type { FinalAnswer, ProgressEvent } from '../../src/pipeline/contrato';

type ChatEvent =
  | { event: 'progress'; data: ProgressEvent }
  | { event: 'final'; data: FinalAnswer & { conversationId: string } }
  | { event: 'error'; data: { message: string } };

type ChatBody = { question: string; conversationId?: string };

function parseFrame(frame: string): ChatEvent | undefined {
  let event = '';
  const data: string[] = [];
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).replace(/^ /, '');
    if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
  }

  if (!data.length) return undefined;
  switch (event) {
    case 'progress': return { event, data: JSON.parse(data.join('\n')) as ProgressEvent };
    case 'final': return { event, data: JSON.parse(data.join('\n')) as FinalAnswer & { conversationId: string } };
    case 'error': return { event, data: JSON.parse(data.join('\n')) as { message: string } };
  }
}

export function parseSse(chunk: string): { events: ChatEvent[]; rest: string } {
  const events: ChatEvent[] = [];
  const frames = chunk.split(/\r?\n\r?\n/);
  const rest = frames.pop() ?? '';
  for (const frame of frames) {
    const event = parseFrame(frame);
    if (event) events.push(event);
  }
  return { events, rest };
}

export async function streamChat(body: ChatBody, onEvent: (event: ChatEvent) => void, fetchImpl = fetch): Promise<void> {
  const response = await fetchImpl('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body),
  });
  if (!response.ok || !response.body) throw new Error('Respuesta de chat no disponible');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new Error('El flujo terminó sin respuesta final');
      const parsed = parseSse(rest + decoder.decode(value, { stream: true }));
      rest = parsed.rest;
      for (const event of parsed.events) {
        onEvent(event);
        if (event.event !== 'progress') return;
      }
    }
  } finally {
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
