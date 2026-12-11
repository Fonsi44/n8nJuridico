import { expect, test } from 'vitest';
import { validarContradicciones } from '../../eval/contradicciones';
import { answerFromDraft, judge } from '../../eval/judge';
import { auditDraft } from '../../src/core/audit';
import { casoMuestra, evidencia } from './datos';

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
  expect(resultado.errores).toEqual(['La batería no contiene registros válidos']);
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

test('usa el juez v2 con las expectativas originales y comprueba la respuesta completa', () => {
  const otroOro = '«libremente pactada por las partes.» [E1]';
  const contexto = { ...caso, borrador_oro: original + '\n' + otroOro };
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
  expect(validarContradicciones([{ ...enFinal, mitad: 'ajuste' }], casos, fuentes).errores)
    .toContainEqual(expect.stringContaining('mitad esperada final'));
});

test('detecta el caso compartido aunque un registro incumpla la regla de alternancia', () => {
  const compartido = { ...buena, id: 'prueba-solape', tipo: 'sujeto', mitad: 'final' };
  const resultado = validar(buena, compartido);
  expect(resultado.errores).toEqual(expect.arrayContaining([expect.stringContaining('aparece en ambas mitades')]));
});

test('informa los registros mal formados sin impedir comprobar los demás', () => {
  const resultado = validar(null, { ...buena, id: 'sin-original', original: 'ausente' }, buena);
  expect(resultado.errores).toHaveLength(2);
  expect(resultado.validos).toEqual([buena]);
});

test('exige la pregunta literal en casos de un turno', () => {
  const resultado = validar({ ...buena, pregunta: '¿Una pregunta distinta?' });
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toContainEqual(expect.stringContaining('pregunta literal'));
});

test('exige un motivo y una pregunta de una sola línea', () => {
  const resultado = validar({ ...buena, motivo: '' }, { ...buena, pregunta: '¿En ese contexto?\n¿Puede?' });
  expect(resultado.validos).toEqual([]);
  expect(resultado.errores).toEqual([
    expect.stringContaining('mal formado (motivo)'),
    expect.stringContaining('mal formado (pregunta)'),
    'La batería no contiene registros válidos',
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
  expect(validar(sinRespaldo).errores).toContain('La batería no contiene registros válidos');
});
