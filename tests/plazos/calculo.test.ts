import { describe, expect, it } from 'vitest';
import { calcularPlazo, type ResultadoPlazo } from '../../src/plazos/calculo';

const sede = { ccaa: 'A', municipio: 'M' };
const reglaVersion = 'LEC-D0-20261213';
const ambitos = ['nacional', 'autonomico', 'local'] as const;

function anual(anio: number, nacional: string[] = [], autonomico: string[] = [], local: string[] = []) {
  const boletin = (id: string, fechas: string[]) => ({
    fuente: `prueba-${id}-${anio}`, version: `v-${id}`, confirmado: true, fechas,
  });
  return {
    ...sede, anio, version: `cal-${anio}`,
    nacional: boletin('nacional', nacional), autonomico: boletin('autonomico', autonomico),
    local: boletin('local', local),
  };
}

const base = {
  jurisdiccion: 'civil', comunicacionEfectiva: '2026-03-05', unidad: 'dias', cantidad: 1,
  urgente: false, ...sede, sedeConfirmada: true, reglaVersion, calendarios: [anual(2026)],
};

function propuesta(cambios: Partial<typeof base> = {}) {
  const resultado = calcularPlazo({ ...base, ...cambios });
  if (resultado.estado !== 'propuesta') throw new Error(resultado.motivo);
  return resultado;
}

type Motivo = Extract<ResultadoPlazo, { estado: 'no_calculable' }>['motivo'];

function abstencion(cambios: Record<string, unknown>, motivo: Motivo) {
  expect(calcularPlazo({ ...base, ...cambios })).toStrictEqual({ estado: 'no_calculable', motivo });
}

function fuentes(anio: number) {
  return ambitos.map(ambito => ({
    ...sede, anio, ambito, fuente: `prueba-${ambito}-${anio}`,
    version: `v-${ambito}`, versionCalendario: `cal-${anio}`,
  }));
}

const aviso = { hora: '15:00', articulo: 'LEC 135.5' };

describe('frontera de la propuesta civil D0', () => {
  it('civil muestra el comienzo, el último día contado y la referencia posterior independiente', () => {
    expect(calcularPlazo(base)).toStrictEqual({
      estado: 'propuesta', requiereConfirmacion: true, reglaVersion, vencimiento: '2026-03-06',
      fuentes: fuentes(2026), presentacionSiguiente: { ...aviso, fecha: '2026-03-09' },
      desglose: [
        { fecha: '2026-03-05', decision: 'inicio', motivos: ['comunicación efectiva, se inicia al día siguiente'], articulos: ['LEC 133.1'] },
        { fecha: '2026-03-06', decision: 'conteo', motivos: ['día 1 de 1'], articulos: ['LEC 133.2'] },
        { fecha: '2026-03-06', decision: 'vencimiento', motivos: ['último día contado'], articulos: ['LEC 133.1'] },
      ],
    });
  });

  it.each(['social', 'penal', 'contencioso', 'administrativa'])('se abstiene para %s', jurisdiccion => {
    abstencion({ jurisdiccion }, 'regla_no_verificada');
  });

  it('rechaza una jurisdicción desconocida', () => {
    abstencion({ jurisdiccion: 'militar' }, 'entrada_invalida');
  });

  it.each([
    { jurisdiccion: 'penal', cantidad: 0 }, { cantidad: -1 }, { cantidad: 0 }, { cantidad: 1.5 },
    { cantidad: '1' }, { cantidad: Number.MAX_SAFE_INTEGER + 1 }, { cantidad: Infinity },
    { unidad: 'horas' }, { comunicacionEfectiva: '2025-02-29' }, { comunicacionEfectiva: '2026-03-05T00:00Z' },
    { sedeConfirmada: 1 }, { urgente: 'no' }, { ccaa: '' }, { municipio: ' ' }, { reglaVersion: '' },
    { confirmado: true }, { fechaDescarga: '2026-03-04' }, { calendarios: [anual(2026), anual(2026)] },
    { calendarios: [{ ...anual(2026), local: undefined }] },
  ])('rechaza entradas inválidas o ambiguas %j', cambio => {
    abstencion(cambio, 'entrada_invalida');
  });

  it('exige todos los campos aunque la comunicación o una sede pudieran inferirse', () => {
    for (const campo of Object.keys(base)) abstencion({ [campo]: undefined }, 'entrada_invalida');
    expect(calcularPlazo(null)).toStrictEqual({ estado: 'no_calculable', motivo: 'entrada_invalida' });
  });

  it('exige sede confirmada y la versión sintética exacta después del corte', () => {
    abstencion({ sedeConfirmada: false }, 'sede_no_confirmada');
    abstencion({ reglaVersion: 'LEC-D0-20261212' }, 'regla_no_verificada');
    for (const comunicacionEfectiva of ['2022-12-22', '2022-12-23']) {
      abstencion({ comunicacionEfectiva }, 'regla_no_verificada');
    }
    expect(propuesta({ comunicacionEfectiva: '2022-12-24', calendarios: [anual(2022), anual(2023)] }).vencimiento)
      .toBe('2023-01-09');
  });

  it.each(['dias', 'meses', 'anios'])('detecta el desbordamiento de %s antes de buscar calendarios', unidad => {
    abstencion({ unidad, cantidad: Number.MAX_SAFE_INTEGER, calendarios: [] }, 'fuera_de_rango');
    abstencion({ unidad, comunicacionEfectiva: '9999-12-31' }, 'fuera_de_rango');
  });

  it('limita el recorrido incluso si el desbordamiento procede de días excluidos', () => {
    const calendarios = [anual(9998), anual(9999)];
    abstencion({ unidad: 'anios', comunicacionEfectiva: '9999-01-15', calendarios: [] }, 'fuera_de_rango');
    abstencion({ comunicacionEfectiva: '9999-12-23', calendarios }, 'fuera_de_rango');
    for (const [unidad, comunicacionEfectiva] of [
      ['dias', '9999-12-22'], ['meses', '9999-11-23'], ['anios', '9998-12-23'],
    ] as const) {
      const r = propuesta({ unidad, comunicacionEfectiva, calendarios });
      expect(r.vencimiento).toBe('9999-12-23');
      expect(r.presentacionSiguiente.fecha).toBeNull();
    }
  });
});

