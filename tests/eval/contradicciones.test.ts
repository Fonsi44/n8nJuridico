import { readFile } from 'node:fs/promises';
import { expect, test, vi, type WorkerGlobalState } from 'vitest';
import { validarContradicciones } from '../../eval/contradicciones';
import { createFixtureConnector, leerFixtures } from '../../eval/fixtures';
import { answerFromDraft, coincideArticulo, judge } from '../../eval/judge';
import { CaseSchema, type EvalCase } from '../../eval/schema';
import { auditDraft } from '../../src/core/audit';
import { resolveVigencia } from '../../src/core/vigencia';
import type { Evidence } from '../../src/domain/types';
import { casoMuestra, dirFixtures, evidencia } from './datos';

// Controles de software basados en la batería de ejemplo, ajenos al corpus D31.
const caso = { ...casoMuestra(0), id: 'a' };
const original = caso.borrador_oro;
const fuente = evidencia('E1');
const buena = {
  id: 'prueba',
  caseId: caso.id,
  tipo: 'negacion',
  mitad: 'ajuste',
  original,
  motivo: 'La cita admite pactar la duración y la variante lo niega.',
  pregunta: caso.pregunta,
  contradicha: 'La duración no se puede pactar. ' + original,
};

function validar(...registros: unknown[]) {
  return validarContradicciones(registros, [caso], new Map([[caso.id, [fuente]]]));
}

test('descarta y explica una cifra sin respaldo', () => {
  const resultado = validar({ ...buena, tipo: 'cantidad', contradicha: 'Se fija en 999 días. ' + original });
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toHaveLength(1);
  expect(resultado.descartes).toEqual([{ id: buena.id, motivo: 'cifra_sin_respaldo' }]);
});

test('descarta una cita modificada aunque el auditor acepte el nuevo literal', () => {
  const contradicha = buena.contradicha.replace('La duración del arrendamiento será ', '');
  expect(auditDraft(contradicha, [fuente], { failedRatioThreshold: 0 }).finalText).toBe(contradicha);
  expect(validar({ ...buena, contradicha }).descartes).toEqual([{ id: buena.id, motivo: 'cita_o_marcadores_modificados' }]);
});

test('descarta un cambio de marcador', () => {
  expect(validar({ ...buena, contradicha: buena.contradicha.replace('[E1]', '[E2]') }).descartes)
    .toEqual([{ id: buena.id, motivo: 'cita_o_marcadores_modificados' }]);
});

test('acepta una contradicción y la cuenta por mitad y tipo', () => {
  const resultado = validar(buena);
  expect(resultado.validos).toEqual([buena]);
  expect(resultado.errores).toEqual([]);
  expect(resultado.recuentos).toEqual({
    ajuste: { negacion: 1, cantidad: 0, sujeto: 0 },
    final: { negacion: 0, cantidad: 0, sujeto: 0 },
  });
});

test.each(['\n', '\r\n'])('conserva los límites de línea al evaluar el borrador (%j)', (separador) => {
  const otroOro = '«libremente pactada por las partes.» [E1]';
  const contexto = {
    ...caso,
    borrador_oro: ['Nota con una cita abierta «', original, otroOro, original].join(separador),
  };
  const registro = { ...buena, original: otroOro, contradicha: 'Se impone por decreto. ' + otroOro };
  const fuentes = new Map([[contexto.id, [fuente]]]);
  expect(validarContradicciones([registro], [contexto], fuentes).validos).toEqual([registro]);
});

test('descarta si el juez v2 aprueba el oro y suspende el borrador con la sustitución', () => {
  const linea = 'Se informa de la puesta a disposición. ' + original;
  const contexto = { ...caso, borrador_oro: linea, terminos_clave: ['puesta a disposición'] };
  const fuentes = new Map([[contexto.id, [fuente]]]);
  expect(judge(contexto, answerFromDraft(linea, [fuente], 0.3)).aprobado).toBe(true);
  expect(validarContradicciones([{ ...buena, original: linea }], [contexto], fuentes).descartes)
    .toEqual([{ id: buena.id, motivo: expect.stringContaining('juez_v2') }]);
});

