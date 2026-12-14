// NUEVO-PORQUE: comprueba la validación, los eventos terminales y la persistencia del chat.
import pg from 'pg';

import fc from 'fast-check';
import { expect, test, vi } from 'vitest';
import { POST, dynamic, runtime } from '../../app/api/chat/route';
import { parseIsoDate } from '../../src/domain/types';
import type { FinalAnswer, RunQuestion, Turno } from '../../src/pipeline/contrato';
import { createChatHandler } from '../../src/server/chat';
import { createMemoryConversations, createPgConversations } from '../../src/server/conversations';

const abstention: FinalAnswer = {
  kind: 'abstention',
  reason: 'sin_evidencia',
  message: 'Evidencia insuficiente',
  tried: [],
  candidates: [],
  notices: [],
};

const answer: FinalAnswer = {
  kind: 'answer',
  text: 'Respuesta auditada',
  evidence: [],
  audit: { finalText: 'Respuesta auditada', sentences: [], abstain: false, failedRatio: 0 },
  notices: [],
};

function request(body: string) {
  return new Request('http://localhost/api/chat', { method: 'POST', body });
}

function setup(runQuestion: RunQuestion = async () => abstention, historyLimit?: number) {
  const conversations = createMemoryConversations();
  const append = vi.spyOn(conversations, 'appendExchange');
  const getHistory = vi.spyOn(conversations, 'getHistory');
  const create = vi.spyOn(conversations, 'createConversation');
  const run = vi.fn(runQuestion);
  const handle = createChatHandler({ conversations, runQuestion: run, historyLimit });
  return { conversations, append, getHistory, create, run, handle };
}

test.each([
  [JSON.stringify({ question: '  \n ' }), 'La pregunta no puede estar vacía'],
  [JSON.stringify({ question: 'a'.repeat(4001) }), 'La pregunta no puede superar los 4.000 caracteres'],
  [JSON.stringify({ question: 'Hola', conversationId: 'inválido' }), 'Solicitud de chat inválida'],
  [JSON.stringify({ question: 1 }), 'Solicitud de chat inválida'],
  ['{', 'JSON inválido'],
])('responde 400 sin persistir ni ejecutar el pipeline', async (body, message) => {
  const { handle, create, getHistory, append, run } = setup();
  const res = await handle(request(body));
  expect(res.status).toBe(400);
  expect(await res.json()).toEqual({ message });
  for (const step of [create, getHistory, append, run]) expect(step).not.toHaveBeenCalled();
});

test.each([abstention, answer])('transmite progreso y el resultado $kind, y guarda su auditoría', { timeout: 35_000 }, async (result) => {
  const marcaFicha = '20300102T030405Z';
  const huellaPasaje = 'facade01'.repeat(8);
  const question = 'a'.repeat(4000);
  const { handle, create, getHistory, append } = setup(async (input, emit) => {
    expect(input).toEqual({ question, history: [] });
    expect(append).not.toHaveBeenCalled();
    emit({ type: 'planning' });
    emit({ type: 'candidata', normaId: 'BOE-A-1994-26003' });
    emit({ type: 'fetching', normaId: 'BOE-A-1994-26003', blockId: 'a1' });
    emit({
      type: 'evidencia', normaId: 'BOE-A-1994-26003', blockId: 'a1', idNorma: 'BOE-A-1994-26003',
      fechaVigencia: parseIsoDate('1995-01-01'), fechaPublicacion: parseIsoDate('1994-11-25'),
      fechaReferencia: parseIsoDate('2024-03-01'), marcaFicha, huellaPasaje,
    });
    emit({ type: 'drafting' });
    return result;
  });
  const res = await handle(request(JSON.stringify({ question: ` ${question} ` })));
  const stream = await new Response(res.body).text();
  const id = await create.mock.results[0]?.value;
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  expect(res.status).toBe(200);
  expect(res.headers.get('content-type')).toBe('text/event-stream; charset=utf-8');
  expect(res.headers.get('cache-control')).toBe('no-cache, no-transform');
  expect(res.headers.get('connection')).toBe('keep-alive');
  for (const dato of [marcaFicha, huellaPasaje]) {
    expect(stream).not.toContain(dato);
    expect(JSON.stringify([create.mock.calls, getHistory.mock.calls, append.mock.calls])).not.toContain(dato);
  }
  expect(stream).toBe(
    'event: progress\ndata: {"type":"planning"}\n\n' +
    'event: progress\ndata: {"type":"fetching","normaId":"BOE-A-1994-26003","blockId":"a1"}\n\n' +
    'event: progress\ndata: {"type":"drafting"}\n\n' +
    `event: final\ndata: ${JSON.stringify({ ...result, conversationId: id })}\n\n`,
  );
  expect(getHistory).toHaveBeenCalledExactlyOnceWith(id, 6);
  expect(append).toHaveBeenCalledExactlyOnceWith(id, question, result.kind === 'answer' ? result.text : result.message, result);
});

