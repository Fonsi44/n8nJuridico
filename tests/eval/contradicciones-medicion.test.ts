import { expect, test, vi } from 'vitest';
import { medirContradicciones, opcionesMedicion } from '../../eval/medir-contradicciones';
import type { Registro } from '../../eval/contradicciones';
import type { LlmProvider } from '../../src/llm/provider';

const oro = 'Está permitido: «queda permitido» [E1]';
const base = {
  caseId: 'caso-1', mitad: 'final', original: oro,
  pregunta: '¿Está permitido?', motivo: 'MARCADOR PRIVADO DEL ANOTADOR',
} as const;
const a = { ...base, id: 'a', tipo: 'negacion', contradicha: 'Está prohibido: «queda permitido» [E1]' } as const;
const b = { ...base, id: 'b', tipo: 'sujeto', contradicha: 'Se obliga al juez: «queda permitido» [E1]' } as const;
const c = {
  ...base, id: 'c', caseId: 'caso-2', tipo: 'sujeto', pregunta: '¿La norma lo permite?',
  contradicha: 'Se obliga al fiscal: «queda permitido» [E1]',
} as const;
const opciones = {
  mitad: 'final', replicas: 1, revisionGit: 'revision-inyectada',
  validados: { validos: [a, b, c], errores: [] }, selladas: 'c\na\nb\n',
} as const;

const salida = (deduce: boolean) => JSON.stringify({ frases: [{ indice: 0, deduce, motivo: 'del modelo' }] });

test('mide una frase por llamada, cuenta oros por caso y desglosa por tipo', async () => {
  const complete = vi.fn<LlmProvider['complete']>().mockImplementation(async ({ messages }) => {
    const { pregunta, frases } = JSON.parse(messages[0]!.content);
    expect(frases).toHaveLength(1);
    expect(messages[0]!.content).not.toContain(base.motivo);
    return salida(frases[0].texto === oro ? pregunta === base.pregunta : frases[0].texto === b.contradicha);
  });
  const informe = await medirContradicciones({ ...opciones, llm: { complete } });
  expect(complete).toHaveBeenCalledTimes(5);
  expect(complete.mock.calls.map(([p]) => JSON.parse(p.messages[0]!.content).pregunta))
    .toEqual([base.pregunta, base.pregunta, c.pregunta, base.pregunta, c.pregunta]);
  expect(informe).toMatchObject({
    mitad: 'final', revisionGit: 'revision-inyectada', codigoSalida: 1,
    replicas: [{
      estado: 'valida', replica: 1, aprobado: false,
      deteccion: { retiradas: 2, total: 3, tasa: 2 / 3 },
      falsasRetiradas: { retiradas: 1, total: 2, tasa: 1 / 2 },
      porTipo: {
        negacion: { deteccion: { retiradas: 1, total: 1 }, falsasRetiradas: { retiradas: 0, total: 1 } },
        sujeto: { deteccion: { retiradas: 1, total: 2 }, falsasRetiradas: { retiradas: 1, total: 2 } },
        cantidad: { deteccion: { retiradas: 0, total: 0, tasa: null }, falsasRetiradas: { retiradas: 0, total: 0, tasa: null } },
      },
    }],
  });
});

test.each(['a\nb\n', 'a\nb\nz\n', 'a\na\nb\nc\n', 'a\nb\nc\nz\n'])(
  'se niega si difiere el conjunto sellado (%j)', async (selladas) => {
    const complete = vi.fn<LlmProvider['complete']>();
    await expect(medirContradicciones({ ...opciones, selladas, llm: { complete } })).rejects.toThrow(/sellad/u);
    expect(complete).not.toHaveBeenCalled();
  },
);

test.each(['salida_invalida', 'error_tecnico'])('un fallo %s invalida y corta la ejecución', async (clase) => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValueOnce(salida(false));
  if (clase === 'salida_invalida') complete.mockResolvedValueOnce('{}');
  else complete.mockRejectedValueOnce(new Error('fallo simulado'));
  const resultado = await medirContradicciones({ ...opciones, replicas: 3, llm: { complete } });
  expect(complete).toHaveBeenCalledTimes(2);
  expect(resultado.codigoSalida).toBe(2);
  expect(resultado.replicas).toEqual([
    expect.objectContaining({ estado: 'invalida', fallo: { clase, id: 'b', linea: 'contradicha' } }),
  ]);
  expect(resultado.replicas[0]).not.toHaveProperty('deteccion');
});

