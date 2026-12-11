// NUEVO-PORQUE: presenta cada afirmación auditada con enlaces a su evidencia.
import type { MouseEvent } from 'react';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { Notices } from './Notices';
import { Sources } from './Sources';

type AuditedAnswer = Extract<FinalAnswer, { kind: 'answer' }>;

function showLiteral(event: MouseEvent<HTMLAnchorElement>) {
  const id = event.currentTarget.hash.slice(1);
  const details = document.getElementById(id)?.querySelector('details');
  if (details) details.open = true;
}

export function Answer({ answer, prefix = '' }: { answer: AuditedAnswer; prefix?: string }) {
  const references = new Map(answer.evidence.map(({ ref }) => [`[${ref}]`, ref.slice(1)]));
  const lines = answer.text.split(/\r?\n/).filter((line) => line.trim());

  return (
    <>
      {lines.map((line, index) => (
        <p key={index}>
          {line.split(/(\[E\d+\])/).map((part, position) => {
            const number = references.get(part);
            return number
              ? <a key={position} href={`#${prefix}fuente-${number}`} onClick={showLiteral}>{`[${number}]`}</a>
              : part;
          })}
        </p>
      ))}
      <Sources evidence={answer.evidence} prefix={prefix} />
      <Notices notices={answer.notices} />
    </>
  );
}
