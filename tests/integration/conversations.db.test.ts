// NUEVO-PORQUE: verifica el historial limitado y el JSON de auditoría en Postgres.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { expect, test } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { createChatHandler } from '../../src/server/chat';
import { createPgConversations } from '../../src/server/conversations';

test.skipIf(!process.env.DATABASE_URL)('persiste mensajes y recupera los últimos en orden cronológico', async () => {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const conversations = createPgConversations(pool);
  const audit: FinalAnswer = {
    kind: 'abstention',
    reason: 'sin_evidencia',
    message: 'Evidencia insuficiente',
    tried: [],
    candidates: [],
    notices: [],
  };
  let id: string | undefined;
  try {
    await migrate(pool, 'db/migrations');
    id = await conversations.createConversation('Consulta de prueba');
    expect((await pool.query('SELECT title FROM conversations WHERE id = $1', [id])).rows)
      .toEqual([{ title: 'Consulta de prueba' }]);
    expect(await conversations.getHistory(id, 6)).toEqual([]);
    await conversations.appendMessage(id, 'user', 'Primera pregunta');
    await conversations.appendMessage(id, 'assistant', audit.message, audit);
    await conversations.appendMessage(id, 'user', 'Repregunta');
    expect(await conversations.getHistory(id, 6)).toEqual([
      { role: 'user', content: 'Primera pregunta' },
      { role: 'assistant', content: audit.message },
      { role: 'user', content: 'Repregunta' },
    ]);
    expect(await conversations.getHistory(id, 2)).toEqual([
      { role: 'assistant', content: audit.message },
      { role: 'user', content: 'Repregunta' },
    ]);
    expect(await conversations.getHistory(id, 0)).toEqual([]);
    const stored = await pool.query('SELECT audit FROM messages WHERE conversation_id = $1 AND role = $2', [id, 'assistant']);
    expect(stored.rows).toEqual([{ audit }]);
  } finally {
    try {
      if (id) {
        await pool.query('DELETE FROM messages WHERE conversation_id = $1', [id]);
        await pool.query('DELETE FROM conversations WHERE id = $1', [id]);
      }
    } finally {
      await pool.end();
    }
  }
});

test.skipIf(!process.env.DATABASE_URL)('guarda consultas solapadas en pares adyacentes', async () => {
  const schema = 'chat_' + randomUUID().replaceAll('-', '');
  const admin = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set('options', `-c search_path=${schema}`);
  const pool = new pg.Pool({ connectionString: url.toString() });
  const conversations = createPgConversations(pool);
  const started = Promise.withResolvers<void>();
  const first = Promise.withResolvers<void>();
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`);
    await migrate(pool, 'db/migrations');
    const conversationId = await conversations.createConversation();
    await expect(conversations.getHistory(randomUUID(), 6)).rejects.toThrow('No existe la conversación');
    const handle = createChatHandler({
      conversations,
      async runQuestion({ question }) {
        if (question === 'p1') {
          started.resolve();
          await first.promise;
        }
        return {
          kind: 'abstention',
          reason: 'sin_evidencia',
          message: question === 'p1' ? 'r1' : 'r2',
          tried: [],
          candidates: [],
          notices: [],
        };
      },
    });
    const slow = await handle({ conversationId, question: 'p1' });
    await started.promise;
    const fast = await handle({ conversationId, question: 'p2' });
    await fast.text();
    first.resolve();
    await slow.text();
    expect(await conversations.getHistory(conversationId, 6)).toEqual([
      { role: 'user', content: 'p2' },
      { role: 'assistant', content: 'r2' },
      { role: 'user', content: 'p1' },
      { role: 'assistant', content: 'r1' },
    ]);

    await pool.query("ALTER TABLE messages ADD CHECK (content <> 'respuesta rechazada')");
    const audit: FinalAnswer = {
      kind: 'abstention',
      reason: 'sin_evidencia',
      message: 'respuesta rechazada',
      tried: [],
      candidates: [],
      notices: [],
    };
    const nextConversation = await conversations.createConversation();
    await expect(conversations.appendExchange(nextConversation, 'fallo', audit.message, audit))
      .rejects.toMatchObject({ code: '23514' });
    expect(await conversations.getHistory(nextConversation, 6)).toEqual([]);
    await expect(conversations.appendExchange(randomUUID(), 'sin conversación', audit.message, audit))
      .rejects.toThrow('No existe la conversación');

    const exchanges = Array.from({ length: 4 }, (_, i) => [
      { role: 'user', content: `pregunta ${i}` },
      { role: 'assistant', content: `respuesta ${i}` },
    ] as const);
    await Promise.all(exchanges.map(([question, answer]) => conversations.appendExchange(
      nextConversation, question.content, answer.content, { ...audit, message: answer.content },
    )));
    const history = await conversations.getHistory(nextConversation, 8);
    expect(history).toHaveLength(8);
    for (const [question, answer] of exchanges) {
      const index = history.findIndex(turn => turn.content === question.content);
      expect(history.slice(index, index + 2)).toEqual([question, answer]);
    }
  } finally {
    first.resolve();
    await pool.end();
    try {
      await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await admin.end();
    }
  }
});
