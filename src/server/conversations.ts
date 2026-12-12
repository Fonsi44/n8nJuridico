// NUEVO-PORQUE: persiste los mensajes y recupera el historial que recibe el pipeline.
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { FinalAnswer, Turno } from '../pipeline/contrato';

export interface Conversations {
  createConversation(title?: string): Promise<string>;
  appendMessage(convId: string, role: Turno['role'], content: string, audit?: FinalAnswer): Promise<void>;
  appendExchange(convId: string, question: string, content: string, audit: FinalAnswer): Promise<void>;
  getHistory(convId: string, limit: number): Promise<Turno[]>;
}

export function createPgConversations(pool: Pool): Conversations {
  return {
    async createConversation(title) {
      const { rows } = await pool.query<{ id: string }>(
        'INSERT INTO conversations (title) VALUES ($1) RETURNING id',
        [title],
      );
      const conversation = rows[0];
      if (!conversation) throw new Error('No se creó la conversación');
      return conversation.id;
    },
    async appendMessage(convId, role, content, audit) {
      await pool.query(
        'INSERT INTO messages (conversation_id, role, content, audit) VALUES ($1, $2, $3, $4)',
        [convId, role, content, audit],
      );
    },
    async appendExchange(convId, question, content, audit) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const locked = await client.query('SELECT id FROM conversations WHERE id = $1 FOR UPDATE', [convId]);
        if (locked.rowCount === 0) throw new Error('No existe la conversación');

        const insert = `INSERT INTO messages (conversation_id, role, content, audit, created_at)
                        VALUES ($1, $2, $3, $4, clock_timestamp())`;
        await client.query(insert, [convId, 'user', question, null]);
        await client.query(insert, [convId, 'assistant', content, audit]);
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
    async getHistory(convId, limit) {
      const { rows } = await pool.query<Turno | { role: null; content: null }>(
        `SELECT recent.role, recent.content FROM conversations
         LEFT JOIN LATERAL (
           SELECT role, content, created_at, id FROM messages
           WHERE conversation_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2
         ) AS recent ON true
         WHERE conversations.id = $1
         ORDER BY recent.created_at DESC, recent.id DESC`,
        [convId, limit],
      );
      if (rows.length === 0) throw new Error('No existe la conversación');
      return rows.reverse().filter(row => row.role !== null);
    },
  };
}

export function createMemoryConversations(): Conversations {
  const conversations = new Map<string, { title?: string; messages: (Turno & { audit?: FinalAnswer })[] }>();
  return {
    async createConversation(title) {
      const id = randomUUID();
      conversations.set(id, { title, messages: [] });
      return id;
    },
    async appendMessage(convId, role, content, audit) {
      const conversation = conversations.get(convId);
      if (!conversation) throw new Error('No existe la conversación');
      conversation.messages.push({ role, content, audit });
    },
    async appendExchange(convId, question, content, audit) {
      const conversation = conversations.get(convId);
      if (!conversation) throw new Error('No existe la conversación');
      conversation.messages.push({ role: 'user', content: question }, { role: 'assistant', content, audit });
    },
    async getHistory(convId, limit) {
      const conversation = conversations.get(convId);
      if (!conversation) throw new Error('No existe la conversación');
      const { messages } = conversation;
      return messages.slice(Math.max(0, messages.length - limit)).map(({ role, content }) => ({ role, content }));
    },
  };
}
