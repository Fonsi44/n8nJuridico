import { describe, expect, it } from 'vitest';
import { calendario, type Calendario } from '../../src/plazos/calendario';

const ambito = { fuente: 'boletín sintético', version: 'v1', confirmado: true, fechas: ['2024-02-29'] };
const anual = {
  anio: 2024, ccaa: 'A', municipio: 'M', version: 'edición 1',
  nacional: ambito, autonomico: { ...ambito, fuente: 'autonómica' },
  local: { ...ambito, fuente: 'local', version: 'v2' },
};

describe('calendario civil sintético', () => {
  it('conserva los tres orígenes de una fiesta coincidente y separa sedes y años', () => {
    const vacio = { ...ambito, fechas: [] };
    const entradas: Calendario = [
      anual, { ...anual, ccaa: 'B' }, { ...anual, municipio: 'N' },
      { ...anual, anio: 2025, nacional: vacio, autonomico: vacio, local: vacio },
    ];
    expect(calendario.parse(entradas)).toStrictEqual(entradas);
  });

  it('rechaza dos ediciones de la misma sede y año', () => {
    expect(calendario.safeParse([anual, { ...anual, version: 'otra' }]).success).toBe(false);
  });

  it('admite datos pendientes sin dar por confirmado un ámbito vacío', () => {
    const pendiente = [{ ...anual, local: { ...ambito, fechas: [], confirmado: false } }];
    expect(calendario.parse(pendiente)).toStrictEqual(pendiente);
  });

  it.each([
    { ccaa: '' }, { municipio: ' ' }, { version: '\t' }, { anio: '2024' },
    { anio: 2024.5 }, { edicion: 'extra' }, { nacional: undefined },
    { autonomico: undefined }, { local: undefined },
  ])('rechaza entrada anual inválida %j', cambio => {
    expect(calendario.safeParse([{ ...anual, ...cambio }]).success).toBe(false);
  });

  it.each([0, 10000])('exige un año representable y positivo incluso sin fiestas (%i)', anio => {
    const vacio = { ...ambito, fechas: [] };
    const entrada = { ...anual, anio, nacional: vacio, autonomico: vacio, local: vacio };
    expect(calendario.safeParse([entrada]).success).toBe(false);
  });

  it.each([
    { fuente: '' }, { version: '  ' }, { confirmado: 'sí' }, { confirmado: undefined },
    { fecha: '2024-02-29' }, { fechas: undefined }, { fechas: ['2024-02-30'] },
    { fechas: ['2024-02-29T00:00:00Z'] }, { fechas: ['2024-2-9'] },
    { fechas: ['2024-01-01', '2024-01-01'] }, { fechas: ['2024-01-01', '2025-01-01'] },
  ])('exige el contrato completo en cada ámbito %j', cambio => {
    for (const nombre of ['nacional', 'autonomico', 'local']) {
      const dato = { ...anual, [nombre]: { ...ambito, ...cambio } };
      expect(calendario.safeParse([dato]).success).toBe(false);
    }
  });
});
