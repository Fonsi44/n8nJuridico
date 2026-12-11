// NUEVO-PORQUE: reproduce la pérdida del interior de una cita en el auditor y el juez (T16 P1-3).
import { fc, test } from '@fast-check/vitest';
import { expect } from 'vitest';
import { createFixtureConnector } from '../../eval/fixtures';
import { coincideArticulo, judge } from '../../eval/judge';
import { auditDraft } from '../../src/core/audit';
import { resolveVigencia } from '../../src/core/vigencia';
import { parseIsoDate, type Evidence } from '../../src/domain/types';
import { casoMuestra, dirFixtures, evidencia } from './datos';

const opciones = { failedRatioThreshold: 0.3 };

async function sanciones() {
  const boe = createFixtureConnector(dirFixtures);
  const norma = await boe.getMetadata('BOE-A-1994-26003');
  const block = (await boe.getFullText(norma.id)).find((b) => coincideArticulo(b, '43'));
  if (block === undefined) throw new Error('El fixture debe incluir el artículo 43');
  const refDate = parseIsoDate('2026-12-11');
  const vigente = resolveVigencia(norma, block, refDate);
  if (vigente.kind !== 'vigente') throw new Error('El artículo 43 debe estar vigente en el fixture');
  const version = vigente.version;
  const parrafo = version.text.split('\n').find((linea) => linea.includes('en el «Boletín Oficial del Estado»'));
  if (parrafo === undefined) throw new Error('El fixture debe conservar el nombre del diario oficial entre comillas');
  const fuente: Evidence = { ref: 'E1', norma, block, refDate, version };
  const caso = { ...casoMuestra(0), fecha_referencia: refDate, terminos_clave: [], citas_esperadas: [] };
  return { fuente, caso, parrafo };
}

test('P1-3 admite la cita oficial con dos palabras antes de las comillas interiores', async () => {
  const { fuente, caso, parrafo } = await sanciones();
  const text = `«${parrafo.slice(parrafo.indexOf('en el «'))}» [E1]`;
  const evidence = [fuente];
  const audit = auditDraft(text, evidence, opciones);
  const veredicto = judge(caso, { kind: 'answer', text, evidence, audit, notices: [] });
  expect({ servida: !audit.abstain, correctas: veredicto.citasCorrectas }).toEqual({ servida: true, correctas: 1 });
});

test('P1-3 rechaza la alteración del nombre del diario dentro de las comillas', async () => {
  const { fuente, caso, parrafo } = await sanciones();
  const text = `«${parrafo.replace('Boletín Oficial del Estado', 'Registro privado inexistente')}» [E1]`;
  const evidence = [fuente];
  const audit = auditDraft(text, evidence, opciones);
  const veredicto = judge(caso, { kind: 'answer', text, evidence, audit, notices: [] });
  expect({ sentencia: audit.sentences[0], correctas: veredicto.citasCorrectas }).toEqual({
    sentencia: { kind: 'removed', text, reason: 'cita_no_literal' },
    correctas: 0,
  });
});

test.prop([fc.constantFrom(['“', '”'], ['"', '"'], ['‘', '’'], ['«', '»']), fc.nat()])(
  'P1-3 coteja el interior a cualquier nivel de comillas',
  ([abre, cierra], folio) => {
    const texto = `La anotación se debe inscribir en el libro «Registro de ${abre}folio ${folio}${cierra}» antes de publicar la resolución definitiva.`;
    const base = evidencia('E1');
    const version = { ...base.version, text: texto };
    const fuente = { ...base, version, block: { ...base.block, versions: [version] } };
    const literal = `«${texto}» [E1]`;
    const corrupta = literal.replace(`folio ${folio}`, `folio ${folio + 1}`);
    expect([
      auditDraft(literal, [fuente], opciones).abstain,
      auditDraft(corrupta, [fuente], opciones).sentences[0],
    ]).toEqual([false, { kind: 'removed', text: corrupta, reason: 'cita_no_literal' }]);
  },
);
