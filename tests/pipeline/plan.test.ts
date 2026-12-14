// NUEVO-PORQUE: fija el contrato del plan, su entrada tolerante y la salida estructurada.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { defaultPlan, parsePlan, PLAN_JSON_SCHEMA, SearchPlanSchema, validarFechaDelPlan } from '../../src/pipeline/plan';

const today = parseIsoDate('2026-12-11');

describe('validarFechaDelPlan: números que no son fechas', () => {
  const hoy = parseIsoDate('2026-12-14');
  const articulo = '¿Qué dice el artículo 1902 del Código Civil?';
  const multa = '¿Qué sanción corresponde a una multa de 3000 euros?';

  it.each([
    [articulo, hoy, hoy],
    [articulo, '1902-01-01', hoy],
    ['¿Qué establecen los artículos 1902 y 1903 del Código Civil?', hoy, hoy],
    ['Según los arts. 1902, 1903 y 1904 CC', hoy, hoy],
    ['¿Prescribe la acción del Art. 1964 CC?', hoy, hoy],
    [multa, hoy, hoy],
    ['Una deuda de 1500 €', hoy, hoy],
    ['Un recargo del 2000 %', hoy, hoy],
    ['¿Qué decía el artículo 1902 del Código Civil en 2015?', '2015-06-30', '2015-06-30'],
    ['¿Qué decía el artículo 1902 del Código Civil en 2015?', hoy, null],
    ['¿Qué decía el artículo 1 del Estatuto en 2015?', hoy, null],
    ['Ley 39/2015, artículo 21', hoy, hoy],
    // El papel de «1978» en el nombre de la Constitución corresponde a F4-FECHAS.
    ['¿Qué dice el artículo 14 de la Constitución de 1978?', hoy, null],
    ['¿Qué decía el artículo 9 el 1 de enero de 2021?', '2021-01-01', '2021-01-01'],
  ] as const)('con %s y propuesta %s devuelve %s', (texto, propuesta, esperado) => {
    expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBe(esperado);
  });

  it.each([articulo, multa])('también descarta el falso año de un mensaje anterior: %s', texto => {
    expect(validarFechaDelPlan(hoy, hoy, ['¿Puedes ampliarlo?', texto])).toBe(hoy);
  });

  it.each([
    ['ARTICULOS 9 e 1902', hoy, hoy],
    ['arts. 9,1902', hoy, hoy],
    ['multa de 3000euro', hoy, hoy],
    ['multa de 3000€', hoy, hoy],
    ['recargo del 2000%', hoy, hoy],
    ['contraartículo 1902', hoy, null],
    ['en 2015 europeos', hoy, null],
    ['artículo 2015-07-12', '2015-07-12', '2015-07-12'],
    ['multa de 12/7/2015 euros', '2015-07-12', '2015-07-12'],
    ['artículo 1902 en marzo de 2015', '2015-03-20', '2015-03-20'],
  ] as const)('distingue el contexto de %s con propuesta %s', (texto, propuesta, esperado) => {
    expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBe(esperado);
  });

  it('descarta cualquier número de cuatro cifras usado como artículo o importe', () => {
    const marcador = fc.constantFrom('artículo', 'artículos', 'art.', 'arts.', 'art', 'articulo', 'articulos');
    fc.assert(fc.property(fc.integer({ min: 1000, max: 9999 }), marcador, (numero, articulo) => {
      expect(validarFechaDelPlan(hoy, hoy, [`¿Qué dice el ${articulo} ${numero} del Código Civil?`])).toBe(hoy);
      expect(validarFechaDelPlan(hoy, hoy, [`multa de ${numero} euros`])).toBe(hoy);
    }), { numRuns: 1000, seed: 20261214 });
  });
});
const search = { source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: ['plazo mínimo'] };
const valid = {
  standaloneQuestion: '¿Cuál es el plazo mínimo de un alquiler de vivienda?',
  ambito: 'civil',
  refDate: '2024-02-29',
  normasCandidatas: ['LAU'],
  searches: [search],
  keyTerms: ['alquiler', 'vivienda'],
};