describe('cobertura por sede y por año', () => {
  it('no mezcla territorios ni años y comprueba también los intermedios', () => {
    abstencion({ calendarios: [] }, 'calendario_incompleto');
    abstencion({ calendarios: [anual(2025), { ...anual(2026), ccaa: 'B' }, { ...anual(2026), municipio: 'N' }] }, 'calendario_incompleto');
    abstencion({ unidad: 'anios', cantidad: 2, calendarios: [anual(2026), anual(2028)] }, 'calendario_incompleto');
    abstencion({ unidad: 'meses', cantidad: 12, calendarios: [anual(2027)] }, 'calendario_incompleto');
    abstencion({ comunicacionEfectiva: '2026-12-23' }, 'calendario_incompleto');
    abstencion({ comunicacionEfectiva: '2026-12-31', calendarios: [anual(2027)] }, 'calendario_incompleto');
    abstencion({ comunicacionEfectiva: '2026-11-30', unidad: 'meses' }, 'calendario_incompleto');
  });

  it.each(ambitos)('exige la confirmación de %s incluso con lista no vacía', nombre => {
    for (const fechas of [[], ['2026-01-15']]) {
      const datos = anual(2026);
      datos[nombre] = { ...datos[nombre], fechas, confirmado: false };
      abstencion({ calendarios: [datos] }, 'calendario_incompleto');
    }
  });

  it('atraviesa Navidad y los tres festivos, sin perder años, días ni procedencia', () => {
    const enero = anual(2027, ['2027-01-07'], ['2027-01-08'], ['2027-01-11']);
    const r = propuesta({
      comunicacionEfectiva: '2026-12-23',
      calendarios: [enero, { ...anual(2026), ccaa: 'B' }, anual(2026), anual(2028)],
    });
    expect(r.vencimiento).toBe('2027-01-12');
    expect(r.presentacionSiguiente).toStrictEqual({ ...aviso, fecha: '2027-01-13' });
    expect(r.fuentes).toStrictEqual([...fuentes(2026), ...fuentes(2027)]);
    const dias = r.desglose.slice(1, -1);
    expect(dias.map(d => d.fecha)).toEqual(Array.from({ length: 20 }, (_, i) =>
      new Date(Date.UTC(2026, 11, 24 + i)).toISOString().slice(0, 10)));
    for (const paso of dias.slice(0, 14)) expect(paso.motivos).toContain('Navidad');
    for (const paso of dias.slice(0, -1)) {
      expect(paso.decision).toBe('exclusion');
      expect(paso.articulos).toEqual(['LEC 130.2', 'LEC 133.2']);
    }
    expect(dias.slice(14).map(d => d.motivos)).toEqual([
      ['festivo nacional'], ['festivo autonómico'], ['sábado'], ['domingo'], ['festivo local'], ['día 1 de 1'],
    ]);
    expect(r.desglose.at(-1)).toMatchObject({ fecha: '2027-01-12', decision: 'vencimiento' });
  });

  it('cuenta una sola vez cada día y explica las coincidencias', () => {
    const fiesta = ['2026-03-07'];
    const r = propuesta({ cantidad: 2, calendarios: [anual(2026, fiesta, fiesta, fiesta)] });
    expect(r.vencimiento).toBe('2026-03-09');
    expect(r.desglose[2]).toMatchObject({
      fecha: fiesta[0], motivos: ['sábado', 'festivo nacional', 'festivo autonómico', 'festivo local'],
    });
    expect(r.desglose.filter(d => d.decision === 'conteo').map(d => d.motivos))
      .toEqual([['día 1 de 2'], ['día 2 de 2']]);
    expect(r.fuentes).toEqual(fuentes(2026));
  });
});

