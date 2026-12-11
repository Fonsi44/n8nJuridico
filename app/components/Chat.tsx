// NUEVO-PORQUE: coordina los turnos, el progreso SSE y las conversaciones de la sesión.
'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { streamChat } from '../lib/sse-client';
import { Abstention } from './Abstention';
import { Answer } from './Answer';
import { Progress, type ChatProgress } from './Progress';

type Exchange = { question: string; answer: FinalAnswer };
type Conversation = { id?: string; exchanges: Exchange[] };

const genericError = 'No he podido responder ahora. Inténtalo de nuevo.';

export function Chat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState(0);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState('');
  const [progress, setProgress] = useState<ChatProgress>(null);
  const [error, setError] = useState(false);
  const conversation = conversations[active];
  const waiting = pending !== '';

  function select(index: number) {
    setActive(index);
    setDraft('');
    setError(false);
    setProgress(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || waiting) return;

    setDraft('');
    setPending(question);
    setProgress({ type: 'planning' });
    setError(false);

    try {
      await streamChat({ question, conversationId: conversation?.id }, ({ event, data }) => {
        switch (event) {
          case 'progress':
            setProgress(data);
            break;
          case 'final':
            setConversations((previous) => {
              const next = [...previous];
              next[active] = {
                id: data.conversationId,
                exchanges: [...(previous[active]?.exchanges ?? []), { question, answer: data }],
              };
              return next;
            });
            break;
          case 'error':
            throw new Error(genericError);
        }
      });
      setProgress('complete');
    } catch {
      setProgress(null);
      setError(true);
      setDraft(question);
    } finally {
      setPending('');
    }
  }

  const exchanges = conversation?.exchanges ?? [];
  const transcript = exchanges.map(({ question, answer }, index) => {
    const prefix = index === exchanges.length - 1 ? '' : `turno-${index + 1}-`;
    return (
      <article className="exchange" key={index}>
        <h2 className="question">{question}</h2>
        {answer.kind === 'answer' ? <Answer answer={answer} prefix={prefix} /> : <Abstention answer={answer} />}
      </article>
    );
  });

  return (
    <div className="chat">
      <nav className="conversations" aria-label="Conversaciones">
        <h2>Conversaciones</h2>
        <button type="button" disabled={waiting} onClick={() => select(conversations.length)}>Nueva consulta</button>
        <ul>
          {conversations.map(({ exchanges }, index) => (
            <li key={index}>
              <button
                type="button"
                aria-current={index === active ? 'true' : undefined}
                disabled={waiting}
                onClick={() => select(index)}
              >
                {exchanges[0]?.question}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main className="workspace">
        <h1>Chat jurídico</h1>
        {transcript}
        {waiting && <p className="question">{pending}</p>}
        <Progress event={progress} />
        {error && <p role="alert" className="error">{genericError}</p>}
        <form className="composer" onSubmit={submit}>
          <label htmlFor="question">Consulta</label>
          <textarea
            id="question"
            value={draft}
            rows={3}
            maxLength={4000}
            required
            readOnly={waiting}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setDraft(event.target.value)}
          />
          <button type="submit" disabled={waiting}>Enviar</button>
        </form>
      </main>
    </div>
  );
}