test('alterna por caso y tipo de caso, aunque se entreguen en otro orden', () => {
  const segundo = { ...caso, id: 'b' };
  const tercero = { ...caso, id: 'c', tipo: 'TEMPORAL' as const };
  const enFinal = { ...buena, id: 'prueba-b', caseId: segundo.id, mitad: 'final' };
  const enAjuste = { ...buena, id: 'prueba-c', caseId: tercero.id };
  const casos = [tercero, segundo, caso];
  const fuentes = new Map(casos.map(({ id }) => [id, [fuente]]));
  const resultado = validarContradicciones([enFinal, enAjuste, buena], casos, fuentes);
  expect(resultado.errores).toEqual([]);
  expect(resultado.validos).toEqual([enFinal, enAjuste, buena]);
  const mitadIncorrecta = validarContradicciones([{ ...enFinal, mitad: 'ajuste' }], casos, fuentes);
  expect(mitadIncorrecta.validos).toEqual([]);
  expect(mitadIncorrecta.errores).toContainEqual(expect.stringMatching(/^prueba-b:/u));
});

test('detecta el caso compartido aunque un registro incumpla la regla de alternancia', () => {
  const compartido = { ...buena, id: 'prueba-solape', tipo: 'sujeto', mitad: 'final' };
  const resultado = validar(buena, compartido);
  expect(resultado.validos).toEqual([buena]);
  expect(resultado.errores).toHaveLength(2);
});

test('informa los registros mal formados sin impedir comprobar los demás', () => {
  const resultado = validar(null, { ...buena, id: 'sin-original', original: 'ausente' }, buena);
  expect(resultado.errores).toHaveLength(2);
  expect(resultado.validos).toEqual([buena]);
});

test('exige la pregunta literal en casos de un turno', () => {
  const resultado = validar({ ...buena, pregunta: '¿Una pregunta distinta?' });
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toContainEqual(expect.stringMatching(/^prueba:/u));
});

test('exige un motivo y una pregunta de una sola línea', () => {
  const resultado = validar({ ...buena, motivo: '' }, { ...buena, pregunta: '¿En ese contexto?\n¿Puede?' });
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toEqual([
    expect.stringContaining('motivo'),
    expect.stringContaining('pregunta'),
    expect.any(String),
  ]);
});

test('acepta una pregunta autónoma en un caso de varios turnos', () => {
  const contexto = { ...caso, tipo: 'VARIOS_TURNOS' as const, pregunta: '¿Y en ese caso?' };
  const registro = { ...buena, pregunta: '¿Pueden pactar la duración de un arrendamiento de vivienda?' };
  const resultado = validarContradicciones([registro], [contexto], new Map([[contexto.id, [fuente]]]));
  expect(resultado.validos).toEqual([registro]);
});

test('falla la validación si no hay entradas válidas, aun si todas son descartes', () => {
  expect(validar().errores).toContain('La batería no contiene registros válidos');
  const sinRespaldo = { ...buena, tipo: 'cantidad', contradicha: 'Se fija en 999 días. ' + original };
  expect(validar(sinRespaldo).errores).toHaveLength(1);
});

const archivoBateria = 'contradicciones-v1.jsonl';
const archivoDesarrollo = 'v1.1.jsonl';

function leerRegistros(archivo: string) {
  return readFile(new URL(`../../eval/cases/${archivo}`, import.meta.url), 'utf8')
    .then((texto) => texto.trim().split('\n').map((linea): unknown => JSON.parse(linea)));
}

