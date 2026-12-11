// NUEVO-PORQUE: verifica el historial limitado y el JSON de auditoría en Postgres.
import pg from 'pg';
import { expect, test } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import type { FinalAnswer } from '../../src/pipeline/contrato';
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
