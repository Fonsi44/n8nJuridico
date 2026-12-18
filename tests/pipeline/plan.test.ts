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
  const distintos = fc.tuple(cifra, cifra).filter(([a, b]) => a !== b);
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