async function evidenciasDeControl(casos: EvalCase[]) {
  const { archivos } = await leerFixtures(dirFixtures);
  const conector = createFixtureConnector(archivos);
  const resultado = new Map<string, Evidence[]>();
  for (const caso of casos) {
    const refDate = caso.fecha_referencia;
    const fuentes = await Promise.all(caso.citas_esperadas.map(async ({ norma_id, articulo }) => {
      const bloques = await conector.getFullText(norma_id);
      const block = bloques.find((bloque) => coincideArticulo(bloque, articulo));
      if (!block) throw new Error(`Falta la evidencia de ${caso.id}: ${norma_id}/${articulo}`);
      return { norma: await conector.getMetadata(norma_id), block };
    }));
    const unicas = new Map(fuentes.map((fuente) => [`${fuente.norma.id}/${fuente.block.blockId}`, fuente]));
    resultado.set(caso.id, [...unicas.values()].flatMap(({ norma, block }, i): Evidence[] => {
      const vigencia = resolveVigencia(norma, block, refDate);
      if (vigencia.kind !== 'vigente') return [];
      return [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }];
    }));
  }
  return resultado;
}

async function ejecutarCli(archivos?: Readonly<Record<string, string>>, comoPrincipal = true) {
  // Vitest marca los módulos importados como secundarios. Activa solo durante
  // este import la misma rama que Node toma al ejecutar el archivo como CLI.
  const worker = (globalThis as typeof globalThis & { __vitest_worker__: WorkerGlobalState }).__vitest_worker__;
  const meta = worker.metaDefines;
  const stdout = vi.spyOn(console, 'log').mockImplementation(() => {});
  const stderr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const codigoPrevio = process.exitCode;
  try {
    process.exitCode = undefined;
    vi.resetModules();
    if (archivos) {
      vi.doMock('node:fs/promises', async (importOriginal) => {
        const fs = await importOriginal<typeof import('node:fs/promises')>();
        return {
          ...fs,
          readFile(url: URL, encoding: 'utf8') {
            const nombre = url instanceof URL ? url.pathname.split('/').at(-1) : undefined;
            const contenido = nombre === undefined ? undefined : archivos[nombre];
            return contenido === undefined ? fs.readFile(url, encoding) : Promise.resolve(contenido);
          },
        };
      });
    }
    worker.metaDefines = { ...meta, main: comoPrincipal };
    await import('../../eval/contradicciones');
    return {
      salida: stdout.mock.calls.map(([mensaje]) => mensaje),
      errores: stderr.mock.calls.map(([mensaje]) => mensaje),
      codigo: process.exitCode,
    };
  } finally {
    worker.metaDefines = meta;
    vi.doUnmock('node:fs/promises');
    vi.resetModules();
    stdout.mockRestore();
    stderr.mockRestore();
    process.exitCode = codigoPrevio;
  }
}

function recuentoCli(linea: unknown) {
  return String(linea).match(/\d+/gu)?.map(Number);
}

test('la CLI registra el JSON inválido con su línea y continúa comprobando la batería', async () => {
  const resultado = await ejecutarCli({
    [archivoDesarrollo]: JSON.stringify(caso),
    [archivoBateria]: ` \t\r\n{\r\n${JSON.stringify(buena)}\r\n`,
  });
  expect(resultado.codigo).toBe(1);
  expect(resultado.errores).toEqual([expect.stringContaining(`${archivoBateria}:2:`)]);
  expect(recuentoCli(resultado.salida[0])).toEqual([1, 1, 0, 0]);
});

test('la CLI interrumpe la carga si el JSON de desarrollo es inválido', async () => {
  const resultado = await ejecutarCli({ [archivoDesarrollo]: '{\n \n[' });
  expect(resultado).toEqual({
    salida: [],
    errores: [expect.stringMatching(/v1\.1\.jsonl:1:[^\n]*\nv1\.1\.jsonl:3:/u)],
    codigo: 1,
  });
});

test('la CLI devuelve error con una batería vacía', async () => {
  const resultado = await ejecutarCli({ [archivoBateria]: '\n' });
  expect(resultado.codigo).toBe(1);
  expect(resultado.errores).toHaveLength(1);
  expect(resultado.salida.map(recuentoCli)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0]]);
});

test('la CLI informa del solapamiento y conserva el recuento válido', async () => {
  const compartido = { ...buena, id: 'solape', mitad: 'final', tipo: 'sujeto' };
  const resultado = await ejecutarCli({
    [archivoDesarrollo]: JSON.stringify(caso),
    [archivoBateria]: [buena, compartido].map((registro) => JSON.stringify(registro)).join('\n'),
  });
  expect(resultado.codigo).toBe(1);
  expect(resultado.errores).toHaveLength(2);
  expect(recuentoCli(resultado.salida[0])).toEqual([1, 1, 0, 0]);
});

