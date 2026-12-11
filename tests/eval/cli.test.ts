import { afterEach, expect, test, vi } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';

const dobles = vi.hoisted(() => ({
  conector: { source: 'boe' as const },
  crearConector: vi.fn(),
  montarPipeline: vi.fn(),
  ejecutar: vi.fn(),
  end: vi.fn(),
}));

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn().mockReturnValueOnce('a'.repeat(40)).mockReturnValueOnce(''),
}));
vi.mock('pg', () => ({ default: { Pool: class { end = dobles.end; } } }));
vi.mock('../../src/llm/provider', async (importar) => ({
  ...(await importar<typeof import('../../src/llm/provider')>()),
  createProvider: () => ({ complete: vi.fn(() => { throw new Error('prohibido llamar al modelo'); }) }),
}));
vi.mock('../../src/server/deps', async (importar) => ({
  ...(await importar<typeof import('../../src/server/deps')>()),
  crearConectorBoe: dobles.crearConector,
}));
vi.mock('../../src/pipeline/run', () => ({ createRunQuestion: dobles.montarPipeline }));
vi.mock('../../eval/run', async (importar) => ({
  ...(await importar<typeof import('../../eval/run')>()),
  opcionesEval: () => ({ bateria: 'v1.1', replicas: 1 }),
  ejecutarReplicas: dobles.ejecutar,
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test('la CLI conecta el BOE compartido e IMPLICACION con el pipeline y el lote', async () => {
  vi.stubEnv('DATABASE_URL', 'postgres://fixture@localhost/fixture');
  vi.stubEnv('IMPLICACION', 'on');
  dobles.crearConector.mockReturnValue(dobles.conector);
  dobles.ejecutar.mockImplementation(async (opciones, replicas) => {
    expect(replicas).toBe(1);
    expect(opciones).toMatchObject({ implicacion: true, boe: { connector: dobles.conector } });
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector);
    return { informes: [{ resumen: {}, archivo: 'fixture.json' }], codigoSalida: 0 };
  });
  const consola = vi.spyOn(console, 'log').mockImplementation(() => {});
  const codigoPrevio = process.exitCode;
  try {
    await import('../../eval/cli');
    expect(dobles.crearConector).toHaveBeenCalledWith(expect.anything(), expect.any(Function));
    expect(dobles.montarPipeline).toHaveBeenCalledWith(expect.objectContaining({
      connectors: [dobles.conector], implicacion: true,
    }));
    expect(dobles.end).toHaveBeenCalledOnce();
    expect(consola).toHaveBeenCalledWith(expect.stringContaining('fixture.json'));
    expect(process.exitCode).toBe(0);
  } finally {
    process.exitCode = codigoPrevio;
  }
});
