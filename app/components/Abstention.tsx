// NUEVO-PORQUE: explica la abstención e identifica las búsquedas y normas candidatas.
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { Notices } from './Notices';

type AbstentionAnswer = Extract<FinalAnswer, { kind: 'abstention' }>;

export function Abstention({ answer }: { answer: AbstentionAnswer }) {
  const attempts = answer.tried.map(({ source, terms }, index) => (
    <li key={index}>{`${source.toUpperCase()} · ${terms}`}</li>
  ));
  const candidates = answer.candidates.map((norma) => (
    <li key={norma.id}>
      <a href={norma.url} target="_blank" rel="noopener noreferrer">{norma.titulo}</a>
    </li>
  ));

  return (
    <>
      <p>{answer.message}</p>
      <h3>Se buscó:</h3>
      {attempts.length ? <ul>{attempts}</ul> : <p>No se registraron búsquedas.</p>}
      <h3>Normas candidatas:</h3>
      {candidates.length ? <ul>{candidates}</ul> : <p>No se encontraron normas candidatas.</p>}
      <Notices notices={answer.notices} />
    </>
  );
}