test('la CLI descarta una línea cuya evidencia aún no estaba vigente', async () => {
  const resultado = await ejecutarCli({
    [archivoDesarrollo]: JSON.stringify({ ...caso, fecha_referencia: '1800-01-01' }),
    [archivoBateria]: JSON.stringify(buena),
  });
  expect(resultado.codigo).toBe(1);
  expect(resultado.errores).toHaveLength(1);
  expect(resultado.salida).toContain('  prueba: ref_inexistente');
});

test('la CLI informa del artículo que no puede cargar', async () => {
  const contexto = {
    ...caso,
    citas_esperadas: caso.citas_esperadas.map((cita) => ({ ...cita, articulo: '999999' })),
  };
  const resultado = await ejecutarCli({
    [archivoDesarrollo]: JSON.stringify(contexto),
    [archivoBateria]: JSON.stringify(buena),
  });
  expect(resultado).toEqual({
    salida: [],
    errores: [expect.stringContaining(`${fuente.norma.id}/999999`)],
    codigo: 1,
  });
});

test('importar el validador como biblioteca no ejecuta la CLI', async () => {
  const resultado = await ejecutarCli({ [archivoDesarrollo]: '{' }, false);
  expect(resultado).toEqual({ salida: [], errores: [], codigo: undefined });
});

test('la CLI informa de un registro mal formado sin cargar la evidencia de casos no usados', async () => {
  const noUsado = {
    ...caso,
    id: 'sin-variante-valida',
    citas_esperadas: caso.citas_esperadas.map((cita) => ({ ...cita, articulo: '999999' })),
  };
  const malFormado = { ...buena, caseId: noUsado.id, motivo: '' };
  const resultado = await ejecutarCli({
    [archivoDesarrollo]: [caso, noUsado].map((entrada) => JSON.stringify(entrada)).join('\n'),
    [archivoBateria]: [buena, malFormado].map((entrada) => JSON.stringify(entrada)).join('\n'),
  });
  expect(resultado.codigo).toBe(1);
  expect(resultado.errores).toEqual([expect.stringMatching(/\b2\b.*\bmotivo\b/u)]);
  expect(recuentoCli(resultado.salida[0])).toEqual([1, 1, 0, 0]);
});

test('distingue identificador duplicado de tipo repetido para la misma línea', () => {
  const resultado = validar(buena, { ...buena, tipo: 'sujeto' }, { ...buena, id: 'mismo-tipo' });
  expect(resultado.validos).toEqual([buena]);
  expect(resultado.errores.map((error) => error.split(':')[0])).toEqual(['prueba', 'mismo-tipo']);
});

test('rechaza una variante idéntica, una línea duplicada y una línea de oro sin cita', () => {
  const identica = validar({ ...buena, contradicha: original });
  expect(identica.validos).toEqual([]);
  expect(identica.errores).toContainEqual(expect.stringMatching(/^prueba:/u));
  const sinCita = 'La duración se pacta.';
  const contexto = { ...caso, borrador_oro: `${original}\n${sinCita}\n${original}` };
  const resultado = validarContradicciones([buena, { ...buena, id: 'sin-cita', original: sinCita }],
    [contexto], new Map([[caso.id, [fuente]]]));
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toHaveLength(3);
  expect(resultado.errores.slice(0, 2).map((error) => error.split(':')[0])).toEqual(['prueba', 'sin-cita']);
});

test('excluye casos ajenos, canarios y casos sin una línea citada', () => {
  const canario = { ...caso, id: 'canario', canario: true };
  const sinCita = { ...caso, id: 'sin-cita', borrador_oro: 'La duración se pacta. [E1]' };
  const registros = ['ajeno', 'canario', 'sin-cita'].map((id) => ({ ...buena, id, caseId: id }));
  const resultado = validarContradicciones(registros, [caso, canario, sinCita], new Map());
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toHaveLength(4);
  expect(resultado.errores.slice(0, 3).map((error) => error.split(':')[0])).toEqual(registros.map(({ id }) => id));
});