describe('cómputo diario, urgencia y presentación', () => {
  it('salta agosto ordinario y conserva los fines de semana y festivos con urgencia', () => {
    const julio = { comunicacionEfectiva: '2026-07-31' };
    const normal = propuesta(julio);
    expect(normal.vencimiento).toBe('2026-09-01');
    expect(normal.desglose.slice(1, -2)).toHaveLength(31);
    for (const d of normal.desglose.slice(1, -2)) {
      expect(d.motivos).toContain('agosto');
      expect(d.articulos).toEqual(['LEC 130.2', 'LEC 133.2']);
    }
    const urgente = propuesta({ ...julio, urgente: true });
    expect(urgente.vencimiento).toBe('2026-08-03');
    expect(urgente.presentacionSiguiente.fecha).toBe('2026-08-04');
    expect(urgente.desglose[1]?.motivos).toEqual(['sábado']);
    expect(urgente.desglose[2]?.motivos).toEqual(['domingo']);
    expect(urgente.desglose[3]?.articulos).toContain('LEC 131.3');
    const festivo = propuesta({ ...julio, urgente: true, calendarios: [anual(2026, ['2026-08-03'])] });
    expect(festivo.vencimiento).toBe('2026-08-04');
    expect(festivo.desglose[3]?.motivos).toEqual(['festivo nacional']);
  });

  it('salta fiestas y fines de semana también en el aviso de las 15 h', () => {
    const calendarios = [anual(2026, ['2026-03-09'], ['2026-03-10'], ['2026-03-11'])];
    expect(propuesta({ calendarios }).presentacionSiguiente).toEqual({ ...aviso, fecha: '2026-03-12' });
    const julio = { comunicacionEfectiva: '2026-07-30' };
    expect(propuesta(julio).presentacionSiguiente.fecha).toBe('2026-09-01');
    expect(propuesta({ ...julio, urgente: true }).presentacionSiguiente.fecha).toBe('2026-08-03');
  });

  it('distingue la falta de cobertura posterior de la falta durante el plazo', () => {
    const fin = { comunicacionEfectiva: '2026-12-22' };
    const pendiente = anual(2027);
    pendiente.local.confirmado = false;
    for (const calendarios of [[anual(2026)], [anual(2026), pendiente]]) {
      const r = propuesta({ ...fin, calendarios });
      expect(r.vencimiento).toBe('2026-12-23');
      expect(r.fuentes).toEqual(fuentes(2026));
      expect(r.presentacionSiguiente).toStrictEqual({ ...aviso, fecha: null });
    }
    const calendarios = [anual(2026), anual(2027)];
    const r = propuesta({ ...fin, calendarios });
    expect(r.vencimiento).toBe('2026-12-23');
    expect(r.fuentes).toEqual([...fuentes(2026), ...fuentes(2027)]);
    expect(r.presentacionSiguiente.fecha).toBe('2027-01-07');
    const siguiente = propuesta({ comunicacionEfectiva: r.vencimiento, calendarios });
    expect(siguiente.vencimiento).toBe('2027-01-07');
    expect(siguiente.presentacionSiguiente.fecha).toBe('2027-01-08');
  });

  it.each([
    ['2026-12-23', 'dias'], ['2026-12-22', 'dias'], ['2027-01-06', 'dias'],
    ['2026-11-24', 'meses'], ['2026-12-09', 'meses'], ['2026-02-02', 'anios'],
  ])('se abstiene si alcanza Navidad con urgencia desde %s en %s', (comunicacionEfectiva, unidad) => {
    abstencion({ urgente: true, unidad, comunicacionEfectiva, calendarios: [anual(2026), anual(2027)] },
      'regla_no_verificada');
  });

  it('admite urgencia desde el 7 de enero y hasta antes de Navidad', () => {
    const enero = propuesta({ urgente: true, comunicacionEfectiva: '2026-01-07' });
    expect(enero.vencimiento).toBe('2026-01-08');
    expect(enero.desglose[1]?.articulos).toEqual(['LEC 133.2']);
    expect(propuesta({ urgente: true, comunicacionEfectiva: '2026-12-21' }).presentacionSiguiente.fecha)
      .toBe('2026-12-23');
  });
});

