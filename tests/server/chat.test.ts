// NUEVO-PORQUE: comprueba la validación, los eventos terminales y la persistencia del chat.
import pg from 'pg';

import { expect, test, vi } from 'vitest';
import { POST, dynamic, runtime } from '../../app/api/chat/route';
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
  const append = vi.spyOn(conversations, 'appendMessage');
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

test.each([abstention, answer])('transmite progreso y el resultado $kind, y guarda su auditoría', async (result) => {
  const question = 'a'.repeat(4000);
  const { handle, create, getHistory, append } = setup(async (input, emit) => {
    expect(input).toEqual({ question, history: [] });
    expect(append).toHaveBeenCalledExactlyOnceWith(expect.any(String), 'user', question);
    emit({ type: 'planning' });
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
  expect(stream).toBe(
    'event: progress\ndata: {"type":"planning"}\n\nevent: progress\ndata: {"type":"drafting"}\n\n' +
    `event: final\ndata: ${JSON.stringify({ ...result, conversationId: id })}\n\n`,
  );
  expect(getHistory).toHaveBeenCalledExactlyOnceWith(id, 6);
  expect(append).toHaveBeenNthCalledWith(2, id, 'assistant', result.kind === 'answer' ? result.text : result.message, result);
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

test('oculta las excepciones del pipeline y cierra con error después del progreso', async () => {
  const { handle, append } = setup(async (_, emit) => {
    emit({ type: 'planning' });
    throw new Error('Detalle interno');
  });
  const res = await handle(request(JSON.stringify({ question: 'Hola' })));
  expect(await new Response(res.body).text()).toBe(
    'event: progress\ndata: {"type":"planning"}\n\nevent: error\ndata: {"message":"No se pudo completar la consulta"}\n\n',
  );
  expect(append).toHaveBeenCalledTimes(1);
});

test('cierra con error si falla la escritura del asistente', async () => {
  const { handle, append } = setup();
  append.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Detalle de PostgreSQL'));
  const res = await handle(request(JSON.stringify({ question: 'Hola' })));
  expect(await new Response(res.body).text()).toBe(
    'event: error\ndata: {"message":"No se pudo completar la consulta"}\n\n',
  );
});

test('la ruta sin cableado devuelve 503', async () => {
  const res = await POST(request('{}'));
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
    expect(append).toHaveBeenNthCalledWith(2, expect.any(String), 'assistant', abstention.message, abstention);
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
