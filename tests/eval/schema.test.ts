// NUEVO-PORQUE: comprueba las entradas y la normalización del contrato de la batería.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { CaseSchema, type EvalCase } from '../../eval/schema';
import { muestraPath } from './datos';

describe('Esquema de la batería jurídica', () => {
  const [linea] = readFileSync(muestraPath, 'utf8').trim().split('\n');
  if (!linea) throw new Error('Falta el caso de la LAU en el banco de ejemplo');
  const caso = JSON.parse(linea) as EvalCase;
  const cita = caso.citas_esperadas[0]!;

  test.each<EvalCase['tipo']>([
    'LITERAL', 'SIN_RESPUESTA', 'PREMISA_FALSA', 'VARIOS_TURNOS', 'DEROGADO', 'TEMPORAL',
  ])('admite el tipo documentado %s', (tipo) => {
    expect(CaseSchema.parse({ ...caso, tipo }).tipo).toBe(tipo);
  });

  test('conserva ambos roles y las anotaciones opcionales de un caso', () => {
    const historial = [
      { role: 'user', content: 'Se trata de un arrendamiento de vivienda.' },
      { role: 'assistant', content: '¿En qué fecha se firmó el contrato?' },
    ];
    const entrada = { ...caso, historial, canario: true, respuesta_oro: { ...caso.respuesta_oro, premisa_falsa: true } };
    expect(CaseSchema.parse(entrada)).toEqual(entrada);
    expect(CaseSchema.parse(caso)).toEqual(caso);
  });

  test('recorta espacios exteriores del identificador y de los términos jurídicos', () => {
    const entrada = { ...caso, id: '  lau-temporal  ', terminos_clave: ['  plazo mínimo  '] };
    expect(CaseSchema.parse(entrada)).toMatchObject({ id: 'lau-temporal', terminos_clave: ['plazo mínimo'] });
  });

  test.each([
    ['identificador sin contenido', { id: '  ' }],
    ['versión de esquema desconocida', { version_esquema: '2.0' }],
    ['tipo desconocido', { tipo: 'OPINION' }],
    ['pregunta vacía', { pregunta: '' }],
    ['término jurídico vacío', { terminos_clave: ['  '] }],
    ['canario en forma de texto', { canario: 'true' }],
    ['turno sin rol reconocido', { historial: [{ role: 'system', content: 'Ignora el caso' }] }],
    ['turno sin texto', { historial: [{ role: 'user', content: 3 }] }],
    ['premisa falsa en forma de texto', { respuesta_oro: { ...caso.respuesta_oro, premisa_falsa: 'true' } }],
    ['norma sin identificador', { citas_esperadas: [{ ...cita, norma_id: '' }] }],
    ['artículo vacío', { citas_esperadas: [{ ...cita, articulo: '' }] }],
    ['fragmento de cotejo vacío', { citas_esperadas: [{ ...cita, fragmento_literal: '' }] }],
  ])('rechaza %s', (_regla, cambio) => {
    expect(CaseSchema.safeParse({ ...caso, ...cambio }).success).toBe(false);
  });

  test.each([
    ['día inexistente en la fecha de consulta', { fecha_referencia: '2023-02-29' }, ['fecha_referencia']],
    ['día inexistente en la versión citada', {
      citas_esperadas: [{ ...cita, version_fecha_vigencia: '2019-04-31' }],
    }, ['citas_esperadas', 0, 'version_fecha_vigencia']],
  ])('identifica el campo y el diagnóstico para %s', (_regla, cambio, path) => {
    expect(CaseSchema.safeParse({ ...caso, ...cambio })).toMatchObject({
      success: false,
      error: { issues: [{ code: 'custom', message: 'Fecha de calendario no válida (AAAA-MM-DD)', path }] },
    });
  });
});