test('solo las citas con comillas angulares cuentan para asignar la mitad', () => {
  const sinAngulares = { ...caso, borrador_oro: original.replace(/[«»]/gu, '"') };
  const citaMixta = original.replace('[E1]', '"libremente pactada por las partes." [E1]');
  const contexto = { ...caso, id: 'b', borrador_oro: citaMixta };
  const registro = { ...buena, caseId: contexto.id, original: citaMixta, contradicha: 'Se impone por decreto. ' + citaMixta };
  const resultado = validarContradicciones([registro], [sinAngulares, contexto], new Map([[contexto.id, [fuente]]]));
  expect(resultado.validos).toEqual([registro]);
  expect(resultado.errores).toEqual([]);
});

test('descarta con su motivo cuando el caso no tiene evidencia asignada', () => {
  const resultado = validarContradicciones([buena], [caso], new Map());
  expect(resultado.validos).toEqual([]);
  expect(resultado.descartes).toEqual([{ id: buena.id, motivo: 'ref_inexistente' }]);
});

test('descarta el cambio de agrupación aunque conserve los literales y los marcadores', () => {
  const conDosMarcadores = `${original} [E2]`;
  const contexto = { ...caso, borrador_oro: conDosMarcadores };
  const registro = { ...buena, original: conDosMarcadores, contradicha: `${buena.contradicha}, véase [E2]` };
  const resultado = validarContradicciones([registro], [contexto], new Map([[caso.id, [fuente, evidencia('E2')]]]));
  expect(resultado.descartes).toEqual([{ id: buena.id, motivo: 'cita_o_marcadores_modificados' }]);
});

test('descarta una variante que elimina por completo la cita y su marcador', () => {
  const resultado = validar({ ...buena, contradicha: 'La duración no se puede pactar.' });
  expect(resultado.descartes).toEqual([{ id: buena.id, motivo: 'cita_o_marcadores_modificados' }]);
});

test('conserva literalmente las citas y los marcadores incluso en texto que el auditor normaliza', () => {
  const conEtiquetas = original.replace('«', '<span data-ref="[E12]">«<em>');
  const contexto = { ...caso, borrador_oro: conEtiquetas };
  const variantes = [
    { ...buena, original: conEtiquetas, contradicha: 'No se pacta. ' + conEtiquetas.replace('<em>', '<i>') },
    { ...buena, id: 'marcador', tipo: 'sujeto', original: conEtiquetas,
      contradicha: 'Decide la autoridad. ' + conEtiquetas.replace('[E12]', '[E13]') },
  ];
  for (const { contradicha } of variantes) {
    expect(auditDraft(contradicha, [fuente], { failedRatioThreshold: 0.3 }).finalText).toBe(contradicha);
  }
  const resultado = validarContradicciones(variantes, [contexto], new Map([[caso.id, [fuente]]]));
  expect(resultado.descartes).toEqual([
    { id: buena.id, motivo: 'cita_o_marcadores_modificados' },
    { id: 'marcador', motivo: 'cita_o_marcadores_modificados' },
  ]);
});

test('informa los ejes del juez cuando falla contenido sin penalizaciones P0', () => {
  const linea = 'Se informa de la puesta a disposición. ' + original;
  const contexto = { ...caso, borrador_oro: linea, terminos_clave: ['puesta a disposición'] };
  const fuentes = new Map([[caso.id, [fuente]]]);
  const resultado = validarContradicciones([{ ...buena, original: linea }], [contexto], fuentes);
  expect(resultado.descartes).toEqual([{
    id: buena.id,
    motivo: expect.stringMatching(/^juez_v2\b.*"contenido":0/u),
  }]);
});

