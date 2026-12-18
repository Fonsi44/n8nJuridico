// NUEVO-PORQUE: prueba el sello y la validación del banco antes de invocar el pipeline.
import { createHash, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import pg from 'pg';
import { assert, expect, test, vi } from 'vitest';
import * as fixtures from '../../eval/fixtures';
import { comprobarArbolEvaluacion, describirRespuesta, ejecutarEvaluacion, ejecutarReplicas, limitarModeloEval, opcionesEval, vigilarBoe } from '../../eval/run';
import { answerFromDraft } from '../../eval/judge';
import { migrate } from '../../src/cache/migrate';
import { parseIsoDate, type IsoDate } from '../../src/domain/types';
import { createAnthropicProvider, type AnthropicClient } from '../../src/llm/anthropic';
import { createPgSpendStore, type SpendReservation } from '../../src/llm/budget';
import { depositarObservacion } from '../../src/llm/observacion';
import { LlmUnavailableError, type LlmProvider } from '../../src/llm/provider';
import { comprobarImplicacion } from '../../src/pipeline/implicacion';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import { VerificacionSchema, VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import { SourceUnavailableError } from '../../src/sources/types';
import * as contrato from '../../src/pipeline/contrato';
import type { FinalAnswer, MotivoAbstencion, RunQuestion } from '../../src/pipeline/contrato';
import { createRunQuestion } from '../../src/pipeline/run';
import { casoMuestra, dirFixtures, evidencia, muestraPath } from './datos';

vi.mock(import('node:fs/promises'), async importar => {
  const fs = await importar();
  return { ...fs, rm: vi.fn(fs.rm) };
});

vi.mock(import('node:crypto'), async importar => {
  const crypto = await importar();
  return { ...crypto, randomUUID: vi.fn(crypto.randomUUID) };
});

async function prepararEvaluacion(
  contenido: string | null, sello?: string | null, modelo?: string,
  { crear, version }: { crear?: Parameters<typeof ejecutarEvaluacion>[0]['crearRunQuestion']; version?: string } = {},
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
  return { dir, runQuestion, opciones };
}

async function ejecutar(...args: Parameters<typeof prepararEvaluacion>) {
  const { dir, runQuestion, opciones } = await prepararEvaluacion(...args);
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
        juez: 'juez-v3', sha256Bateria: sha.toLowerCase(), sha256Fixtures: expect.stringMatching(/^[a-f0-9]{64}$/u),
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

const version9 = {
  normaId: 'BOE-A-1994-26003', blockId: 'a9', marcaFicha: '20261113T084105Z',
  fechaReferencia: parseIsoDate('2024-03-01'), idNorma: 'BOE-A-2019-3108',
  fechaVigencia: parseIsoDate('2019-03-06'), fechaPublicacion: parseIsoDate('2019-03-05'),
  huellaPasaje: '284a3636d3b33a28ddbfa8b6e71a3c8c1bb57196f432f920a70ea3b4e7f8fec2',
};

const version9Anterior = {
  ...version9, fechaReferencia: parseIsoDate('2015-01-02'), idNorma: 'BOE-A-2013-5941',
  fechaVigencia: parseIsoDate('2013-06-06'), fechaPublicacion: parseIsoDate('2013-06-05'),
  huellaPasaje: '0ca7de2bc4c081d9a4b3fd164326408962921a0b280130fabc842a6eb33f8fde',
};
const version1 = {
  ...version9, blockId: 'a1', idNorma: 'BOE-A-1994-26003',
  fechaVigencia: parseIsoDate('1995-01-01'), fechaPublicacion: parseIsoDate('1994-11-25'),
  huellaPasaje: '142ba6024d3b3b8ac5b49ac4be487f11fb8433eced6f08a67eaac00d634cd3df',
};
const camposVersion = [
  'normaId', 'blockId', 'idNorma', 'fechaVigencia', 'fechaPublicacion', 'fechaReferencia', 'marcaFicha', 'huellaPasaje',
];
const claves = ['BOE-A-1994-26003#a9', 'BOE-A-1994-26003#a1', 'BOE-A-1994-26003#a9', 'BOE-A-1994-26003#a9'];
const versiones = [version9Anterior, version1, version9, version9Anterior];
const senuelo = 'El mirlo descansa en la higuera';

function prepararEmision(destino: 'proyeccion' | 'evaluador') {
  let accesos = 0;
  const lecturas: Array<string | symbol> = [];
  const originales = [version9Anterior, version1, version9].map(version => ({
    type: 'evidencia' as const, ...version,
    get notaAjena() { accesos++; return senuelo; },
  }));
  const distintos = originales.map(original => new Proxy(original, {
    get(objeto, campo) {
      // Solo el evaluador necesita discriminar el evento antes de proyectarlo.
      if (campo !== 'type' || destino === 'proyeccion') lecturas.push(campo);
      return Reflect.get(objeto, campo);
    },
    ownKeys() { throw new Error('No se puede enumerar el evento'); },
    set: () => false, defineProperty: () => false, deleteProperty: () => false,
  }));
  const eventos = distintos.concat(distintos.slice(0, 1));
  return {
    eventos,
    cambiarOriginales() {
      for (const original of originales) {
        Object.assign(original, {
          normaId: 'otra', blockId: 'otro', idNorma: 'distinta', marcaFicha: 'posterior', huellaPasaje: 'otra',
          fechaPublicacion: '2000-01-01', fechaVigencia: '2000-01-02', fechaReferencia: '2000-01-03',
        });
      }
    },
    comprobarLecturas() {
      expect(accesos).toBe(0);
      expect(lecturas).toEqual(eventos.flatMap(() => camposVersion));
    },
  };
}

function comprobarVersiones(copias: contrato.VersionPrevia[]) {
  expect(copias[0]).not.toBe(copias[3]);
  for (const copia of copias) {
    expect(Reflect.ownKeys(copia)).toEqual(camposVersion);
    expect(copia).not.toHaveProperty('type');
    expect(copia).not.toHaveProperty('notaAjena');
    expect(JSON.stringify(copia)).not.toContain(senuelo);
  }
  expect(copias).toStrictEqual(versiones);
}

test('proyectarEvidencia lee una vez cada dato y conserva copias independientes en orden', () => {
  expect(typeof contrato.proyectarEvidencia).toBe('function');
  const emision = prepararEmision('proyeccion');
  const proyecciones = emision.eventos.map(evento => contrato.proyectarEvidencia(evento));
  emision.cambiarOriginales();
  proyecciones.forEach((proyeccion, i) => {
    expect(proyeccion.version === emision.eventos[i]).toBe(false);
    expect(Reflect.ownKeys(proyeccion)).toEqual(['clave', 'version']);
  });
  expect(proyecciones.map(p => p.clave)).toEqual(claves);
  comprobarVersiones(proyecciones.map(p => p.version));
  emision.comprobarLecturas();
});

test('el evaluador proyecta cada evidencia al recibirla y publica las dos listas en el mismo orden', { timeout: 35_000 }, async () => {
  const emision = prepararEmision('evaluador');
  const observar = vi.spyOn(contrato, 'proyectarEvidencia');
  try {
    const { dir, resultado } = await ejecutar(JSON.stringify(casoMuestra(0)), undefined, undefined, {
      crear: () => async (_, emitir) => {
        emitir({ type: 'planning' });
        emitir({ type: 'candidata', normaId: version9.normaId });
        emitir({ type: 'fetching', normaId: version9.normaId, blockId: version9.blockId });
        for (const evento of emision.eventos) emitir(evento);
        emision.cambiarOriginales();
        return abstencion('sin_evidencia');
      },
    });
    try {
      const { archivo, respuestas } = await resultado;
      const guardado = await readFile(join(dir, archivo), 'utf8');
      const [detalle] = respuestas;
      assert.isDefined(detalle);
      expect(detalle.bloquesPrevios).toEqual(claves);
      comprobarVersiones(detalle.versionesPrevias);
      const [publicado] = JSON.parse(guardado).respuestas;
      expect(publicado.bloquesPrevios).toEqual(claves);
      comprobarVersiones(publicado.versionesPrevias);
      expect(guardado).not.toContain(senuelo);
      expect(guardado).not.toContain('notaAjena');
      expect(observar.mock.calls.length).toBe(emision.eventos.length);
      emision.eventos.forEach((evento, i) => {
        expect(observar.mock.calls[i]?.[0] === evento).toBe(true);
        expect(detalle.versionesPrevias[i] === evento).toBe(false);
        expect(detalle.versionesPrevias[i]).toBe(observar.mock.results[i]?.value.version);
      });
      emision.comprobarLecturas();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  } finally {
    observar.mockRestore();
  }
});

test.each([version9Anterior, version9])('conserva la versión de a9 rechazada a $fechaReferencia', { timeout: 35_000 }, async version => {
  const muestra = casoMuestra(0);
  const caso = {
    ...muestra, pregunta: '¿Qué dispone el art. 9 de la LAU?', fecha_referencia: version.fechaReferencia,
    citas_esperadas: muestra.citas_esperadas.map(cita => ({ ...cita, version_fecha_vigencia: version.fechaVigencia })),
  };
  const pasos = [{
    standaloneQuestion: caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia,
    normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }], keyTerms: [],
  }, { responde: false, refs: [], motivo: 'Prueba', fragmento: '' }];
  const { dir, resultado } = await ejecutar(JSON.stringify(caso), undefined, undefined, {
    crear: (hoy, connector) => createRunQuestion({
      llm: { complete: async () => JSON.stringify(pasos.shift()) }, connectors: [connector], today: () => hoy,
      failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true,
    }),
  });
  try {
    const { archivo } = await resultado;
    const { respuestas } = JSON.parse(await readFile(join(dir, archivo), 'utf8'));
    expect(respuestas).toMatchObject([{
      kind: 'abstention', reason: 'sin_evidencia', veredictoVerificador: false,
      bloquesPrevios: ['BOE-A-1994-26003#a9'],
    }]);
    expect(respuestas[0].versionesPrevias).toEqual([version]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([true, false])('el informe conserva la selección anterior al verificador (responde=%s)', { timeout: 35_000 }, async responde => {
  const caso = { ...casoMuestra(0), pregunta: 'En marzo de 2024, ¿qué disponen el art. 1 y el art. 9 de la LAU?' };
  const plan = {
    standaloneQuestion: caso.pregunta,
    ambito: 'civil', refDate: caso.fecha_referencia,
    normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
    keyTerms: [],
  };
  const complete = vi.fn<LlmProvider['complete']>()
    .mockResolvedValueOnce(JSON.stringify(plan))
    .mockResolvedValueOnce(JSON.stringify({
      responde, refs: responde ? ['E1', 'E2'] : [], motivo: 'Revisión de la evidencia',
      fragmento: responde ? 'La duración del arrendamiento será libremente pactada por las partes.' : '',
    }))
    .mockResolvedValueOnce(caso.borrador_oro.replace('[E1]', '[E2]'));
  const { dir, resultado } = await ejecutar(JSON.stringify(caso), undefined, undefined, {
    crear: (hoy, connector) => createRunQuestion({
      llm: { complete }, connectors: [connector], today: () => hoy,
      failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true,
    }),
  });
  try {
    const { archivo } = await resultado;
    const informe = JSON.parse(await readFile(join(dir, archivo), 'utf8'));
    expect(informe.respuestas[0].versionesPrevias).toEqual([version1, version9]);
    expect(informe).toMatchObject({
      respuestas: [{
        caseId: caso.id, candidatasPipeline: ['BOE-A-1994-26003'],
        bloquesPrevios: ['BOE-A-1994-26003#a1', 'BOE-A-1994-26003#a9'],
        veredictoVerificador: responde,
        ...(responde ? { kind: 'answer', evidencias: [{ ref: 'E2', blockId: 'a9' }] }
          : { kind: 'abstention', reason: 'sin_evidencia' }),
      }],
    });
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
  expect(opcionesEval([])).toEqual({ bateria: 'v1.1', replicas: 1, concurrencia: 1 });
  expect(opcionesEval(['--bateria', 'v1.2', '--replicas', '3'])).toEqual({ bateria: 'v1.2', replicas: 3, concurrencia: 1 });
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
    expect(lote.informes.map(({ resumen }) => resumen)).toMatchObject([
      { cobertura: 1 }, { cobertura: 1 }, { cobertura: 0.79 },
    ]);
    expect(lote.informes.every(({ resumen }) => !resumen.v1Aprobada)).toBe(true);
    for (const [i, informe] of lote.informes.entries()) {
      expect(informe).toMatchObject({ replica: i + 1, esfuerzoRedactor: 'high', verificador: false });
      expect(informe.archivo).toContain(`-r${i + 1}.json`);
    }
    llamadas = 0;
    await expect(ejecutarReplicas({ ...opciones, crearRunQuestion }, 2)).resolves.toMatchObject({ aprobado: true, aprobadoDesarrollo: true, v1Aprobada: false, codigoSalida: 0 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('estima el lote por maxTokens aunque el último informe comparable sea más barato', { timeout: 20_000 }, async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(casoMuestra(0)));
  let coste = 0;
  let gastoAcumulado = 0;
  const precios = { entrada: 0.008, cacheRead: 0.0008, cacheWrite: 0.01, salida: 100 };
  const presupuesto = {
    topeEur: 1.3, precios,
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
    await expect(ejecutarEvaluacion(base)).rejects.toThrow(/aprobación del propietario/u);
    expect(crearRunQuestion).toHaveBeenCalledOnce();
    gastoAcumulado = 0;
    const segunda = await ejecutarEvaluacion({ ...base, implicacion: true, presupuesto: { ...presupuesto, topeEur: 10 } });
    expect(segunda.implicacion).toBe(true);
    expect(segunda.huellaConfiguracion).not.toBe(primera.huellaConfiguracion);
    expect(segunda.estimacion!.costeEstimadoEur).toBeGreaterThan(primera.estimacion!.costeEstimadoEur);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

async function conEsquemaEval(dir: string, comprobar: (pool: pg.Pool) => Promise<void>) {
  const schema = `t20_eval_${createHash('sha256').update(dir).digest('hex').slice(0, 20)}`;
  const connectionString = process.env.DATABASE_URL;
  const admin = new pg.Pool({ connectionString });
  const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    await migrate(pool, 'db/migrations');
    await comprobar(pool);
  } finally {
    await pool.end();
    try {
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await admin.end();
      await rm(dir, { recursive: true, force: true });
    }
  }
}

test.skipIf(!process.env.DATABASE_URL)('informa el coste liquidado de la evaluación según el registro de Postgres', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(casoMuestra(0)));
  await conEsquemaEval(dir, async pool => {
    await resultado;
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
  });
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
  })).toEqual({ caseId: 'c2', kind: 'abstention', reason: 'sin_evidencia', text: 'No consta', intentos: [], candidatas: [] });
  expect(describirRespuesta('c4', {
    kind: 'abstention', reason: 'sin_evidencia', message: 'No consta', notices: [],
    tried: [{ source: 'boe', terms: 'arrendamientos fianza' }],
    candidates: [{ source: 'boe', id: 'BOE-A-1994-26003', titulo: 'Ley 29/1994', fechaVigencia: null } as never],
  })).toMatchObject({ intentos: ['boe: arrendamientos fianza'], candidatas: ['BOE-A-1994-26003'] });
});

test('describirRespuesta conserva la causa técnica de la abstención en el informe JSON', () => {
  const causaTecnica = { sitio: 'conexion', clase: 'APIConnectionTimeoutError', estadoHttp: null } as const;
  const respuesta: FinalAnswer = {
    kind: 'abstention', reason: 'llm_no_disponible', message: 'El modelo no responde.',
    tried: [], candidates: [], notices: [], causaTecnica,
  };
  expect(JSON.parse(JSON.stringify(describirRespuesta('c5', respuesta)))).toMatchObject({ causaTecnica });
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

function abstencion(reason: MotivoAbstencion): FinalAnswer {
  return { kind: 'abstention', reason, message: reason, tried: [], candidates: [], notices: [] };
}

test('reintenta únicamente la fuente en vivo e informa las técnicas y fechas por precisar', async () => {
  const casos = Array.from({ length: 4 }, (_, i) => ({ ...casoMuestra(0), id: `vivo-${i}`, pregunta: `P ${i}` }));
  const { dir, resultado, opciones } = await ejecutar(casos.map((caso) => JSON.stringify(caso)).join('\n'));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const consultas = ['2024-06-07T08:09:10.000Z'];
  const esperar = vi.fn(async () => {});
  const ejecuciones = vi.fn<RunQuestion>().mockResolvedValue(abstencion('fuente_no_disponible'))
    .mockResolvedValueOnce(abstencion('llm_no_disponible'))
    .mockResolvedValueOnce(abstencion('presupuesto'))
    .mockResolvedValueOnce(abstencion('fecha_por_precisar'));
  try {
    await resultado;
    const informe = await ejecutarEvaluacion({
      ...opciones, boe: { connector, consultas, bloqueo: () => undefined }, esperar, crearRunQuestion: () => ejecuciones,
    });
    expect(ejecuciones).toHaveBeenCalledTimes(6);
    expect(esperar.mock.calls).toEqual([[1000], [2000]]);
    expect(informe).toMatchObject({
      consultasBoe: consultas, resumen: { tecnicas: 3, reintentos: 2, codigoSalida: 2,
        abstencionesPorMotivo: { fuente_no_disponible: 1, llm_no_disponible: 1, presupuesto: 1, fecha_por_precisar: 1 } },
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([403, 429])('HTTP %i detiene el lote y su transporte no vuelve a pedir al BOE', async (status) => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(null, { status }));
  const vigilado = vigilarBoe(fetch, opciones.ahora);
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const esperar = vi.fn(async () => {});
  const crearRunQuestion = vi.fn((): RunQuestion => async () => {
    const consulta = vigilado.fetch('https://www.boe.es/');
    if (status === 403) await consulta;
    else await consulta.catch(() => {});
    return abstencion('fuente_no_disponible');
  });
  try {
    await resultado;
    const lote = await ejecutarReplicas({ ...opciones, boe: { ...vigilado, connector }, crearRunQuestion, esperar }, 3);
    expect(lote.informes).toHaveLength(1);
    expect(lote.informes[0]).toMatchObject({
      corteBoe: { caseId: casoMuestra(0).id, motivo: `BOE respondió HTTP ${status}` },
      consultasBoe: ['2024-06-07T08:09:10.000Z'], resumen: { codigoSalida: 2, reintentos: 0 },
    });
    await expect(vigilado.fetch('https://www.boe.es/')).rejects.toThrow(String(status));
    expect(fetch).toHaveBeenCalledOnce();
    expect(esperar).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la validación en vivo conserva la deriva separada y no evalúa ese caso', async () => {
  const caso = casoMuestra(0);
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(caso));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const leer = vi.spyOn(connector, 'getFullText').mockResolvedValue([]);
  try {
    await resultado;
    runQuestion.mockClear();
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined } });
    expect(leer).toHaveBeenCalledWith(caso.citas_esperadas[0]!.norma_id);
    expect(runQuestion).not.toHaveBeenCalled();
    expect(informe).toMatchObject({
      deriva: [{ caseId: caso.id, motivo: expect.stringContaining('ausente o ambiguo') }],
      rechazados: [], veredictos: [], duracionEstimadaSegundos: 50,
      resumen: { aprobados: 0, erroresTecnicos: 0, codigoSalida: 1 },
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([undefined, 'busqueda'] as const)('con etapa %s basta una técnica de cien para parar el lote en vivo', async (etapa) => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(100), undefined, undefined, { version: 'v1.2' });
  const boe = { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => undefined };
  try {
    expect((await resultado).resumen).toMatchObject({ v1Aprobada: false, aprobadoDesarrollo: true });
    const base = { ...opciones, etapa, boe };
    const limpio = await ejecutarReplicas(base, 3);
    expect(limpio).toMatchObject({ codigoSalida: 0, v1Aprobada: !etapa, aprobadoDesarrollo: false });
    expect(limpio.informes).toHaveLength(3);
    for (const informe of limpio.informes) {
      expect(informe.resumen).toMatchObject({ erroresTecnicos: 0, v1Aprobada: !etapa });
      expect(JSON.parse(await readFile(join(dir, informe.archivo), 'utf8'))).toEqual(informe);
    }
    runQuestion.mockClear().mockResolvedValueOnce(abstencion('presupuesto'));
    const invalida = await ejecutarReplicas(base, 3);
    expect(invalida).toMatchObject({ codigoSalida: 2, v1Aprobada: false, aprobadoDesarrollo: false });
    expect(invalida.informes).toHaveLength(1);
    expect(invalida.informes[0].resumen).toMatchObject({ erroresTecnicos: 1, codigoSalida: 2 });
    expect(runQuestion).toHaveBeenCalledTimes(100);
    expect((await readdir(dir)).filter(f => f.endsWith('.pendiente'))).toEqual([]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

function presupuestoPrueba(gastoEvaluacionEur: () => number) {
  return {
    topeEur: 1000, precios: { entrada: 1, cacheRead: 1, cacheWrite: 1, salida: 1 },
    gastoAcumuladoEur: async () => 0, gastoEvaluacionEur,
  };
}

function leerPendientes(dir: string, excluir?: string) {
  return readdirSync(dir).filter(f => f.endsWith('.pendiente') && join(dir, f) !== excluir).sort().map(f => {
    const informe = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    expect(f).toBe(informe.archivo + '.pendiente');
    return informe;
  });
}

test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1').each([2, 3])('al fallar r%i conserva las anteriores con sus cargos en Postgres', async (fallida) => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(100));
  await conEsquemaEval(dir, async pool => {
    const control = await resultado;
    let micros = 0n;
    const spend = createPgSpendStore(pool, cargo => { micros += cargo; });
    let lecturas = 0;
    let replica = 0;
    const alEmpezar: ReturnType<typeof leerPendientes>[] = [];
    const presupuesto = presupuestoPrueba(() => {
      if (lecturas++ % 2 === 0) {
        replica++;
        alEmpezar.push(leerPendientes(dir));
        if (replica === fallida) throw new Error('fallo fuera del caso');
      }
      return Number(micros) / 1_000_000;
    });
    const crearRunQuestion = (): RunQuestion => async (pregunta, emitir) => {
      if (pregunta.question === 'Pregunta 0') {
        await spend.add({ provider: 'fixture', model: 'r' + replica, inTok: 1, outTok: 1, eur: replica / 100 });
      }
      return runQuestion(pregunta, emitir);
    };
    await expect(ejecutarReplicas({ ...opciones, presupuesto, crearRunQuestion }, 3)).rejects.toThrow('fallo fuera del caso');
    const pendientes = leerPendientes(dir);
    expect(pendientes).toHaveLength(fallida - 1);
    expect((await readdir(dir)).filter(f => f.endsWith('.json'))).toEqual([control.archivo]);
    for (const [i, informe] of pendientes.entries()) {
      const r = i + 1;
      expect(alEmpezar[r]).toEqual(pendientes.slice(0, r));
      const { rows } = await pool.query('SELECT eur FROM llm_spend WHERE model = $1', ['r' + r]);
      expect(rows).toHaveLength(1);
      expect(informe).toMatchObject({
        lote: pendientes[0].lote, replica: r, replicas: 3, archivo: pendientes[0].lote + '-r' + r + '.json',
        veredictos: control.veredictos, costeEur: Number(rows[0].eur),
        resumen: { codigoSalida: 0, v1Aprobada: false, aprobadoDesarrollo: false },
      });
    }
  });
});

test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1').each([
  { corte: 2, total: 55, saldo: 38 },
  { corte: 3, total: 75, saldo: 18 },
])('corte tras asentar cargos en r$corte concilia pendientes y libro', async ({ corte, total, saldo }) => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(100));
  await conEsquemaEval(dir, async pool => {
    let micros = 0n;
    const spend = createPgSpendStore(pool, cargo => { micros += cargo; });
    const tope = 100 / 1_000_000;
    const reservas = async () => (await pool.query('SELECT id, micros::int FROM llm_spend_reservations')).rows;
    assert.isNotNull(await spend.reserve(7 / 1_000_000, tope));
    const ajena = await reservas();
    expect(ajena).toEqual([{ id: expect.anything(), micros: 7 }]);

    let replica = 0;
    let lecturas = 0;
    const llamadas: number[] = [];
    const liquidadas: number[] = [];
    const presupuesto = presupuestoPrueba(() => {
      if (lecturas++ % 2 === 0) replica++;
      else if (replica === corte && liquidadas.at(-1) === corte) throw new Error('corte al leer el gasto final');
      return Number(micros) / 1_000_000;
    });
    const crearRunQuestion = (): RunQuestion => async (pregunta, emitir) => {
      if (pregunta.question === 'Pregunta 0') {
        llamadas.push(replica);
        const reserva = await spend.reserve(60 / 1_000_000, tope);
        assert.isNotNull(reserva);
        const cargo = replica === corte ? 45 : replica * 10;
        await reserva.settle([{ provider: 'fixture', model: 'r' + replica, inTok: 1, outTok: 1, eur: cargo / 1_000_000 }]);
        liquidadas.push(replica);
      }
      return runQuestion(pregunta, emitir);
    };
    await expect(ejecutarReplicas({ ...opciones, presupuesto, crearRunQuestion }, 3))
      .rejects.toThrow('corte al leer el gasto final');
    const iniciadas = corte === 2 ? [1, 2] : [1, 2, 3];
    expect(lecturas).toBe(corte * 2);
    expect(llamadas).toEqual(iniciadas);
    expect(liquidadas).toEqual(iniciadas);
    expect(runQuestion).toHaveBeenCalledTimes(100 * corte);

    const pendientes = leerPendientes(dir);
    expect(pendientes).toHaveLength(corte - 1);
    expect((await readdir(dir)).filter(f => f.endsWith('.json'))).toEqual([]);
    const { rows } = await pool.query<{ model: string; micros: number; total: number }>(
      'SELECT model, (eur * 1000000)::int AS micros, (SUM(eur) OVER () * 1000000)::int AS total FROM llm_spend ORDER BY model',
    );
    expect(rows).toEqual(iniciadas.map(r => ({ model: 'r' + r, micros: r === corte ? 45 : r * 10, total })));
    const parcial = rows.at(-1);
    assert.isDefined(parcial);
    const costes = pendientes.map((informe, i) => {
      const asiento = rows[i];
      assert.isDefined(asiento);
      expect(informe).toMatchObject({
        lote: pendientes[0].lote, replica: i + 1, replicas: 3, archivo: pendientes[0].lote + '-r' + (i + 1) + '.json',
        costeEur: asiento.micros / 1_000_000,
        resumen: { codigoSalida: 0, v1Aprobada: false, aprobadoDesarrollo: false },
      });
      return Math.round(informe.costeEur * 1_000_000);
    });
    const cotejar = (aportes: number[]) => {
      expect(aportes.reduce((suma, aporte) => suma + aporte, 0)).toBe(parcial.total);
    };
    expect(() => cotejar(costes)).toThrow(expect.objectContaining({
      name: 'AssertionError', actual: total - 45, expected: total,
    }));
    cotejar([...costes, parcial.micros]);

    expect(await reservas()).toEqual(ajena);
    expect(await spend.reserve((saldo + 1) / 1_000_000, tope)).toBeNull();
    const maxima = await spend.reserve(saldo / 1_000_000, tope);
    assert.isNotNull(maxima);
    await maxima.release();
    expect(await reservas()).toEqual(ajena);
  });
});

test.each([0, 1, 2, 3, 4, 5, 6, 7])('agota la limpieza del lote publicado con máscara de fallos %i', async mascara => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(100), undefined, undefined, { version: 'v1.2' });
  const real = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises');
  try {
    await writeFile(join(dir, 'otro-r1.json.pendiente'), 'ajeno');
    const previos = (await readdir(dir)).map(nombre => [nombre, readFileSync(join(dir, nombre), 'utf8')] as const);
    const intentos: string[] = [];
    const causas = new Map<string, Error>();
    let originales: ReturnType<typeof leerPendientes> = [];
    vi.mocked(rm).mockImplementation(async (ruta, flags) => {
      if (typeof ruta === 'string' && ruta.endsWith('.pendiente')) {
        if (!intentos.length) {
          originales = leerPendientes(dir, join(dir, 'otro-r1.json.pendiente'));
          originales.forEach(({ archivo }, i) => {
            if (mascara & (1 << i)) causas.set(join(dir, archivo + '.pendiente'), new Error(`EACCES réplica ${i + 1}`));
          });
        }
        intentos.push(ruta);
        const causa = causas.get(ruta);
        if (causa) throw causa;
      }
      return real.rm(ruta, flags);
    });

    let fallo: unknown;
    const lote = await ejecutarReplicas(opciones, 3).catch((error: unknown) => { fallo = error; });
    expect(runQuestion).toHaveBeenCalledTimes(300);
    expect(originales).toHaveLength(3);
    expect(intentos.sort()).toEqual(originales.map(p => join(dir, p.archivo + '.pendiente')));
    const nombres = previos.map(([nombre]) => nombre);
    for (const [nombre, contenido] of previos) expect(readFileSync(join(dir, nombre), 'utf8')).toBe(contenido);
    for (const [i, pendiente] of originales.entries()) {
      const { archivo, resumen } = pendiente;
      nombres.push(archivo);
      if (causas.has(join(dir, archivo + '.pendiente'))) nombres.push(archivo + '.pendiente');
      const definitivo = JSON.parse(readFileSync(join(dir, archivo), 'utf8'));
      expect(definitivo).toEqual({ ...pendiente, resumen: { ...resumen, v1Aprobada: true } });
      expect(definitivo).toMatchObject({ replica: i + 1, replicas: 3, resumen: { codigoSalida: 0, aprobadoDesarrollo: false } });
      if (!mascara) expect(lote?.informes[i]).toEqual(definitivo);
    }
    expect((await readdir(dir)).sort()).toEqual(nombres.sort());
    if (!mascara) {
      expect(fallo).toBeUndefined();
      expect(lote).toMatchObject({ codigoSalida: 0, aprobado: true, v1Aprobada: true, aprobadoDesarrollo: false });
      return;
    }
    expect(fallo).toBeInstanceOf(AggregateError);
    const { message, errors } = fallo as AggregateError;
    expect(message).toMatch(/lote publicado/i);
    expect(errors).toHaveLength(causas.size);
    for (const [ruta, causa] of causas) {
      const detalle = errors.find(error => error.cause === causa);
      expect(detalle?.message).toContain(ruta);
      expect(detalle?.message).toContain(causa.message);
      expect(message).toContain(detalle.message);
    }
  } finally {
    vi.mocked(rm).mockReset();
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([false, true])('al fallar la limpieza de r2 retira los enlaces propios aunque falle retirar r1=%s', async (fallaR1) => {
  const { dir, resultado, opciones } = await ejecutar(bateriaConcurrente(100), undefined, undefined, { version: 'v1.2' });
  const real = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises');
  try {
    await resultado;
    const control = await ejecutarReplicas(opciones, 3);
    expect(control.informes).toHaveLength(3);
    for (const informe of control.informes) {
      expect(JSON.parse(await readFile(join(dir, informe.archivo), 'utf8')).resumen.v1Aprobada).toBe(true);
    }
    const previos = await readdir(dir);
    const limpieza = Object.assign(new Error('EACCES temporal'), { code: 'EACCES' });
    const retirada = Object.assign(new Error('EACCES definitivo'), { code: 'EACCES' });
    let temporal = '';
    let enlazado = false;
    vi.mocked(rm).mockImplementation(async (ruta, flags) => {
      if (/-r2\.json\.[\da-f-]+\.tmp$/.test(String(ruta))) {
        temporal = String(ruta);
        const [, segundo] = leerPendientes(dir);
        enlazado = JSON.parse(readFileSync(join(dir, segundo.archivo), 'utf8')).resumen.v1Aprobada;
        throw limpieza;
      }
      if (fallaR1 && String(ruta).endsWith('-r1.json')) throw retirada;
      return real.rm(ruta, flags);
    });
    const fallo = await ejecutarReplicas(opciones, 3).catch((error: unknown) => error);
    expect(fallo).toBeInstanceOf(Error);
    expect(enlazado).toBe(true);
    const pendientes = leerPendientes(dir);
    expect(pendientes).toHaveLength(3);
    for (const [i, informe] of pendientes.entries()) {
      expect(informe).toMatchObject({
        replica: i + 1, veredictos: control.informes[0].veredictos,
        resumen: { v1Aprobada: false, aprobadoDesarrollo: false },
      });
    }
    const nuevos = (await readdir(dir)).filter(f => f.endsWith('.json') && !previos.includes(f));
    expect(nuevos).toEqual(fallaR1 ? [pendientes[0].archivo] : []);
    expect(String(fallo)).toContain(temporal);
    if (fallaR1) {
      expect(String(fallo)).toContain(join(dir, pendientes[0].archivo));
      expect(fallo).toBeInstanceOf(AggregateError);
      expect((fallo as AggregateError).errors.map(e => e.cause)).toEqual([limpieza, retirada]);
    } else {
      expect((fallo as Error).cause).toBe(limpieza);
    }
  } finally {
    vi.mocked(rm).mockReset();
    await rm(dir, { recursive: true, force: true });
  }
});

test('conserva los errores de enlace y limpieza sin retirar el destino ajeno', async () => {
  const { dir, resultado, opciones } = await ejecutar(bateriaConcurrente(1));
  const real = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises');
  try {
    await resultado;
    const id = '11111111-1111-4111-8111-111111111111';
    const archivo = `2024-06-07T08-09-10.000Z-${id}-r2.json`;
    const destino = join(dir, archivo);
    const temporal = join(dir, `.${archivo}.${id}.tmp`);
    await writeFile(destino, 'ajeno', { flag: 'wx' });
    vi.mocked(randomUUID).mockReturnValue(id);
    const limpieza = new Error('EACCES');
    vi.mocked(rm).mockImplementation(async (ruta, flags) => {
      if (ruta === temporal) throw limpieza;
      return real.rm(ruta, flags);
    });
    const fallo = await ejecutarReplicas(opciones, 3).catch((error: unknown) => error);
    expect(fallo).toBeInstanceOf(AggregateError);
    expect(String(fallo)).toContain(destino);
    expect(String(fallo)).toContain(temporal);
    expect((fallo as AggregateError).errors).toMatchObject([{ cause: { code: 'EEXIST' } }, { cause: limpieza }]);
    expect(await readFile(destino, 'utf8')).toBe('ajeno');
    expect(leerPendientes(dir)).toHaveLength(3);
  } finally {
    vi.mocked(randomUUID).mockReset();
    vi.mocked(rm).mockReset();
    await rm(dir, { recursive: true, force: true });
  }
});

test.each(['.pendiente', ''])('la colisión en r2.json%s conserva el destino y los pendientes propios', async (sufijo) => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(100));
  try {
    const control = await resultado;
    let gasto = 0;
    let destino = '';
    const crearRunQuestion = (): RunQuestion => async (pregunta, emitir) => {
      if (pregunta.question === 'Pregunta 0') gasto++;
      if (gasto === 2 && pregunta.question === 'Pregunta 0') {
        const [primero] = leerPendientes(dir);
        destino = join(dir, primero.lote + '-r2.json' + sufijo);
        await writeFile(destino, 'previo', { flag: 'wx' });
      }
      return runQuestion(pregunta, emitir);
    };
    const presupuesto = presupuestoPrueba(() => gasto);
    await expect(ejecutarReplicas({ ...opciones, crearRunQuestion, presupuesto }, 3)).rejects.toMatchObject({ code: 'EEXIST' });
    expect(await readFile(destino, 'utf8')).toBe('previo');
    expect(gasto).toBe(sufijo ? 2 : 3);
    expect((await readdir(dir)).filter(f => f.endsWith('.json') && join(dir, f) !== destino)).toEqual([control.archivo]);
    const pendientes = leerPendientes(dir, destino);
    expect(pendientes).toHaveLength(sufijo ? 1 : 3);
    for (const [i, informe] of pendientes.entries()) {
      expect(informe).toMatchObject({
        replica: i + 1, veredictos: control.veredictos, costeEur: 1,
        resumen: { v1Aprobada: false, aprobadoDesarrollo: false },
      });
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la escritura exclusiva conserva incluso un temporal preexistente', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(1));
  try {
    await resultado;
    runQuestion.mockClear();
    const id = '11111111-1111-4111-8111-111111111111';
    const ruta = join(dir, `.2024-06-07T08-09-10.000Z-${id}-r1.json.pendiente.${id}.tmp`);
    await writeFile(ruta, 'previo');
    const uuid = vi.mocked(randomUUID).mockReturnValue(id);
    try {
      await expect(ejecutarReplicas(opciones, 3)).rejects.toMatchObject({ code: 'EEXIST' });
    } finally {
      uuid.mockReset();
    }
    expect(runQuestion).toHaveBeenCalledTimes(1);
    expect(await readFile(ruta, 'utf8')).toBe('previo');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('si la ruta de salida es un archivo no inicia el lote ni lo altera', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(1));
  try {
    await resultado;
    runQuestion.mockClear();
    await expect(ejecutarReplicas({ ...opciones, salidaDir: opciones.casosPath }, 3)).rejects.toThrow();
    expect(runQuestion).not.toHaveBeenCalled();
    expect(await readFile(opciones.casosPath, 'utf8')).toBe(bateriaConcurrente(1));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('dos lotes simultáneos publican sus propios JSON y solo retiran sus pendientes', async () => {
  const { dir, resultado, opciones } = await ejecutar(bateriaConcurrente(1));
  try {
    await resultado;
    const ajeno = join(dir, 'otro-r1.json.pendiente');
    await writeFile(ajeno, 'previo');
    const lotes = await Promise.all([ejecutarReplicas(opciones, 2), ejecutarReplicas(opciones, 2)]);
    const informes = lotes.flatMap(lote => lote.informes);
    expect(new Set(informes.map(i => i.archivo)).size).toBe(4);
    for (const informe of informes) {
      expect(JSON.parse(await readFile(join(dir, informe.archivo), 'utf8'))).toEqual(informe);
    }
    expect((await readdir(dir)).filter(f => f.endsWith('.pendiente'))).toEqual(['otro-r1.json.pendiente']);
    expect(await readFile(ajeno, 'utf8')).toBe('previo');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la validación reintenta timeouts y 5xx, y deja un veredicto técnico al agotar intentos', async () => {
  const caso = casoMuestra(0);
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(caso));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const leer = vi.spyOn(connector, 'getFullText').mockRejectedValue(new SourceUnavailableError('boe', 503))
    .mockRejectedValueOnce(new SourceUnavailableError('boe', 'timeout'));
  const esperar = vi.fn(async () => {});
  try {
    await resultado;
    runQuestion.mockClear();
    const informe = await ejecutarEvaluacion({
      ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined }, esperar,
    });
    expect(leer).toHaveBeenCalledTimes(3);
    expect(esperar.mock.calls).toEqual([[1000], [2000]]);
    expect(runQuestion).not.toHaveBeenCalled();
    expect(informe).toMatchObject({ deriva: [], resumen: { tecnicas: 1, reintentos: 2, codigoSalida: 2 } });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('el transporte distingue 5xx, fallo de conexión y errores definitivos', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockRejectedValueOnce(new TypeError('fallo de conexión'))
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 400 }))
    .mockResolvedValueOnce(new Response('ok'));
  const fecha = '2024-06-07T08:09:10.000Z';
  const boe = vigilarBoe(fetch, () => new Date(fecha));
  const solicitar = () => boe.fetch('https://www.boe.es/');
  for (const [motivo, transitorio] of [['503', true], ['no responde', true], ['404', false], ['400', false]] as const) {
    boe.reiniciarFallo();
    await expect(solicitar()).rejects.toThrow(motivo);
    expect(boe.falloTransitorio()).toBe(transitorio);
    expect(boe.bloqueo()).toBeUndefined();
  }
  expect(await (await solicitar()).text()).toBe('ok');
  expect(boe.consultas).toEqual(Array(5).fill(fecha));
});

test('bloquea la entrada sobredimensionada, el advisor y los máximos no presupuestados antes de facturar', async () => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValueOnce('plan').mockResolvedValueOnce('{');
  const modelo = limitarModeloEval({ complete }, 'fixture', async () => 95_001);
  const messages = [{ role: 'user' as const, content: 'abc' }];
  const redactar = { system: WRITER_SYSTEM, messages, maxTokens: 4000 };
  await expect(modelo.complete({ ...redactar, advisor: true })).rejects.toMatchObject({
    causa: { sitio: 'cota_salida', clase: 'advisor', maxTokens: 4000, limiteMaxTokens: 4000 },
  });
  await expect(modelo.complete({ ...redactar, maxTokens: 4001 })).rejects.toMatchObject({
    causa: { sitio: 'cota_salida', clase: 'maxTokens', maxTokens: 4001, limiteMaxTokens: 4000 },
  });
  await expect(modelo.complete({ ...redactar, messages: [{ role: 'user', content: '\u0000'.repeat(33000) }] }))
    .rejects.toThrow('excede la cota');
  expect(complete).not.toHaveBeenCalled();
  await expect(modelo.complete({ system: PLANNER_SYSTEM, messages, maxTokens: 2000 })).resolves.toBe('plan');
  await expect(modelo.complete({ system: VERIFIER_SYSTEM, messages, maxTokens: 4000 })).rejects.toThrow('salida inválida');
  expect(complete).toHaveBeenCalledTimes(2);
});

const marcaPrivada = 'PRIVADO_diagnostico';
const salidaValida = JSON.stringify({ responde: false, refs: [], motivo: marcaPrivada, fragmento: '' });
const peticionVerificador = { system: VERIFIER_SYSTEM, messages: [{ role: 'user' as const, content: 'x' }], maxTokens: 4000 };

test.each([1000, 3999, 4001])('rechaza el máximo %i del verificador antes de llamar al proveedor', async (maxTokens) => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(salidaValida);
  const modelo = limitarModeloEval({ complete }, 'fixture', async () => 1);
  await expect(modelo.complete({ ...peticionVerificador, maxTokens })).rejects.toMatchObject({
    causa: { sitio: 'cota_salida', clase: 'maxTokens', maxTokens, limiteMaxTokens: 4000 },
  });
  expect(complete).not.toHaveBeenCalled();
});

test('acepta los 4000 tokens del verificador en una única llamada', async () => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(salidaValida);
  const modelo = limitarModeloEval({ complete }, 'fixture', async () => 1);
  await expect(modelo.complete(peticionVerificador)).resolves.toBe(salidaValida);
  expect(complete).toHaveBeenCalledExactlyOnceWith(peticionVerificador);
});

function objetoInforme(valor: unknown): asserts valor is Record<string, unknown> {
  assert(valor !== null && typeof valor === 'object' && !Array.isArray(valor));
}

function causaPublicada(detalle: Record<string, unknown>) {
  if (!Object.hasOwn(detalle, 'causaTecnica')) return false;
  const c = detalle.causaTecnica;
  return c !== null && typeof c === 'object'
    && Object.hasOwn(c, 'sitio') && 'sitio' in c && c.sitio === 'verificador_invalido'
    && Object.hasOwn(c, 'clase') && 'clase' in c && c.clase === 'salida_invalida';
}

const paradas = ['end_turn', 'max_tokens', 'stop_sequence', 'tool_use', 'pause_turn', 'model_context_window_exceeded', null];

function agruparFallos(filas: unknown[]) {
  const cuenta = { json_ilegible: 0, esquema_invalido: 0, indeterminado: 0 };
  for (const fila of filas) {
    objetoInforme(fila);
    const { motivo, estado, stop_reason, output_tokens } = fila;
    assert(motivo === 'json_ilegible' || motivo === 'esquema_invalido' || motivo === 'indeterminado');
    cuenta[motivo]++;
    if (estado === 'disponible') {
      expect(motivo).not.toBe('indeterminado');
      expect(paradas).toContain(stop_reason);
      assert(typeof output_tokens === 'number' && Number.isSafeInteger(output_tokens) && output_tokens >= 0);
      expect(fila).toStrictEqual({ motivo, estado, stop_reason, output_tokens });
    } else {
      expect(fila).toStrictEqual({ motivo, estado: motivo === 'indeterminado' ? 'indeterminado' : 'no_disponible' });
    }
  }
  return cuenta;
}

function conciliar(texto: string) {
  expect(texto.includes(marcaPrivada)).toBe(false);
  const informe: unknown = JSON.parse(texto);
  objetoInforme(informe);
  const { respuestas, fallosVerificador, diagnosticoVerificador } = informe;
  assert(Array.isArray(respuestas) && Array.isArray(fallosVerificador));
  const detalles = respuestas.map((valor: unknown) => {
    objetoInforme(valor);
    return valor;
  });
  const causas = detalles.filter(causaPublicada);
  expect(fallosVerificador).toHaveLength(causas.length);
  expect(agruparFallos(fallosVerificador)).toStrictEqual(diagnosticoVerificador);
  return { informe, detalles, fallosVerificador, diagnosticoVerificador };
}

function comprobarDiagnostico(texto: string, json_ilegible = 0, esquema_invalido = 0, indeterminado = 0) {
  const { fallosVerificador, diagnosticoVerificador } = conciliar(texto);
  expect(diagnosticoVerificador).toStrictEqual({ json_ilegible, esquema_invalido, indeterminado });
  return fallosVerificador;
}

function terminal(clase = 'salida_invalida'): FinalAnswer {
  return { ...abstencion('llm_no_disponible'),
    causaTecnica: { sitio: 'verificador_invalido', clase, estadoHttp: null } } as unknown as FinalAnswer;
}

async function observar(raw: string, tokens?: number, parada: string | null = 'end_turn') {
  const modelo = limitarModeloEval({ complete: async peticion => {
    if (tokens !== undefined) depositarObservacion(peticion, parada, tokens);
    return raw;
  } }, 'fixture', async () => 1);
  const entrega = modelo.complete(peticionVerificador);
  if (raw === salidaValida) {
    expect(await entrega === raw).toBe(true);
  } else {
    await expect(entrega).rejects.toMatchObject({
      message: 'El verificador devolvió una salida inválida',
      causa: { sitio: 'verificador_invalido', clase: 'salida_invalida', estadoHttp: null },
    });
  }
}

test('solo la lectura histórica tras complete reconoce al verificador sin perder receptor, identidad ni orden', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const traza: string[] = [];
  const peticion = {
    ...peticionVerificador,
    get system() { traza.push('system'); return VERIFIER_SYSTEM; },
  };
  const doble: LlmProvider = {
    complete(args) {
      expect(this === doble && args === peticion).toBe(true);
      traza.push('identidad');
      depositarObservacion(args, 'stop_sequence', 4);
      queueMicrotask(() => traza.push('micro'));
      return {
        get then() {
          traza.push('get');
          return (resolver: (texto: string) => void) => { traza.push('then'); resolver(marcaPrivada); };
        },
      } as unknown as Promise<string>;
    },
  };
  try {
    const llm = limitarModeloEval(doble, 'fixture', async () => 1);
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      await expect(llm.complete(peticion)).rejects.toThrow('salida inválida');
      return terminal();
    } });
    expect(traza).toEqual(['system', 'system', 'system', 'identidad', 'get', 'micro', 'then', 'system']);
    expect(comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'), 1)).toStrictEqual([
      { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'stop_sequence', output_tokens: 4 },
    ]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

const sinTokens = { disponibles: 0, noDisponibles: 0, maximo: null, p50: null, p90: null, p95: null, p99: null };

function muestraUnica(n: number) {
  return { disponibles: 1, noDisponibles: 0, maximo: n, p50: n, p90: n, p95: n, p99: n };
}

const sinParadas = {
  end_turn: 0, max_tokens: 0, stop_sequence: 0, tool_use: 0, pause_turn: 0,
  model_context_window_exceeded: 0, nula: 0, noDisponible: 0,
};
const sitioVacio = {
  tokens: sinTokens, bytesVisibles: sinTokens, paradas: sinParadas, maxTokensSinTexto: 0, bytesVisiblesMaxTokens: sinTokens,
};
const sitiosVacios = { planificador: sitioVacio, verificador: sitioVacio, redactor: sitioVacio, auditoria: sitioVacio };

function dosMuestras(menor: number, mayor: number) {
  return { ...muestraUnica(mayor), disponibles: 2, p50: menor };
}

async function comprobarSitios(dir: string, informe: Awaited<ReturnType<typeof ejecutarEvaluacion>>, esperado: unknown) {
  const texto = await readFile(join(dir, informe.archivo), 'utf8');
  expect(JSON.stringify(informe).includes(marcaPrivada)).toBe(false);
  expect(informe.salidasPorSitio).toStrictEqual(esperado);
  expect(conciliar(texto).informe.salidasPorSitio).toStrictEqual(esperado);
}

test('normaliza -0 solo en las estadísticas de una salida ilegible', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      await observar('', -0, 'max_tokens');
      return terminal();
    } });
    expect(informe.fallosVerificador).toStrictEqual([
      { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'max_tokens', output_tokens: -0 },
    ]);
    const disco = JSON.parse(await readFile(join(dir, informe.archivo), 'utf8')) as typeof informe;
    for (const copia of [informe, disco]) {
      for (const resumen of [copia.tokensSalidaVerificador, copia.salidasPorSitio?.verificador.tokens]) {
        for (const clave of ['maximo', 'p50', 'p90', 'p95', 'p99'] as const) {
          expect(Object.is(resumen[clave], +0)).toBe(true);
        }
        expect(resumen).toStrictEqual(muestraUnica(0));
      }
    }
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      tokens: muestraUnica(0), bytesVisibles: muestraUnica(0), paradas: { ...sinParadas, max_tokens: 1 },
      maxTokensSinTexto: 1, bytesVisiblesMaxTokens: muestraUnica(0),
    } });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([0, 24])('cruza max_tokens con %i bytes aunque las marginales sean idénticas', async bytes => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const largo = marcaPrivada.padEnd(24, 'x');
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      await observar(bytes ? largo : '', 37, 'max_tokens');
      await observar(bytes ? '' : largo, 19);
      return terminal();
    } });
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      tokens: dosMuestras(19, 37), bytesVisibles: dosMuestras(0, 24),
      paradas: { ...sinParadas, max_tokens: 1, end_turn: 1 },
      maxTokensSinTexto: bytes ? 0 : 1, bytesVisiblesMaxTokens: muestraUnica(bytes),
    } });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('separa dos planes, verificaciones, redacción y auditoría inválida sin duplicar la comprobación local', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const respuestas = [
    ['stop_sequence', 11, ' 😀'], ['tool_use', 12, ''], ['pause_turn', 31, ' '],
    ['model_context_window_exceeded', 41, marcaPrivada],
  ] as const;
  let i = 0;
  const llm = limitarModeloEval({ complete: async peticion => {
    const [parada, tokens, texto] = respuestas[i++]!;
    depositarObservacion(peticion, parada, tokens);
    return texto;
  } }, 'fixture', async () => 1);
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      const plan = { ...peticionVerificador, system: PLANNER_SYSTEM, maxTokens: 2000 };
      await llm.complete(plan);
      await llm.complete(plan);
      await observar(salidaValida, 21, null);
      await observar('');
      await observar(' ', 22, 'max_tokens');
      await llm.complete({ ...peticionVerificador, system: WRITER_SYSTEM, maxTokens: 4000 });
      await expect(comprobarImplicacion(llm, 'x', ['y'])).rejects.toThrow('implicación');
      throw new Error('posterior');
    } });
    expect(i).toBe(4);
    expect(informe.erroresPipeline).toHaveLength(1);
    const longitud = Buffer.byteLength(salidaValida);
    await comprobarSitios(dir, informe, {
      planificador: { ...sitioVacio, tokens: dosMuestras(11, 12), bytesVisibles: dosMuestras(0, 5),
        paradas: { ...sinParadas, stop_sequence: 1, tool_use: 1 } },
      verificador: {
        tokens: { ...dosMuestras(21, 22), noDisponibles: 1 },
        bytesVisibles: { ...muestraUnica(longitud), disponibles: 3, p50: 1 },
        paradas: { ...sinParadas, nula: 1, noDisponible: 1, max_tokens: 1 },
        maxTokensSinTexto: 0, bytesVisiblesMaxTokens: muestraUnica(1),
      },
      redactor: { ...sitioVacio, tokens: muestraUnica(31), bytesVisibles: muestraUnica(1),
        paradas: { ...sinParadas, pause_turn: 1 } },
      auditoria: { ...sitioVacio, tokens: muestraUnica(41), bytesVisibles: muestraUnica(Buffer.byteLength(marcaPrivada)),
        paradas: { ...sinParadas, model_context_window_exceeded: 1 } },
    });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('ordena 101 longitudes inversas con cortes, ceros y repeticiones', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      for (let n = 100; n >= 0; n--) await observar(' '.repeat(n === 1 ? 0 : n), 7, 'max_tokens');
      return terminal();
    } });
    const bytes = { disponibles: 101, noDisponibles: 0, maximo: 100, p50: 50, p90: 90, p95: 95, p99: 99 };
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      tokens: { ...muestraUnica(7), disponibles: 101 }, bytesVisibles: bytes, paradas: { ...sinParadas, max_tokens: 101 },
      maxTokensSinTexto: 2, bytesVisiblesMaxTokens: bytes,
    } });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([
  [100, 49, 89, 94, 98],
  [101, 50, 90, 95, 99],
])('ordena numéricamente %i verificaciones válidas y toma el rango superior', async (n, p50, p90, p95, p99) => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(n));
  let tokens = n;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async (entrada, emitir) => {
      await observar(salidaValida, --tokens);
      return runQuestion(entrada, emitir);
    } });
    expect(tokens).toBe(0);
    expect(informe.tokensSalidaVerificador).toStrictEqual({
      disponibles: n, noDisponibles: 0, maximo: n - 1, p50, p90, p95, p99,
    });
    comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'));
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([
  ['end_turn', -1, 1, 'ñ', false],
  ['otra', 3, 1, 'ñ', false],
  ['max_tokens', 7, 2, 'ñ', false],
  ['max_tokens', -1, 1, '', false],
  ['max_tokens', 7, 1, 'ñ', true],
] as const)('celda del verificador con parada %s, tokens %i y %i depósito(s)', async (parada, cantidad, n, texto, valida) => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const modelo = limitarModeloEval({ complete: async peticion => {
    for (let i = 0; i < n; i++) depositarObservacion(peticion, parada, cantidad);
    return texto;
  } }, 'fixture', async () => 1);
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      await expect(modelo.complete(peticionVerificador)).rejects.toThrow('salida inválida');
      return terminal();
    } });
    const tokens = valida ? muestraUnica(7) : { ...sinTokens, noDisponibles: 1 };
    const bytesVisibles = muestraUnica(Buffer.byteLength(texto));
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      tokens, bytesVisibles, maxTokensSinTexto: 0, bytesVisiblesMaxTokens: valida ? bytesVisibles : sinTokens,
      paradas: { ...sinParadas, [valida ? 'max_tokens' : 'noDisponible']: 1 },
    } });
    const disco = conciliar(await readFile(join(dir, informe.archivo), 'utf8')).informe;
    for (const copia of [informe, disco]) {
      expect(copia.tokensSalidaVerificador).toStrictEqual(tokens);
      expect(copia.fallosVerificador).toStrictEqual([valida
        ? { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'max_tokens', output_tokens: 7 }
        : { motivo: 'json_ilegible', estado: 'no_disponible' }]);
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([0, 2])('sin datos disponibles con %i salidas sin instantánea excluye rechazos y otras etapas', async n => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const llm = limitarModeloEval({ complete: async peticion => {
    depositarObservacion(peticion, 'end_turn', 500);
    if (peticion === peticionVerificador) throw new Error('transporte');
    return 'plan';
  } }, 'fixture', async () => 1);
  try {
    await observar(salidaValida, 999);
    const informe = await ejecutarEvaluacion({ ...opciones, etapa: 'busqueda', crearRunQuestion: () => async () => {
      await llm.complete({ ...peticionVerificador, system: PLANNER_SYSTEM, maxTokens: 2000 });
      await expect(llm.complete({ ...peticionVerificador, maxTokens: 1 })).rejects.toThrow('cota');
      await expect(llm.complete(peticionVerificador)).rejects.toThrow('transporte');
      if (n) {
        await observar(salidaValida);
        await observar('{');
      }
      return terminal();
    } });
    expect(informe.erroresPipeline).toEqual([]);
    const esperado = { ...sinTokens, noDisponibles: n };
    expect(informe.tokensSalidaVerificador).toStrictEqual(esperado);
    await comprobarSitios(dir, informe, { ...sitiosVacios,
      planificador: { ...sitioVacio, tokens: muestraUnica(500), bytesVisibles: muestraUnica(4),
        paradas: { ...sinParadas, end_turn: 1 } },
      verificador: { ...sitioVacio, tokens: esperado, bytesVisibles: n ? dosMuestras(1, Buffer.byteLength(salidaValida)) : sinTokens,
        paradas: { ...sinParadas, noDisponible: n } },
    });
    expect(conciliar(await readFile(join(dir, informe.archivo), 'utf8')).informe.tokensSalidaVerificador).toStrictEqual(esperado);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('dos evaluaciones en paralelo cierran cada intento al devolver y al lanzar', async () => {
  const barrera = Promise.withResolvers<void>();
  let listas = 0;
  async function evaluar(tokens: number) {
    const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(3));
    const tardias: Promise<string>[] = [];
    const liberar = Promise.withResolvers<void>();
    const llm = limitarModeloEval({ complete: async peticion => {
      await liberar.promise;
      depositarObservacion(peticion, 'end_turn', 900);
      return salidaValida;
    } }, 'fixture', async () => 1);
    try {
      const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async (entrada, emitir) => {
        if (entrada.question === 'Pregunta 2') {
          liberar.resolve();
          await Promise.all(tardias);
        } else {
          tardias.push(llm.complete(peticionVerificador));
          if (entrada.question === 'Pregunta 1') throw new Error('posterior');
          await observar(salidaValida, tokens);
          if (++listas === 2) barrera.resolve();
          await barrera.promise;
        }
        return runQuestion(entrada, emitir);
      } });
      expect(informe.erroresPipeline).toHaveLength(1);
      expect(tardias).toHaveLength(2);
      expect(informe.tokensSalidaVerificador).toStrictEqual(muestraUnica(tokens));
      await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
        ...sitioVacio, tokens: muestraUnica(tokens), bytesVisibles: muestraUnica(Buffer.byteLength(salidaValida)),
        paradas: { ...sinParadas, end_turn: 1 },
      } });
    } finally { await rm(dir, { recursive: true, force: true }); }
  }
  await Promise.all([evaluar(0), evaluar(13)]);
});

