// NUEVO-PORQUE: prueba el sello y la validación del banco antes de invocar el pipeline.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import * as fixtures from '../../eval/fixtures';
import { comprobarArbolEvaluacion, describirRespuesta, ejecutarEvaluacion, ejecutarReplicas, opcionesEval } from '../../eval/run';
import { answerFromDraft } from '../../eval/judge';
import { migrate } from '../../src/cache/migrate';
import { parseIsoDate, type IsoDate } from '../../src/domain/types';
import { createAnthropicProvider } from '../../src/llm/anthropic';
import { createPgSpendStore } from '../../src/llm/budget';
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
    revisionGit: 'a'.repeat(40),
    ahora: () => new Date('2024-06-07T08:09:10Z'), modelo,
  };
  const resultado = ejecutarEvaluacion(opciones);
  return { dir, resultado, runQuestion, opciones };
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
      resumen: { total: 4, sinVeredicto: ['sin-fixture', 'sin-articulo', 'sin-version-vigente'], codigoSalida: 2 },
      rechazados: [
        { caseId: 'sin-fixture', motivo: 'Fixture ausente para BOE-A-1900-1' },
        { caseId: 'sin-articulo', motivo: 'Artículo ausente o ambiguo: BOE-A-1994-26003/9999' },
        { caseId: 'sin-version-vigente', motivo: 'La respuesta de oro no aprueba' },
      ],
    });
    expect(runQuestion).toHaveBeenCalledExactlyOnceWith(
      { question: casoMuestra(1).pregunta, history: casoMuestra(1).historial }, expect.any(Function),
    );
    expect(await readFile(join(dir, informe.archivo), 'utf8')).toBe(JSON.stringify(informe, null, 2) + '\n');
    expect((await readdir(dir)).sort()).toEqual([informe.archivo, 'PRERREGISTRO.md', 'casos.jsonl'].sort());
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