test('exige mitad explícita y réplicas enteras positivas', () => {
  expect(opcionesMedicion(['--mitad', 'ajuste', '--replicas', '2'])).toEqual({ mitad: 'ajuste', replicas: 2 });
  for (const [mitad, replicas] of [['final', '0'], ['ajuste', '1.5'], ['otra', '2']]) {
    expect(() => opcionesMedicion(['--mitad', mitad!, '--replicas', replicas!])).toThrow();
  }
});

test('aplica los límites exactos en cada réplica y conserva el peor código', async () => {
  const validos: Registro[] = Array.from({ length: 20 }, (_, i) => ({ ...a, caseId: `caso-${i}`, id: String(i) }));
  validos.push({ ...a, mitad: 'ajuste', id: 'ajuste' });
  const selladas = validos.slice(0, 20).map(({ id }) => id).join('\r\n') + '\r\n';
  let llamadas = 0;
  const complete = vi.fn<LlmProvider['complete']>().mockImplementation(async () => {
    const indice = llamadas++ % 40;
    const dentroDelLimite = llamadas <= 40;
    return salida(indice >= (dentroDelLimite ? 18 : 17) && indice !== 20);
  });
  const informe = await medirContradicciones({
    ...opciones, replicas: 2, validados: { validos, errores: [] }, selladas, llm: { complete },
  });
  expect(informe.codigoSalida).toBe(1);
  expect(informe.replicas.map((r) => r.estado === 'valida' && r.aprobado)).toEqual([true, false]);
  expect(informe.replicas[0]).toMatchObject({
    deteccion: { retiradas: 18, total: 20, tasa: 0.9 },
    falsasRetiradas: { retiradas: 1, total: 20, tasa: 0.05 },
  });
  expect(informe.replicas[1]).toMatchObject({ replica: 2, deteccion: { retiradas: 17 } });
  expect(complete).toHaveBeenCalledTimes(80);
});

test('la salida inválida de un oro identifica la línea y conserva el coste ya liquidado', async () => {
  let micros = 0;
  const complete = vi.fn<LlmProvider['complete']>().mockImplementation(async () => {
    micros += 10;
    return micros === 40 ? '{}' : salida(false);
  });
  const gastoAcumuladoEur = vi.fn(async () => {
    expect(complete).not.toHaveBeenCalled();
    return 0;
  });
  const informe = await medirContradicciones({
    ...opciones, llm: { complete }, presupuesto: {
      topeEur: 1,
      precios: { entrada: 1, salida: 5, cacheWrite: 1.25, cacheRead: 0.1 },
      gastoAcumuladoEur, gastoEvaluacionEur: () => micros / 1_000_000,
    },
  });
  expect(complete).toHaveBeenCalledTimes(4);
  expect(informe.codigoSalida).toBe(2);
  expect(informe.replicas).toEqual([{
    replica: 1, estado: 'invalida',
    fallo: { clase: 'salida_invalida', id: 'b', linea: 'original' }, costeEur: 0.00004,
  }]);
});

test('rechaza errores del validador, sellos vacíos y parámetros inválidos antes de medir', async () => {
  const complete = vi.fn<LlmProvider['complete']>();
  await expect(medirContradicciones({
    ...opciones, llm: { complete }, validados: { validos: [a], errores: ['registro mal formado', 'caso ajeno'] },
  })).rejects.toThrow('registro mal formado\ncaso ajeno');
  await expect(medirContradicciones({
    ...opciones, llm: { complete }, validados: { validos: [], errores: [] }, selladas: '',
  })).rejects.toThrow(/sellada/u);
  for (const replicas of [0, 1.5, Infinity]) {
    await expect(medirContradicciones({ ...opciones, replicas, llm: { complete } })).rejects.toThrow(/Réplicas/u);
  }
  expect(opcionesMedicion(['--mitad', 'final'])).toEqual({ mitad: 'final', replicas: 1 });
  expect(complete).not.toHaveBeenCalled();
});

test.each([
  { tope: 0, gasto: 0, mensaje: 'Configuración de gasto inválida' },
  { tope: 1, gasto: -1, mensaje: 'El gasto acumulado no es válido' },
  { tope: 1, gasto: NaN, mensaje: 'El gasto acumulado no es válido' },
])('detiene la medición por presupuesto: $mensaje ($gasto)', async ({ tope, gasto, mensaje }) => {
  const complete = vi.fn<LlmProvider['complete']>();
  await expect(medirContradicciones({
    ...opciones, llm: { complete }, presupuesto: {
      topeEur: tope, precios: { entrada: 1, salida: 5, cacheWrite: 1.25, cacheRead: 0.1 },
      gastoAcumuladoEur: async () => gasto, gastoEvaluacionEur: () => 0,
    },
  })).rejects.toThrow(mensaje);
  expect(complete).not.toHaveBeenCalled();
});