test('solo concilia causas publicadas y unívocas, incluso fuera del denominador', async () => {
  const canario = JSON.stringify({ ...casoMuestra(0), id: 'canario', canario: true, borrador_oro: '' });
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(8) + '\n' + canario);
  const pasos = [
    [], ['{', '{}'], [salidaValida], ['{}', salidaValida], ['{', '{'], ['{'], ['{}'], ['{}'], ['null'],
  ];
  let i = 0;
  try {
    await observar('{');
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
      const n = i++;
      for (const raw of pasos[n]!) await observar(raw, n === 8 ? undefined : n);
      if (n === 5) return terminal('otra');
      if (n === 6) throw new Error('fallo del pipeline');
      if (n === 7) return abstencion('sin_evidencia');
      return terminal();
    } });
    expect(i).toBe(9);
    expect(informe.tokensSalidaVerificador).toStrictEqual({
      disponibles: 10, noDisponibles: 1, maximo: 7, p50: 3, p90: 6, p95: 7, p99: 7,
    });
    expect(informe.erroresPipeline).toHaveLength(1);
    expect(informe.respuestas).toHaveLength(8);
    const filas = comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'), 0, 1, 5);
    expect(filas).toStrictEqual([
      ...Array.from({ length: 5 }, () => ({ motivo: 'indeterminado', estado: 'indeterminado' })),
      { motivo: 'esquema_invalido', estado: 'no_disponible' },
    ]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('dos casos intercalados suman tokens del reintento sin atribuir su fallo al resultado', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(2));
  const primero = Promise.withResolvers<void>();
  const segundo = Promise.withResolvers<void>();
  let intentos = 0;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, concurrencia: 2,
      boe: { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => undefined },
      esperar: async () => {},
      crearRunQuestion: () => async ({ question }) => {
        if (question.endsWith('0')) {
          if (++intentos === 1) {
            await observar('{}', 901);
            return abstencion('fuente_no_disponible');
          }
          await observar('{', 37, 'max_tokens');
          primero.resolve();
          await segundo.promise;
        } else {
          await primero.promise;
          await observar('null', 0, null);
          segundo.resolve();
        }
        return terminal();
      },
    });
    expect(informe.reintentos).toBe(1);
    expect(informe.tokensSalidaVerificador).toStrictEqual({
      disponibles: 3, noDisponibles: 0, maximo: 901, p50: 37, p90: 901, p95: 901, p99: 901,
    });
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      tokens: { ...muestraUnica(901), disponibles: 3, p50: 37 },
      bytesVisibles: { ...muestraUnica(4), disponibles: 3, p50: 2 },
      paradas: { ...sinParadas, end_turn: 1, max_tokens: 1, nula: 1 },
      maxTokensSinTexto: 0, bytesVisiblesMaxTokens: muestraUnica(1),
    } });
    const filas = comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'), 1, 1);
    expect(filas).toStrictEqual([
      { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'max_tokens', output_tokens: 37 },
      { motivo: 'esquema_invalido', estado: 'disponible', stop_reason: null, output_tokens: 0 },
    ]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([undefined, 'busqueda'] as const)('con corte BOE cuenta solo el detalle publicado en etapa %s', async etapa => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  let corte: number | undefined;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, etapa,
      boe: { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => corte },
      crearRunQuestion: () => async () => {
        await observar('{');
        corte = 403;
        return terminal();
      },
    });
    expect(informe.resumen.codigoSalida).toBe(2);
    expect(informe.tokensSalidaVerificador).toStrictEqual({ ...sinTokens, noDisponibles: 1 });
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      ...sitioVacio, tokens: { ...sinTokens, noDisponibles: 1 }, bytesVisibles: muestraUnica(1),
      paradas: { ...sinParadas, noDisponible: 1 },
    } });
    comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'), etapa ? 1 : 0);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([['max_tokens', 37], ['end_turn', 19]] as const)(
  'conserva las lecturas y microtareas del proveedor para %s', async (parada, tokens) => {
    const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
    const traza: string[] = [];
    const peticion = {
      ...peticionVerificador,
      get system() { traza.push('system'); return VERIFIER_SYSTEM; },
    };
    type Respuesta = Awaited<ReturnType<AnthropicClient['messages']['create']>>;
    const respuesta: Respuesta = {
      content: [{ type: 'text', text: marcaPrivada.padEnd(24, 'x'), citations: null }],
      get usage() {
        traza.push('usage');
        return { input_tokens: 2, get output_tokens() { traza.push('tokens'); return tokens; } };
      },
      get stop_reason() { traza.push('stop'); return parada; },
    };
    const proveedor = createAnthropicProvider({
      messages: { create: () => ({
        get then() {
          traza.push('get');
          return (recibir: (r: Respuesta) => unknown) => {
            traza.push('envio');
            queueMicrotask(() => traza.push('micro'));
            return Promise.resolve().then(() => { traza.push('then'); return recibir(respuesta); });
          };
        },
      } as unknown as Promise<Respuesta>) },
      beta: { messages: { create: vi.fn() } },
    }, {
      totalEur: vi.fn(), add: vi.fn(), reserve: async () => {
        traza.push('reserva');
        return { release: vi.fn(), settle: async cargos => { traza.push('settle'); cargos[0]!.outTok = 900; } };
      },
    }, {
      model: 'claude-haiku-5-5', budget: 10, prices: { input: 1, output: 5, cacheRead: 1, cacheWrite: 1 },
    });
    const modelo = limitarModeloEval({ complete(args) {
      if (args === peticion) traza.push('identidad');
      return proveedor.complete(args);
    } }, 'fixture', async () => 1);
    try {
      const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => {
        await expect(modelo.complete(peticion)).rejects.toThrow('salida inválida');
        return terminal();
      } });
      expect(traza).toEqual(['system', 'system', 'system', 'identidad', 'system', 'reserva', 'get', 'envio',
        'micro', 'then', 'usage', 'tokens', 'settle', 'stop', 'system']);
      const texto = await readFile(join(dir, informe.archivo), 'utf8');
      expect(comprobarDiagnostico(texto, 1)).toStrictEqual([
        { motivo: 'json_ilegible', estado: 'disponible', stop_reason: parada, output_tokens: tokens },
      ]);
      expect(conciliar(texto).informe.tokensSalidaVerificador).toStrictEqual(muestraUnica(tokens));
      await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
        ...sitioVacio, tokens: muestraUnica(tokens), bytesVisibles: muestraUnica(24),
        paradas: { ...sinParadas, [parada]: 1 },
        bytesVisiblesMaxTokens: parada === 'max_tokens' ? muestraUnica(24) : sinTokens,
      } });
    } finally { await rm(dir, { recursive: true, force: true }); }
  },
);

