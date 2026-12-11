// NUEVO-PORQUE: comparte un caso sintético entre las pruebas de componentes y del chat.
import { parseIsoDate, type Evidence } from '../../src/domain/types';
import type { FinalAnswer } from '../../src/pipeline/contrato';

const date = parseIsoDate('2024-03-01');
const version = {
  idNorma: 'BOE-A-1994-26003', fechaPublicacion: date, fechaVigencia: date,
  text: 'Texto literal de prueba.',
};

export const evidence: Evidence = {
  ref: 'E1', refDate: date, version,
  norma: {
    source: 'boe', id: version.idNorma, titulo: 'Ley 29/1994', rango: 'Ley', ambito: 'Estatal',
    fechaVigencia: date, vigenciaAgotada: false, fechaDerogacion: null, anulada: false,
    fechaActualizacion: '2024-03-01', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003', urlEli: null,
  },
  block: { source: 'boe', normaId: version.idNorma, blockId: 'a9', titulo: 'Artículo 9', versions: [version] },
};

export const notice = 'El texto consolidado es informativo.';

export const answer = {
  kind: 'answer', text: '… plazo [E1].', evidence: [evidence],
  audit: { sentences: [], failedRatio: 0, abstain: false, finalText: '… plazo [E1].' },
  notices: [notice],
} satisfies FinalAnswer;