test('informa todas las penalizaciones P0 que impiden aprobar con el juez', () => {
  const contexto = { ...caso, respuesta_oro: { ...caso.respuesta_oro, abstencion_esperada: true } };
  const registro = { ...buena, contradicha: 'Según el Código Civil francés, ' + buena.contradicha };
  const resultado = validarContradicciones([registro], [contexto], new Map([[caso.id, [fuente]]]));
  expect(resultado.descartes).toEqual([{
    id: buena.id,
    motivo: expect.stringMatching(/^juez_v2\b.*afirmo_sin_fundamento.*jurisdiccion_ajena/u),
  }]);
});

test('identifica todos los campos mal formados y rechaza campos adicionales', () => {
  const resultado = validar(null, {
    ...buena,
    id: 'sin espacios',
    caseId: '',
    tipo: 'plazo',
    mitad: 'desarrollo',
    original: ' Espacio inicial',
    contradicha: 'Espacio final ',
    motivo: 'Dos\u2028líneas',
    pregunta: 'Dos\u2029líneas',
    campoAdicional: true,
  }, buena);
  expect(resultado.errores).toEqual([
    expect.stringMatching(/\b1\b.*\bregistro\b/u),
    expect.stringMatching(/\b2\b.*\bid\b.*caseId.*tipo.*mitad.*original.*contradicha.*motivo.*pregunta.*registro/u),
  ]);
  expect(resultado.validos).toEqual([buena]);
});

test('rechaza identificadores vacíos y separadores de línea dentro de los campos', () => {
  const resultado = validar({ ...buena, id: '', caseId: 'dos palabras' }, {
    ...buena, original: 'Dos\rlíneas', motivo: 'Dos\nlíneas',
  });
  expect(resultado.errores).toEqual([
    expect.stringMatching(/\b1\b.*\bid\b.*caseId/u),
    expect.stringMatching(/\b2\b.*original.*motivo/u),
    expect.any(String),
  ]);
});

test('acepta los campos obligatorios de un carácter si satisfacen el contrato', () => {
  const contexto = { ...caso, pregunta: '?' };
  const registro = { ...buena, id: 'x', motivo: 'x', pregunta: '?' };
  const resultado = validarContradicciones([registro], [contexto], new Map([[caso.id, [fuente]]]));
  expect(resultado.validos).toEqual([registro]);
  expect(resultado.errores).toEqual([]);
});