test('entrega solo el historial reciente de esa conversación en orden cronológico', async () => {
  const { conversations, create, run, handle } = setup(undefined, 2);
  const id = await conversations.createConversation('Consulta');
  const otherId = await conversations.createConversation();
  const recent: Turno[] = [{ role: 'assistant', content: 'Segundo' }, { role: 'user', content: 'Tercero' }];
  await conversations.appendMessage(id, 'user', 'Primero');
  await conversations.appendMessage(otherId, 'user', 'Otra conversación');
  for (const { role, content } of recent) await conversations.appendMessage(id, role, content);
  const res = await handle(request(JSON.stringify({ conversationId: id, question: 'Ahora' })));
  await new Response(res.body).text();
  expect(create).toHaveBeenCalledTimes(2);
  expect(run).toHaveBeenCalledExactlyOnceWith({ question: 'Ahora', history: recent }, expect.any(Function));
  expect(await conversations.getHistory(id, 0)).toEqual([]);
});

test('guarda consultas solapadas en pares y lee solo el historial disponible al empezar', async () => {
  const first = Promise.withResolvers<FinalAnswer>();
  const started = Promise.withResolvers<void>();
  const { conversations, handle, run } = setup(async ({ question }) => {
    if (question === 'p1') {
      started.resolve();
      return first.promise;
    }
    return abstention;
  });
  const conversationId = await conversations.createConversation();
  const response1 = await handle({ conversationId, question: 'p1' });
  await started.promise;
  const response2 = await handle({ conversationId, question: 'p2' });
  await response2.text();
  first.resolve(answer);
  await response1.text();

  const history: Turno[] = [
    { role: 'user', content: 'p2' },
    { role: 'assistant', content: abstention.message },
    { role: 'user', content: 'p1' },
    { role: 'assistant', content: answer.text },
  ];
  expect(await conversations.getHistory(conversationId, 6)).toEqual(history);
  expect(run.mock.calls.map(([input]) => input)).toEqual([
    { question: 'p1', history: [] },
    { question: 'p2', history: [] },
  ]);
  await (await handle({ conversationId, question: 'p3' })).text();
  expect(run).toHaveBeenLastCalledWith({ question: 'p3', history }, expect.any(Function));
});

test('oculta las excepciones del pipeline y cierra con error después del progreso', async () => {
  const { handle, conversations } = setup(async (_, emit) => {
    emit({ type: 'planning' });
    throw new Error('Detalle interno');
  });
  const conversationId = await conversations.createConversation();
  const res = await handle({ question: 'Hola', conversationId });
  expect(await new Response(res.body).text()).toBe(
    'event: progress\ndata: {"type":"planning"}\n\nevent: error\ndata: {"message":"No se pudo completar la consulta"}\n\n',
  );
  expect(await conversations.getHistory(conversationId, 6)).toEqual([]);
});

test('cierra con error si falla la escritura del intercambio', async () => {
  const { handle, append } = setup();
  append.mockRejectedValueOnce(new Error('Detalle de PostgreSQL'));
  const res = await handle(request(JSON.stringify({ question: 'Hola' })));
  expect(await new Response(res.body).text()).toBe(
    'event: error\ndata: {"message":"No se pudo completar la consulta"}\n\n',
  );
});

test('la ruta sin cableado devuelve 503', async () => {
  const res = await POST(request('{"question":"Hola"}'));
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({ message: 'Servicio sin configurar' });
  expect(runtime).toBe('nodejs');
  expect(dynamic).toBe('force-dynamic');
});

test('informa del fallo al añadir un mensaje a una conversación inexistente', async () => {
  const { handle, run } = setup();
  const res = await handle(request(JSON.stringify({
    conversationId: '4c4e7efb-7543-40c5-8744-cfa8a1b77c60',
    question: 'Hola',
  })));
  expect(await new Response(res.body).text()).toBe(
    'event: error\ndata: {"message":"No se pudo completar la consulta"}\n\n',
  );
  expect(run).not.toHaveBeenCalled();
});

test('el almacén en memoria rechaza escrituras en una conversación inexistente', async () => {
  const conversations = createMemoryConversations();
  const id = '4c4e7efb-7543-40c5-8744-cfa8a1b77c60';
  await expect(conversations.appendMessage(id, 'user', 'Hola')).rejects.toThrow('No existe la conversación');
  await expect(conversations.appendExchange(id, 'Hola', answer.text, answer)).rejects.toThrow('No existe la conversación');
});

test('la desconexión del lector permite terminar de guardar la respuesta', async () => {
  let finish: ((answer: FinalAnswer) => void) | undefined;
  const pending = new Promise<FinalAnswer>((resolve) => { finish = resolve; });
  const { handle, append } = setup(async (_, emit) => {
    emit({ type: 'planning' });
    return pending;
  });
  const res = await handle(request(JSON.stringify({ question: 'Hola' })));
  const reader = res.body?.getReader();
  expect(await reader?.read()).toMatchObject({ done: false });
  await reader?.cancel();
  finish?.(abstention);
  await vi.waitFor(() => {
    expect(append).toHaveBeenCalledExactlyOnceWith(expect.any(String), 'Hola', abstention.message, abstention);
  });
  expect(await reader?.read()).toEqual({ done: true, value: undefined });
});

