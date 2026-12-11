// NUEVO-PORQUE: prueba el sello y la validación del banco antes de invocar el pipeline.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import * as fixtures from '../../eval/fixtures';
import { describirRespuesta, ejecutarEvaluacion } from '../../eval/run';
import { answerFromDraft } from '../../eval/judge';
import { parseIsoDate, type IsoDate } from '../../src/domain/types';
import type { FinalAnswer, RunQuestion } from '../../src/pipeline/contrato';
import { createRunQuestion } from '../../src/pipeline/run';
import { casoMuestra, dirFixtures, evidencia, muestraPath } from './datos';

async function ejecutar(
  contenido: string | null, sello?: string | null, modelo?: string,
  { crear, version }: { crear?: (hoy: IsoDate) => RunQuestion; version?: string } = {},
) {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'eval-'));
  const casosPath = join(dir, `${version ?? 'casos'}.jsonl`);
  const prerregistroPath = join(dir, 'PRERREGISTRO.md');
  const runQuestion = vi.fn<RunQuestion>(async (_pregunta, emitir) => {
    emitir({ type: 'planning' });
    const caso = casoMuestra(0);
    return answerFromDraft(caso.borrador_oro, [evidencia('E1')], 0.3);
  });
  const sha = sello ?? createHash('sha256').update(contenido ?? '').digest('hex');
  if (contenido !== null) await writeFile(casosPath, contenido);
  const seccion = version === undefined ? '' : `## ${version}\n\n`;
  if (sello !== null) await writeFile(prerregistroPath, `# Sello\n\n${seccion}sha256: ${sha}\n`);
  const opciones = {
    casosPath, prerregistroPath, crearRunQuestion: crear ?? (() => runQuestion), umbral: 0.3, salidaDir: dir,
    ahora: () => new Date('2024-06-07T08:09:10Z'), modelo,
  };
  const resultado = ejecutarEvaluacion(opciones);
  return { dir, resultado, runQuestion };
}