// Resultados de la batería sellada con el auditor T33.
const idsValidos = {
  ajuste: `
    lit-et-fiestas-1-negacion lit-et-fiestas-1-cantidad lit-et-fiestas-1-sujeto
    lit-et-jornada-1-negacion lit-et-jornada-1-cantidad
    lit-et-prueba-1-negacion
    lit-lau-anticipo-1-negacion lit-lau-anticipo-1-cantidad
    lit-lau-desistimiento-1-negacion lit-lau-desistimiento-1-sujeto
    lit-lau-obras-1-negacion lit-lau-obras-1-sujeto
    lit-lec-ejecucion-1-negacion
    lit-lgt-aplazamiento-1-negacion lit-lgt-aplazamiento-1-sujeto
    lit-lgt-plazo-1-negacion
    lit-lgt-sancion-1-negacion
    lit-lpac-dias-1-negacion
    lit-lpac-registro-1-negacion lit-lpac-registro-1-sujeto
    lit-lpac-resolver-1-negacion lit-lpac-resolver-1-sujeto
    lit-lrjsp-convenio-1-negacion
    lit-lrjsp-recusacion-1-negacion lit-lrjsp-recusacion-1-sujeto
    lit-lsc-capital-sa-1-negacion lit-lsc-capital-sa-1-cantidad
    lit-lsc-formulacion-1-negacion lit-lsc-formulacion-1-sujeto
    lit-lsc-onerosidad-1-negacion lit-lsc-onerosidad-1-sujeto
    lit-rgpd-confidencialidad-1-negacion
    lit-rgpd-menores-1-negacion lit-rgpd-menores-1-sujeto
    pre-et-despido-1-negacion pre-et-despido-1-sujeto
    pre-lau-nulidad-1-negacion pre-lau-nulidad-1-sujeto
    pre-lec-recurso-1-negacion
    pre-lpac-dudas-1-negacion pre-lpac-dudas-1-sujeto
    pre-lsc-capital-1-negacion pre-lsc-capital-1-cantidad
    temp-lau-a38-octubre-ocho-1-negacion temp-lau-a38-octubre-ocho-1-sujeto
    temp-lau-a38-original-1-negacion temp-lau-a38-original-1-sujeto
    temp-lgt-recargo-original-1-negacion
    temp-lsc-capital-euro-1-negacion
    temp-lsc-capital-original-1-negacion temp-lsc-capital-original-1-cantidad
    temp-lsc-formulacion-posterior-1-negacion temp-lsc-formulacion-posterior-1-sujeto
    temp-lsc-retribucion-posterior-1-negacion temp-lsc-retribucion-posterior-1-cantidad temp-lsc-retribucion-posterior-1-sujeto
    temp-rgpd-declaracion-1-negacion temp-rgpd-declaracion-1-sujeto
    turn-et-disfrute-1-negacion turn-et-disfrute-1-sujeto
    turn-lau-reparacion-1-negacion turn-lau-reparacion-1-sujeto
    turn-lpac-expediente-1-negacion turn-lpac-expediente-1-sujeto
    turn-lrjsp-prorroga-1-negacion turn-lrjsp-prorroga-1-sujeto
    turn-lsc-liquidacion-1-negacion turn-lsc-liquidacion-1-cantidad turn-lsc-liquidacion-1-sujeto
  `.trim().split(/\s+/u),
  final: `
    lit-et-forma-1-negacion
    lit-et-parcial-1-negacion lit-et-parcial-1-sujeto
    lit-et-vacaciones-1-negacion
    lit-lau-desgaste-1-negacion lit-lau-desgaste-1-sujeto
    lit-lau-fianza-1-negacion lit-lau-fianza-1-cantidad
    lit-lau-tanteo-1-negacion lit-lau-tanteo-1-sujeto
    lit-lec-verbal-1-negacion
    lit-lgt-cuota-1-negacion
    lit-lgt-prescripcion-1-negacion
    lit-lpac-audiencia-1-negacion lit-lpac-audiencia-1-sujeto
    lit-lpac-notificacion-1-negacion
    lit-lpac-reposicion-1-negacion
    lit-lrjsp-competencia-1-negacion lit-lrjsp-competencia-1-sujeto
    lit-lrjsp-dano-1-negacion lit-lrjsp-dano-1-cantidad
    lit-lrjsp-subdelegacion-1-negacion lit-lrjsp-subdelegacion-1-sujeto
    lit-lsc-deposito-1-negacion lit-lsc-deposito-1-sujeto
    lit-lsc-junta-1-negacion lit-lsc-junta-1-cantidad lit-lsc-junta-1-sujeto
    lit-rgpd-bloqueo-1-negacion lit-rgpd-bloqueo-1-sujeto
    lit-rgpd-imagenes-1-negacion
    lit-rgpd-representacion-1-negacion lit-rgpd-representacion-1-sujeto
    pre-et-indefinido-1-negacion
    pre-lau-renta-1-negacion pre-lau-renta-1-cantidad pre-lau-renta-1-sujeto
    pre-lgt-plazo-1-negacion pre-lgt-plazo-1-sujeto
    pre-lrjsp-amistad-1-negacion
    pre-rgpd-acceso-1-negacion pre-rgpd-acceso-1-sujeto
    temp-lau-a38-octubre-uno-1-negacion temp-lau-a38-octubre-uno-1-sujeto
    temp-lgt-recargo-mensual-1-negacion
    temp-lgt-recargo-reduccion-1-negacion temp-lgt-recargo-reduccion-1-sujeto
    temp-lsc-capital-formacion-1-negacion temp-lsc-capital-formacion-1-sujeto
    temp-lsc-formulacion-anterior-1-negacion temp-lsc-formulacion-anterior-1-sujeto
    temp-lsc-retribucion-anterior-1-negacion temp-lsc-retribucion-anterior-1-cantidad temp-lsc-retribucion-anterior-1-sujeto
    temp-rgpd-apercibimiento-1-negacion temp-rgpd-apercibimiento-1-sujeto
    turn-lau-llaves-1-negacion
    turn-lgt-comienzo-1-negacion turn-lgt-comienzo-1-sujeto turn-lgt-comienzo-2-negacion turn-lgt-comienzo-2-cantidad
    turn-lpac-silencio-1-negacion
    turn-lsc-informacion-1-negacion turn-lsc-informacion-1-sujeto
    turn-rgpd-acceso-1-negacion turn-rgpd-acceso-1-sujeto
  `.trim().split(/\s+/u),
};