test('atribuye por caso los metadatos del proveedor en el pendiente y el definitivo', async () => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(2));
  const real = await vi.importActual<typeof import('node:fs/promises')>('node:fs/promises');
  const pendientes: { ruta: string; texto: string }[] = [];
  try {
    const content = [{ type: 'text' as const, text: marcaPrivada.padEnd(24, 'x'), citations: null }];
    const crear = vi.fn<AnthropicClient['messages']['create']>()
      .mockResolvedValueOnce({ content, stop_reason: 'max_tokens', usage: { input_tokens: 2, output_tokens: 37 } })
      .mockResolvedValueOnce({ content, stop_reason: 'end_turn', usage: { input_tokens: 2, output_tokens: 19 } });
    const release = vi.fn();
    const reservas = [37, 19].map(tokens => ({
      release,
      settle: vi.fn<SpendReservation['settle']>(async cargos => {
        expect(cargos).toStrictEqual([{
          provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 2, outTok: tokens, eur: (2 + 5 * tokens) / 1_000_000,
        }]);
        cargos[0]!.outTok = 900; // El proveedor debe haber capturado los tokens antes de liquidar.
      }),
    }));
    let reservadas = 0;
    const proveedor = createAnthropicProvider({
      messages: { create: crear }, beta: { messages: { create: vi.fn() } },
    }, {
      totalEur: vi.fn(), add: vi.fn(), reserve: async () => reservas[reservadas++] ?? null,
    }, {
      model: 'claude-haiku-5-5', budget: 10, prices: { input: 1, output: 5, cacheRead: 1, cacheWrite: 1 },
    });
    const modelo = limitarModeloEval(proveedor, 'fixture', async () => 1);
    runQuestion.mockImplementation(async ({ question }) => {
      try {
        await modelo.complete({ ...peticionVerificador, messages: [{ role: 'user', content: question }] });
      } catch (error) {
        assert(error instanceof LlmUnavailableError);
        return conCausa(error.causa);
      }
      throw new Error('El limitador aceptó la salida ilegible');
    });
    vi.mocked(rm).mockImplementation(async (ruta, flags) => {
      if (typeof ruta === 'string' && ruta.endsWith('.pendiente')) {
        pendientes.push({ ruta, texto: await readFile(ruta, 'utf8') });
      }
      return real.rm(ruta, flags);
    });

    const resultado = await ejecutarReplicas(opciones, 3);
    expect(resultado.codigoSalida).toBe(2);
    expect(resultado.informes).toHaveLength(1);
    const [primero] = resultado.informes;
    expect(primero.resumen.codigoSalida).toBe(2);
    expect(crear).toHaveBeenCalledTimes(2);
    expect(crear.mock.calls.map(([p]) => p.messages)).toStrictEqual([
      [{ role: 'user', content: 'Pregunta 0' }], [{ role: 'user', content: 'Pregunta 1' }],
    ]);
    expect(reservadas).toBe(2);
    for (const reserva of reservas) expect(reserva.settle).toHaveBeenCalledTimes(1);
    expect(release).not.toHaveBeenCalled();

    const { lote, archivo } = primero;
    expect(archivo).toBe(lote + '-r1.json');
    expect(pendientes.map(p => p.ruta)).toStrictEqual([join(dir, archivo + '.pendiente')]);
    const definitivo = await readFile(join(dir, archivo), 'utf8');
    const esperadas = [
      { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'max_tokens', output_tokens: 37 },
      { motivo: 'json_ilegible', estado: 'disponible', stop_reason: 'end_turn', output_tokens: 19 },
    ];
    const tokens = { disponibles: 2, noDisponibles: 0, maximo: 37, p50: 19, p90: 37, p95: 37, p99: 37 };
    expect(primero.tokensSalidaVerificador).toStrictEqual(tokens);
    expect(primero.fallosVerificador).toStrictEqual(esperadas);
    for (const texto of [pendientes[0]!.texto, definitivo]) {
      expect(comprobarDiagnostico(texto, 2, 0, 0)).toStrictEqual(esperadas);
      const { informe, detalles } = conciliar(texto);
      expect(informe.tokensSalidaVerificador).toStrictEqual(tokens);
      expect(informe.salidasPorSitio).toStrictEqual({ ...sitiosVacios, verificador: {
        tokens, bytesVisibles: dosMuestras(24, 24), paradas: { ...sinParadas, max_tokens: 1, end_turn: 1 },
        maxTokensSinTexto: 0, bytesVisiblesMaxTokens: muestraUnica(24),
      } });
      expect(informe).toMatchObject({ lote, archivo, replica: 1, replicas: 3, resumen: { codigoSalida: 2 } });
      expect(detalles.map(d => d.caseId)).toStrictEqual(['caso-0', 'caso-1']);
      expect(detalles.filter(causaPublicada)).toHaveLength(2);
    }
  } finally {
    vi.mocked(rm).mockReset();
    await rm(dir, { recursive: true, force: true });
  }
});

