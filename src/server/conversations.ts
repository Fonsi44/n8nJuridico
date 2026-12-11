// NUEVO-PORQUE: persiste los mensajes y recupera el historial que recibe el pipeline.
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { FinalAnswer, Turno } from '../pipeline/contrato';

export interface Conversations {
  createConversation(title?: string): Promise<string>;
  appendMessage(convId: string, role: Turno['role'], content: string, audit?: FinalAnswer): Promise<void>;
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
    async getHistory(convId, limit) {
      const { rows } = await pool.query<Turno>(
        `SELECT role, content FROM messages
         WHERE conversation_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2`,
        [convId, limit],
      );
      return rows.reverse();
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
    async getHistory(convId, limit) {
      const messages = conversations.get(convId)?.messages ?? [];
      return messages.slice(Math.max(0, messages.length - limit)).map(({ role, content }) => ({ role, content }));
    },
  };
}