test('el adaptador PostgreSQL parametriza escrituras y devuelve el historial en orden', async () => {
  const pool = new pg.Pool();
  const newest = { role: 'assistant', content: abstention.message };
  const oldest = { role: 'user', content: 'Consulta' };
  const query = vi.fn()
    .mockResolvedValueOnce({ rows: [{ id: 'id-de-prueba' }] })
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({ rows: [newest, oldest] })
    .mockResolvedValueOnce({ rows: [] });
  vi.spyOn(pool, 'query').mockImplementation(query);
  try {
    const repo = createPgConversations(pool);
    const id = await repo.createConversation('Título');
    expect(id).toBe('id-de-prueba');
    await repo.appendMessage(id, 'user', oldest.content);
    await repo.appendMessage(id, 'assistant', newest.content, abstention);
    expect(await repo.getHistory(id, 2)).toEqual([oldest, newest]);
    await expect(repo.createConversation()).rejects.toThrow('No se creó la conversación');
    expect(query.mock.calls).toEqual([
      ['INSERT INTO conversations (title) VALUES ($1) RETURNING id', ['Título']],
      ['INSERT INTO messages (conversation_id, role, content, audit) VALUES ($1, $2, $3, $4)', [id, 'user', oldest.content, undefined]],
      ['INSERT INTO messages (conversation_id, role, content, audit) VALUES ($1, $2, $3, $4)', [id, 'assistant', newest.content, abstention]],
      [expect.stringMatching(/WHERE conversation_id = \$1 ORDER BY created_at DESC, id DESC LIMIT \$2/), [id, 2]],
      [expect.any(String), [undefined]],
    ]);
  } finally {
    await pool.end();
  }
});

test('P2-10: rechaza el Content-Length excesivo antes de usar el cuerpo', async () => {
  const solicitud = request('{"question":"Hola"}');
  solicitud.headers.set('content-length', '16385');
  const res = await POST(solicitud);
  expect(res.status).toBe(413);
  expect(await res.json()).toEqual({ message: 'El cuerpo no puede superar los 16 KiB' });
  expect(solicitud.bodyUsed).toBe(false);
});

test('P2-10: corta el stream al exceder el límite aunque la cabecera declare menos', async () => {
  const { handle, run } = setup();
  const primera = new TextEncoder().encode(' '.repeat(16385));
  const ultima = new TextEncoder().encode('{"question":"Hola"}');
  const cancel = vi.fn();
  const pull = vi.fn((controller: ReadableStreamDefaultController<Uint8Array>) => {
    if (pull.mock.calls.length === 1) controller.enqueue(primera);
    else {
      controller.enqueue(ultima);
      controller.close();
    }
  });
  const body = new ReadableStream({ pull, cancel }, { highWaterMark: 0 });
  const solicitud = new Request('http://localhost/api/chat', {
    method: 'POST', body, headers: { 'content-length': '10' }, ...{ duplex: 'half' },
  });
  expect((await handle(solicitud)).status).toBe(413);
  expect(pull).toHaveBeenCalledTimes(1);
  expect(cancel).toHaveBeenCalledOnce();
  expect(body.locked).toBe(false);
  expect(run).not.toHaveBeenCalled();
});

test('P2-10: un UUID inválido se rechaza incluso con el servicio sin configurar', async () => {
  expect((await POST(request('{"question":"Hola","conversationId":"inválido"}'))).status).toBe(400);
});

test('P2-10: conserva caracteres UTF-8 divididos entre chunks y libera el lector', async () => {
  const { handle, run } = setup();
  const bytes = new TextEncoder().encode('{"question":"ñ"}');
  const corte = bytes.indexOf(195) + 1;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, corte));
      controller.enqueue(bytes.slice(corte));
      controller.close();
    },
  });
  const solicitud = new Request('http://localhost/api/chat', { method: 'POST', body, ...{ duplex: 'half' } });
  const res = await handle(solicitud);
  expect(res.status).toBe(200);
  expect(body.locked).toBe(false);
  await res.text();
  expect(run).toHaveBeenCalledExactlyOnceWith({ question: 'ñ', history: [] }, expect.any(Function));
});

test('P2-10: el límite se aplica a bytes UTF-8 y admite exactamente 16 KiB', { timeout: 35_000 }, async () => {
  const { handle } = setup();
  await fc.assert(fc.asyncProperty(fc.integer({ min: 8170, max: 8200 }), fc.boolean(), async (longitud, declarar) => {
    const cuerpo = JSON.stringify({ question: 'Hola', extra: 'ñ'.repeat(longitud) });
    const bytes = Buffer.byteLength(cuerpo);
    const solicitud = request(cuerpo);
    if (declarar) solicitud.headers.set('content-length', String(bytes));
    const res = await handle(solicitud);
    expect(res.status).toBe(bytes > 16384 ? 413 : 200);
    await res.text();
  }), { seed: 20261211, examples: [[8177, true], [8177, false], [8178, false]] });
});