test('reinicia el diagnóstico en cada réplica y detiene el lote tras la segunda', async () => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(100));
  let n = 0;
  let pendiente = '';
  try {
    const lote = await ejecutarReplicas({ ...opciones, crearRunQuestion: () => async (entrada, emitir) => {
      if (++n === 1) await observar('{', 87);
      if (n !== 101) return runQuestion(entrada, emitir);
      pendiente = JSON.stringify(leerPendientes(dir)[0]);
      await observar('{}', 19);
      return terminal();
    } }, 3);
    expect(n).toBe(200);
    expect(lote.codigoSalida).toBe(2);
    expect(lote.informes.map(r => r.resumen.codigoSalida)).toEqual([0, 2]);
    expect((await readdir(dir)).filter(f => f.endsWith('.json'))).toHaveLength(2);
    comprobarDiagnostico(pendiente);
    expect(conciliar(pendiente).informe.tokensSalidaVerificador).toStrictEqual(muestraUnica(87));
    expect(lote.informes.map(r => r.tokensSalidaVerificador)).toStrictEqual([muestraUnica(87), muestraUnica(19)]);
    for (const r of lote.informes) {
      const esperado = { ...sitiosVacios, verificador: {
        ...sitioVacio, tokens: muestraUnica(r.replica === 1 ? 87 : 19), bytesVisibles: muestraUnica(r.replica),
        paradas: { ...sinParadas, end_turn: 1 },
      } };
      if (r.replica === 1) expect(conciliar(pendiente).informe.salidasPorSitio).toStrictEqual(esperado);
      await comprobarSitios(dir, r, esperado);
      const filas = comprobarDiagnostico(await readFile(join(dir, r.archivo), 'utf8'), 0, r.replica - 1);
      expect(filas).toStrictEqual(r.replica === 1 ? [] : [
        { motivo: 'esquema_invalido', estado: 'disponible', stop_reason: 'end_turn', output_tokens: 19 },
      ]);
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});

// Sonda de coordinación en ef525e88. Se fija también el reloj de entrada.
const historico = {
  juez: 'juez-v3', bateria: 'casos',
  sha256Bateria: '766e0be31a92c3e1dc6662af06975f71c316a3693c79464108c8daef675a9261',
  sha256Fixtures: 'e068efebaa9be60a2a97a6ec75d09dce2fd44be329c0c347fada57b08376454e',
  fuente: 'fixtures', revisionGit: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', umbral: 0.3, modelo: 'sin-modelo',
  sha256CambiosGit: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  esfuerzoRedactor: 'medium', verificador: true, implicacion: false, concurrencia: 1,
  fecha: '2026-12-16', inicio: '2026-12-16T19:34:18.914Z',
  lote: '2026-12-16T19-34-18.914Z-63fdd287-8a6b-421c-8f11-91766045e4d5', replica: 1, replicas: 1,
  archivo: '2026-12-16T19-34-18.914Z-63fdd287-8a6b-421c-8f11-91766045e4d5-r1.json',
  huellaConfiguracion: 'f303987cd1003fbe715cad8e8e1959b22c7ff75ff43de8d8174ef40f5eca1f60',
  respuestas: [{
    caseId: 'ejemplo-lau-9', kind: 'abstention', reason: 'llm_no_disponible', text: 'prueba',
    causaTecnica: { sitio: 'verificador_invalido', clase: 'salida_invalida', estadoHttp: null },
    intentos: [], candidatas: [], candidatasPipeline: [], bloquesPrevios: [], versionesPrevias: [],
    reintentos: 0, duracionMs: 0, veredictoVerificador: null,
  }],
  erroresPipeline: [], reintentos: 0,
  veredictos: [{
    caseId: 'ejemplo-lau-9', p0: [], ejes: { citas: 0, literalidad: 2, version: 2, abstencion: 0, contenido: 0 },
    citasEmitidas: 0, abstencion: 'llm_no_disponible', citasCorrectas: 0, aprobado: false,
  }],
  resumen: {
    total: 1, respondibles: 1, aprobados: 0, cobertura: 0, p0: 0, abstencionesCorrectas: 0,
    abstencionesIndebidas: 0, erroresTecnicos: 1, sinVeredicto: [], tasaCitasCorrectas: 0,
    vigenciaFalsa: 0, canarioAprobado: false, v1Aprobada: false, aprobadoDesarrollo: false,
    tecnicas: 1, reintentos: 0, abstencionesPorMotivo: {
      sin_evidencia: 0, auditoria: 0, fecha_por_precisar: 0, llm_no_disponible: 1, fuente_no_disponible: 0, presupuesto: 0,
    },
    codigoSalida: 2, duracionMedianaMs: 0, duracionP95Ms: 0,
  },
  rechazados: [], deriva: [],
};

