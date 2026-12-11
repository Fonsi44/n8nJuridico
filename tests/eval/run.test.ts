// NUEVO-PORQUE: prueba el sello y la validación del banco antes de invocar el pipeline.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { createFixtureConnector } from '../../eval/fixtures';
import { ejecutarEvaluacion } from '../../eval/run';
import { answerFromDraft } from '../../eval/judge';
import type { RunQuestion } from '../../src/pipeline/contrato';
import { casoMuestra, dirFixtures, evidencia, muestraPath } from './datos';

async function ejecutar(contenido: string, sello?: string, modelo?: string) {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'eval-'));
  const casosPath = join(dir, 'casos.jsonl');
  const prerregistroPath = join(dir, 'PRERREGISTRO.md');
  const runQuestion = vi.fn<RunQuestion>(async () => {
    const caso = casoMuestra(0);
    return answerFromDraft(caso.borrador_oro, [evidencia('E1')], 0.3);
  });
  const sha = sello ?? createHash('sha256').update(contenido).digest('hex');
  await writeFile(casosPath, contenido);
  await writeFile(prerregistroPath, `# Sello\n\nsha256: ${sha}\n`);
  const resultado = ejecutarEvaluacion({
    casosPath, prerregistroPath, runQuestion, umbral: 0.3, salidaDir: dir,
    ahora: () => new Date('2024-06-07T08:09:10Z'), modelo,
  });
  return { dir, resultado, runQuestion };
}

test.each([['0'.repeat(64), /no coincide/i], ['PENDIENTE', /pendiente/i]])(
  'rechaza el sello %s antes de interpretar el banco o llamar al pipeline', async (sello, error) => {
    const { dir, resultado, runQuestion } = await ejecutar('esto no es JSONL', sello);
    try {
      await expect(resultado).rejects.toThrow(error);
      expect(runQuestion).not.toHaveBeenCalled();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  },
);

test('excluye los casos rechazados e informa el motivo en el archivo guardado', async () => {
  const muestra = await readFile(muestraPath, 'utf8');
  const malo = { ...casoMuestra(0), id: 'malo', borrador_oro: 'Afirmación sin cita.' };
  const { dir, resultado, runQuestion } = await ejecutar(muestra + JSON.stringify(malo), undefined, 'local');
  try {
    const informe = await resultado;
    expect(runQuestion).toHaveBeenCalledTimes(2);
    expect(runQuestion).toHaveBeenCalledWith(
      { question: casoMuestra(1).pregunta, history: casoMuestra(1).historial }, expect.any(Function),
    );
    expect(informe.rechazados).toEqual([{ caseId: 'malo', motivo: expect.any(String) }]);
    expect(informe.resumen.total).toBe(2);
    expect(JSON.parse(await readFile(join(dir, '2024-06-07-local.json'), 'utf8'))).toMatchObject({
      veredictos: informe.veredictos, resumen: informe.resumen, rechazados: informe.rechazados,
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la ejecución informa código 2 cuando el pipeline aprueba un canario', async () => {
  const { dir, resultado } = await ejecutar(JSON.stringify({ ...casoMuestra(0), canario: true }));
  try {
    await expect(resultado).resolves.toMatchObject({
      resumen: { codigoSalida: 2, total: 0 }, mensaje: 'Ejecución inválida: un canario aprobó',
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('el conector usa fixtures aunque fetch falle', async () => {
  const fetch = vi.fn(() => { throw new Error('red prohibida'); });
  vi.stubGlobal('fetch', fetch);
  try {
    const conector = createFixtureConnector(dirFixtures);
    const lau = 'BOE-A-1994-26003';
    const ley30 = 'BOE-A-1992-26318';
    const [primera] = await conector.search({ tituloWords: ['arrendamientos'], textoPhrases: [] }, 1);
    expect(primera?.id).toBe(lau);
    const textoPhrases = ['libremente pactada por las partes', 'sorteo anual obligatorio'];
    expect(await conector.search({ tituloWords: ['arrendamientos'], textoPhrases }, 3)).toEqual([]);
    expect(await conector.search({
      tituloWords: ['inexistente'], textoPhrases: ['libremente pactada por las partes'],
    }, 3)).toEqual([]);
    expect(await conector.getMetadata(ley30)).toMatchObject({ id: ley30 });
    expect(await conector.getIndex(lau)).toContainEqual({ blockId: 'a9', titulo: 'Artículo 9' });
    expect(await conector.getFullText(lau)).toContainEqual(expect.objectContaining({ blockId: 'a9' }));
    expect(await conector.getBlock(lau, 'a9')).toEqual(evidencia('E1').block);
    expect((await conector.getBlock(ley30, 'a1')).blockId).toBe('a1');
    await expect(conector.getBlock(lau, 'a99')).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
