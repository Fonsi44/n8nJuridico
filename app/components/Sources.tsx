// NUEVO-PORQUE: expone los bloques oficiales y el texto literal de cada versión citada.
import type { Evidence } from '../../src/domain/types';

export function Sources({ evidence, prefix = '' }: { evidence: Evidence[]; prefix?: string }) {
  if (evidence.length === 0) return null;

  return (
    <section className="sources">
      <h3>Fuentes</h3>
      <ol className="source-list">
        {evidence.map(({ ref, norma, block, version, refDate }) => {
          const number = ref.slice(1);
          const date = refDate.split('-').reverse().join('/');
          return (
            <li key={ref} id={`${prefix}fuente-${number}`}>
              <h4><span className="source-ref">{`[${number}]`}</span>{' '}{norma.titulo}</h4>
              <p>{block.titulo}</p>
              <p>{`versión vigente a ${date}`}</p>
              <a href={norma.url} target="_blank" rel="noopener noreferrer">{`Ver ${norma.titulo} en el BOE`}</a>
              <details>
                <summary>Texto literal de la versión</summary>
                <p className="literal">{version.text}</p>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
