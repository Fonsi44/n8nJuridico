// @vitest-environment jsdom
// NUEVO-PORQUE: comprueba la interacción mediante el contrato SSE sin llamar al servidor.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { Chat } from '../../app/components/Chat';
import { answer } from './fixtures';

const genericError = 'No he podido responder ahora. Inténtalo de nuevo.';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function ask(question: string) {
  fireEvent.change(screen.getByLabelText('Consulta'), { target: { value: question } });
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
}

function controlledResponse() {
  let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
  const readable = new ReadableStream<Uint8Array>({
    start(streamController) { controller = streamController; },
    cancel() { controller = undefined; },
  });
  const encoder = new TextEncoder();
  const send = async (event: string, data: object) => {
    await act(async () => {
      controller?.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
    });
  };
  return { response: new Response(readable), send, close: () => controller?.close() };
}

test('muestra dos fases, la respuesta y reenvía el identificador de conversación', async () => {
  const first = controlledResponse();
  const second = controlledResponse();
  const fetchFake = vi.fn<typeof fetch>().mockResolvedValueOnce(first.response).mockResolvedValueOnce(second.response);
  vi.stubGlobal('fetch', fetchFake);
  render(createElement(Chat));

  ask('¿Cuál es el plazo?');
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Enviar' });
  expect(button.disabled).toBe(true);
  await first.send('progress', { type: 'planning' });
  expect(screen.getByText('Analizando la consulta…')).toBeTruthy();
  await first.send('progress', { type: 'searching', source: 'boe', terms: 'arrendamientos' });
  expect(screen.getByText('Buscando en BOE: arrendamientos')).toBeTruthy();
  await first.send('final', { ...answer, conversationId: 'conv-1' });
  first.close();
  expect(await screen.findByRole('link', { name: '[1]' })).toBeTruthy();
  expect(button.disabled).toBe(false);
  expect(screen.getByText('Respuesta disponible.').closest('[aria-live="polite"]')).not.toBeNull();

  ask('¿Desde cuándo?');
  expect(fetchFake).toHaveBeenLastCalledWith('/api/chat', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ question: '¿Desde cuándo?', conversationId: 'conv-1' }),
  }));
  await second.send('final', { ...answer, conversationId: 'conv-1' });
  second.close();
});

test('un error SSE presenta un mensaje genérico y permite reintentar', async () => {
  const stream = controlledResponse();
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(stream.response));
  render(createElement(Chat));
  ask('Consulta');
  await stream.send('error', { message: 'Detalle interno' });
  stream.close();
  expect(await screen.findByText(genericError)).toBeTruthy();
  expect(screen.queryByText('Detalle interno')).toBeNull();
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Enviar' }).disabled).toBe(false);
});

test('un fallo de red presenta el mismo mensaje', async () => {
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('Detalle interno')));
  render(createElement(Chat));
  ask('Consulta');
  expect(await screen.findByText(genericError)).toBeTruthy();
  expect(screen.queryByText('Detalle interno')).toBeNull();
});