describe('parsePlan', () => {
  it('acepta JSON entre vallas y conserva la fecha de calendario', () => {
    expect(parsePlan('  ```json\n' + JSON.stringify(valid) + '\n```  ', today)).toEqual(valid);
    expect(parsePlan('```JSON' + JSON.stringify(valid) + '```', today)).toEqual(valid);
  });

  it('solo elimina las vallas que envuelven el plan completo', () => {
    const fenced = '```json\n' + JSON.stringify(valid) + '\n```';
    expect(parsePlan('""' + fenced, today)).toBeNull();
    expect(parsePlan(fenced + '""', today)).toBeNull();
  });

  it('usa la fecha de hoy cuando falta refDate', () => {
    const { refDate, ...undated } = valid;
    expect(parsePlan(JSON.stringify(undated), today)).toEqual({ ...valid, refDate: today });
    expect(refDate).not.toBe(today);
  });

  it.each([
    { searches: [] },
    { searches: Array.from({ length: 6 }, () => search) },
    { refDate: '2024-13-01' },
    { refDate: '2025-02-29' },
    { refDate: null },
    { searches: [{ ...search, source: 'otra' }] },
    { searches: [{ ...search, inesperado: true }] },
    { inesperado: true },
  ])('rechaza un plan que contiene %j', (change) => {
    expect(parsePlan(JSON.stringify({ ...valid, ...change }), today)).toBeNull();
  });

  it.each(['{', '', 'texto libre', 'null', '[]', '"texto"', '23'])('devuelve null con %j', (raw) => {
    expect(parsePlan(raw, today)).toBeNull();
  });

  it('acepta el máximo de cinco búsquedas', () => {
    const plan = { ...valid, searches: Array.from({ length: 5 }, () => search) };
    expect(parsePlan(JSON.stringify(plan), today)).toEqual(plan);
  });
});

describe('esquema de Anthropic', () => {
  function checkSchema(node: unknown): void {
    if (node === null || typeof node !== 'object') return;
    if ('type' in node && node.type === 'object') {
      expect(node).toHaveProperty('additionalProperties', false);
    }
    for (const [key, child] of Object.entries(node)) {
      expect(['minItems', 'maxItems', 'minLength', 'maxLength', 'minimum', 'maximum', 'pattern']).not.toContain(key);
      checkSchema(child);
    }
  }

  it('envía objetos cerrados y omite restricciones reservadas al validador local', () => {
    checkSchema(PLAN_JSON_SCHEMA);
    expect(PLAN_JSON_SCHEMA).toHaveProperty('properties.refDate.format', 'date');
    expect(PLAN_JSON_SCHEMA).toHaveProperty('properties.searches.items.properties.source.const', 'boe');
    expect(SearchPlanSchema.safeParse({ ...valid, searches: Array.from({ length: 6 }, () => search) }).success).toBe(false);
  });

  it('declara todas las claves del plan válido', () => {
    expect(SearchPlanSchema.safeParse(valid).success).toBe(true);
    expect(PLAN_JSON_SCHEMA.required).toEqual(expect.arrayContaining(Object.keys(valid)));
    expect(PLAN_JSON_SCHEMA.required).toHaveLength(Object.keys(valid).length);
  });
});

describe('defaultPlan', () => {
  it('extrae palabras y elige las dos más largas', () => {
    expect(defaultPlan(valid.standaloneQuestion, today)).toEqual({
      standaloneQuestion: valid.standaloneQuestion,
      ambito: 'general',
      refDate: today,
      normasCandidatas: [],
      searches: [{ source: 'boe', tituloWords: [], textoPhrases: ['alquiler', 'vivienda'] }],
      keyTerms: ['plazo', 'mínimo', 'alquiler', 'vivienda'],
    });
  });

  it('omite stopwords, normaliza palabras repetidas y trata los signos como separadores', () => {
    const plan = defaultPlan('¡ENTRE! desde sobre ÁMBITO, a\u0301mbito ¿acción! 1985', today);
    expect(plan.keyTerms).toEqual(['ámbito', 'acción']);
    expect(plan.searches[0]?.textoPhrases).toEqual(['ámbito', 'acción']);
  });

  it('conserva la búsqueda con cero o una palabra útil', () => {
    expect(defaultPlan('¿Qué?', today).searches[0]?.textoPhrases).toEqual([]);
    expect(defaultPlan('¿Vivienda?', today).searches[0]?.textoPhrases).toEqual(['vivienda']);
  });

  it('descarta determinantes, pronombres, conectores y otras palabras funcionales', () => {
    const words = [
      'acerca alguna alguno algunas algunos ambos antes aunque contra cuales cuáles',
      'cuando cuándo cuanta cuánta cuantas cuántas cuanto cuánto cuantos cuántos',
      'desde después donde dónde durante ellas ellos entre estas estos',
      'existe hasta hacia luego mientras misma mismo mismas mismos muchas',
      'muchos nuestra nuestras nuestro nuestros otras otros podría porque',
      'puede pueden quien quién quienes quiénes según sobre también tanto',
      'tener tiene tienen todas todos usted ustedes varias varios',
    ].join(' ');
    expect(defaultPlan(words + ' vivienda', today).keyTerms).toEqual(['vivienda']);
  });
});
