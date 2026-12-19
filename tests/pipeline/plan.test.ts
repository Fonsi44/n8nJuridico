// NUEVO-PORQUE: fija el contrato del plan, su entrada tolerante y la salida estructurada.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import {
  defaultPlan, historialParaPlan, parsePlan, PLAN_JSON_SCHEMA, SearchPlanSchema, validarFechaDelPlan,
} from '../../src/pipeline/plan';

const today = parseIsoDate('2026-12-11');

describe('historialParaPlan (#0328)', () => {
  const largo = 'x'.repeat(2500);

  it('conserva enteros los turnos del usuario y corta a 2000 los del asistente', () => {
    expect(historialParaPlan([
      { role: 'user', content: `${largo} en 2021` },
      { role: 'assistant', content: largo },
    ])).toEqual([
      { role: 'user', content: `${largo} en 2021` },
      { role: 'assistant', content: 'x'.repeat(2000) },
    ]);
  });

  it('pasa solo los seis últimos turnos, en orden', () => {
    const turnos = Array.from({ length: 8 }, (_, i) => ({ role: i % 2 ? 'assistant' as const : 'user' as const, content: `t${i}` }));
    expect(historialParaPlan(turnos).map(({ content }) => content)).toEqual(['t2', 't3', 't4', 't5', 't6', 't7']);
  });
});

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

  it.each([
    ['SMI 2019 euros', '2019-01-01'],
    ['¿sMi  2019EUR?', '2019-01-01'],
    ['IVA 2012 %', '2012-06-30'],
    ['iva\t2012%', '2012-06-30'],
    ['en 2019 euros', '2019-01-01'],
    ['AÑO   2012 %', '2012-01-01'],
    ['desde 2015 €', '2015-01-01'],
    ['1902 o 1903', '1902-01-01'],
    ['1902 a 1910', '1910-01-01'],
  ])('pide precisión incluso si la propuesta coincide con una lectura de %s', (texto, propuesta) => {
    expect(validarFechaDelPlan(hoy, hoy, [texto])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
    expect(validarFechaDelPlan(today, hoy, [texto, 'en 2026'])).toBeNull();
  });

  it.each([
    'artº 1902', 'ARTº1902', 'artículos 1902 a 1910', 'artículos 1902 o 1903',
    'arts. 9, 1902 a 1910 o 1920', '3000,50 euros', '3000 eur', '€3000',
    'multa de 2019 euros', 'recargo del 2012 %', 'SMI de 2019 euros', 'en 2019,50 euros',
    'en €2019', 'bien 2019 euros', 'contraIVA 2012 %',
  ])('descarta %s sin ocultar una fecha independiente', texto => {
    const fecha = parseIsoDate('2015-07-12');
    expect(validarFechaDelPlan(fecha, hoy, [texto])).toBe(hoy);
    expect(validarFechaDelPlan(fecha, hoy, [`${texto} en 2015`])).toBe(fecha);
    expect(validarFechaDelPlan(hoy, hoy, [`En 2015, ${texto}`])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, [texto, '12/7/2015'])).toBe(fecha);
    expect(validarFechaDelPlan(fecha, hoy, ['2015', texto, '2016'])).toBeNull();
  });

  it('mantiene los límites entre turnos y respeta las fechas completas', () => {
    expect(validarFechaDelPlan(hoy, hoy, ['artº', '1902'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['artículos 1902', 'o 1903'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['€', '3000'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['SMI', '2019 euros'])).toBe(hoy);
    expect(validarFechaDelPlan(today, hoy, ['IVA 2026-12-11 %'])).toBe(today);
    expect(validarFechaDelPlan(today, hoy, ['en 2026 euros', '2026-12-11'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['3000,50'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['3000 europeos'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['contraartº 1902'])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, ['en 2015,3000 euros'])).toBeNull();
    expect(validarFechaDelPlan(today, hoy, ['en 2026,3000 euros'])).toBe(today);
    expect(validarFechaDelPlan(today, hoy, ['2026,2015'])).toBeNull();
  });

  const cifra = fc.integer({ min: 1000, max: 9999 });
  const espacio = fc.constantFrom(' ', '  ', '\t', '\u00a0');
  const separacion = fc.oneof(fc.constant(''), espacio);
  const unidad = fc.constantFrom('euros', 'EURO', 'eur', '€', '%');

  const moneda = fc.constantFrom('euros', 'EURO', 'eur', '€');
  // N305: un año posterior al de hoy, solo en la conversación, deja la fecha por precisar; estos pares son de años no futuros.
  const anioNoFuturo = fc.integer({ min: 1000, max: 2026 });
  const distintos = fc.tuple(anioNoFuturo, anioNoFuturo).filter(([a, b]) => a !== b);
  const propuesta = (anio: number) => parseIsoDate(`${anio}-07-12`);

  function comprobarCantidad(texto: string, anio = 2015, otro = 2016) {
    const fecha = propuesta(anio);
    expect(validarFechaDelPlan(fecha, hoy, [texto])).toBe(hoy);
    expect(validarFechaDelPlan(fecha, hoy, [`${texto} en ${anio}`])).toBe(fecha);
    expect(validarFechaDelPlan(propuesta(otro), hoy, [`${texto} en ${anio}`])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, [texto, `12/7/${anio}`])).toBe(fecha);
  }

  it.each(['2018-01-01', '2019-01-01'])('no elige %s entre dos lecturas del SMI', fecha => {
    expect(validarFechaDelPlan(parseIsoDate(fecha), hoy, ['SMI 2018 o 2019 euros'])).toBeNull();
  });

  it.each([
    'SMI a partir de 2018 o 900 euros',
    'SMI 2018 o 900 euros', 'SMI del ejercicio de 2018 o 2019 euros',
    'año del 2018 u 8 €', 'ejercicio del 2018 o 1234567,25 €/mes', 'año de 2018 o 90 %',
  ])('mantiene la ambigüedad de %s', texto => {
    expect(validarFechaDelPlan(parseIsoDate('2018-01-01'), hoy, [texto])).toBeNull();
    expect(validarFechaDelPlan(propuesta(2015), hoy, [`${texto} en 2015`])).toBeNull();
  });

  it.each([
    ['multa de 2018 o 1.500 euros', '2018-01-01', hoy],
    ['multa de 2018 o 1.500 euros en 2015', '2018-01-01', null],
    ['multa de 2018 o 1.500 euros en 2015', '2015-07-12', '2015-07-12'],
    ['multa de 2018 o 900 euros', '2018-01-01', hoy],
    ['multa de 2018 o 900 euros en 2015', '2018-01-01', null],
    ['multa de 2018 o 900 euros en 2015', '2015-07-12', '2015-07-12'],
  ] as const)('consume los dos importes de %s con propuesta %s', (texto, fecha, esperado) => {
    expect(validarFechaDelPlan(parseIsoDate(fecha), hoy, [texto])).toBe(esperado);
  });

  it.each([
    'Alquiler de 3000 €/mes', '3000€/año', '3000 euros/mes', '3000,50 €/mes',
    'en 3000 €/mes', '3000,5 EUR / DÍAS', '3000 euro/semanas', '3000 €/años', '3000 €/meses',
    'multa de hasta 3000 euros', 'multa de 2018 o 2019 euros', 'SMI de 2018 u 2019 €',
    'artículos 2018 u 2019', 'multa de hasta 2018 o 2019 euros',
    'SMI 2018000 euros', 'multa de 2018 o 201912345678,50 EUR/mes', 'arts. 2018 u 900 euros',
  ])('mantiene el año independiente de %s', texto => comprobarCantidad(texto));

  it('no extiende la unidad a períodos parciales, fechas o turnos distintos', () => {
    const fecha = propuesta(2015);
    for (const texto of ['3000 €/mensual', '3000 €/meseta', '3000 euros/día2', '3000 %/mes']) {
      expect(validarFechaDelPlan(fecha, hoy, [texto])).toBeNull();
    }
    expect(validarFechaDelPlan(fecha, hoy, ['hasta 2015'])).toBe(fecha);
    expect(validarFechaDelPlan(propuesta(2016), hoy, ['hasta 2015'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['multa de hasta 12/7/2015 euros'])).toBe(fecha);
    expect(validarFechaDelPlan(fecha, hoy, ['SMI 2015 o 12/7/2016 euros'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['SMI 2015', 'o 2016 euros'])).toBe(fecha);
    expect(validarFechaDelPlan(fecha, hoy, ['2015 o 2016 euros'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['SMI 2015 o 2016 €/mes'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['SMI 2015 o 2016,50 euros'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['en 2015 euros'])).toBeNull();
  });

  it('respeta el mes y el día aunque el año coincida con la propuesta', () => {
    const fecha = parseIsoDate('2015-10-12');
    for (const texto of ['3000 €/mes el 12/10/2015', 'multa de hasta 3000 euros el 12  de  octubre  del  2015']) {
      expect(validarFechaDelPlan(fecha, hoy, [texto])).toBe(fecha);
      expect(validarFechaDelPlan(parseIsoDate('2015-10-13'), hoy, [texto])).toBeNull();
    }
    const historial = ['arts. 9 , 1902 u 1903', 'en setiembre de 2015'];
    expect(validarFechaDelPlan(fecha, hoy, historial)).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2015-09-10'), hoy, historial)).toBe('2015-09-10');
  });

  it('distingue años alternativos, importes coordinados y artículos', () => {
    fc.assert(fc.property(distintos, fc.constantFrom('o', 'u', 'O', 'U'), espacio, espacio, unidad,
      fc.constantFrom('SMI', 'sMi', 'en', 'IVA'), ([a, b], nexo, s, t, u, contexto) => {
        const par = `${a}${s}${nexo}${t}${b}`;
        for (const fecha of [propuesta(a), propuesta(b)]) {
          expect(validarFechaDelPlan(fecha, hoy, [`${contexto}${t}${par}${s}${u}`])).toBeNull();
          expect(validarFechaDelPlan(fecha, hoy, [par])).toBeNull();
        }
        comprobarCantidad(`multa de ${par}${s}${u}`, b, a);
        comprobarCantidad(`arts. ${par}`, b, a);
      }), { seed: 20261214 });
  });

  const periodo = fc.constantFrom('día', 'DÍAS', 'semana', 'semanas', 'mes', 'meses', 'año', 'años');
  const decimal = fc.oneof(fc.constant(''), fc.integer({ min: 0, max: 99 }).map(n => `,${n}`));

  it('clasifica el grupo por su contexto para cualquier longitud del segundo importe', () => {
    const importe = fc.integer({ min: 1, max: 7 }).chain(n =>
      fc.integer({ min: 10 ** (n - 1), max: 10 ** n - 1 }));
    const tarifa = fc.tuple(moneda, separacion, separacion, periodo).map(([m, s, t, p]) => `${m}${s}/${t}${p}`);
    const ambiguo = fc.constantFrom('SMI', 'SMI del ejercicio de', 'año de', 'AÑO  DEL', 'ejercicio del');
    const cantidad = fc.constantFrom('multa de', 'SMI de', 'multa de hasta', 'recargo del');
    fc.assert(fc.property(distintos, importe, fc.constantFrom('o', 'u', 'O', 'U'), espacio, espacio,
      decimal, separacion, fc.oneof(unidad, tarifa), ambiguo, cantidad,
      ([a, independiente], b, nexo, s, t, dec, sep, u, temporal, cuantitativo) => {
        const grupo = `${s}${a}${t}${nexo}${s}${b}${dec}${sep}${u}`;
        const fecha = propuesta(independiente);
        for (const p of [propuesta(a), fecha]) {
          expect(validarFechaDelPlan(p, hoy, [temporal + grupo])).toBeNull();
          expect(validarFechaDelPlan(p, hoy, [`${temporal}${grupo} en ${independiente}`])).toBeNull();
          expect(validarFechaDelPlan(p, hoy, [cuantitativo + grupo])).toBe(hoy);
          expect(validarFechaDelPlan(p, hoy, [`${cuantitativo}${grupo} en ${independiente}`]))
            .toBe(p === fecha ? fecha : null);
        }
      }), { seed: 20261214 });
  });

  it('exige un indicio cuantitativo con o sin agrupación de millares', () => {
    const magnitud = fc.constantFrom('multa', 'recargo', 'SMI', 'alquiler', 'importe', 'salario', 'cuantía', 'precio', 'tipo');
    const limite = fc.constantFrom('hasta', 'al menos', 'como máximo', 'como mínimo');
    const desconocido = fc.constantFrom('', 'texto ', 'subtipo ', '2020smi ', 'antes ', 'al cierre ');
    const grupos = fc.array(fc.integer({ min: 0, max: 999 }).map(n => String(n).padStart(3, '0')),
      { minLength: 1, maxLength: 3 });
    fc.assert(fc.property(distintos, magnitud, limite, desconocido, fc.constantFrom('de', 'del'), espacio,
      fc.integer({ min: 1, max: 999 }), grupos, fc.constantFrom('o', 'u'), decimal, moneda, periodo,
      ([a, b], nombre, tope, contexto, prep, s, inicio, miles, nexo, dec, m, per) => {
        const fecha = propuesta(b);
        for (const sep of ['', '.', ' ', '\u2009', '\u00a0', '\u202f']) {
          const importe = [inicio, ...miles].join(sep);
          const grupo = `${s}${a} ${nexo} ${importe}${dec} ${m}/${per}`;
          const ambiguo = contexto + prep + grupo;
          expect(validarFechaDelPlan(propuesta(a), hoy, [ambiguo])).toBeNull();
          expect(validarFechaDelPlan(fecha, hoy, [ambiguo + ' en ' + b])).toBeNull();
          for (const prefijo of [nombre + s + prep, tope, 'arts.']) {
            const texto = prefijo + grupo;
            expect(validarFechaDelPlan(propuesta(a), hoy, [texto])).toBe(hoy);
            expect(validarFechaDelPlan(fecha, hoy, [texto + ' en ' + b])).toBe(fecha);
          }
        }
      }), { seed: 20261214 });
  });

  it.each(['1.50', '1.5000', '1234.567', '1 23 456', '1.234.56'])(
    'no consume %s como importe con grupos de millares', importe => {
      expect(validarFechaDelPlan(propuesta(2015), hoy, [`multa de 2018 o ${importe} euros en 2015`])).toBeNull();
    });

  it.each(['12.07.2015', '12/7/2015', '12-7-2015', '2015-07-12'])(
    'conserva la fecha completa %s tras la alternativa', fecha => {
      expect(validarFechaDelPlan(propuesta(2018), hoy, ['multa de 2018 o ' + fecha + ' euros'])).toBeNull();
      expect(validarFechaDelPlan(propuesta(2015), hoy, ['arts. 2018 o ' + fecha + ' euros'])).toBe(propuesta(2015));
    });

  it('consume la tarifa completa con sus espacios y decimales', () => {
    fc.assert(fc.property(cifra, decimal, separacion, moneda, separacion, separacion, periodo, distintos,
      (n, dec, s, u, t, v, p, [anio, otro]) => {
        comprobarCantidad(`${n}${dec}${s}${u}${t}/${v}${p}`, anio, otro);
      }), { seed: 20261214 });
  });
  it.each([
    ['3000 %/mensual', '3000-01-01'],
    ['3000 %/mensual', '2018-07-12'],
    ['3000 % /mensual', '3000-01-01'],
    ['3000 % /mensual', '2018-07-12'],
  ])('conserva la duda de «%s» con propuesta %s (#0186)', (texto, propuesta) => {
    expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
  });

  it.each(['€', 'EUR', 'euro', 'euros', '%'])('distingue la barra y el período después de %s (#0186)', unidad => {
    const mismo = parseIsoDate('3000-01-01');
    const independiente = parseIsoDate('2018-07-12');
    const fechaTarifa = unidad === '%' ? { sola: null, conFecha: null } : { sola: hoy, conFecha: independiente };
    for (const izquierda of ['', ' ', '\u202f']) {
      for (const derecha of ['', ' ', '\t']) {
        const importe = `3000 ${unidad}${izquierda}/${derecha}`;
        for (const periodo of ['', 'mensual', 'trimestre', 'mesero', 'meses2', 'díaX', 'días-extra',
          'semana/mes', 'semanas2', 'año2026', 'añosluz']) {
          const texto = importe + periodo;
          for (const pedida of [hoy, mismo]) {
            expect(validarFechaDelPlan(pedida, hoy, [texto]), texto).toBeNull();
          }
          expect(validarFechaDelPlan(independiente, hoy, [texto, '12/7/2018']), texto).toBeNull();
        }
        for (const periodo of ['día', 'días', 'semana', 'semanas', 'mes', 'meses', 'año', 'años']) {
          const tarifa = importe + periodo;
          for (const pedida of [hoy, mismo]) {
            expect(validarFechaDelPlan(pedida, hoy, [tarifa]), tarifa).toBe(fechaTarifa.sola);
          }
          expect(validarFechaDelPlan(independiente, hoy, [tarifa + '. Fecha 12/7/2018']))
            .toBe(fechaTarifa.conFecha);
        }
        for (const cantidad of [`multa de ${importe}`, `hasta ${importe}`, `art. ${importe}`,
          importe.replace('3000', '3000,25'), `multa del 2018 u ${importe.replace('3000', '3.000')}`]) {
          expect(validarFechaDelPlan(independiente, hoy, [cantidad + 'mensual', '12/7/2018'])).toBe(independiente);
        }
        for (const dudoso of [`al cierre del ${importe}`, importe.replace('3000', '3000 o 900')]) {
          expect(validarFechaDelPlan(mismo, hoy, [dudoso + 'mensual'])).toBeNull();
        }
      }
    }
  });

  it('conserva los indicios temporales y cuantitativos del porcentaje sin barra', () => {
    const fecha = parseIsoDate('2018-07-12');
    expect(validarFechaDelPlan(fecha, hoy, ['3000 %'])).toBe(hoy);
    expect(validarFechaDelPlan(fecha, hoy, ['al cierre de 3000 %'])).toBeNull();
    expect(validarFechaDelPlan(fecha, hoy, ['multa de 3000 %', '12/07/2018'])).toBe(fecha);
  });

  it('conserva la fecha independiente de un límite cuantitativo', () => {
    const limite = fc.constantFrom('hasta', 'al menos', 'como máximo', 'como mínimo', 'AL  MENOS', 'COMO  MÁXIMO', 'COMO  MÍNIMO');
    fc.assert(fc.property(cifra, limite, espacio, separacion, unidad, distintos,
      (n, l, s, sep, u, [anio, otro]) => {
        comprobarCantidad(`multa de ${l}${s}${n}${sep}${u}`, anio, otro);
        comprobarCantidad(`multa de ${l}${s}${n} o ${otro}${sep}${u}`, anio, otro);
      }), { seed: 20261214 });
  });

  it('descarta cualquier número de cuatro cifras usado como artículo o importe', () => {
    const marcador = fc.constantFrom('artículo', 'artículos', 'art.', 'arts.', 'art', 'articulo', 'articulos', 'artº');
    const enlace = fc.constantFrom('y', 'e', 'a', 'o');
    const signo = fc.constantFrom('', '+', '-');
    fc.assert(fc.property(cifra, cifra, marcador, enlace, espacio, separacion, signo, unidad,
      (n, m, prefijo, nexo, s, sep, signo, u) => {
        const referencia = `${prefijo}${s}${n}${s}${nexo}${s}${m}`;
        const importe = `multa de ${signo}${n}${sep}${u}`;
        for (const texto of [referencia, importe, `€${sep}${n}`, `${n},50${sep}${u}`]) {
          expect(validarFechaDelPlan(today, hoy, [texto])).toBe(hoy);
          expect(validarFechaDelPlan(today, hoy, [`${texto} en 2026`])).toBe(today);
          expect(validarFechaDelPlan(hoy, hoy, [texto, 'en 2015'])).toBeNull();
        }
      }), { numRuns: 1000, seed: 20261214 });
  });

  it.each(['SMI del ejercicio de', 'SMI a partir de'])(
    'mantiene la ambigüedad de «%s 2018 euros» (#0191)', marcador => {
      const fecha = parseIsoDate('2018-01-01');
      expect(validarFechaDelPlan(fecha, hoy, [`${marcador} 2018 euros`])).toBeNull();
      expect(validarFechaDelPlan(fecha, hoy, [`${marcador} 2018 o 900 euros`])).toBeNull();
    });
  it.each([
    'smi', 'iva', 'en', 'año', 'ejercicio', 'desde', 'durante', 'para',
    ...['año', 'ejercicio', 'a partir', 'antes', 'después', 'a comienzos',
      'a finales', 'al cierre', 'en torno', 'en el curso'].flatMap(locucion =>
      ['de', 'del'].map(preposicion => `${locucion} ${preposicion}`)),
  ])('reconoce el marcador temporal completo «%s»', marcador => {
    fc.assert(fc.property(distintos, espacio, separacion, unidad, fc.boolean(),
      ([anio, otro], s, sep, u, mayusculas) => {
        const palabras = (mayusculas ? marcador.toUpperCase() : marcador).replaceAll(' ', s);
        const pedida = propuesta(anio);
        const independiente = propuesta(otro);
        const fechaCompleta = `12/07/${otro}`;
        for (const cola of ['', `${s}o${s}900`, `${s}U${s}1.500`]) {
          const cantidad = `${anio}${cola}${sep}${u}`;
          const texto = `${palabras}${s}${cantidad}`;
          expect(validarFechaDelPlan(pedida, hoy, [texto])).toBeNull();
          expect(validarFechaDelPlan(pedida, hoy, [texto, `01/01/${anio}`])).toBeNull();
          expect(validarFechaDelPlan(independiente, hoy, [`${texto}. Fecha ${fechaCompleta}`])).toBeNull();
          expect(validarFechaDelPlan(independiente, hoy, [texto, fechaCompleta])).toBeNull();
          const esperado = cola ? null : hoy;
          expect(validarFechaDelPlan(pedida, hoy, [`x${palabras}${s}${cantidad}`])).toBe(esperado);
          expect(validarFechaDelPlan(pedida, hoy, [`${palabras}x${s}${cantidad}`])).toBe(esperado);
          expect(validarFechaDelPlan(pedida, hoy, [`${palabras}${cantidad}`])).toBe(hoy);
        }
        expect(validarFechaDelPlan(pedida, hoy, [`${palabras}${s}${anio}`])).toBe(pedida);
        for (const importe of [`${anio},25 euros`, `${anio} €/mes`]) {
          expect(validarFechaDelPlan(independiente, hoy, [`${palabras}${s}${importe}`, fechaCompleta]))
            .toBe(independiente);
        }
      }), { seed: 20261214 });
  });
  it.each(['de', 'del'])('deja «%s» sin valor temporal ni cuantitativo por sí solo', preposicion => {
    const fecha = parseIsoDate('2015-07-12');
    expect(validarFechaDelPlan(fecha, hoy, [`${preposicion} 2018 euros el 12 de julio de 2015`])).toBe(fecha);
    expect(validarFechaDelPlan(fecha, hoy, [`${preposicion} 2018 u 900 euros el 12 de julio de 2015`])).toBeNull();
  });
  it('no resuelve un año ambiguo por el valor de la cifra ni por la propuesta', () => {
    const contexto = fc.constantFrom('SMI', 'iva', 'en', 'año', 'durante');
    fc.assert(fc.property(cifra, contexto, espacio, separacion, unidad, (n, prefijo, s, sep, u) => {
      const texto = `${prefijo}${s}${n}${sep}${u}`;
      expect(validarFechaDelPlan(parseIsoDate(`${n}-01-01`), hoy, [texto])).toBeNull();
      expect(validarFechaDelPlan(hoy, hoy, ['consulta', texto])).toBeNull();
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

// F4-FECHAMARCO (#0316): una fecha introducida como marco («En febrero de 2012,», «a 2 de marzo de 2017») fija la
// referencia aunque la pregunta traiga además el año de aprobación o de cierre de algo («aprobado en 2010»,
// «cerrado en 2016»). Las preguntas son las de temp-lsc-capital-original y temp-lsc-formulacion-anterior; los
// contraejemplos, los de la REVISION de F4-FECHAPRECISAR.
describe('validarFechaDelPlan: fecha marco frente al año de aprobación o de cierre', () => {
  const hoy = parseIsoDate('2026-12-18');
  const capital = 'En febrero de 2012, ¿cuál era el mínimo legal de capital de una SL en el texto refundido aprobado en 2010?';
  const formulacion = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017?';

  it.each([
    [capital, '2012-02-01'],
    [formulacion, '2017-03-02'],
  ])('acepta la fecha marco de «%s»', (texto, fecha) => {
    expect(validarFechaDelPlan(parseIsoDate(fecha), hoy, [texto])).toBe(fecha);
  });

  it('exige que la propuesta empiece por la fecha marco', () => {
    expect(validarFechaDelPlan(parseIsoDate('2010-07-03'), hoy, [capital])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2016-12-31'), hoy, [formulacion])).toBeNull();
    expect(validarFechaDelPlan(hoy, hoy, [capital])).toBeNull();
  });

  it.each([
    // REVISION de F4-FECHAPRECISAR, P1: el día del contrato o del pago no es la fecha de referencia.
    'Para un ejercicio cerrado en 2022, ¿qué requisitos exigía la norma sobre contratos celebrados el 2028-07-14?',
    'Para un ejercicio cerrado en 2022, ¿qué requisitos exigía la norma sobre pagos efectuados el 2028-07-14?',
    'En febrero de 2012, ¿qué requisitos exigía la norma sobre contratos celebrados el 2028-07-14?',
    // Un año de aprobación posterior al marco apunta a otra versión.
    'En febrero de 2012, ¿qué decía la ley aprobada en 2015?',
    // Dos marcos distintos, o un marco y otra fecha que no es de aprobación ni de cierre.
    'En febrero de 2012, ¿qué decía el texto refundido a 2 de marzo de 2017?',
    'En febrero de 2012, ¿qué mínimo fijaba el texto refundido en 2010?',
    // La comparación con hoy deja la fecha por precisar.
    'En febrero de 2012, ¿cuál era el mínimo del texto refundido aprobado en 2010? ¿Y hoy?',
    'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a 2 de marzo de 2017 y cuáles enumera actualmente?',
  ])('sigue sin fecha en «%s»', (texto) => {
    for (const propuesta of ['2012-02-01', '2015-01-01', '2017-03-02', '2022-01-01', '2028-07-14', '2010-01-01']) {
      expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
    }
  });

  it.each([
    ['¿En febrero de 2012 cuál era el mínimo legal de capital de una SL en el texto refundido aprobado en 2010?', '2012-02-01'],
    ['Para una SL, en febrero de 2012, ¿cuál era el mínimo del texto refundido aprobado en 2010?', '2012-02-01'],
    ['En  febrero de 2012, ¿cuál era el mínimo del texto refundido aprobado  en  2010?', '2012-02-01'],
    ['Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a  2 de marzo de 2017?', '2017-03-02'],
  ])('reconoce el marco y el año de aprobación con otros signos y espacios: «%s»', (texto, fecha) => {
    expect(validarFechaDelPlan(parseIsoDate(fecha), hoy, [texto])).toBe(fecha);
  });

  it.each([
    // La fecha de constitución o de un acto no es marco aunque vaya tras «en» o tras una «a» anterior.
    'La sociedad constituida en febrero de 2012 y el texto refundido aprobado en 2010, ¿qué mínimo fijaban?',
    'En la sociedad constituida el 3 de marzo de 2012, ¿qué mínimo fijaba el texto refundido aprobado en 2010?',
    'Para un ejercicio cerrado en 2016, ¿qué documentos debía presentar a la junta el 2 de marzo de 2017?',
    // Sin día, «a marzo de 2017» no es marco.
    'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a marzo de 2017?',
    // Una fecha con día o mes que no es marco no se trata como año de aprobación, aunque sea anterior.
    'En febrero de 2012, ¿qué mínimo fijaba el texto refundido publicado el 3 de julio de 2010?',
    // Un «aprobado en» anterior no convierte en atributo otro año.
    'En febrero de 2012, ¿qué decía el texto aprobado en julio sobre la ley de 2010?',
    // El año de aprobación ha de ser anterior al marco, y no basta con que lo sea uno de varios.
    'En febrero de 2012, ¿qué mínimo fijaba el texto refundido aprobado en 2012?',
    'En febrero de 2012, ¿qué mínimo fijaba el texto refundido aprobado en 2010 frente al de 2005?',
    // La comparación con la actualidad, con espacios dobles.
    'En febrero de 2012, ¿cuál era el mínimo del texto refundido aprobado en 2010, y en  la  actualidad?',
  ])('no hay marco válido en «%s»', (texto) => {
    for (const propuesta of ['2005-01-01', '2010-01-01', '2012-02-01', '2012-03-03', '2017-03-02']) {
      expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
    }
  });

  it('basta con que un turno del usuario compare con la actualidad', () => {
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, [capital, '¿Y en la actualidad?'])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, ['¿Y en la actualidad?', capital])).toBeNull();
  });

  it('la fecha marco vale también con otro turno retrospectivo; un turno que no lo es, o una fecha sin cerrar la pregunta, no', () => {
    const capitalConAprobacion = 'En febrero de 2012, ¿cuál era el mínimo legal de capital de una SL en el texto refundido aprobado en 2010?';
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, [capitalConAprobacion, '¿Y cuál era el de la ley anterior?'])).toBe('2012-02-01');
    // F4-FECHAMARCO-P2B: ante la duda, null. «Me refiero…» no es una pregunta en pasado, y un mensaje con fecha ha de acabar en fecha.
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, [capitalConAprobacion, 'Me refiero al texto refundido aprobado en 2010.'])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy,
      ['En febrero de 2012, ¿cuál era el mínimo legal de capital de una SL?', '¿Y cuál era el del texto refundido aprobado en 2010?'])).toBeNull();
  });
});

// F4-FECHAMARCO-P2: los dos P2 de la revisión independiente de 635f0cb0 contradecían «sin vigencias falsas» (#0316).
// P2-1: un «a <día> de <mes> de <año>» solo es marco si va tras «a fecha de» o tras una norma o versión, y un marco
// posterior a hoy nunca lo es. P2-2: la comparación con el presente no se salta con «ahora», «actual», «vigente»,
// «en vigor» ni «este año».
describe('validarFechaDelPlan: marco con día y comparación con el presente (P2 de 635f0cb0)', () => {
  const hoy = parseIsoDate('2026-12-18');
  const cerrado2016 = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba';

  it('P2-1: un vencimiento futuro no es marco aunque lo proponga el planificador', () => {
    const texto = 'Para un ejercicio cerrado en 2022, ¿qué requisitos exigía la norma sobre préstamos con vencimiento a 14 de julio de 2028?';
    expect(validarFechaDelPlan(parseIsoDate('2028-07-14'), hoy, [texto])).toBeNull();
  });

  it('P2-1: un vencimiento pasado tampoco es marco, porque «a <día>» no sigue a una norma o versión', () => {
    const texto = 'Para un ejercicio cerrado en 2016, ¿qué requisitos exigía la norma sobre préstamos con vencimiento a 14 de julio de 2020?';
    for (const propuesta of ['2016-12-31', '2020-07-14', '2026-12-18']) {
      expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
    }
  });

  it.each([
    'los pagos a 14 de julio de 2020',
    'el contrato firmado con la sociedad a 14 de julio de 2020',
    'la junta a 14 de julio de 2020',
  ])('P2-1: «%s» no es marco', (cola) => {
    const texto = `Para un ejercicio cerrado en 2016, ¿qué obligaciones tenían ${cola}?`;
    expect(validarFechaDelPlan(parseIsoDate('2020-07-14'), hoy, [texto])).toBeNull();
  });

  it.each([
    ['el artículo de formulación de cuentas a 2 de marzo de 2017'],
    ['el artículo a 2 de marzo de 2017'],
    ['la norma a 2 de marzo de 2017'],
    ['la ley a 2 de marzo de 2017'],
    ['el texto refundido a 2 de marzo de 2017'],
    ['la versión del artículo a 2 de marzo de 2017'],
    ['la redacción del precepto a 2 de marzo de 2017'],
    ['el reglamento a 2 de marzo de 2017'],
    ['el decreto a 2 de marzo de 2017'],
    ['el código a 2 de marzo de 2017'],
    ['la normativa a 2 de marzo de 2017'],
    ['el texto vigente a 2 de marzo de 2017'],
    ['el artículo en vigor a 2 de marzo de 2017'],
    ['el texto a fecha de 2 de marzo de 2017'],
  ])('P2-1: sigue habiendo marco en «%s»', (cola) => {
    expect(validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, [`${cerrado2016} ${cola}?`])).toBe('2017-03-02');
  });

  it('P2-1: el marco puede ser hoy, pero no un día ni un mes posterior', () => {
    const antes = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a';
    expect(validarFechaDelPlan(parseIsoDate('2026-12-18'), hoy, [`${antes} 18 de diciembre de 2026?`])).toBe('2026-12-18');
    expect(validarFechaDelPlan(parseIsoDate('2026-12-19'), hoy, [`${antes} 19 de diciembre de 2026?`])).toBeNull();
    const mes = (m: string) => `En ${m}, ¿qué decía el texto refundido aprobado en 2010?`;
    expect(validarFechaDelPlan(parseIsoDate('2026-12-01'), hoy, [mes('diciembre de 2026')])).toBe('2026-12-01');
    expect(validarFechaDelPlan(parseIsoDate('2027-01-01'), hoy, [mes('enero de 2027')])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2028-03-01'), hoy, [mes('marzo de 2028')])).toBeNull();
  });

  it.each([
    'ahora',
    'actual',
    'actuales',
    'vigente',
    'vigentes',
    'en vigor',
    'este año',
    'hoy',
    'actualmente',
    'en la actualidad',
  ])('P2-2: comparar con «%s» deja la fecha por precisar', (termino) => {
    const texto = `${cerrado2016} el artículo a 2 de marzo de 2017 y cuáles enumera ${termino}?`;
    for (const propuesta of ['2016-12-31', '2017-03-02', '2026-12-18']) {
      expect(validarFechaDelPlan(parseIsoDate(propuesta), hoy, [texto])).toBeNull();
    }
  });

  it('P2-2: el contraejemplo de la revisión, con «ahora», sigue sin fecha', () => {
    const texto = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a 2 de marzo de 2017 y cuáles enumera ahora?';
    expect(validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, [texto])).toBeNull();
  });

  it('P2-2: «vigente» seguido de una coma o del final también compara con el presente', () => {
    const texto = 'En febrero de 2012, ¿cuál era el mínimo vigente, en el texto refundido aprobado en 2010?';
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, [texto])).toBeNull();
  });

  it('P2-2: las palabras que solo contienen el término no comparan con el presente', () => {
    const texto = 'Para un ejercicio cerrado en 2016 con ahorro actualización vigentismo, ¿qué documentos enumeraba el artículo a 2 de marzo de 2017?';
    expect(validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, [texto])).toBe('2017-03-02');
  });

  it('controles: «hoy» compara, y sin comparación ni futuro el marco sigue valiendo', () => {
    expect(validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy,
      [`${cerrado2016} el artículo de formulación de cuentas a 2 de marzo de 2017 y cuáles enumera hoy?`])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy,
      [`${cerrado2016} el artículo de formulación de cuentas a 2 de marzo de 2017?`])).toBe('2017-03-02');
  });
});

// Mutantes de las regex de F4-FECHAMARCO-P2 (NORMAS §10): espacios, límites de palabra, anclas y la lista corta de la cola.
describe('validarFechaDelPlan: los límites exactos del marco con día y de la comparación con el presente', () => {
  const hoy = parseIsoDate('2026-12-18');
  const c2016 = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba';
  const marco = (texto: string) => validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, [texto]);

  it.each([
    ['«a fecha de» con espacios dobles', `${c2016} el texto a  fecha  de  2 de marzo de 2017?`],
    ['la norma con sus complementos y espacios dobles', `${c2016} el  texto  refundido  de  formulación  de  cuentas  a  2 de marzo de 2017?`],
    ['«en vigor» con espacios dobles', `${c2016} el  artículo  en  vigor  a  2 de marzo de 2017?`],
    ['«vigente a fecha de» con espacios dobles', `${c2016} el texto vigente  a  fecha  de  2 de marzo de 2017?`],
    ['«vigente a fecha de» con espacios simples', `${c2016} el texto vigente a fecha de 2 de marzo de 2017?`],
    ['la norma refundida', `${c2016} la ley refundida a 2 de marzo de 2017?`],
    ['dos complementos «de <palabra>»', `${c2016} la norma de cuentas de sociedades a 2 de marzo de 2017?`],
    ['complementos con artículo', `${c2016} la norma de la sociedad del grupo a 2 de marzo de 2017?`],
    ['sin tildes', `${c2016} el articulo a 2 de marzo de 2017?`],
    ['«del»', `${c2016} el texto del reglamento a 2 de marzo de 2017?`],
    ['«versión» sola', `${c2016} la versión a 2 de marzo de 2017?`],
    ['«redacción» sola', `${c2016} la redacción a 2 de marzo de 2017?`],
    ['«version» sin tilde', `${c2016} la version a 2 de marzo de 2017?`],
    ['«redaccion» sin tilde', `${c2016} la redaccion a 2 de marzo de 2017?`],
    ['«codigo» sin tilde', `${c2016} el codigo a 2 de marzo de 2017?`],
    ['plural «normas»', `${c2016} las normas a 2 de marzo de 2017?`],
    ['plural «leyes»', `${c2016} las leyes a 2 de marzo de 2017?`],
  ])('hay marco: %s', (_nombre, texto) => {
    expect(marco(texto)).toBe('2017-03-02');
  });

  it.each([
    ['más de cuatro palabras tras «sobre»', `${c2016} el artículo sobre las cuentas anuales de las sociedades a 2 de marzo de 2017?`],
    ['«por» corta la cadena', `${c2016} la norma sobre préstamos por vencimiento a 2 de marzo de 2017?`],
    ['«para» corta la cadena', `${c2016} la norma sobre préstamos para vencimiento a 2 de marzo de 2017?`],
    ['«con» corta la cadena', `${c2016} la norma sobre préstamos con vencimiento a 2 de marzo de 2017?`],
    ['una «a» anterior no basta si la fecha va tras otra preposición', `${c2016} la norma a la que se refería la junta el 2 de marzo de 2017?`],
    ['una norma ajena a la fecha, en otra frase', `${c2016} la norma? ¿Y los pagos a 2 de marzo de 2017?`],
    ['una palabra que solo termina como un sustantivo de norma', `${c2016} la ley y el reley a 2 de marzo de 2017?`],
    ['«a fecha» sin «de»', `${c2016} lo que decía a fecha 2 de marzo de 2017?`],
  ])('no hay marco: %s', (_nombre, texto) => {
    expect(marco(texto)).toBeNull();
  });

  it('las palabras que solo empiezan o terminan como un término de comparación no comparan', () => {
    const texto = 'Para un ejercicio cerrado en 2016 con ahorro actualización vigentismo hoyo inactual desvigente prehoy preahora '
      + 'este añadido, ¿qué documentos enumeraba el artículo a 2 de marzo de 2017?';
    expect(marco(texto)).toBe('2017-03-02');
  });

  it.each([
    ['en  la  actualidad'],
    ['este  año'],
    ['en  vigor'],
    ['vigente  en la ley'],
    ['vigente, y'],
  ])('comparar con «%s» deja la fecha por precisar', (termino) => {
    expect(marco(`${c2016} el artículo a 2 de marzo de 2017 y cuáles enumera ${termino}?`)).toBeNull();
  });

  it('«vigente» sin «a <fecha>» detrás compara con el presente, y con una fecha detrás, no', () => {
    expect(marco(`${c2016} el texto vigente a 2 de marzo de 2017 y el vigente?`)).toBeNull();
    expect(marco(`${c2016} el texto vigente a la fecha de 2 de marzo de 2017?`)).toBeNull();
  });

  it('el mes del marco es el de hoy o anterior, y el día se compara entero', () => {
    const mes = (m: string) => `En ${m}, ¿qué decía el texto refundido aprobado en 2010?`;
    expect(validarFechaDelPlan(parseIsoDate('2026-11-01'), hoy, [mes('noviembre de 2026')])).toBe('2026-11-01');
    expect(validarFechaDelPlan(parseIsoDate('2026-12-17'), parseIsoDate('2026-12-18'),
      [`${c2016} el artículo a 17 de diciembre de 2026?`])).toBe('2026-12-17');
    expect(validarFechaDelPlan(parseIsoDate('2026-12-18'), parseIsoDate('2026-12-17'),
      [`${c2016} el artículo a 18 de diciembre de 2026?`])).toBeNull();
  });
});