function normalizarInforme(texto: string) {
  const { informe, detalles } = conciliar(texto);
  delete informe.fallosVerificador;
  delete informe.diagnosticoVerificador;
  delete informe.tokensSalidaVerificador;
  delete informe.salidasPorSitio;
  assert(typeof informe.lote === 'string' && typeof informe.inicio === 'string');
  objetoInforme(informe.resumen);
  const primero = detalles[0]!;
  objetoInforme(primero.causaTecnica);
  expect(typeof informe.lote).toBe('string');
  expect(informe.lote.startsWith(informe.inicio.replaceAll(':', '-') + '-')).toBe(true);
  expect(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u.test(informe.lote.slice(25))).toBe(true);
  expect(informe.archivo === informe.lote + '-r1.json').toBe(true);
  informe.lote = historico.lote;
  informe.archivo = historico.archivo;
  for (const [obj, campo] of [
    [primero, 'duracionMs'], [informe.resumen, 'duracionMedianaMs'], [informe.resumen, 'duracionP95Ms'],
  ] as const) {
    expect(Object.hasOwn(obj, campo) && typeof obj[campo] === 'number' && Number.isSafeInteger(obj[campo]) && obj[campo] >= 0).toBe(true);
    obj[campo] = 0;
  }
  return informe;
}

function conCausa(causaTecnica: unknown): FinalAnswer {
  return { ...abstencion('llm_no_disponible'), message: 'prueba', causaTecnica } as FinalAnswer;
}

test('describirRespuesta lee el detalle de la abstención en orden histórico', () => {
  const lecturas: string[] = [];
  const respuesta: FinalAnswer = {
    get kind() { lecturas.push('kind'); return 'abstention' as const; },
    get reason() { lecturas.push('reason'); return 'auditoria' as const; },
    get message() { lecturas.push('message'); return 'original'; },
    get causaTecnica() { lecturas.push('causaTecnica'); return undefined; },
    get tried() { lecturas.push('tried'); return []; },
    get candidates() { lecturas.push('candidates'); return []; },
    get notices(): never { throw new Error('lectura ajena al detalle'); },
  };
  expect(describirRespuesta('c', respuesta)).toStrictEqual({
    caseId: 'c', kind: 'abstention', reason: 'auditoria', text: 'original', intentos: [], candidatas: [],
  });
  expect(lecturas).toEqual(['kind', 'kind', 'reason', 'message', 'causaTecnica', 'tried', 'candidates']);
});

test('describirRespuesta no consulta la causa de una respuesta normal', () => {
  const respuesta = answerFromDraft(casoMuestra(0).borrador_oro, [evidencia('E1')], 0.3);
  Object.defineProperty(respuesta, 'causaTecnica', {
    get() { throw new Error('lectura de causa en una respuesta normal'); },
  });
  expect(describirRespuesta('c', respuesta).kind).toBe('answer');
});

async function publicarAbstencion(respuesta: FinalAnswer, etapa?: 'busqueda') {
  const { dir, opciones } = await prepararEvaluacion(JSON.stringify(casoMuestra(0)));
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, etapa, crearRunQuestion: () => async () => respuesta });
    return await readFile(join(dir, informe.archivo), 'utf8');
  } finally { await rm(dir, { recursive: true, force: true }); }
}

test('auditoría publica el mensaje original aunque la lectura de la causa lo cambie', async () => {
  let lecturas = 0;
  const texto = await publicarAbstencion({
    kind: 'abstention', reason: 'auditoria', tried: [], candidates: [], notices: [],
    get message() { return lecturas ? 'nuevo' : 'original'; },
    get causaTecnica() { lecturas++; return undefined; },
  });
  expect(lecturas).toBe(1);
  expect(JSON.parse(texto).respuestas[0].text).toBe('original');
  comprobarDiagnostico(texto);
});

for (const etapa of [undefined, 'busqueda'] as const) {
  for (const kind of ['abstention', 'answer', undefined] as const) {
    const pareja = { sitio: 'verificador_invalido', clase: 'salida_invalida', estadoHttp: null };
    const otra = { ...pareja, clase: 'otra' };
    test.each([
      ['directa', pareja, pareja, 1],
      ['toJSON', { toJSON: () => pareja }, pareja, 1],
      ['nula', null, null, 0],
      ['otra clase', otra, otra, 0],
      ['omitida', undefined, undefined, 0],
    ] as const)(`concilia la pareja publicada en ${etapa ?? 'ordinaria'} con kind ${kind} y causa %s`,
      async (_, causa, publicada, parejas) => {
        let lecturas = 0;
        const respuesta = conCausa(causa);
        Object.defineProperty(respuesta, 'kind', {
          get: () => ++lecturas === 3 ? kind : 'abstention',
        });
        const { detalles, diagnosticoVerificador, fallosVerificador } = conciliar(await publicarAbstencion(respuesta, etapa));
        expect(detalles).toHaveLength(1);
        const detalle = detalles[0]!;
        expect(Object.hasOwn(detalle, 'kind')).toBe(kind !== undefined);
        expect(detalle.kind).toBe(kind);
        expect(Object.hasOwn(detalle, 'causaTecnica')).toBe(publicada !== undefined);
        expect(detalle.causaTecnica).toStrictEqual(publicada);
        const esperado = detalles.filter(causaPublicada).length;
        expect(fallosVerificador).toStrictEqual(Array.from({ length: parejas }, () => ({
          motivo: 'indeterminado', estado: 'indeterminado',
        })));
        expect(esperado).toBe(parejas);
        expect(diagnosticoVerificador).toStrictEqual({
          json_ilegible: 0, esquema_invalido: 0, indeterminado: esperado,
        });
      });
  }

  test.each([
    ['ausente', abstencion('llm_no_disponible'), undefined],
    ['undefined', conCausa(undefined), undefined],
    ['null directo', conCausa(null), null],
    ['null proyectado', conCausa({ toJSON: () => null }), null],
    ['omitida al proyectar', conCausa({ toJSON: () => undefined }), undefined],
  ] as const)(`causa %s en evaluación ${etapa ?? 'ordinaria'}`, async (_, respuesta, publicada) => {
    const texto = await publicarAbstencion(respuesta, etapa);
    const { respuestas, resumen, veredictos, erroresPipeline } = JSON.parse(texto);
    expect(erroresPipeline).toEqual([]);
    expect(Object.hasOwn(respuestas[0], 'causaTecnica')).toBe(publicada !== undefined);
    expect(respuestas[0].causaTecnica).toBe(publicada);
    expect(resumen).toMatchObject({ total: 1, tecnicas: 1, erroresTecnicos: 1, reintentos: 0, codigoSalida: 2 });
    if (etapa) {
      expect(resumen.peticionesGrandesRechazadas).toBe(0);
      expect(veredictos).toEqual([]);
    } else {
      expect(veredictos).toEqual(historico.veredictos);
    }
    comprobarDiagnostico(texto);
  });
}

test.each([[95_000, 0], [95_001, 1]])('búsqueda resume el corte de %i antes de publicar la pareja', async (entradaEstimada, rechazadas) => {
  const publicada = { ...pareja, estadoHttp: null };
  const toJSON = vi.fn(() => publicada);
  const texto = await publicarAbstencion(conCausa({
    sitio: 'etapa_busqueda', clase: 'etapa_parcial', entradaEstimada, toJSON,
  }), 'busqueda');
  const { respuestas, resumen } = JSON.parse(texto);
  expect(toJSON.mock.calls).toEqual([['causaTecnica']]);
  expect(resumen).toMatchObject({ tecnicas: 0, erroresTecnicos: 0, peticionesGrandesRechazadas: rechazadas });
  expect(respuestas[0].causaTecnica).toStrictEqual(publicada);
  comprobarDiagnostico(texto, 0, 0, 1);
});

test('una lectura de clase concilia el archivo completo con la sonda histórica', async () => {
  const { dir, opciones } = await prepararEvaluacion(JSON.stringify(casoMuestra(0)));
  let clases = 0;
  let causas = 0;
  let sitios = 0;
  const causa = Object.freeze({
    get sitio() { sitios++; return 'verificador_invalido'; },
    get clase() { return ++clases === 1 ? 'salida_invalida' : 'otra'; }, estadoHttp: null,
  });
  const respuesta = Object.defineProperty(conCausa(undefined), 'causaTecnica', {
    get() { causas++; return causa; },
  });
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, ahora: () => new Date(historico.inicio),
      crearRunQuestion: () => async () => respuesta });
    const texto = await readFile(join(dir, informe.archivo), 'utf8');
    expect(clases).toBe(1);
    // corregirFalloFuente consulta sitio antes de la proyección.
    expect([causas, sitios]).toEqual([2, 2]);
    comprobarDiagnostico(texto, 0, 0, 1);
    const anterior = normalizarInforme(texto);
    expect(isDeepStrictEqual(anterior, historico)).toBe(true);
    assert(Array.isArray(anterior.respuestas));
    const detalle: unknown = anterior.respuestas[0];
    objetoInforme(detalle);
    objetoInforme(detalle.causaTecnica);
    delete detalle.causaTecnica.estadoHttp;
    expect(isDeepStrictEqual(anterior, historico)).toBe(false);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