test.each([
  ['0'.repeat(64), /no coincide/i],
  ['PENDIENTE', /pendiente/i],
  ['abc', /SHA-256 inválido/],
  [`${'a'.repeat(64)}\nsha256: ${'b'.repeat(64)}`, /una única línea sha256/],
])(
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

test.each([
  [null, undefined, 'casos.jsonl'],
  ['', null, 'PRERREGISTRO.md'],
] as const)('propaga el error de lectura del archivo de entrada ausente (%s, %s)', async (contenido, sello, archivo) => {
  const { dir, resultado, runQuestion } = await ejecutar(contenido, sello);
  try {
    await expect(resultado).rejects.toMatchObject({ code: 'ENOENT', path: join(dir, archivo) });
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([
  ['JSON mal formado', '{', SyntaxError],
  ['JSON ajeno al esquema', '{}', /version_esquema/],
  ['identificador duplicado', `${JSON.stringify(casoMuestra(0))}\r\n\r\n${JSON.stringify(casoMuestra(0))}`,
    /Identificador duplicado en línea 3: ejemplo-lau-9/],
] as const)('rechaza un banco sellado con %s', async (_nombre, contenido, error) => {
  const { dir, resultado, runQuestion } = await ejecutar(contenido);
  try {
    await expect(resultado).rejects.toThrow(error);
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rechaza una etiqueta de modelo con separadores de ruta', async () => {
  const { dir, resultado, runQuestion } = await ejecutar('', undefined, '../local');
  try {
    await expect(resultado).rejects.toThrow('Identificador de modelo inválido');
    expect(runQuestion).not.toHaveBeenCalled();
    expect((await readdir(dir)).sort()).toEqual(['PRERREGISTRO.md', 'casos.jsonl']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('registra los errores de evidencia y guarda el informe con la etiqueta de modelo predeterminada', async () => {
  const caso = casoMuestra(0);
  const [cita] = caso.citas_esperadas;
  const casos = [
    { ...caso, id: 'sin-fixture', citas_esperadas: [{ ...cita, norma_id: 'BOE-A-1900-1' }] },
    { ...caso, id: 'sin-articulo', citas_esperadas: [{ ...cita, articulo: '9999' }] },
    { ...caso, id: 'sin-version-vigente', fecha_referencia: '1900-01-01' },
    casoMuestra(1),
  ];
  const { dir, resultado, runQuestion } = await ejecutar(casos.map((c) => JSON.stringify(c)).join('\n'));
  try {
    const informe = await resultado;
    expect(informe).toMatchObject({
      fecha: '2024-06-07',
      modelo: 'sin-modelo',
      resumen: { total: 1 },
      rechazados: [
        { caseId: 'sin-fixture', motivo: 'Fixture ausente para BOE-A-1900-1' },
        { caseId: 'sin-articulo', motivo: 'Artículo ausente o ambiguo: BOE-A-1994-26003/9999' },
        { caseId: 'sin-version-vigente', motivo: 'La respuesta de oro no aprueba' },
      ],
    });
    expect(runQuestion).toHaveBeenCalledExactlyOnceWith(
      { question: casoMuestra(1).pregunta, history: casoMuestra(1).historial }, expect.any(Function),
    );
    const archivo = '2024-06-07-sin-modelo.json';
    expect(await readFile(join(dir, archivo), 'utf8')).toBe(JSON.stringify(informe, null, 2) + '\n');
    expect((await readdir(dir)).sort()).toEqual([archivo, 'PRERREGISTRO.md', 'casos.jsonl']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('registra el rechazo de un lector que devuelve un motivo sin objeto Error', async () => {
  const lector = vi.spyOn(fixtures, 'leerBloquesDeControl').mockRejectedValueOnce('control ilegible');
  try {
    const caso = casoMuestra(1);
    const { dir, resultado, runQuestion } = await ejecutar(JSON.stringify(caso));
    try {
      await expect(resultado).resolves.toMatchObject({
        rechazados: [{ caseId: caso.id, motivo: 'control ilegible' }],
        veredictos: [],
      });
      expect(runQuestion).not.toHaveBeenCalled();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  } finally {
    lector.mockRestore();
  }
});

test('crea el directorio de salida y limpia el temporal si falla el renombrado del informe', async () => {
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'informe-'));
  const casosPath = join(dir, 'casos.jsonl');
  const prerregistroPath = join(dir, 'PRERREGISTRO.md');
  const salidaDir = join(dir, 'informes', 'v1');
  const archivo = '2024-06-07-sin-modelo.json';
  const runQuestion = vi.fn<RunQuestion>();
  const opciones = {
    casosPath, prerregistroPath, crearRunQuestion: () => runQuestion, salidaDir, umbral: 0.3,
    ahora: () => new Date('2024-06-07T08:09:10Z'),
  };
  try {
    await writeFile(casosPath, '');
    const sha = createHash('sha256').update('').digest('hex').toUpperCase();
    await writeFile(prerregistroPath, `# Sello\r\nsha256:  ${sha}  \r\n`);
    await ejecutarEvaluacion(opciones);
    const destino = join(salidaDir, archivo);
    await rm(destino);
    await mkdir(destino);
    await expect(ejecutarEvaluacion(opciones)).rejects.toMatchObject({ syscall: 'rename', dest: destino });
    expect(await readdir(salidaDir)).toEqual([archivo]);
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('excluye los casos rechazados e informa el motivo en el archivo guardado', async () => {
  const muestra = await readFile(muestraPath, 'utf8');
  const malo = { ...casoMuestra(0), id: 'malo', borrador_oro: 'Afirmación sin cita.' };
  const { dir, resultado, runQuestion } = await ejecutar(muestra + JSON.stringify(malo), undefined, 'local');
  try {
    const informe = await resultado;
    expect(runQuestion).toHaveBeenCalledTimes(2);
    expect(runQuestion).toHaveBeenCalledWith(
      { question: casoMuestra(0).pregunta, history: [] }, expect.any(Function),
    );
    expect(runQuestion).toHaveBeenCalledWith(
      { question: casoMuestra(1).pregunta, history: casoMuestra(1).historial }, expect.any(Function),
    );
    expect(informe.rechazados).toEqual([{ caseId: 'malo', motivo: 'La respuesta de oro no aprueba' }]);
    expect(informe.resumen.total).toBe(2);
    expect(JSON.parse(await readFile(join(dir, '2024-06-07-local.json'), 'utf8'))).toMatchObject({
      veredictos: informe.veredictos, resumen: informe.resumen, rechazados: informe.rechazados,
      respuestas: informe.respuestas,
    });
    expect(informe.respuestas.map((r) => r.caseId)).toEqual([casoMuestra(0).id, casoMuestra(1).id]);
    expect(informe.respuestas.every((r) => r.kind === 'answer' || r.kind === 'abstention')).toBe(true);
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

test('el pipeline usa el hoy de cada caso cuando las preguntas no dan fecha', async () => {
  const casos = [casoMuestra(0), { ...casoMuestra(1), fecha_referencia: parseIsoDate('2025-03-10') }];
  const fechasUsadas: IsoDate[] = [];
  const { dir, resultado } = await ejecutar(casos.map((c) => JSON.stringify(c)).join('\n'), undefined, undefined, {
    crear: (hoy) => createRunQuestion({
      today: () => { fechasUsadas.push(hoy); return hoy; },
      llm: { complete: async () => '{}' }, connectors: [], failedRatioThreshold: 0.3, maxEvidence: 8,
    }),
  });
  try {
    expect(await resultado).toMatchObject({ rechazados: [], resumen: { total: 2 } });
    expect(fechasUsadas).toEqual(casos.map((c) => c.fecha_referencia));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la batería v1.1 usa su sello y ejecuta los cinco canarios', async () => {
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'v11-'));
  const runQuestion = vi.fn<RunQuestion>(async () => answerFromDraft('', [], 0.3));
  const opciones = {
    casosPath: 'eval/cases/v1.1.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md',
    crearRunQuestion: () => runQuestion, salidaDir: dir, umbral: 0.3,
    ahora: () => new Date('2024-06-07T08:09:10Z'),
  };
  try {
    const informe = await ejecutarEvaluacion(opciones);
    expect(informe.rechazados).toEqual([]);
    expect(informe.resumen).toMatchObject({ total: 100, canarioAprobado: false });
    expect(informe.veredictos).toHaveLength(105);
    expect(runQuestion).toHaveBeenCalledTimes(105);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('v1.1 detiene la evaluación si el oro de un canario aprueba', async () => {
  const canarioAprobable = { ...casoMuestra(0), canario: true };
  const { dir, resultado, runQuestion } = await ejecutar(
    JSON.stringify(canarioAprobable), undefined, undefined, { version: 'v1.1' },
  );
  try {
    await expect(resultado).rejects.toThrow('Un control del canario ejemplo-lau-9 aprueba');
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('el conector usa fixtures aunque fetch falle', async () => {
  const fetch = vi.fn(() => { throw new Error('red prohibida'); });
  vi.stubGlobal('fetch', fetch);
  try {
    const conector = fixtures.createFixtureConnector(dirFixtures);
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

test('describirRespuesta guarda el texto, la fecha y las evidencias de una respuesta, y el motivo de una abstención', () => {
  const e = evidencia('E1');
  const respuesta: FinalAnswer = {
    kind: 'answer', text: 'Dice «x» [E1].', evidence: [e], notices: [],
    audit: { sentences: [{ kind: 'ok', text: 'a', refs: ['E1'] }, { kind: 'removed', text: 'b', reason: 'sin_cita' }],
      failedRatio: 0.5, abstain: false, finalText: 'a' },
  };
  expect(describirRespuesta('c1', respuesta)).toEqual({
    caseId: 'c1', kind: 'answer', text: 'Dice «x» [E1].', refDate: '2024-03-01',
    evidencias: [{ ref: 'E1', normaId: e.norma.id, blockId: e.block.blockId, idNorma: e.version.idNorma,
      fechaVigencia: e.version.fechaVigencia }],
    quitadas: ['sin_cita'],
  });
  expect(describirRespuesta('c2', {
    kind: 'abstention', reason: 'sin_evidencia', message: 'No consta', tried: [], candidates: [], notices: [],
  })).toEqual({ caseId: 'c2', kind: 'abstention', reason: 'sin_evidencia', text: 'No consta' });
});

test('describirRespuesta sin evidencias deja la fecha en null', () => {
  const sinEvidencia: FinalAnswer = {
    kind: 'answer', text: '', evidence: [], notices: [],
    audit: { sentences: [], failedRatio: 0, abstain: false, finalText: '' },
  };
  expect(describirRespuesta('c3', sinEvidencia)).toMatchObject({ refDate: null, evidencias: [], quitadas: [] });
});