// F4-FECHAMARCO-P2B: la segunda revisión (nj-calidad, 7e375679) encontró la misma clase abierta. En vez de más listas
// negras, el marco con día se acepta solo tras un título de norma o versión de una lista cerrada, y solo si todos los
// mensajes son claramente retrospectivos. Ante la duda, null: lo que hace main, pedir la fecha.
describe('validarFechaDelPlan: marco con día solo tras un título cerrado y solo en un texto retrospectivo', () => {
  const hoy = parseIsoDate('2026-12-18');
  const c16 = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba';
  const base = `${c16} el artículo de formulación de cuentas a 2 de marzo de 2017`;
  const marco = (...mensajes: string[]) => validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, mensajes);

  it.each([
    'la ley de sociedades que vence a 14 de julio de 2020',
    'la ley de sociedades cuyo plazo vence a 14 de julio de 2020',
    'el código de cuentas sin saldo a 14 de julio de 2020',
    'el decreto de embargo notificado a 14 de julio de 2020',
    'el texto del contrato firmado a 14 de julio de 2020',
    'la disposición de fondos pagada a 14 de julio de 2020',
    'la ley de sociedades con vencimiento a 14 de julio de 2020',
    'los administradores con saldo pendiente a fecha de 14 de julio de 2020',
    'el artículo sobre las cuentas anuales de las sociedades a 14 de julio de 2020',
    'el artículo de cuentas de las sociedades de capital a 14 de julio de 2020',
    'la disposición de fondos a 14 de julio de 2020',
  ])('P2-A: «%s» no es la versión de una norma', (cola) => {
    expect(validarFechaDelPlan(parseIsoDate('2020-07-14'), hoy, [`${c16} ${cola}?`])).toBeNull();
  });

  it.each([
    ['el artículo de formulación de cuentas a 2 de marzo de 2017'],
    ['los artículos de formulación de cuentas a 2 de marzo de 2017'],
    ['el artículo 253 de formulación de cuentas a 2 de marzo de 2017'],
    ['el texto refundido vigente a 2 de marzo de 2017'],
    ['el texto vigente a 2 de marzo de 2017'],
    ['la ley del impuesto de sociedades a 2 de marzo de 2017'],
    ['el artículo de la ley a 2 de marzo de 2017'],
    ['la ley a fecha de 2 de marzo de 2017'],
    ['el artículo de formulación de cuentas a fecha de 2 de marzo de 2017'],
  ])('P2-A: sigue habiendo marco en «%s»', (cola) => {
    expect(marco(`${c16} ${cola}?`)).toBe('2017-03-02');
  });

  it.each([
    'todavía', 'aún', 'sigue siendo así', 'en este momento', 'a día de hoy', 'a la fecha', 'este mes', 'este ejercicio',
    'esta semana', 'el año en curso', 'en el presente', 'de momento', 'desde entonces', 'ha cambiado', 'fue derogado',
    'está derogado', 'se modificó después', 'la versión más reciente', 'la última versión', 'la nueva redacción',
    'la versión actualizada', 'tras la reforma', 'hasta la fecha', 'este ano', 'ya no', 'recientemente', 'últimamente',
    'en 2026', 'esta misma semana', 'el año pasado', 'hoy',
  ])('P2-B: «qué cambia %s» tras el marco deja la fecha por precisar', (señal) => {
    expect(marco(`${base} y qué cambia ${señal}?`)).toBeNull();
  });

  it.each([
    ['una señal de presente al final, sin conjunción', `${c16} el artículo de formulación de cuentas a 2 de marzo de 2017 todavía?`],
    ['una segunda pregunta', `${base}? ¿Sigue igual?`],
    ['otra interrogativa con presente', 'Para un ejercicio cerrado en 2016, ¿qué documentos exige el artículo de formulación de cuentas y cuáles enumeraba a 2 de marzo de 2017?'],
    ['un presente antes del verbo pasado', 'Para un ejercicio cerrado en 2016, ¿cuál es el plazo y cuál era el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['una pregunta en presente', 'Para un ejercicio cerrado en 2016, ¿qué documentos enumera el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['una pregunta sin interrogativa', 'Para un ejercicio cerrado en 2016, dime los documentos que enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017.'],
    ['una subordinada tras el verbo', 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo que regula las cuentas a 2 de marzo de 2017?'],
    ['una coma tras el verbo', 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba, el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['una conjunción antes de la interrogativa', 'Para un ejercicio cerrado en 2016, sabiendo que se modificó, ¿qué documentos enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['un título ambiguo («disposición»)', `${c16} la disposición a 2 de marzo de 2017?`],
    ['un verbo que no está en la lista de pasados', 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeró el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['más de tres palabras entre la interrogativa y el verbo', 'Para un ejercicio cerrado en 2016, ¿qué documentos mercantiles contables anuales enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017?'],
    ['un texto que no acaba en la fecha', `${c16} el artículo de formulación de cuentas a 2 de marzo de 2017 de la sociedad?`],
  ])('P2-B: %s deja la fecha por precisar', (_nombre, texto) => {
    expect(marco(texto)).toBeNull();
  });

  it('P2-B: todos los turnos del usuario han de ser retrospectivos', () => {
    expect(marco(`${base}?`, '¿Y quién debía firmar las cuentas?')).toBe('2017-03-02');
    expect(marco(`${base}?`, '¿Y hoy?')).toBeNull();
    expect(marco(`${base}?`, '¿Y sigue igual?')).toBeNull();
    expect(marco(`${base}?`, 'Me refiero a la versión anterior.')).toBeNull();
    expect(marco('¿Y sigue igual?', `${base}?`)).toBeNull();
  });

  it('P3-1: la propuesta posterior a hoy tampoco vale aunque el marco sea del mes en curso', () => {
    const texto = 'En diciembre de 2026, ¿qué decía el texto refundido aprobado en 2010?';
    expect(validarFechaDelPlan(parseIsoDate('2026-12-01'), hoy, [texto])).toBe('2026-12-01');
    expect(validarFechaDelPlan(parseIsoDate('2026-12-18'), hoy, [texto])).toBe('2026-12-18');
    expect(validarFechaDelPlan(parseIsoDate('2026-12-19'), hoy, [texto])).toBeNull();
    expect(validarFechaDelPlan(parseIsoDate('2026-12-31'), hoy, [texto])).toBeNull();
  });

  it('P3-4: «vigente a» solo exime una fecha completa, no una cifra', () => {
    expect(marco(`${c16} el artículo a 2 de marzo de 2017 y si siguen en vigor a 3 años?`)).toBeNull();
    expect(marco(`${c16} el texto vigente a 2 de marzo de 2017?`)).toBe('2017-03-02');
  });

  it('los dos casos objetivo siguen dando su fecha', () => {
    const capital = 'En febrero de 2012, ¿cuál era el mínimo legal de capital de una SL en el texto refundido aprobado en 2010?';
    const formulacion = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017?';
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), parseIsoDate('2012-02-01'), [capital])).toBe('2012-02-01');
    expect(validarFechaDelPlan(parseIsoDate('2012-02-01'), hoy, [capital])).toBe('2012-02-01');
    expect(marco(formulacion)).toBe('2017-03-02');
  });
});

// Mutantes de P2B (NORMAS §10): cada pieza de esRetrospectivo y de comparaConHoy se prueba donde decide ella sola.
describe('validarFechaDelPlan: piezas de la puerta retrospectiva y de la comparación con hoy', () => {
  const hoy = parseIsoDate('2026-12-18');
  const c16 = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba';
  const fecha = (propuesta: string, ...mensajes: string[]) => validarFechaDelPlan(parseIsoDate(propuesta), hoy, mensajes);
  const marco = (...mensajes: string[]) => fecha('2017-03-02', ...mensajes);
  // La señal va entre el verbo y el título: la puerta retrospectiva no la ve y decide solo comparaConHoy.
  const conSeñal = (señal: string) => `${c16} ${señal} el artículo a 2 de marzo de 2017?`;

  it.each([
    'hoy', 'Hoy', 'HOY', 'ahora', 'actual', 'actuales', 'actualmente', 'en la actualidad', 'en  la  actualidad',
    'este año', 'este  año', 'vigente', 'vigentes', 'en vigor', 'en  vigor',
  ])('comparaConHoy: «%s» entre el verbo y el título deja la fecha por precisar', (señal) => {
    expect(marco(conSeñal(señal))).toBeNull();
  });

  it.each(['hoyo', 'inactual', 'prehoy', 'ahorro', 'actualización', 'vigentismo', 'preahora', 'desvigente', 'este añadido', 'enla actualidad'])(
    'comparaConHoy: «%s» solo contiene el término y no compara', (palabra) => {
      expect(marco(conSeñal(palabra))).toBe('2017-03-02');
    });

  it.each([
    ['con día de un dígito', 'vigente a 2 de marzo de 2017', '2017-03-02'],
    ['con día de dos dígitos', 'vigente a 14 de julio de 2017', '2017-07-14'],
    ['con «a fecha de»', 'vigente a fecha de 14 de julio de 2017', '2017-07-14'],
    ['con espacios dobles', 'vigente  a  fecha  de  14  de  julio  de  2017', '2017-07-14'],
    ['en vigor con espacios dobles', 'en  vigor  a  14  de  julio  de  2017', '2017-07-14'],
  ])('comparaConHoy: «vigente a <día> de» %s fija la versión', (_nombre, cola, propuesta) => {
    expect(fecha(propuesta, `${c16} el texto ${cola}?`)).toBe(propuesta);
  });

  it('comparaConHoy: basta con un turno que compare, aunque otro sea limpio', () => {
    const limpio = '¿Y quién debía firmar las cuentas?';
    expect(marco(conSeñal('hoy'), limpio)).toBeNull();
    expect(marco(limpio, conSeñal('hoy'))).toBeNull();
    expect(marco(conSeñal('hoyo'), limpio)).toBe('2017-03-02');
  });

  it.each([
    ['cuánto', 'cuánto tiempo exigía'], ['cuánta', 'cuánta información exigía'], ['cuántos', 'cuántos libros exigía'],
    ['cuántas', 'cuántas cuentas exigía'], ['cuáles', 'cuáles requisitos exigía'], ['cómo', 'cómo regulaba'],
    ['quién', 'quién exigía'], ['quiénes', 'quiénes firmaban'], ['dónde', 'dónde exigía'], ['cuándo', 'cuándo exigía'],
    ['qué', 'qué exigía'], ['cuál', 'cuál era'],
  ])('esRetrospectivo: la interrogativa «%s» abre una pregunta en pasado', (_palabra, inicio) => {
    const texto = `Para un ejercicio cerrado en 2016, ¿${inicio} el artículo de formulación de cuentas a 2 de marzo de 2017?`;
    // «firmaban» no está en la lista de pasados: es la prueba negativa de la lista cerrada.
    expect(marco(texto)).toBe(inicio.includes('firmaban') ? null : '2017-03-02');
  });

  it('esRetrospectivo: entre la interrogativa y el verbo caben tres palabras, no cuatro', () => {
    const entre = (n: number) => `Para un ejercicio cerrado en 2016, ¿qué ${'documentos '.repeat(n)}enumeraba el artículo a 2 de marzo de 2017?`;
    expect(marco(entre(0))).toBe('2017-03-02');
    expect(marco(entre(3))).toBe('2017-03-02');
    expect(marco(entre(4))).toBeNull();
  });

  it.each([
    ['dos signos de cierre', `${c16} el artículo a 2 de marzo de 2017??`],
    ['dos preguntas', `${c16} el artículo a 2 de marzo de 2017? ¿Y el anterior?`],
  ])('esRetrospectivo: %s dejan la fecha por precisar', (_nombre, texto) => {
    expect(marco(texto)).toBeNull();
  });

  it.each([
    ['con espacio antes del cierre', `${c16} el artículo a 2 de marzo de 2017 ?`],
    ['con signos de cierre dobles', `${c16} el artículo a 2 de marzo de 2017?!`],
    ['con punto y salto de línea', `${c16} el artículo a 2 de marzo de 2017.\n`],
    ['con varios espacios', `${c16} el artículo a 2 de marzo de 2017  ?  `],
  ])('esRetrospectivo: el final %s sigue siendo la fecha', (_nombre, texto) => {
    expect(marco(texto)).toBe('2017-03-02');
  });

  it.each([
    ['con «¿Y»', '¿Y quién debía firmar las cuentas?'],
    ['con «Y» sin signo', 'Y quién debía firmar las cuentas?'],
    ['con espacios', '  ¿  Y   quién debía firmar las cuentas?'],
    ['con «y» en minúscula', '¿y quién debía firmar las cuentas?'],
  ])('esRetrospectivo: la «y» inicial de una repregunta no cuenta (%s)', (_nombre, repregunta) => {
    expect(marco(`${c16} el artículo a 2 de marzo de 2017?`, repregunta)).toBe('2017-03-02');
  });

  it('esRetrospectivo: una «y» que no abre la repregunta une cláusulas', () => {
    expect(marco('Para una SL y su filial con ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo a 2 de marzo de 2017?')).toBeNull();
    expect(marco(`${c16} el artículo a 2 de marzo de 2017?`, '¿Y quién debía firmar y presentar las cuentas?')).toBeNull();
    expect(marco(`${c16} el artículo a 2 de marzo de 2017?`, '¿Y y quién debía firmar las cuentas?')).toBeNull();
  });

  it('un mensaje sin cifras no necesita acabar en fecha, y uno con cifras sí', () => {
    expect(marco(`${c16} el artículo a 2 de marzo de 2017?`, '¿Y quién debía firmar las cuentas?')).toBe('2017-03-02');
    expect(marco(`${c16} el artículo a 2 de marzo de 2017?`, '¿Y quién debía firmar 3 cuentas?')).toBeNull();
  });

  it('la propuesta de hoy vale y la de mañana no, en un marco de día', () => {
    const texto = `${c16} el artículo a 18 de diciembre de 2026?`;
    expect(fecha('2026-12-18', texto)).toBe('2026-12-18');
    expect(fecha('2026-12-19', texto)).toBeNull();
  });
});

// P2-C (revisión 21:25): una repregunta en pasado que pide una versión posterior no hereda la fecha marco.
describe('validarFechaDelPlan: la repregunta que pide otra versión no hereda el marco (P2-C)', () => {
  const hoy = parseIsoDate('2026-12-18');
  const base = 'Para un ejercicio cerrado en 2016, ¿qué documentos enumeraba el artículo de formulación de cuentas a 2 de marzo de 2017?';
  const marco = (...mensajes: string[]) => validarFechaDelPlan(parseIsoDate('2017-03-02'), hoy, mensajes);

  it('control: una repregunta sin señal temporal conserva el marco', () => {
    expect(marco(base, '¿Y qué requisitos exigía?')).toBe('2017-03-02');
  });

  it.each([
    '¿Y qué establecía tras la reforma?',
    '¿Y qué establecía después?',
    '¿Y qué establecía la nueva redacción?',
    '¿Y cuál era la última versión?',
    '¿Y cuál era la versión más reciente?',
    '¿Y qué decía desde entonces?',
    '¿Y qué establecía todavía?',
    '¿Y qué establecía este mes?',
  ])('«%s» deja la fecha por precisar', (repregunta) => {
    expect(marco(base, repregunta)).toBeNull();
  });

  const señales = [
    'tras', 'después', 'despues', 'luego', 'posterior', 'posteriores', 'posteriormente', 'siguiente', 'siguientes', 'sucesiva',
    'sucesivos', 'más tarde', 'a continuación', 'desde entonces', 'desde ahí', 'desde ese momento', 'desde aquel',
    'a partir de entonces', 'a partir de ahí', 'nueva', 'nuevos', 'reformada', 'reformados', 'actualizada', 'reciente',
    'recientes', 'recientemente', 'la última versión', 'la última redacción', 'la última reforma',     'la última actualización', 'las últimas versiones', 'las últimas redacciones', 'las últimas modificaciones', 'últimamente', 'todavía', 'aún', 'ya no', 'de momento', 'hasta la fecha', 'a la fecha',
    'en el presente', 'en presente', 'en curso', 'este mes', 'este trimestre', 'este semestre', 'esta semana', 'este ejercicio',
    'el mes pasado', 'el año pasado', 'la semana pasada',
    'en este momento', 'esta misma semana', 'este ano', 'este año', 'estos días', 'ayer', 'hace poco', 'el pasado mes', 'el pasado año',
    'antes', 'la versión anterior', 'las versiones anteriores', 'la redacción original', 'la versión definitiva', 'el texto modificado',
    'el texto derogado', 'la reforma', 'las reformas', 'la modificación', 'las modificaciones', 'los cambios', 'el cambio', 'la enmienda',
    'la redacción anterior', 'las redacciones anteriores', 'las últimas actualizaciones', 'este día', 'estos días', 'estos meses',
    'estos trimestres', 'estos semestres', 'estas semanas', 'estos ejercicios', 'estos años', 'estos anos', 'ese mes', 'esos momentos',
    'esa semana', 'esas semanas', 'ese momento', 'estas mismas semanas', 'estos mismos días', 'desde ese momento',
  ];

  it.each(señales)('señal «%s»: una repregunta sin fecha que la lleva deja la fecha por precisar', (señal) => {
    expect(marco(base, `¿Y qué establecía ${señal}?`)).toBeNull();
  });

  it.each(señales.filter(señal => señal.includes(' ')))('señal «%s» con espacios dobles', (señal) => {
    expect(marco(base, `¿Y qué establecía ${señal.replaceAll(' ', '  ')}?`)).toBeNull();
  });

  it.each(['¿Y qué establecía DESPUÉS?', '¿Y qué establecía despue\u0301s?', '¿Y qué establecía TODAVI\u0301A?', '¿Y qué establecía Esta Semana?'])(
    'la señal se lee sin distinguir mayúsculas ni formas de acento: «%s»',
    (repregunta) => {
      expect(marco(base, repregunta)).toBeNull();
    },
  );

  it.each([
    'trasladar', 'atrás', 'luegos', 'posteriori', 'siguientemente', 'nuevamente', 'ayuntamiento', 'ultimátum',
    'la última cuenta', 'el último párrafo', 'este plazo', 'el mes anterior', 'la ley anterior', 'el texto anterior', 'la semana', 'curso', 'presentes', 'de momentos',
  ])('sin señal: «%s» no cuenta como otra versión', (palabra) => {
    expect(marco(base, `¿Y qué establecía ${palabra}?`)).toBe('2017-03-02');
  });

  it.each([
    '¿Y cuál era la última versión del texto refundido aprobado en 2010?',
    '¿Y qué establecía todavía el texto aprobado en 2010?',
    '¿Y qué establecía tras la reforma el texto aprobado en 2010?',
  ])('la señal también se lee en una repregunta con año de aprobación: «%s»', (repregunta) => {
    expect(marco(base, repregunta)).toBeNull();
  });

  it('una repregunta con año de aprobación y sin señal conserva el marco', () => {
    expect(marco(base, '¿Y qué requisitos exigía el texto aprobado en 2010?')).toBe('2017-03-02');
  });

  it('la señal solo se lee en los mensajes sin fecha', () => {
    const conFecha = 'Para un ejercicio cerrado en 2016, ¿qué establecía tras la reforma el artículo de formulación de cuentas a 2 de marzo de 2017?';
    expect(marco(conFecha)).toBe('2017-03-02');
    expect(marco(conFecha, '¿Y qué establecía después?')).toBeNull();
    expect(marco('¿Y qué establecía después?', conFecha)).toBeNull();
  });
});

// N305 (propietario, 19/12): con una sola fecha futura en la conversación el chat se abstiene y pide la fecha. «Futura» es
// un año posterior al de hoy; cualquier fecha del año de hoy, aunque sea posterior a hoy, conserva su valor.
describe('validarFechaDelPlan: una sola fecha de un año posterior al de hoy deja la fecha por precisar (N305)', () => {
  const hoy = parseIsoDate('2026-12-18');
  const fecha = (propuesta: string, mensajes: readonly string[], hoyDe = hoy) => validarFechaDelPlan(parseIsoDate(propuesta), hoyDe, mensajes);

  it.each([
    ['N305: mes futuro sin día', '2030-02-01', 'En febrero de 2030, ¿qué plazo establece la ley?'],
    ['mes del año siguiente', '2027-01-01', 'En enero de 2027, ¿qué plazo establece la ley?'],
    ['día futuro tras una norma', '2030-03-02', '¿Qué dirá el artículo a 2 de marzo de 2030?'],
    ['día futuro sin norma', '2030-03-02', '¿Qué plazo fijará la ley el 2 de marzo de 2030?'],
    ['ISO futura', '2031-01-01', '¿Qué plazo fijará la ley el 2031-01-01?'],
    ['ISO del año siguiente', '2027-01-01', '¿Qué dice el art. 9 el 2027-01-01?'],
    ['fecha numérica futura', '2031-01-02', '¿Qué plazo fijará la ley el 2/1/2031?'],
    ['año suelto futuro', '2030-01-01', '¿Qué tipo de IVA se aplica en 2030?'],
    ['año suelto del año siguiente', '2027-01-01', '¿Qué dirá la ley en 2027?'],
  ])('%s', (_nombre, propuesta, mensaje) => {
    expect(fecha(propuesta, [mensaje])).toBeNull();
  });

  it('la misma fecha futura repetida en varios turnos sigue siendo una sola', () => {
    expect(fecha('2030-01-01', ['En 2030, ¿qué tipo de IVA se aplica?', '¿Y en 2030 para el art. 9?'])).toBeNull();
    expect(fecha('2030-01-01', ['En 2030, ¿qué tipo de IVA se aplica?', '¿Y el art. 9?'])).toBeNull();
  });

  it('controles: cualquier fecha del año de hoy conserva su valor, también la posterior a hoy', () => {
    expect(fecha('2026-12-01', ['En diciembre de 2026, ¿qué plazo establece la ley?'])).toBe('2026-12-01');
    expect(fecha('2026-12-19', ['En diciembre de 2026, ¿qué plazo establece la ley?'])).toBe('2026-12-19');
    expect(fecha('2026-12-31', ['¿Qué plazo fijará la ley el 2026-12-31?'])).toBe('2026-12-31');
    expect(fecha('2026-12-31', ['¿Qué plazo fijará la ley el 31/12/2026?'])).toBe('2026-12-31');
    expect(fecha('2026-01-01', ['¿Qué tipo de IVA se aplica en 2026?'])).toBe('2026-01-01');
    expect(fecha('2026-12-30', ['¿Qué plazo fijará la ley el 30 de diciembre de 2026?'])).toBe('2026-12-30');
  });

  it('controles: las fechas pasadas conservan su valor', () => {
    expect(fecha('2025-12-31', ['¿Qué decía la ley el 2025-12-31?'])).toBe('2025-12-31');
    expect(fecha('2021-03-01', ['En marzo de 2021, ¿qué decía la ley?'])).toBe('2021-03-01');
    expect(fecha('2021-01-01', ['¿Qué decía el art. 9 en 2021?'])).toBe('2021-01-01');
  });

  it('der-lau-retracto: con hoy a 2012-01-09 y la propuesta de febrero de 2012, el año de hoy vale', () => {
    const enero = parseIsoDate('2012-01-09');
    const pregunta = '¿Condicionaba un artículo 40 vigente de la LAU el retracto arrendaticio de una demanda presentada en 2012?';
    expect(fecha('2012-02-01', [pregunta], enero)).toBe('2012-02-01');
    expect(fecha('2012-02-01', ['En febrero de 2012, ¿qué decía la LAU?'], enero)).toBe('2012-02-01');
    expect(fecha('2013-01-01', ['¿Qué decía la LAU en 2013?'], enero)).toBeNull();
  });

  it('límites de año: 1 de enero y 31 de diciembre', () => {
    expect(fecha('2026-01-01', ['¿Qué decía la ley en 2026?'], parseIsoDate('2026-01-01'))).toBe('2026-01-01');
    expect(fecha('2027-01-01', ['¿Qué dirá la ley en 2027?'], parseIsoDate('2026-12-31'))).toBeNull();
  });
});