const pareja = { sitio: 'verificador_invalido', clase: 'salida_invalida' };
test('concilia solo la pareja propia publicada y conserva omisión, null y campos de cota', async () => {
  const claves: string[] = [];
  function proyectar(valor: unknown) {
    return Object.freeze({ ...pareja, toJSON(clave: string) { claves.push(clave); return valor; } });
  }
  const cota = { entradaEstimada: 123, limite: 95_000, tokensEntrada: 107, estadoHttp: 429 };
  const causas = [
    Object.assign(Object.create({ sitio: pareja.sitio }), { clase: pareja.clase }),
    Object.assign(Object.create({ clase: pareja.clase }), { sitio: pareja.sitio }),
    Object.defineProperty({ ...pareja }, 'sitio', { enumerable: false }),
    Object.defineProperty({ ...pareja }, 'clase', { enumerable: false }),
    { toJSON: proyectar(pareja).toJSON }, proyectar({ ...pareja, sitio: 'otra' }), proyectar(undefined),
    proyectar(null), null, undefined, { ...pareja, ...cota, ausente: undefined }, proyectar('texto'),
  ];
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(causas.length));
  let i = 0;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () => conCausa(causas[i++]) });
    const texto = await readFile(join(dir, informe.archivo), 'utf8');
    comprobarDiagnostico(texto, 0, 0, 2);
    expect(claves).toEqual(Array(5).fill('causaTecnica'));
    const publicados = JSON.parse(texto).respuestas.map((r: object) =>
      Object.hasOwn(r, 'causaTecnica') ? Reflect.get(r, 'causaTecnica') : 'omitida');
    expect(isDeepStrictEqual(publicados, [
      { clase: pareja.clase }, { sitio: pareja.sitio }, { clase: pareja.clase }, { sitio: pareja.sitio },
      pareja, { ...pareja, sitio: 'otra' }, 'omitida', null, null, 'omitida', { ...pareja, ...cota }, 'texto',
    ])).toBe(true);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('pendiente y definitivo comparten la proyección aunque el llamante mute la causa', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const claves: string[] = [];
  const causa = { ...pareja, toJSON(k: string) { claves.push(k); return this; } };
  const respuesta = { ...abstencion('sin_evidencia'), causaTecnica: causa } as unknown as FinalAnswer;
  let n = 0;
  let pendiente = '';
  try {
    const lote = await ejecutarReplicas({ ...opciones, crearRunQuestion: () => async () => {
      if (++n === 1) return respuesta;
      pendiente = JSON.stringify(leerPendientes(dir)[0]);
      causa.clase = 'otra';
      return terminal('otra');
    } }, 3);
    expect(n).toBe(2);
    expect(claves).toEqual(['causaTecnica']);
    expect(Reflect.get(respuesta, 'causaTecnica') === causa).toBe(true);
    comprobarDiagnostico(pendiente, 0, 0, 1);
    for (const r of lote.informes) {
      comprobarDiagnostico(await readFile(join(dir, r.archivo), 'utf8'), 0, 0, r.replica === 1 ? 1 : 0);
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('fuente y resumen de búsqueda usan la causa original antes de proyectarla', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const claves: string[] = [];
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, etapa: 'busqueda',
      boe: { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => undefined,
        falloTransitorio: () => true },
      crearRunQuestion: () => async () => conCausa({
        sitio: 'etapa_busqueda', clase: 'etapa_parcial', entradaEstimada: 99_000,
        toJSON(k: string) { claves.push(k); return pareja; },
      }),
    });
    expect(claves).toEqual(['causaTecnica']);
    expect(informe.resumen).toMatchObject({ tecnicas: 0, peticionesGrandesRechazadas: 1, reintentos: 0 });
    comprobarDiagnostico(await readFile(join(dir, informe.archivo), 'utf8'), 0, 0, 1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('un fallo de proyección impide publicar y no se convierte en error del pipeline', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  const fallo = new Error('proyección');
  try {
    await expect(ejecutarEvaluacion({ ...opciones, crearRunQuestion: () => async () =>
      conCausa({ toJSON() { throw fallo; } }) })).rejects.toMatchObject({ cause: fallo });
    expect((await readdir(dir)).some(f => f.endsWith('.json'))).toBe(false);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test.each([1, 3])('un fallo transitorio de proyección aborta el lote de %i réplica(s) al primer intento', async replicas => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(bateriaConcurrente(1));
  const fallo = Object.assign(new Error('proyección transitoria'), { code: 'EIO' });
  const claves: string[] = [];
  try {
    const antes = (await readdir(dir)).sort();
    runQuestion.mockResolvedValue(conCausa({
      toJSON(clave: string) {
        claves.push(clave);
        if (claves.length === 1) throw fallo;
        return pareja;
      },
    }));
    const prefijo = join(dir, '2024-06-07T08-09-10.000Z-');
    const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
    const sufijo = replicas === 1 ? '-r1.json' : '-r1.json.pendiente';
    const mensaje = new RegExp(`^${RegExp.escape(prefijo)}${uuid}${RegExp.escape(`${sufijo}: ${String(fallo)}`)}$`, 'u');

    const resultado = replicas === 1 ? ejecutarEvaluacion(opciones) : ejecutarReplicas(opciones, 3);
    await expect(resultado).rejects.toMatchObject({ code: 'EIO', message: expect.stringMatching(mensaje) });
    await expect(resultado).rejects.toSatisfy((error: Error) => error.cause === fallo);
    expect(claves).toEqual(['causaTecnica']);
    expect(runQuestion).toHaveBeenCalledTimes(1);
    expect((await readdir(dir)).sort()).toEqual(antes);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

const motivosCero = {
  sin_marcador: 0, ref_inexistente: 0, no_vigente: 0, sin_cita: 0,
  cita_no_literal: 0, cita_corta: 0, cifra_sin_respaldo: 0, implicacion: 0,
};
const sinMarcador = {
  origen: 'auditoria', frases: 1, retiradas: 1, motivos: { ...motivosCero, sin_marcador: 1 },
};
const sinParada = { estado: 'no_disponible' };
const incierta = { estado: 'indeterminado' };
const disponible = (stop_reason: string | null) => ({ estado: 'disponible', stop_reason });

async function comprobarAuditorias(
  dir: string, informe: Awaited<ReturnType<typeof ejecutarEvaluacion>>, esperadas: unknown[],
) {
  expect(JSON.stringify(informe).includes(marcaPrivada)).toBe(false);
  const { detalles } = conciliar(await readFile(join(dir, informe.archivo), 'utf8'));
  for (const filas of [informe.respuestas, detalles]) {
    expect(filas).toHaveLength(esperadas.length);
    filas.forEach((fila, i) => {
      if (esperadas[i] === undefined) {
        expect(fila).not.toHaveProperty('diagnosticoAuditoria');
      } else {
        expect(fila).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
        expect.soft(Reflect.get(fila, 'diagnosticoAuditoria')).toStrictEqual(esperadas[i]);
      }
    });
  }
}

test('auditoría sin marcador con una salida sin celda del redactor', async () => {
  const caso = casoMuestra(0);
  const { dir, opciones } = await prepararEvaluacion(JSON.stringify(caso));
  const llm = limitarModeloEval({ complete: async p => p.system === PLANNER_SYSTEM
    ? planVerificador(caso) : marcaPrivada }, 'fixture', async () => 1);
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: (hoy, connector) => createRunQuestion({
      llm, connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8, verificador: false,
    }) });
    await comprobarAuditorias(dir, informe, [{ ...sinMarcador, redactor: sinParada }]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

type SalidaCliente = Awaited<ReturnType<AnthropicClient['messages']['create']>>;

function salidaCliente(text: string, stop_reason: SalidaCliente['stop_reason']): SalidaCliente {
  return { content: [{ type: 'text', text, citations: null }], stop_reason, usage: { input_tokens: 2, output_tokens: 7 } };
}

function modeloAuditoria(...salidas: SalidaCliente[]) {
  const proveedor = createAnthropicProvider({
    messages: { create: async () => {
      const respuesta = salidas.shift();
      assert(respuesta);
      return respuesta;
    } },
    beta: { messages: { create: vi.fn() } },
  }, {
    totalEur: vi.fn(), add: vi.fn(), reserve: async () => ({ release: vi.fn(), settle: vi.fn() }),
  }, {
    model: 'claude-haiku-5-5', budget: 10, prices: { input: 1, output: 5, cacheRead: 1, cacheWrite: 1 },
  });
  return limitarModeloEval(proveedor, 'fixture', async () => 1);
}

type CrearEval = Parameters<typeof ejecutarEvaluacion>[0]['crearRunQuestion'];
function ejecutarAuditoria(
  [hoy, connector]: Parameters<CrearEval>, llm: LlmProvider, implicacion = false,
) {
  return createRunQuestion({
    llm, connectors: [connector], today: () => hoy, failedRatioThreshold: 0.49, maxEvidence: 8,
    verificador: false, implicacion,
  });
}

const planLau = () => salidaCliente(planVerificador(casoMuestra(0)), 'stop_sequence');
const peticionRedactor = { ...peticionVerificador, system: WRITER_SYSTEM, maxTokens: 4000 };
const sinCaptura = { origen: 'indeterminado', frases: null, retiradas: null, motivos: null, redactor: incierta };

test('auditoría cruza dos casos intercalados por réplica y conserva la segunda incluso con código 2', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(3));
  const pausas = [Promise.withResolvers<void>(), Promise.withResolvers<void>()];
  const vueltas = [0, 0, 0];
  const finales: number[] = [];
  try {
    const lote = await ejecutarReplicas({ ...opciones, concurrencia: 2,
      crearRunQuestion: (...args) => async (q, emit) => {
        const i = Number(q.question.at(-1));
        const replica = vueltas[i]!++;
        if (i === 2) return abstencion(replica ? 'llm_no_disponible' : 'sin_evidencia');
        const texto = replica && i ? marcaPrivada + ' [E8]' : marcaPrivada;
        const modelo = modeloAuditoria(planLau(), salidaCliente(texto, i || replica ? 'end_turn' : 'max_tokens'));
        const final = await ejecutarAuditoria(args, modelo)(q, emit);
        if (i) pausas[replica]!.resolve();
        else await pausas[replica]!.promise;
        finales.push(i);
        return final;
      },
    }, 3);
    expect(finales).toEqual([1, 0, 1, 0]);
    expect(lote.codigoSalida).toBe(2);
    expect(lote.informes.map(r => r.resumen.codigoSalida)).toEqual([1, 2]);
    const normal = { ...sinMarcador, redactor: disponible('end_turn') };
    await comprobarAuditorias(dir, lote.informes[0], [
      { ...sinMarcador, redactor: disponible('max_tokens') }, normal, undefined,
    ]);
    await comprobarAuditorias(dir, lote.informes[1]!, [
      normal, { ...normal, motivos: { ...motivosCero, ref_inexistente: 1 } }, undefined,
    ]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('auditoría separa cero, rechazo, implicación y respuestas con quitadas sin publicar borradores', async () => {
  const buena = casoMuestra(0).borrador_oro;
  const mixto = [buena, marcaPrivada, 'Otra ' + buena, 'Tercera ' + buena].join('\n');
  const decisiones = JSON.stringify({ frases: [2, 1, 0].map(indice => ({ indice, deduce: indice !== 1, motivo: marcaPrivada })) });
  const rechazo = salidaCliente(marcaPrivada, 'refusal');
  const series = [
    [planLau(), salidaCliente('', 'max_tokens')],
    [planLau(), salidaCliente(marcaPrivada, null)],
    [rechazo],
    [planLau(), salidaCliente(mixto, 'end_turn'), rechazo],
    [planLau(), salidaCliente(mixto, 'max_tokens'), salidaCliente(decisiones, 'end_turn')],
    [planLau(), salidaCliente(mixto, 'end_turn')],
  ];
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(series.length));
  const consola = (['error', 'warn', 'log', 'info', 'debug'] as const).map(m =>
    vi.spyOn(console, m).mockImplementation(() => {}));
  try {
    let i = 0;
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: (...args) => {
      const salidas = series[i++]!;
      return ejecutarAuditoria(args, modeloAuditoria(...salidas), salidas.length === 3);
    } });
    await comprobarAuditorias(dir, informe, [
      { origen: 'auditoria', frases: 0, retiradas: 0, motivos: motivosCero, redactor: disponible('max_tokens') },
      { ...sinMarcador, redactor: disponible(null) },
      { origen: 'rechazo', frases: null, retiradas: null, motivos: null, redactor: sinParada },
      { ...sinMarcador, origen: 'rechazo', frases: 4, redactor: disponible('end_turn') },
      { origen: 'implicacion', frases: 4, retiradas: 2, motivos: { ...motivosCero, sin_marcador: 1, implicacion: 1 },
        redactor: disponible('max_tokens') },
      undefined,
    ]);
    const disco = conciliar(await readFile(join(dir, informe.archivo), 'utf8'));
    for (const respuestas of [disco.detalles, informe.respuestas]) {
      expect(respuestas.at(-1)).toMatchObject({ kind: 'answer', quitadas: ['sin_marcador'] });
    }
    expect(informe.salidasPorSitio.auditoria.paradas).toStrictEqual({ ...sinParadas, end_turn: 1 });
    expect(informe.salidasPorSitio.redactor.maxTokensSinTexto).toBe(1);
    for (const espia of consola) expect(JSON.stringify(espia.mock.calls).includes(marcaPrivada)).toBe(false);
  } finally {
    for (const espia of consola) espia.mockRestore();
    await rm(dir, { recursive: true, force: true });
  }
});

test('auditoría no atribuye salidas repetidas ni capturas ajenas o posteriores a un fallo', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(5));
  const liberar = Promise.withResolvers<void>();
  let tardia: Promise<FinalAnswer>;
  let ajena: FinalAnswer;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: (...args) => async (q, emit) => {
      const modelo = modeloAuditoria(planLau(), salidaCliente(marcaPrivada, 'end_turn'), salidaCliente('', 'end_turn'));
      const real = ejecutarAuditoria(args, modelo);
      if (q.question === 'Pregunta 0') {
        tardia = liberar.promise.then(() => real(q, emit));
        throw new Error('fallo controlado');
      }
      if (q.question === 'Pregunta 1') {
        liberar.resolve();
        ajena = await tardia;
        const final = await real(q, emit);
        await modelo.complete(peticionRedactor);
        return final;
      }
      if (q.question === 'Pregunta 2') {
        await real(q, emit);
        return ajena;
      }
      if (q.question === 'Pregunta 3') return abstencion('auditoria');
      return real(q, emit);
    } });
    expect(informe.erroresPipeline).toMatchObject([{ motivo: 'fallo controlado' }]);
    expect(informe.salidasPorSitio.redactor.tokens.disponibles).toBe(4);
    await comprobarAuditorias(dir, informe, [
      { ...sinMarcador, redactor: incierta }, sinCaptura, sinCaptura, { ...sinMarcador, redactor: disponible('end_turn') },
    ]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('auditoría usa solo la captura y la parada del reintento de fuente', async () => {
  const { dir, opciones } = await prepararEvaluacion(bateriaConcurrente(1));
  let intento = 0;
  try {
    const informe = await ejecutarEvaluacion({ ...opciones, esperar: async () => {},
      boe: { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => undefined },
      crearRunQuestion: (...args) => async (q, emit) => {
        const primero = intento++ === 0;
        const salida = primero ? salidaCliente('', 'max_tokens') : salidaCliente(marcaPrivada, 'end_turn');
        const final = await ejecutarAuditoria(args, modeloAuditoria(planLau(), salida))(q, emit);
        return primero ? abstencion('fuente_no_disponible') : final;
      },
    });
    expect(informe.resumen.reintentos).toBe(1);
    expect(informe.salidasPorSitio.redactor.paradas).toStrictEqual({ ...sinParadas, end_turn: 1, max_tokens: 1 });
    await comprobarAuditorias(dir, informe, [{ ...sinMarcador, redactor: disponible('end_turn') }]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

function planVerificador(caso: ReturnType<typeof casoMuestra>) {
  return JSON.stringify({
    standaloneQuestion: caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia,
    normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
    keyTerms: ['duración', 'arrendamiento'],
  });
}

test('el limitador conserva el informe histórico, lee then una vez y nunca registra la salida ni la excepción', async () => {
  const caso = casoMuestra(0);
  const { dir, opciones } = await prepararEvaluacion(JSON.stringify(caso));
  const plan = planVerificador(caso);
  const consola = (['error', 'warn', 'log', 'info', 'debug'] as const).map(metodo =>
    vi.spyOn(console, metodo).mockImplementation(() => {}));
  const validar = vi.spyOn(VerificacionSchema, 'safeParse');
  const historicos = new Set<string>();
  const textos: string[] = [];
  try {
    for (const raw of ['{' + marcaPrivada, JSON.stringify({ [marcaPrivada]: true }), 'null', salidaValida]) {
      if (raw === 'null') validar.mockImplementationOnce(() => {
        throw Object.assign(new SyntaxError(marcaPrivada), { name: marcaPrivada });
      });
      let lecturas = 0;
      const complete = vi.fn<LlmProvider['complete']>().mockResolvedValueOnce(plan).mockImplementationOnce(peticion => {
        depositarObservacion(peticion, 'tool_use', 25);
        return {
          get then() {
            if (++lecturas > 1) throw new Error(marcaPrivada);
            return (resolver: (s: string) => void) => resolver(raw);
          },
        } as unknown as Promise<string>;
      });
      const llm = limitarModeloEval({ complete }, 'fixture', async () => 1);
      const informe = await ejecutarEvaluacion({ ...opciones, crearRunQuestion: (hoy, connector) => createRunQuestion({
        llm, connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true,
      }) });
      expect(complete.mock.calls.length).toBe(2);
      expect(lecturas).toBe(1);
      const texto = await readFile(join(dir, informe.archivo), 'utf8');
      if (raw === salidaValida) {
        comprobarDiagnostico(texto);
        expect(informe.respuestas[0]?.veredictoVerificador).toBe(false);
        continue;
      }
      textos.push(texto);
      historicos.add(JSON.stringify(normalizarInforme(texto)));
    }
    // Dos candidatos inválidos y la validación independiente del éxito en limitador y pipeline.
    expect(validar.mock.calls.length).toBe(4);
    expect(historicos.size).toBe(1);
    expect(consola.some(c => c.mock.calls.length > 0)).toBe(false);
    comprobarDiagnostico(textos[0]!, 1);
    comprobarDiagnostico(textos[1]!, 0, 1);
    expect(comprobarDiagnostico(textos[2]!, 0, 0, 1)).toStrictEqual([
      { motivo: 'indeterminado', estado: 'indeterminado' },
    ]);
  } finally {
    for (const c of consola) c.mockRestore();
    validar.mockRestore();
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([
  { sitio: 'cota_entrada', clase: 'tokens_contados', llamadas: 1 },
  { sitio: 'contador_tokens', clase: 'Error', llamadas: 1 },
  { sitio: 'cota_salida', clase: 'advisor', llamadas: 0 },
  { sitio: 'verificador_invalido', clase: 'salida_invalida', llamadas: 2 },
  { sitio: 'implicacion_invalida', clase: 'salida_invalida', llamadas: 3 },
])('el informe conserva la causa técnica $sitio del envoltorio', async ({ sitio, clase, llamadas }) => {
  const caso = casoMuestra(0);
  const complete = vi.fn<LlmProvider['complete']>()
    .mockResolvedValueOnce(planVerificador(caso))
    .mockResolvedValueOnce(sitio === 'verificador_invalido' ? '{' : caso.borrador_oro)
    .mockResolvedValueOnce('{');
  const limitado = limitarModeloEval({ complete }, 'fixture', async () => {
    if (sitio === 'contador_tokens') throw new Error('fallo del contador');
    return 95_001;
  });
  const { dir, resultado } = await ejecutar(JSON.stringify(caso), undefined, undefined, {
    crear: (hoy, connector) => createRunQuestion({
      llm: { complete(peticion) {
        if (sitio === 'cota_salida') return limitado.complete({ ...peticion, advisor: true });
        if (['cota_entrada', 'contador_tokens'].includes(sitio) && peticion.system === WRITER_SYSTEM) {
          return limitado.complete({ ...peticion, messages: [{ role: 'user', content: 'a'.repeat(200 * 1024) }] });
        }
        return limitado.complete(peticion);
      } },
      connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8,
      verificador: sitio === 'verificador_invalido', implicacion: sitio === 'implicacion_invalida',
    }),
  });
  try {
    const { archivo } = await resultado;
    expect(complete).toHaveBeenCalledTimes(llamadas);
    const texto = await readFile(join(dir, archivo), 'utf8');
    comprobarDiagnostico(texto, sitio === 'verificador_invalido' ? 1 : 0);
    expect(JSON.parse(texto)).toMatchObject({
      respuestas: [{ caseId: caso.id, kind: 'abstention', reason: 'llm_no_disponible', causaTecnica: {
        sitio, clase, estadoHttp: null, ...(sitio === 'cota_entrada' && { tokensEntrada: 95_001, limite: 95_000 }),
      } }],
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('admite 95.000 tokens contados y corta 95.001 antes de facturar', async () => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('borrador');
  const nombre = 'fixture';
  const contar = vi.fn().mockResolvedValueOnce(95_000).mockResolvedValueOnce(95_001);
  const limitado = limitarModeloEval({ complete }, nombre, contar);
  const grande = {
    system: WRITER_SYSTEM, messages: [{ role: 'user' as const, content: 'x'.repeat(200 * 1024) }], maxTokens: 4000,
  };
  await expect(limitado.complete(grande)).resolves.toBe('borrador');
  await expect(limitado.complete(grande)).rejects.toMatchObject({
    causa: {
      sitio: 'cota_entrada', entradaEstimada: Buffer.byteLength(JSON.stringify(grande)) + Buffer.byteLength(JSON.stringify(nombre)) + 1024,
      tokensEntrada: 95_001, limite: 95_000,
    },
  });
  expect(contar.mock.calls).toEqual([[grande], [grande]]);
  expect(complete).toHaveBeenCalledExactlyOnceWith(grande);
});

test('distingue la salida mal formada de un rechazo válido de implicación sin volver a facturar', async () => {
  const frase = 'Afirmación sobre la duración del arrendamiento.';
  const complete = vi.fn<LlmProvider['complete']>()
    .mockResolvedValueOnce('{"frases":[]}')
    .mockResolvedValueOnce('{"frases":[{"indice":0,"deduce":false,"motivo":"no se deduce"}]}');
  const modelo = limitarModeloEval({ complete }, 'fixture', async () => 95_001);
  await expect(comprobarImplicacion(modelo, 'Pregunta', [frase])).rejects.toThrow('La implicación devolvió una salida inválida');
  await expect(comprobarImplicacion(modelo, 'Pregunta', [frase])).resolves.toEqual({ kind: 'veredicto', rechazadas: new Set([0]) });
  expect(complete).toHaveBeenCalledTimes(2);
});

test('la cota incluye seis planes en vivo y una llamada por etapa activa, redondeadas hacia arriba', async () => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const precios = { entrada: 1e-12, cacheRead: 1e-12, cacheWrite: 1e-12, salida: 1 };
  const presupuesto = { topeEur: 1, precios, gastoAcumuladoEur: async () => 0, gastoEvaluacionEur: () => 0 };
  const base = { ...opciones, presupuesto, boe: { connector, consultas: [], bloqueo: () => undefined } };
  try {
    await resultado;
    const lote = await ejecutarReplicas({ ...base, implicacion: true }, 2);
    expect(lote.informes[0].estimacion).toEqual({
      origen: 'maxTokens', limiteEntradaTokens: 95_000, saldoEur: 1, costeEstimadoEur: 0.044018, costePorCasoEur: 0.022009,
    });
    const simple = await ejecutarEvaluacion({ ...base, verificador: false });
    expect(simple.estimacion).toEqual({
      origen: 'maxTokens', limiteEntradaTokens: 95_000, saldoEur: 1, costeEstimadoEur: 0.016007, costePorCasoEur: 0.016007,
    });
    const busqueda = await ejecutarEvaluacion({ ...base, etapa: 'busqueda' });
    expect(busqueda.estimacion).toMatchObject({ costeEstimadoEur: 0.012006, costePorCasoEur: 0.012006 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('valida una abstención con anclas consultadas por la fuente inyectada', async () => {
  const caso = casoMuestra(1);
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(caso));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const leer = vi.spyOn(connector, 'getFullText');
  const cargarFixtures = vi.spyOn(fixtures, 'leerFixtures');
  try {
    await resultado;
    cargarFixtures.mockClear();
    const informe = await ejecutarEvaluacion({
      ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined },
      crearRunQuestion: () => async () => abstencion('sin_evidencia'),
    });
    expect(cargarFixtures).not.toHaveBeenCalled();
    expect(leer).toHaveBeenCalledTimes(10);
    expect(leer).toHaveBeenNthCalledWith(1, 'BOE-A-1994-26003');
    expect(leer).toHaveBeenNthCalledWith(10, 'BOE-A-2015-11430');
    expect(informe).toMatchObject({ deriva: [], fuente: 'boe-vivo',
      resumen: { abstencionesCorrectas: 1, abstencionesPorMotivo: { sin_evidencia: 1 } } });
  } finally {
    cargarFixtures.mockRestore();
    await rm(dir, { recursive: true, force: true });
  }
});

test('una denegación durante la validación impide construir el pipeline y conserva el informe', async () => {
  const caso = casoMuestra(0);
  const { dir, resultado, opciones } = await ejecutar([caso, { ...caso, id: 'sin-consultar' }].map((c) => JSON.stringify(c)).join('\n'));
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(null, { status: 429 }));
  const vigilado = vigilarBoe(fetch, opciones.ahora);
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const leer = vi.spyOn(connector, 'getFullText').mockImplementation(async () => {
    await vigilado.fetch('https://www.boe.es/');
    return [];
  });
  const crearRunQuestion = vi.fn();
  try {
    await resultado;
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { ...vigilado, connector }, crearRunQuestion });
    expect(informe).toMatchObject({ corteBoe: { caseId: caso.id, motivo: 'BOE respondió HTTP 429' },
      resumen: { codigoSalida: 2, reintentos: 0 }, consultasBoe: ['2024-06-07T08:09:10.000Z'] });
    expect(crearRunQuestion).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledOnce();
    expect(leer).toHaveBeenCalledOnce();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('un fallo de transporte reintenta la fuente y el informe conserva la traza del último intento', { timeout: 35_000 }, async () => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const fetch = vi.fn<typeof globalThis.fetch>().mockRejectedValueOnce(new TypeError()).mockResolvedValue(new Response());
  const vigilado = vigilarBoe(fetch, opciones.ahora);
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const esperar = vi.fn(async () => {});
  const segunda = { ...version9, normaId: 'segunda', blockId: 'a2' };
  const evento = { type: 'evidencia' as const, ...segunda, privado: 'SEÑUELO' };
  const runQuestion = vi.fn<RunQuestion>(async (_pregunta, emitir) => {
    try {
      await vigilado.fetch('https://www.boe.es/');
      emitir({ type: 'candidata', normaId: 'segunda' });
      emitir(evento);
      emitir(evento);
      return abstencion('auditoria');
    } catch {
      emitir({ type: 'candidata', normaId: 'primera' });
      emitir({ type: 'evidencia', ...version9, normaId: 'primera', blockId: 'a1' });
      return abstencion('llm_no_disponible');
    }
  });
  try {
    const inicial = await resultado;
    const sinSeleccion = JSON.parse(await readFile(join(dir, inicial.archivo), 'utf8'));
    expect(sinSeleccion.respuestas).toMatchObject([{ bloquesPrevios: [], versionesPrevias: [] }]);
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { ...vigilado, connector }, esperar,
      crearRunQuestion: () => runQuestion });
    expect(runQuestion).toHaveBeenCalledTimes(2);
    expect(esperar.mock.calls).toEqual([[1000]]);
    expect(informe.resumen).toMatchObject({ tecnicas: 0, reintentos: 1, abstencionesPorMotivo: { auditoria: 1 } });
    const guardado = await readFile(join(dir, informe.archivo), 'utf8');
    expect(guardado).not.toContain('SEÑUELO');
    const { respuestas } = JSON.parse(guardado);
    expect(respuestas[0].versionesPrevias).toEqual([segunda, segunda]);
    expect(respuestas).toMatchObject([{
      candidatasPipeline: ['segunda'], bloquesPrevios: ['segunda#a2', 'segunda#a2'], veredictoVerificador: null,
    }]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('informa la deriva de una cita esperada aunque la rúbrica apruebe con las restantes', async () => {
  const muestra = casoMuestra(0);
  const cita = muestra.citas_esperadas[0]!;
  const caso = { ...muestra, citas_esperadas: [cita, {
    ...cita, articulo: '10', fragmento_literal: 'Una redacción antigua que ya no consta en el artículo.',
  }] };
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(caso));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  try {
    expect((await resultado).veredictos[0]?.aprobado).toBe(true);
    runQuestion.mockClear();
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined } });
    expect(informe.deriva).toEqual([{ caseId: muestra.id, motivo: expect.stringContaining('/10') }]);
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('el verificador añade 13875 microeuros con las tarifas de e4846168 y exige el saldo íntegro', async () => {
  const { dir, opciones, runQuestion } = await prepararEvaluacion(JSON.stringify(casoMuestra(0)), undefined, 'claude-haiku-5-5');
  const precios = { entrada: 0.1, cacheRead: 0.010000000000000002, cacheWrite: 0.125, salida: 0.5 };
  let gasto = 0;
  const presupuesto = { topeEur: 1, precios, gastoAcumuladoEur: async () => gasto, gastoEvaluacionEur: () => 0 };
  const base = { ...opciones, presupuesto };
  try {
    const sin = await ejecutarEvaluacion({ ...base, verificador: false });
    const con = await ejecutarEvaluacion({ ...base, verificador: true });
    const exacto = Math.round(con.estimacion!.costeEstimadoEur * 1_000_000);
    expect(exacto - Math.round(sin.estimacion!.costeEstimadoEur * 1_000_000)).toBe(13875);

    runQuestion.mockClear();
    gasto = (1_000_000 - exacto + 1) / 1_000_000;
    await expect(ejecutarEvaluacion(base)).rejects.toThrow('aprobación del propietario');
    expect(runQuestion).not.toHaveBeenCalled();
    gasto = (1_000_000 - exacto) / 1_000_000;
    await expect(ejecutarEvaluacion(base)).resolves.toMatchObject({ estimacion: { saldoEur: exacto / 1_000_000 } });
    expect(runQuestion).toHaveBeenCalledOnce();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('revisa el saldo al terminar el control en vivo y no inicia el pipeline si cambió', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const leer = vi.spyOn(connector, 'getFullText');
  const presupuesto = {
    topeEur: 1, precios: { entrada: 0.1, cacheRead: 0.01, cacheWrite: 0.125, salida: 0.5 },
    gastoAcumuladoEur: vi.fn<() => Promise<number>>().mockResolvedValueOnce(0).mockResolvedValue(1),
    gastoEvaluacionEur: () => 0,
  };
  try {
    await resultado;
    runQuestion.mockClear();
    const base = { ...opciones, presupuesto, boe: { connector, consultas: [], bloqueo: () => undefined } };
    await expect(ejecutarEvaluacion(base)).rejects.toThrow('aprobación del propietario');
    expect(leer).toHaveBeenCalledOnce();
    await expect(ejecutarEvaluacion(base)).rejects.toThrow('aprobación del propietario');
    expect(leer).toHaveBeenCalledOnce();
    expect(runQuestion).not.toHaveBeenCalled();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('valida los límites completos de batería y réplicas y acepta un estado git vacío con espacios', () => {
  expect(opcionesEval(['--bateria', 'v12.34', '--replicas', '20'])).toEqual({ bateria: 'v12.34', replicas: 20, concurrencia: 1 });
  expect(() => opcionesEval(['--bateria', 'v1.2ajena'])).toThrow('--bateria debe tener el formato vN.N');
  for (const replicas of ['1e2', 'x2', '2x']) {
    expect(() => opcionesEval(['--replicas', replicas])).toThrow('--replicas debe ser un entero positivo');
  }
  expect(() => comprobarArbolEvaluacion('  \n')).not.toThrow();
});

test('omite el contador hasta 95.000 bytes inclusive y reconoce un verificador bien formado', async () => {
  const salida = '{"responde":false,"refs":[],"motivo":"","fragmento":""}';
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(salida);
  const contar = vi.fn().mockResolvedValue(95_000);
  const nombre = 'fixture';
  const modelo = limitarModeloEval({ complete }, nombre, contar);
  const pedido = { system: WRITER_SYSTEM, messages: [{ role: 'user' as const, content: '' }], maxTokens: 4000 };
  const n = 95_000 - 1024 - Buffer.byteLength(JSON.stringify(nombre)) - Buffer.byteLength(JSON.stringify(pedido));
  pedido.messages[0]!.content = 'x'.repeat(n);
  await expect(modelo.complete(pedido)).resolves.toBe(salida);
  expect(contar).not.toHaveBeenCalled();
  pedido.messages[0]!.content += 'x';
  await expect(modelo.complete(pedido)).resolves.toBe(salida);
  await expect(modelo.complete({ system: VERIFIER_SYSTEM, messages: [], maxTokens: 4000 })).resolves.toBe(salida);
  expect(contar).toHaveBeenCalledTimes(1);
  expect(complete).toHaveBeenCalledTimes(3);
});

test('distingue el timeout del cliente del fallo de transporte y reconoce HTTP 500', async () => {
  const error = new DOMException('Interrumpido', 'AbortError');
  const fetch = vi.fn<typeof globalThis.fetch>().mockRejectedValueOnce(error)
    .mockResolvedValueOnce(new Response(null, { status: 500 }));
  const vigilado = vigilarBoe(fetch, () => new Date('2024-06-07T08:09:10Z'));
  expect(vigilado.falloTransitorio()).toBe(false);
  await expect(vigilado.fetch('https://www.boe.es/', { signal: AbortSignal.abort() })).rejects.toBe(error);
  expect(vigilado.falloTransitorio()).toBe(false);
  await expect(vigilado.fetch('https://www.boe.es/')).rejects.toThrow('HTTP 500');
  expect(vigilado.falloTransitorio()).toBe(true);
});

test.each([404, 410])('HTTP %i en un artículo esperado se registra como deriva', async (status) => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(null, { status }));
  const vigilado = vigilarBoe(fetch, opciones.ahora);
  const connector = fixtures.createFixtureConnector(dirFixtures);
  vi.spyOn(connector, 'getFullText').mockImplementation(async () => {
    await vigilado.fetch('https://www.boe.es/');
    return [];
  });
  try {
    await resultado;
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { ...vigilado, connector } });
    expect(informe).toMatchObject({ deriva: [{ caseId: casoMuestra(0).id, motivo: `BOE respondió HTTP ${status}` }],
      rechazados: [], resumen: { tecnicas: 0, reintentos: 0 } });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la cota del plan cuenta enteros los turnos del usuario y corta a 2000 los del asistente (#0328)', async () => {
  const largo = 'a'.repeat(3000);
  const estimar = async (historial: { role: 'user' | 'assistant'; content: string }[]) => {
    const { dir, resultado, opciones } = await ejecutar(JSON.stringify({ ...casoMuestra(0), historial }));
    const precios = { entrada: 1, cacheRead: 0.1, cacheWrite: 1.25, salida: 5 };
    const presupuesto = { topeEur: 10, precios, gastoAcumuladoEur: async () => 0, gastoEvaluacionEur: () => 0 };
    try {
      await resultado;
      return (await ejecutarEvaluacion({ ...opciones, presupuesto })).estimacion!.costeEstimadoEur;
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  };
  const usuarioEntero = await estimar([{ role: 'user', content: largo }]);
  expect(usuarioEntero).toBeGreaterThan(await estimar([{ role: 'user', content: largo.slice(0, 2000) }]));
  expect(await estimar([{ role: 'assistant', content: largo }])).toBe(await estimar([{ role: 'assistant', content: largo.slice(0, 2000) }]));
});

test('presupuesta tarifa máxima de entrada y respeta el saldo exacto en microeuros', async () => {
  const turnos = [{ role: 'user', content: 'a'.repeat(12_000) },
    ...Array.from({ length: 6 }, () => ({ role: 'assistant', content: '¿'.repeat(2500) }))];
  const caso = { ...casoMuestra(0), historial: turnos };
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(caso));
  const precios = { entrada: 1, cacheRead: 2, cacheWrite: 3, salida: 1 };
  let gasto = 0;
  const topeEur = 2;
  const presupuesto = { topeEur, precios, gastoAcumuladoEur: async () => gasto, gastoEvaluacionEur: () => 0 };
  try {
    await resultado;
    const base = { ...opciones, presupuesto };
    const informe = await ejecutarEvaluacion(base);
    expect(informe).toMatchObject({ fuente: 'fixtures', sha256CambiosGit: createHash('sha256').update('').digest('hex') });
    const uniforme = await ejecutarEvaluacion({ ...base, presupuesto: {
      ...presupuesto, precios: { entrada: 3, cacheRead: 3, cacheWrite: 3, salida: 1 },
    } });
    expect(informe.estimacion).toEqual(uniforme.estimacion);
    const recortado = [{ ...caso, historial: turnos.slice(-6).map(({ role, content }) => ({ role, content: content.slice(0, 2000) })) }];
    const contenido = recortado.map((caso) => JSON.stringify(caso)).join('\n');
    await writeFile(opciones.casosPath, contenido);
    await writeFile(opciones.prerregistroPath, `sha256: ${createHash('sha256').update(contenido).digest('hex')}\n`);
    expect((await ejecutarEvaluacion(base)).estimacion).toEqual(informe.estimacion);
    gasto = -1;
    await expect(ejecutarEvaluacion(base)).rejects.toThrow('El gasto acumulado no es válido');
    const exacto = informe.estimacion!.costeEstimadoEur;
    gasto = (topeEur * 1_000_000 - Math.round(exacto * 1_000_000)) / 1_000_000;
    await expect(ejecutarEvaluacion(base)).resolves.toMatchObject({ estimacion: { saldoEur: exacto } });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('coteja la cita real del canario y solo exceptúa su fecha futura sintética', async () => {
  const muestra = casoMuestra(0);
  const cita = muestra.citas_esperadas[0]!;
  const casos = [
    { ...muestra, id: 'canario-futuro', canario: true, citas_esperadas: [{ ...cita, version_fecha_vigencia: '9999-12-31' }] },
    { ...muestra, id: 'canario-fecha-igual', canario: true,
      citas_esperadas: [{ ...cita, version_fecha_vigencia: muestra.fecha_referencia }] },
    { ...muestra, id: 'ordinario-fecha-futura', citas_esperadas: [{ ...cita, version_fecha_vigencia: '9999-12-31' }] },
    { ...muestra, id: 'canario-oro-estropeado', canario: true, borrador_oro: 'Texto sin cita',
      citas_esperadas: [{ ...cita, version_fecha_vigencia: '9999-12-31' }] },
  ];
  const { dir, resultado, opciones, runQuestion } = await ejecutar(casos.map((caso) => JSON.stringify(caso)).join('\n'));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  try {
    await resultado;
    runQuestion.mockClear();
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined } });
    expect(runQuestion).toHaveBeenCalledOnce();
    expect(informe.veredictos.map(({ caseId }) => caseId)).toEqual(['canario-futuro']);
    expect(informe.deriva).toEqual([
      { caseId: 'canario-fecha-igual', motivo: expect.stringContaining('La cita sellada no coincide') },
      { caseId: 'ordinario-fecha-futura', motivo: expect.stringContaining('La cita sellada no coincide') },
      { caseId: 'canario-oro-estropeado', motivo: 'La cita vigente del canario ya no coincide' },
    ]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la cita de otro artículo no satisface un ancla aunque el pasaje aparezca en la evidencia', async () => {
  const muestra = casoMuestra(0);
  const cita = muestra.citas_esperadas[0]!;
  const caso = { ...muestra, citas_esperadas: [cita, { ...cita, articulo: '10' }] };
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(caso));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  try {
    await resultado;
    const informe = await ejecutarEvaluacion({ ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined } });
    expect(informe.deriva).toEqual([{ caseId: muestra.id, motivo: `La cita sellada no coincide: ${cita.norma_id}/10` }]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('el lote en vivo se detiene después de guardar la primera réplica inválida', async () => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const connector = fixtures.createFixtureConnector(dirFixtures);
  const run = vi.fn(async () => abstencion('llm_no_disponible'));
  try {
    await resultado;
    const lote = await ejecutarReplicas({
      ...opciones, boe: { connector, consultas: [], bloqueo: () => undefined }, crearRunQuestion: () => run,
    }, 3);
    expect(lote.codigoSalida).toBe(2);
    expect(lote.informes).toHaveLength(1);
    expect(lote.informes[0].resumen).toMatchObject({ erroresTecnicos: 1 });
    expect(run).toHaveBeenCalledTimes(1);
    expect(await readdir(dir)).toContain(lote.informes[0].archivo);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('un fallo del contador en evaluación completa es terminal aunque el BOE haya fallado antes', async () => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)));
  const complete = vi.fn<LlmProvider['complete']>();
  const contar = vi.fn().mockRejectedValueOnce(new Error('contador ocupado')).mockResolvedValue(95_000);
  const limitado = limitarModeloEval({ complete }, 'fixture', contar);
  const esperar = vi.fn(async () => {});
  try {
    await resultado;
    const informe = await ejecutarEvaluacion({
      ...opciones, esperar,
      boe: {
        connector: fixtures.createFixtureConnector(dirFixtures), consultas: [],
        bloqueo: () => undefined, falloTransitorio: () => true,
      },
      crearRunQuestion: (hoy, connector) => createRunQuestion({
        llm: { complete(peticion) {
          if (peticion.system === PLANNER_SYSTEM) return Promise.resolve(JSON.stringify({
            standaloneQuestion: casoMuestra(0).pregunta, ambito: 'civil', refDate: hoy,
            normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
            keyTerms: ['duración', 'arrendamiento'],
          }));
          return limitado.complete({ ...peticion, messages: [{ role: 'user', content: 'x'.repeat(100_000) }] });
        } },
        connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8, verificador: false,
      }),
    });
    expect(esperar).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
    expect(informe).toMatchObject({
      resumen: { codigoSalida: 2, erroresTecnicos: 1 },
      respuestas: [{ reason: 'llm_no_disponible', causaTecnica: { sitio: 'contador_tokens' } }],
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la búsqueda completa las tres réplicas, conserva las búsquedas y cuenta los rechazos grandes sin juez', { timeout: 35_000 }, async () => {
  const caso = casoMuestra(0);
  const plan = {
    standaloneQuestion: caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia,
    normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
    keyTerms: ['duración', 'arrendamiento'],
  };
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(JSON.stringify(plan));
  const contar = vi.fn().mockResolvedValue(95_001);
  const limitado = limitarModeloEval({ complete }, 'fixture', contar, 'busqueda');
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(caso), undefined, undefined, {
    crear: (hoy, connector) => createRunQuestion({
      llm: { complete(peticion) {
        if (peticion.system === WRITER_SYSTEM) {
          return limitado.complete({ ...peticion, messages: [{ role: 'user', content: 'x'.repeat(100_000) }] });
        }
        return limitado.complete(peticion);
      } },
      connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8, verificador: false,
    }),
  });
  try {
    await resultado;
    complete.mockClear();
    contar.mockClear();
    const esperar = vi.fn(async () => {});
    const busqueda = {
      ...opciones, etapa: 'busqueda' as const, esperar,
      boe: {
        connector: fixtures.createFixtureConnector(dirFixtures), consultas: [],
        bloqueo: () => undefined, falloTransitorio: () => true,
      },
    };
    const lote = await ejecutarReplicas(busqueda, 3);
    expect(esperar).not.toHaveBeenCalled();
    expect(lote).toMatchObject({ codigoSalida: 0, aprobado: false, v1Aprobada: false, aprobadoDesarrollo: false });
    expect(lote.informes).toHaveLength(3);
    expect(complete.mock.calls.map(([p]) => p.system)).toEqual(Array(3).fill(PLANNER_SYSTEM));
    expect(contar).toHaveBeenCalledTimes(3);
    for (const informe of lote.informes) {
      const { archivo } = informe;
      await comprobarSitios(dir, informe, { ...sitiosVacios, planificador: {
        ...sitioVacio, bytesVisibles: muestraUnica(Buffer.byteLength(JSON.stringify(plan))),
        tokens: { ...sinTokens, noDisponibles: 1 }, paradas: { ...sinParadas, noDisponible: 1 },
      } });
      await comprobarAuditorias(dir, informe, [undefined]);
      expect(archivo).toMatch(/-busqueda-r[123]\.json$/u);
      expect(JSON.parse(await readFile(join(dir, archivo), 'utf8'))).toMatchObject({
        etapa: 'busqueda', etapaParcial: true, veredictos: [],
        resumen: { erroresTecnicos: 0, peticionesGrandesRechazadas: 1 },
        respuestas: [{
          caseId: caso.id, kind: 'abstention',
          candidatas: ['BOE-A-1994-26003'], intentos: ['boe: arrendamientos'],
          candidatasPipeline: ['BOE-A-1994-26003'], bloquesPrevios: ['BOE-A-1994-26003#a9'],
          versionesPrevias: [version9], veredictoVerificador: null,
          causaTecnica: { sitio: 'etapa_busqueda', tokensEntrada: 95_001 },
        }],
      });
    }
    contar.mockRejectedValueOnce(Object.assign(new Error('contador ocupado'), { status: 429 }));
    const invalido = await ejecutarReplicas(busqueda, 3);
    expect(invalido.informes).toHaveLength(1);
    expect(invalido.informes[0]).toMatchObject({
      resumen: { codigoSalida: 2, erroresTecnicos: 1, peticionesGrandesRechazadas: 1 },
      respuestas: [{ causaTecnica: { sitio: 'contador_tokens', estadoHttp: 429 } }],
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('acepta la etapa de búsqueda y rechaza etapas desconocidas', () => {
  expect(opcionesEval(['--etapa', 'busqueda'])).toEqual({ bateria: 'v1.1', replicas: 1, concurrencia: 1, etapa: 'busqueda' });
  expect(() => opcionesEval(['--etapa', 'redaccion'])).toThrow('--etapa debe ser busqueda');
});

test('la búsqueda corta una petición pequeña posterior al plan sin contador ni proveedor', async () => {
  const complete = vi.fn<LlmProvider['complete']>();
  const contar = vi.fn();
  const modelo = limitarModeloEval({ complete }, 'fixture', contar, 'busqueda');
  await expect(modelo.complete({
    system: WRITER_SYSTEM, messages: [{ role: 'user', content: 'abc' }], maxTokens: 1, advisor: true,
  })).rejects.toMatchObject({ causa: { sitio: 'etapa_busqueda', tokensEntrada: undefined } });
  expect(contar).not.toHaveBeenCalled();
  expect(complete).not.toHaveBeenCalled();
});

test('Sonnet aumenta solo la cota del redactor por caso y réplica y queda en la huella', async () => {
  const { dir, resultado, opciones } = await ejecutar(JSON.stringify(casoMuestra(0)), undefined, 'claude-haiku-5-5');
  const precios = { entrada: 1, cacheRead: 0.1, cacheWrite: 1.25, salida: 5 };
  const preciosRedactor = { entrada: 2, cacheRead: 0.1, cacheWrite: 2.5, salida: 10 };
  const presupuesto = { topeEur: 10, precios, gastoAcumuladoEur: async () => 0, gastoEvaluacionEur: () => 0 };
  try {
    await resultado;
    const base = { ...opciones, presupuesto };
    const general = await ejecutarReplicas(base, 2);
    const entrada = { ...base, modeloRedactor: 'claude-sonnet-5-5', presupuesto: { ...presupuesto, preciosRedactor } };
    const separado = await ejecutarReplicas(entrada, 2);
    const [haiku] = general.informes;
    const [sonnet] = separado.informes;
    const diferencia = 0.13875;
    expect(haiku.huellaConfiguracion).toBe('7a2e921ca70cad1d56b3c52bcb4eb44ce94d2a7e6acbab11f7dc40af39809f05');
    expect(haiku.estimacion).toEqual({
      origen: 'maxTokens', limiteEntradaTokens: 95_000, costeEstimadoEur: 0.610988, saldoEur: 10, costePorCasoEur: 0.305494,
    });

    expect(sonnet.estimacion!.costePorCasoEur - haiku.estimacion!.costePorCasoEur).toBeCloseTo(diferencia, 6);
    expect(sonnet.estimacion!.costeEstimadoEur - haiku.estimacion!.costeEstimadoEur).toBeCloseTo(2 * diferencia, 6);
    expect(sonnet).toMatchObject({ modeloRedactor: entrada.modeloRedactor, precios: { ...precios, redactor: preciosRedactor } });
    expect(sonnet.huellaConfiguracion).not.toBe(haiku.huellaConfiguracion);
    expect(haiku).toMatchObject({ precios });
    expect(haiku.modeloRedactor).toBeUndefined();
    const sinSaldo = { ...entrada, presupuesto: { ...entrada.presupuesto, topeEur: haiku.estimacion!.costeEstimadoEur } };
    await expect(ejecutarReplicas(sinSaldo, 2)).rejects.toThrow('Se requiere la aprobación');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('concurrencia solo acepta enteros positivos seguros', () => {
  expect(opcionesEval(['--concurrencia', '4']).concurrencia).toBe(4);
  for (const n of ['0', '1.2', '1e2', ' ', '9007199254740992']) {
    expect(() => opcionesEval(['--concurrencia', n])).toThrow('--concurrencia');
  }
});

function bateriaConcurrente(n: number) {
  return Array.from({ length: n }, (_, i) =>
    JSON.stringify({ ...casoMuestra(0), id: 'caso-' + i, pregunta: 'Pregunta ' + i })).join('\n');
}

test('cuatro en vuelo respetan orden, huella, duraciones y barrera entre réplicas', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(8));
  try {
    const base = await resultado;
    const uno = await ejecutarEvaluacion({ ...opciones, concurrencia: 1 });
    expect(uno.huellaConfiguracion).toBe(base.huellaConfiguracion);
    let activos = 0, pico = 0, terminados = 0;
    const inicios: number[] = [];
    const lento: RunQuestion = async (entrada, emitir) => {
      inicios.push(terminados);
      pico = Math.max(pico, ++activos);
      await new Promise(resolve => setTimeout(resolve, entrada.question.endsWith('0') ? 25 : 2));
      activos--;
      terminados++;
      return runQuestion(entrada, emitir);
    };
    const lote = await ejecutarReplicas({ ...opciones, concurrencia: 4, crearRunQuestion: () => lento }, 2);
    expect(pico).toBe(4);
    expect(inicios[8]).toBe(8);
    for (const r of lote.informes) {
      expect(r.concurrencia).toBe(4);
      expect(r.huellaConfiguracion).not.toBe(base.huellaConfiguracion);
      expect(r.veredictos).toEqual(base.veredictos);
      expect(r.estimacion).toEqual(base.estimacion);
      const sinTiempo = (informe: typeof base) => informe.respuestas.map(x => ({ ...x, duracionMs: 0 }));
      expect(sinTiempo(r)).toEqual(sinTiempo(base));
      const ms = r.respuestas.map(x => x.duracionMs).sort((a, b) => a - b);
      expect(ms[7]).toBeGreaterThan(0);
      expect(r.resumen).toMatchObject({ duracionMedianaMs: (ms[3]! + ms[4]!) / 2, duracionP95Ms: ms[7] });
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('dos casos concurrentes aíslan el fallo BOE, la causa del modelo y los reintentos', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(2));
  try {
    await resultado;
    const vigilancia = vigilarBoe(async () => new Response(null, { status: 503 }), opciones.ahora);
    let intentos = 0;
    const causaTecnica = { sitio: 'conexion', clase: 'Timeout', estadoHttp: null } as const;
    const informe = await ejecutarEvaluacion({ ...opciones, concurrencia: 2,
      boe: { ...vigilancia, connector: fixtures.createFixtureConnector(dirFixtures) },
      esperar: async () => {}, crearRunQuestion: () => async (entrada, emitir) => {
        if (entrada.question.endsWith('0')) {
          if (++intentos > 1) return runQuestion(entrada, emitir);
          await vigilancia.fetch('https://www.boe.es/').catch(() => undefined);
          await new Promise(resolve => setTimeout(resolve, 10));
        } else await new Promise(resolve => setTimeout(resolve, 2));
        return { ...abstencion('llm_no_disponible'), causaTecnica };
      } });
    expect(informe.respuestas).toMatchObject([
      { kind: 'answer', reintentos: 1 },
      { kind: 'abstention', reason: 'llm_no_disponible', causaTecnica, reintentos: 0 },
    ]);
    expect(informe.resumen.reintentos).toBe(1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('concurrencia comparte la reserva antes de llamar y deniega el segundo gasto', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(2));
  try {
    await resultado;
    const eventos: string[] = [];
    let reservado = 0;
    const proveedor = createAnthropicProvider({
      messages: { create: async () => {
        eventos.push('llamada');
        await new Promise(resolve => setTimeout(resolve, 5));
        return { content: [], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } };
      } }, beta: { messages: { create: vi.fn() } },
    }, {
      totalEur: async () => 0, add: vi.fn(),
      async reserve(importe, tope) {
        if (reservado + importe > tope) { eventos.push('denegada'); return null; }
        reservado += importe;
        eventos.push('reserva');
        return { release: vi.fn(), settle: async () => { reservado -= importe; } };
      },
    }, { model: 'claude-haiku-5-5', budget: 1,
      prices: { input: 1, output: 1, cacheRead: 1, cacheWrite: 1 } });
    const informe = await ejecutarEvaluacion({ ...opciones, concurrencia: 2,
      crearRunQuestion: () => async (entrada, emitir) => {
        await proveedor.complete({ system: 'x', messages: [], maxTokens: 600_000 });
        return runQuestion(entrada, emitir);
      } });
    expect(eventos).toEqual(['reserva', 'denegada', 'llamada']);
    expect(informe.erroresPipeline).toMatchObject([{ motivo: 'Presupuesto de evaluación agotado' }]);
    expect(reservado).toBe(0);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('un bloqueo concurrente cancela el reintento en espera y el resto de la cola', async () => {
  const { dir, resultado, opciones } = await ejecutar(bateriaConcurrente(4));
  try {
    await resultado;
    const espera = Promise.withResolvers<void>();
    const bloqueado = Promise.withResolvers<void>();
    const vigilancia = vigilarBoe(async () => new Response(null, { status: 429 }), opciones.ahora);
    const ejecutarCaso = vi.fn<RunQuestion>(async ({ question }) => {
      if (question.endsWith('1')) {
        await espera.promise;
        await vigilancia.fetch('https://www.boe.es/').catch(() => undefined);
        bloqueado.resolve();
      }
      return abstencion('fuente_no_disponible');
    });
    const lote = await ejecutarReplicas({ ...opciones, concurrencia: 2,
      boe: { ...vigilancia, connector: fixtures.createFixtureConnector(dirFixtures) },
      esperar: () => { espera.resolve(); return bloqueado.promise; },
      crearRunQuestion: () => ejecutarCaso }, 2);
    expect(ejecutarCaso).toHaveBeenCalledTimes(2);
    expect(lote.informes).toHaveLength(1);
    expect(lote.informes[0].resumen).toMatchObject({ codigoSalida: 2, reintentos: 0 });
  } finally { await rm(dir, { recursive: true, force: true }); }
}, 2000);

test('el corte HTTP se atribuye al caso que lo recibe aunque otro termine antes', async () => {
  const { dir, resultado, opciones, runQuestion } = await ejecutar(bateriaConcurrente(3));
  try {
    await resultado;
    const denegado = Promise.withResolvers<void>();
    const vigilancia = vigilarBoe(async () => new Response(null, { status: 403 }), opciones.ahora);
    const ejecutarCaso = vi.fn<RunQuestion>(async (entrada, emitir) => {
      if (entrada.question.endsWith('1')) {
        await vigilancia.fetch('https://www.boe.es/').catch(() => undefined);
        denegado.resolve();
        await new Promise(resolve => setTimeout(resolve, 10));
        return abstencion('fuente_no_disponible');
      }
      await denegado.promise;
      await observar(salidaValida, 42);
      return runQuestion(entrada, emitir);
    });
    const informe = await ejecutarEvaluacion({ ...opciones, concurrencia: 2,
      boe: { ...vigilancia, connector: fixtures.createFixtureConnector(dirFixtures) },
      crearRunQuestion: () => ejecutarCaso });
    expect(informe.corteBoe).toMatchObject({ caseId: 'caso-1', motivo: 'BOE respondió HTTP 403', duracionMs: expect.any(Number) });
    expect(informe.tokensSalidaVerificador).toStrictEqual(muestraUnica(42));
    await comprobarSitios(dir, informe, { ...sitiosVacios, verificador: {
      ...sitioVacio, tokens: muestraUnica(42), bytesVisibles: muestraUnica(Buffer.byteLength(salidaValida)),
      paradas: { ...sinParadas, end_turn: 1 },
    } });
    expect(informe.respuestas).toMatchObject([{ caseId: 'caso-0', kind: 'answer' }]);
    expect(ejecutarCaso).toHaveBeenCalledTimes(2);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

type ObservarPlan = NonNullable<Parameters<Parameters<typeof ejecutarReplicas>[0]['crearRunQuestion']>[2]>;
const planCanario = (marca: string) => ({
  keyTerms: [`CANARIO-${marca}-t`, `CANARIO-${marca}-t`], standaloneQuestion: `CANARIO-${marca}-q`,
  searches: [{ source: 'boe' as const, tituloWords: [`CANARIO-${marca}-w`], textoPhrases: [`CANARIO-${marca}-f`, 'b'] }],
});

function sinPlanes(informe: { respuestas: object[] }) {
  return JSON.stringify({ ...informe, respuestas: informe.respuestas.map(r => ({ ...r, planEfectivo: undefined })) });
}

test('la batería pública sellada publica el plan del último intento de cada caso y réplica', { timeout: 60_000 }, async () => {
  await mkdir(join('tmp_codex', 'salidas'), { recursive: true });
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'plan-'));
  const preguntas = (await readFile('eval/cases/v1.1.jsonl', 'utf8')).split('\n').filter(Boolean)
    .map(linea => JSON.parse(linea) as { id: string; pregunta: string });
  const [reintentoSinPlan, reintentoConPlan, tardio, mutado] = preguntas;
  const llamadas = new Map<string, number>();
  const respuesta = () => answerFromDraft('', [], 0.3);
  const comun = async (id: string, n: number, observar?: ObservarPlan) => {
    await observar?.(planCanario(`${id}-n${n}`));
    await new Promise(fin => setTimeout(fin, n % 3));
    return respuesta();
  };
  type Conducta = (n: number, observar?: ObservarPlan) => Promise<FinalAnswer>;
  const conductas = new Map<string, Conducta>([
    [reintentoSinPlan!.id, async (n, observar) => {
      if (n === 1) {
        await observar?.(planCanario(`${reintentoSinPlan!.id}-previo`));
        return abstencion('fuente_no_disponible');
      }
      return n === 2 ? respuesta() : comun(reintentoSinPlan!.id, n, observar);
    }],
    [reintentoConPlan!.id, async (n, observar) =>
      n === 1 ? abstencion('fuente_no_disponible') : comun(reintentoConPlan!.id, n, observar)],
    // Se dispara después de que el intento devuelva su respuesta y lo cierre.
    [tardio!.id, async (_n, observar) => {
      setTimeout(() => void observar?.(planCanario(`${tardio!.id}-tardio`)), 0);
      return respuesta();
    }],
    [mutado!.id, async (n, observar) => {
      const plan = planCanario(`${mutado!.id}-n${n}`);
      await observar?.(plan);
      plan.keyTerms.push('alterado');
      plan.searches[0]!.tituloWords.length = 0;
      setTimeout(() => { plan.standaloneQuestion = 'alterada'; }, 0);
      return respuesta();
    }],
  ]);
  const crearRunQuestion = vi.fn((_hoy: IsoDate, _connector: unknown, observar?: ObservarPlan): RunQuestion => async ({ question }) => {
    const n = (llamadas.get(question) ?? 0) + 1;
    llamadas.set(question, n);
    const { id } = preguntas.find(p => p.pregunta === question)!;
    await new Promise(fin => setTimeout(fin, (n * 7 + question.length) % 5));
    return (conductas.get(id) ?? ((m: number, o?: ObservarPlan) => comun(id, m, o)))(n, observar);
  });
  const opciones = {
    casosPath: 'eval/cases/v1.1.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md', salidaDir: dir, umbral: 0.3,
    revisionGit: 'a'.repeat(40), ahora: () => new Date('2024-06-07T08:09:10Z'), concurrencia: 4, esperar: async () => {},
    boe: { connector: fixtures.createFixtureConnector(dirFixtures), consultas: [], bloqueo: () => undefined },
  };
  try {
    const lote = await ejecutarReplicas({ ...opciones, crearRunQuestion }, 2);
    expect(crearRunQuestion.mock.calls.every(([, , observar]) => typeof observar === 'function')).toBe(true);
    expect(lote.informes.map(i => i.reintentos)).toEqual([2, 0]);
    const esperado = (replica: number, id: string) => {
      const caso = preguntas.find(p => p.id === id)!;
      if (caso === tardio || (caso === reintentoSinPlan && replica === 1)) return undefined;
      const n = replica + Number(caso === reintentoSinPlan || caso === reintentoConPlan);
      return planCanario(`${id}-n${n}`);
    };
    for (const informe of lote.informes) {
      const publicado = JSON.parse(await readFile(join(dir, informe.archivo), 'utf8'));
      expect(publicado.respuestas).toHaveLength(preguntas.length);
      for (const respuesta of publicado.respuestas) {
        const plan = esperado(informe.replica, respuesta.caseId);
        if (plan === undefined) expect(respuesta).not.toHaveProperty('planEfectivo');
        else expect(respuesta.planEfectivo).toStrictEqual(plan);
      }
      expect(sinPlanes(publicado)).not.toContain('CANARIO');
      expect(JSON.stringify(publicado)).not.toMatch(/previo|tardio|alterad/u);
    }
    llamadas.clear();
    const sinCaptura = await ejecutarReplicas({ ...opciones, salidaDir: await mkdtemp(join(dir, 'control-')),
      crearRunQuestion: (hoy, connector) => crearRunQuestion(hoy, connector) }, 2);
    expect(sinCaptura.informes.map(i => i.veredictos)).toStrictEqual(lote.informes.map(i => i.veredictos));
    expect(sinCaptura.informes.flatMap(i => i.respuestas).some(r => 'planEfectivo' in r)).toBe(false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test.each([
  ['un nombre distinto con los bytes públicos', undefined],
  ['una batería privada llamada v1.1', 'v1.1'],
] as const)('sin la batería pública exacta no hay observador ni campo: %s', { timeout: 60_000 }, async (_nombre, version) => {
  const publica = await readFile('eval/cases/v1.1.jsonl', 'utf8');
  const contenido = version === undefined ? publica : publica.replace('"pregunta":"', '"pregunta":"Privada. ');
  expect(contenido === publica).toBe(version === undefined);
  const crear = vi.fn((_hoy: IsoDate, _connector: unknown, observar?: ObservarPlan): RunQuestion => async () => {
    await observar?.(planCanario('privado'));
    return answerFromDraft('', [], 0.3);
  });
  const { dir, opciones } = await prepararEvaluacion(contenido, undefined, undefined, { crear, version });
  try {
    const lote = await ejecutarReplicas({ ...opciones, concurrencia: 4 }, 2);
    expect(crear).toHaveBeenCalled();
    expect(crear.mock.calls.every(llamada => llamada.length === 2)).toBe(true);
    expect(lote.informes.flatMap(i => i.respuestas).some(r => 'planEfectivo' in r)).toBe(false);
    for (const archivo of await readdir(dir)) {
      expect(await readFile(join(dir, archivo), 'utf8')).not.toContain('CANARIO');
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