test('publica dos informes simultáneos con el mismo reloj y modelo, sin sobrescribir ni dejar temporales', async () => {
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'informe-'));
  const casosPath = join(dir, 'casos.jsonl');
  const prerregistroPath = join(dir, 'PRERREGISTRO.md');
  const salidaDir = join(dir, 'informes', 'v1');
  const runQuestion = vi.fn<RunQuestion>();
  const opciones = {
    casosPath, prerregistroPath, crearRunQuestion: () => runQuestion, salidaDir, umbral: 0.3,
    revisionGit: 'a'.repeat(40),
    ahora: () => new Date('2024-06-07T08:09:10Z'),
  };
  try {
    await writeFile(casosPath, '');
    const sha = createHash('sha256').update('').digest('hex').toUpperCase();
    await writeFile(prerregistroPath, `# Sello\r\nsha256:  ${sha}  \r\n`);
    const informes = await Promise.all([ejecutarEvaluacion(opciones), ejecutarEvaluacion({ ...opciones, umbral: 0.9 })]);
    const archivos = await readdir(salidaDir);
    expect(archivos).toHaveLength(2);
    expect(archivos).toEqual(informes.map((informe) => informe.archivo).sort());
    for (const informe of informes) {
      expect(informe.archivo).toMatch(/^2024-06-07T08-09-10\.000Z-.+-r1\.json$/u);
      expect(JSON.parse(await readFile(join(salidaDir, informe.archivo), 'utf8'))).toMatchObject({
        juez: 'juez-v2', sha256Bateria: sha.toLowerCase(), sha256Fixtures: expect.stringMatching(/^[a-f0-9]{64}$/u),
        revisionGit: 'a'.repeat(40),
        sha256CambiosGit: expect.stringMatching(/^[a-f0-9]{64}$/u), replica: 1, umbral: informe.umbral,
        modelo: 'sin-modelo', esfuerzoRedactor: 'medium', verificador: true,
      });
    }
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
    expect(informe.resumen).toMatchObject({ total: 3, sinVeredicto: ['malo'], codigoSalida: 2 });
    expect(JSON.parse(await readFile(join(dir, informe.archivo), 'utf8'))).toMatchObject({
      veredictos: informe.veredictos, resumen: informe.resumen, rechazados: informe.rechazados,
      respuestas: informe.respuestas,
    });
    expect(informe.respuestas.map((r) => r.caseId)).toEqual([casoMuestra(0).id, casoMuestra(1).id]);
    expect(informe.respuestas.every((r) => r.kind === 'answer' || r.kind === 'abstention')).toBe(true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la ejecución informa código 2 cuando el pipeline aprueba un caso marcado como canario', async () => {
  const canario = { ...casoMuestra(0), canario: true, borrador_oro: '' };
  const { dir, resultado } = await ejecutar(JSON.stringify(canario));
  try {
    await expect(resultado).resolves.toMatchObject({
      resumen: { codigoSalida: 2, total: 0 }, mensaje: 'Ejecución inválida: un canario aprobó',
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('registra una excepción del pipeline como caso sin veredicto y conserva el informe', async () => {
  const caso = casoMuestra(0);
  const { dir, resultado } = await ejecutar(JSON.stringify(caso), undefined, undefined, {
    crear: () => async () => { throw new Error('falló el pipeline'); },
  });
  try {
    await expect(resultado).resolves.toMatchObject({
      erroresPipeline: [{ caseId: caso.id, motivo: 'falló el pipeline' }],
      resumen: { sinVeredicto: [caso.id], erroresTecnicos: 1, codigoSalida: 2 },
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

test('la batería v1.1 usa su sello y ejecuta los cinco canarios', { timeout: 20_000 }, async () => {
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'v11-'));
  const runQuestion = vi.fn<RunQuestion>(async () => answerFromDraft('', [], 0.3));
  const opciones = {
    casosPath: 'eval/cases/v1.1.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md',
    crearRunQuestion: () => runQuestion, salidaDir: dir, umbral: 0.3,
    revisionGit: 'a'.repeat(40),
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

test('v1.2 detiene la evaluación si el oro de un canario aprueba', async () => {
  const canarioAprobable = { ...casoMuestra(0), canario: true };
  const { dir, resultado, runQuestion } = await ejecutar(
    JSON.stringify(canarioAprobable), undefined, undefined, { version: 'v1.2' },
  );
  try {
    await expect(resultado).rejects.toThrow('Un control del canario ejemplo-lau-9 aprueba');
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('v1.2 ejecuta los canarios marcados igual que v1.1', async () => {
  const sellada = (await readFile('eval/cases/v1.1.jsonl', 'utf8')).split('\n')
    .find((linea) => linea.includes('"canario":true'));
  expect(sellada).toBeDefined();
  const { dir, resultado, runQuestion } = await ejecutar(sellada ?? '', undefined, undefined, { version: 'v1.2' });
  try {
    await expect(resultado).resolves.toMatchObject({ rechazados: [], veredictos: [expect.objectContaining({ aprobado: false })] });
    expect(runQuestion).toHaveBeenCalledOnce();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lee batería y réplicas del CLI y valida sus argumentos antes de evaluar', () => {
  expect(opcionesEval([])).toEqual({ bateria: 'v1.1', replicas: 1 });
  expect(opcionesEval(['--bateria', 'v1.2', '--replicas', '3'])).toEqual({ bateria: 'v1.2', replicas: 3 });
  for (const args of [['--replicas', '0'], ['--replicas', '1.5'], ['--bateria', '../v1.2'], ['--replicas'], ['--otro']]) {
    expect(() => opcionesEval(args)).toThrow();
  }
});

test('la puerta de tres réplicas exige que apruebe también la de menor cobertura', { timeout: 20_000 }, async () => {
  const muestra = casoMuestra(0);
  const contenido = Array.from({ length: 100 }, (_, i) => JSON.stringify({ ...muestra, id: `rep-${i}` })).join('\n');
  const { dir, resultado, opciones } = await ejecutar(contenido);
  const oro = answerFromDraft(muestra.borrador_oro, [evidencia('E1')], 0.3);
  const abstencion = answerFromDraft('', [], 0.3);
  let llamadas = 0;
  const crearRunQuestion = () => async () => (++llamadas > 200 && llamadas <= 221 ? abstencion : oro);
  try {
    await resultado;
    const lote = await ejecutarReplicas({ ...opciones, crearRunQuestion, esfuerzoRedactor: 'high', verificador: false }, 3);
    expect(llamadas).toBe(300);
    expect(lote).toMatchObject({ aprobado: false, codigoSalida: 1 });
    expect(lote.informes.map(({ resumen }) => resumen.cobertura)).toEqual([1, 1, 0.79]);
    for (const [i, informe] of lote.informes.entries()) {
      expect(informe).toMatchObject({ replica: i + 1, esfuerzoRedactor: 'high', verificador: false });
      expect(informe.archivo).toContain(`-r${i + 1}.json`);
    }
    llamadas = 0;
    await expect(ejecutarReplicas({ ...opciones, crearRunQuestion }, 2)).resolves.toMatchObject({ aprobado: true, codigoSalida: 0 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('estima el lote por maxTokens y después por el último informe comparable, antes de llamar', { timeout: 20_000 }, async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(casoMuestra(0)));
  let coste = 0;
  let gastoAcumulado = 0;
  const precios = { entrada: 0.008, cacheRead: 0.0008, cacheWrite: 0.01, salida: 100 };
  const presupuesto = {
    topeEur: 1, precios,
    gastoAcumuladoEur: async () => gastoAcumulado, gastoEvaluacionEur: () => coste,
  };
  const crearRunQuestion = vi.fn((): RunQuestion => async (pregunta, emitir) => {
    coste += 0.1;
    return runQuestion(pregunta, emitir);
  });
  try {
    await resultado;
    const base = { ...opciones, presupuesto, crearRunQuestion };
    await expect(ejecutarReplicas(base, Number.MAX_SAFE_INTEGER + 1)).rejects.toThrow(/entero positivo/u);
    await expect(ejecutarEvaluacion({ ...base, presupuesto: { ...presupuesto, topeEur: 0 } })).rejects.toThrow(/gasto inválida/u);
    gastoAcumulado = NaN;
    await expect(ejecutarEvaluacion(base)).rejects.toThrow(/gasto acumulado/u);
    gastoAcumulado = 0;
    await writeFile(join(dir, '2024-06-07T08-09-10.000Z-malformado-r1.json'), '{');
    await expect(ejecutarReplicas(base, 2)).rejects.toThrow(/aprobación del propietario/u);
    expect(crearRunQuestion).not.toHaveBeenCalled();
    const primera = await ejecutarEvaluacion(base);
    expect(primera).toMatchObject({ costeEur: 0.1, estimacion: { origen: 'maxTokens' } });
    gastoAcumulado = 0.85;
    await expect(ejecutarReplicas(base, 2)).rejects.toThrow(/aprobación del propietario/u);
    expect(crearRunQuestion).toHaveBeenCalledOnce();
    const segunda = await ejecutarEvaluacion(base);
    expect(segunda.estimacion).toMatchObject({ origen: primera.archivo, costeEstimadoEur: 0.1 });
    const masReciente = '2024-06-07T08-09-10.000Z-mas-reciente-r1.json';
    const fechaReciente = new Date('2027-01-01T00:00:00Z');
    await writeFile(join(dir, masReciente), JSON.stringify({ ...segunda, costeEur: 0.2 }));
    await utimes(join(dir, masReciente), fechaReciente, fechaReciente);
    await expect(ejecutarEvaluacion(base)).rejects.toThrow(/estima 0\.2000/u);
    await expect(ejecutarEvaluacion({ ...base, verificador: false })).rejects.toThrow(/aprobación del propietario/u);
    await expect(ejecutarEvaluacion({
      ...base, presupuesto: { ...presupuesto, precios: { ...precios, entrada: 0.01 } },
    })).rejects.toThrow(/aprobación del propietario/u);
    expect(crearRunQuestion).toHaveBeenCalledTimes(2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.skipIf(!process.env.DATABASE_URL)('informa el coste liquidado de la evaluación según el registro de Postgres', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const schema = `t20_eval_${createHash('sha256').update(dir).digest('hex').slice(0, 20)}`;
  const connectionString = process.env.DATABASE_URL;
  const admin = new pg.Pool({ connectionString });
  const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
  try {
    await resultado;
    await admin.query(`CREATE SCHEMA ${schema}`);
    await migrate(pool, 'db/migrations');
    let gastoMicroEur = 0n;
    const spend = createPgSpendStore(pool, (micros: bigint) => { gastoMicroEur += micros; });
    await createPgSpendStore(pool).add({ provider: 'fixture', model: 'fixture', inTok: 0, outTok: 0, eur: 0.1 });
    const saldoInicial = await spend.totalEur();
    const precios = { entrada: 1, cacheRead: 1, cacheWrite: 1, salida: 1.5 };
    const llm = createAnthropicProvider({
      messages: { create: async () => ({
        content: [], stop_reason: 'end_turn', usage: { input_tokens: 90, output_tokens: 1 },
      }) },
      beta: { messages: { create: vi.fn() } },
    }, spend, {
      model: 'claude-haiku-5-5', budget: 5,
      prices: { input: precios.entrada, cacheRead: precios.cacheRead, cacheWrite: precios.cacheWrite, output: precios.salida },
    });
    const informe = await ejecutarEvaluacion({
      ...opciones,
      presupuesto: {
        topeEur: 5, precios, gastoAcumuladoEur: () => spend.totalEur(),
        gastoEvaluacionEur: () => Number(gastoMicroEur) / 1_000_000,
      },
      crearRunQuestion: () => async (pregunta, emitir) => {
        await llm.complete({ system: 'á'.repeat(500), messages: [], maxTokens: 100 });
        return runQuestion(pregunta, emitir);
      },
    });
    const diferenciaEur = Number(((await spend.totalEur()) - saldoInicial).toFixed(6));
    expect(diferenciaEur).toBe(0.000092);
    expect(informe.costeEur).toBe(diferenciaEur);
  } finally {
    await pool.end();
    try {
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await admin.end();
      await rm(dir, { recursive: true, force: true });
    }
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


test('la evaluación exige un estado limpio en las rutas consultadas', () => {
  expect(() => comprobarArbolEvaluacion('')).not.toThrow();
  for (const estado of [
    ' M src/pipeline/run.ts\n',
    'M  eval/run.ts\n',
    '?? tests/fixtures/boe/nuevo.json\n',
  ]) {
    expect(() => comprobarArbolEvaluacion(estado)).toThrow(/cambios sin comitear/u);
  }
});
