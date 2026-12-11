// NUEVO-PORQUE: comparte casos de muestra y evidencias reales entre las pruebas del evaluador.
import { readFileSync } from 'node:fs';
import { parseIsoDate, type Evidence } from '../../src/domain/types';
import { parseBlock, parseMetadata } from '../../src/sources/boe/parse';
import { CaseSchema } from '../../eval/schema';

export const dirFixtures = 'tests/fixtures/boe';
export const muestraPath = 'eval/cases/ejemplo.jsonl';
const norma = parseMetadata(JSON.parse(readFileSync(`${dirFixtures}/lau-metadatos.json`, 'utf8')));
const block = parseBlock(norma.id, readFileSync(`${dirFixtures}/lau-a9.xml`, 'utf8'));

export function evidencia(ref: Evidence['ref'], fecha = '2019-03-06'): Evidence {
  const version = block.versions.find((v) => v.fechaVigencia === fecha);
  if (!version) throw new Error(`Fixture sin versión de ${fecha}`);
  return { ref, norma, block, version, refDate: parseIsoDate('2024-03-01') };
}

export function casosMuestra() {
  return readFileSync(muestraPath, 'utf8').trim().split('\n').map((linea) => CaseSchema.parse(JSON.parse(linea)));
}

export function casoMuestra(indice: number) {
  const caso = casosMuestra()[indice];
  if (!caso) throw new Error(`No hay caso de muestra ${indice}`);
  return caso;
}

export function evidenciaLey30(ref: Evidence['ref']): Evidence {
  const norma = parseMetadata(JSON.parse(readFileSync(`${dirFixtures}/ley30-metadatos.json`, 'utf8')));
  const block = parseBlock(norma.id, readFileSync(`${dirFixtures}/ley30-a1.xml`, 'utf8'));
  const [version] = block.versions;
  if (!version) throw new Error('Fixture sin redacción de la Ley 30/1992');
  return { ref, norma, block, version, refDate: parseIsoDate('2019-04-01') };
}