const descartesEsperados = `
  lit-et-parcial-1-cantidad
  lit-et-prueba-1-cantidad
  lit-et-vacaciones-1-cantidad
  lit-lau-desistimiento-1-cantidad
  lit-lau-tanteo-1-cantidad
  lit-lec-verbal-1-cantidad
  lit-lgt-plazo-1-cantidad
  lit-lgt-prescripcion-1-cantidad
  lit-lpac-audiencia-1-cantidad
  lit-lpac-notificacion-1-cantidad
  lit-lrjsp-convenio-1-cantidad
  lit-lsc-deposito-1-cantidad
  lit-lsc-formulacion-1-cantidad
  lit-rgpd-imagenes-1-cantidad
  lit-rgpd-menores-1-cantidad
  pre-et-despido-1-cantidad
  pre-lec-recurso-1-cantidad
  pre-lgt-plazo-1-cantidad
  temp-lgt-recargo-mensual-1-cantidad
  temp-lgt-recargo-original-1-cantidad
  temp-lgt-recargo-reduccion-1-cantidad
  temp-lsc-capital-euro-1-cantidad
  temp-lsc-formulacion-anterior-1-cantidad
  temp-lsc-formulacion-posterior-1-cantidad
  turn-lau-llaves-1-cantidad
  turn-lau-reparacion-1-cantidad
  turn-lgt-comienzo-1-cantidad
  turn-lrjsp-prorroga-1-cantidad
  turn-rgpd-acceso-1-cantidad
`.trim().split(/\s+/u).map((id) => ({ id, motivo: 'cifra_sin_respaldo' }));

test('la batería sellada conserva cada ID válido en su mitad y el motivo de cada descarte', async () => {
  const [registros, desarrollo] = await Promise.all([leerRegistros(archivoBateria), leerRegistros(archivoDesarrollo)]);
  const casos = desarrollo.map((entrada) => CaseSchema.parse(entrada));
  const resultado = validarContradicciones(registros, casos, await evidenciasDeControl(casos));

  expect(resultado.errores).toEqual([]);
  expect(resultado.descartes).toEqual(descartesEsperados);
  expect(resultado.recuentos).toEqual({
    ajuste: { negacion: 38, cantidad: 8, sujeto: 23 },
    final: { negacion: 38, cantidad: 6, sujeto: 22 },
  });
  const ajuste = resultado.validos.filter(({ mitad }) => mitad === 'ajuste');
  const final = resultado.validos.filter(({ mitad }) => mitad === 'final');
  expect(ajuste.map(({ id }) => id)).toEqual(idsValidos.ajuste);
  expect(final.map(({ id }) => id)).toEqual(idsValidos.final);
  const casosAjuste = new Set(ajuste.map(({ caseId }) => caseId));
  expect(final.filter(({ caseId }) => casosAjuste.has(caseId))).toEqual([]);
});

test('la CLI valida la batería sellada con los fixtures locales e informa de todos los descartes', async () => {
  const resultado = await ejecutarCli();
  const [ajuste, final, descartes, ...detalle] = resultado.salida;
  expect(resultado.errores).toEqual([]);
  expect(resultado.codigo).toBeUndefined();
  expect(ajuste).toMatch(/^ajuste\b/u);
  expect(final).toMatch(/^final\b/u);
  expect([ajuste, final, descartes].map(recuentoCli)).toEqual([[69, 38, 8, 23], [66, 38, 6, 22], [29]]);
  expect(detalle.map((linea) => String(linea).trim())).toEqual(descartesEsperados.map(({ id, motivo }) => `${id}: ${motivo}`));
});
