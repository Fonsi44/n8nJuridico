// NUEVO-PORQUE: prueba el sello y la validación del banco antes de invocar el pipeline.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import * as fixtures from '../../eval/fixtures';
import { ejecutarEvaluacion } from '../../eval/run';
import { answerFromDraft } from '../../eval/judge';
import type { RunQuestion } from '../../src/pipeline/contrato';
import { casoMuestra, dirFixtures, evidencia, muestraPath } from './datos';

async function ejecutar(contenido: string | null, sello?: string | null, modelo?: string) {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'eval-'));
  const casosPath = join(dir, 'casos.jsonl');
  const prerregistroPath = join(dir, 'PRERREGISTRO.md');
  const runQuestion = vi.fn<RunQuestion>(async (_pregunta, emitir) => {
    emitir({ type: 'planning' });
    const caso = casoMuestra(0);
    return answerFromDraft(caso.borrador_oro, [evidencia('E1')], 0.3);
  });
  const sha = sello ?? createHash('sha256').update(contenido ?? '').digest('hex');
  if (contenido !== null) await writeFile(casosPath, contenido);
  if (sello !== null) await writeFile(prerregistroPath, `# Sello\n\nsha256: ${sha}\n`);
  const resultado = ejecutarEvaluacion({
    casosPath, prerregistroPath, runQuestion, umbral: 0.3, salidaDir: dir,
    ahora: () => new Date('2024-06-07T08:09:10Z'), modelo,
  });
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
    casosPath, prerregistroPath, runQuestion, salidaDir, umbral: 0.3,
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