describe('de fecha a fecha', () => {
  it('si el ordinal existe y es hábil, no añade ajuste ni prórroga aunque cierre el mes', () => {
    const r = propuesta({ unidad: 'meses', comunicacionEfectiva: '2025-01-28', calendarios: [anual(2025)] });
    expect(r.vencimiento).toBe('2025-02-28');
    expect(r.desglose.slice(1)).toStrictEqual([
      { fecha: '2025-02-28', decision: 'nominal', motivos: ['de fecha a fecha, ordinal 28'], articulos: ['LEC 133.3'] },
      { fecha: '2025-02-28', decision: 'vencimiento', motivos: ['fecha nominal hábil'], articulos: ['LEC 133.3', 'LEC 133.4'] },
    ]);
  });

  it('ajusta el ordinal en febrero y conserva la fecha de origen del cómputo anual', () => {
    const calendarios = [anual(2024), anual(2025)];
    const mes = propuesta({ unidad: 'meses', comunicacionEfectiva: '2024-01-31', calendarios });
    expect(mes.vencimiento).toBe('2024-02-29');
    expect(mes.desglose.map(d => d.decision)).toEqual(['inicio', 'nominal', 'ajuste', 'vencimiento']);
    expect(mes.desglose[1]).toEqual({
      fecha: '2024-02-29', decision: 'nominal', motivos: ['de fecha a fecha, ordinal 31'], articulos: ['LEC 133.3'],
    });
    expect(mes.desglose[2]).toEqual({
      fecha: '2024-02-29', decision: 'ajuste', motivos: ['último día del mes por falta de ordinal'], articulos: ['LEC 133.3'],
    });
    const anio = propuesta({ unidad: 'anios', comunicacionEfectiva: mes.vencimiento, calendarios });
    expect(anio.vencimiento).toBe('2025-02-28');
    expect(anio.presentacionSiguiente.fecha).toBe('2025-03-03');
    expect(anio.fuentes).toEqual([...fuentes(2024), ...fuentes(2025)]);
  });

  it('prorroga un fin de mes ajustado e inhábil hasta el primer hábil', () => {
    const r = propuesta({ unidad: 'meses', comunicacionEfectiva: '2026-01-31',
      calendarios: [anual(2026, [], [], ['2026-03-02'])] });
    expect(r.vencimiento).toBe('2026-03-03');
    expect(r.desglose.slice(3, -1)).toEqual([
      { fecha: '2026-02-28', decision: 'exclusion', motivos: ['sábado'], articulos: ['LEC 130.2', 'LEC 133.4'] },
      { fecha: '2026-03-01', decision: 'exclusion', motivos: ['domingo'], articulos: ['LEC 130.2', 'LEC 133.4'] },
      { fecha: '2026-03-02', decision: 'exclusion', motivos: ['festivo local'], articulos: ['LEC 130.2', 'LEC 133.4'] },
    ]);
    expect(r.desglose.at(-1)).toEqual({
      fecha: r.vencimiento, decision: 'prorroga', motivos: ['primer hábil posterior'], articulos: ['LEC 133.4'],
    });
  });

  it('no descuenta inhábiles interiores y empieza cada mes desde el ordinal original', () => {
    const r = propuesta({ unidad: 'meses', cantidad: 2, comunicacionEfectiva: '2026-07-31' });
    expect(r.vencimiento).toBe('2026-09-30');
    expect(r.desglose.map(d => d.fecha)).toEqual(['2026-07-31', '2026-09-30', '2026-09-30', '2026-09-30']);
    const agosto = { unidad: 'meses', comunicacionEfectiva: '2026-07-03' };
    expect(propuesta(agosto).vencimiento).toBe('2026-09-01');
    const urgente = propuesta({ ...agosto, urgente: true });
    expect(urgente.vencimiento).toBe('2026-08-03');
    expect(urgente.desglose.at(-1)?.articulos).toContain('LEC 131.3');
  });

  it('cubre cada año en orden y prorroga sin recortar el intervalo al año natural', () => {
    const calendarios = [anual(2027), anual(2028), anual(2026)];
    const largo = propuesta({ unidad: 'anios', cantidad: 2, calendarios });
    expect(largo.vencimiento).toBe('2028-03-06');
    expect(largo.fuentes).toEqual([2026, 2027, 2028].flatMap(fuentes));
    const r = propuesta({ comunicacionEfectiva: '2026-11-30', unidad: 'meses', calendarios });
    expect(r.vencimiento).toBe('2027-01-07');
    expect(r.desglose[1]?.fecha).toBe('2026-12-30');
    expect(r.desglose.at(-1)?.decision).toBe('prorroga');
  });
});
