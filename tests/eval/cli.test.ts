import { afterEach, expect, test, vi } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { WRITER_SYSTEM } from '../../src/pipeline/prompts';

const dobles = vi.hoisted(() => ({
  conector: { source: 'boe' as const },
  crearConector: vi.fn(),
  montarPipeline: vi.fn(),
  ejecutar: vi.fn(),
  pool: vi.fn(),
  end: vi.fn(),
  contar: vi.fn(),
  complete: vi.fn(() => { throw new Error('prohibido llamar al modelo'); }),
}));

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn((_cmd, args) => args[0] === 'rev-parse' ? 'a'.repeat(40) : ''),
}));
vi.mock('@anthropic-ai/sdk', () => ({ default: class { messages = { countTokens: dobles.contar }; } }));
vi.mock('pg', () => ({ default: { Pool: class { constructor(config: unknown) { dobles.pool(config); } end = dobles.end; } } }));
vi.mock('../../src/llm/provider', async (importar) => ({
  ...(await importar<typeof import('../../src/llm/provider')>()),
  createProvider: () => ({ complete: dobles.complete }),
}));
vi.mock('../../src/server/deps', async (importar) => ({
  ...(await importar<typeof import('../../src/server/deps')>()),
  crearConectorBoe: dobles.crearConector,
}));
vi.mock('../../src/pipeline/run', () => ({ createRunQuestion: dobles.montarPipeline }));
vi.mock('../../eval/run', async (importar) => ({
  ...(await importar<typeof import('../../eval/run')>()),
  opcionesEval: () => ({ bateria: 'v1.1', replicas: 1, concurrencia: 4, etapa: 'busqueda' }),
  ejecutarReplicas: dobles.ejecutar,
}));

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test.each([[undefined, 20], ['7', 7]] as const)('la CLI conecta el BOE y cuenta por proveedor con PG_POOL_MAX=%s', async (limite, max) => {
  vi.stubEnv('DATABASE_URL', 'postgres://fixture@localhost/fixture');
  vi.stubEnv('PG_POOL_MAX', limite);
  vi.stubEnv('IMPLICACION', 'on');
  vi.stubEnv('LLM_MODEL', 'claude-haiku-5-5');
  vi.stubEnv('LLM_REDACTOR_MODEL', 'claude-sonnet-5-5');
  vi.stubEnv('ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK', '2');
  vi.stubEnv('ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK', '10');
  dobles.contar.mockResolvedValue({ input_tokens: 95_001 });
  dobles.crearConector.mockReturnValue(dobles.conector);
  dobles.ejecutar.mockImplementation(async (opciones, replicas) => {
    expect(replicas).toBe(1);
    expect(opciones).toMatchObject({ etapa: 'busqueda', implicacion: true, boe: { connector: dobles.conector } });
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector);
    const messages = [{ role: 'user', content: 'a'.repeat(100_000) }];
    const schema = { type: 'object', additionalProperties: false };
    expect(opciones).toMatchObject({
      modelo: 'claude-haiku-5-5', modeloRedactor: 'claude-sonnet-5-5',
      presupuesto: { preciosRedactor: { entrada: 2, salida: 10, cacheRead: 0.1, cacheWrite: 2.5 } },
    });
    const [{ llm, llmRedactor }] = dobles.montarPipeline.mock.calls[0]!;
    const peticion = { system: WRITER_SYSTEM, messages, maxTokens: 4000, effort: 'high' as const, jsonSchema: schema };
    for (const proveedor of [llm, llmRedactor]) {
      await expect(proveedor.complete(peticion)).rejects.toMatchObject({
        causa: { sitio: 'etapa_busqueda', tokensEntrada: 95_001 },
      });
    }
    const solicitudConteo = {
      system: [{ type: 'text', text: WRITER_SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages,
      output_config: { effort: 'high', format: { type: 'json_schema', schema } },
    };
    expect(dobles.contar.mock.calls).toEqual([
      [{ ...solicitudConteo, model: 'claude-haiku-5-5' }],
      [{ ...solicitudConteo, model: 'claude-sonnet-5-5' }],
    ]);
    expect(dobles.complete).not.toHaveBeenCalled();
    return { informes: [{ resumen: {}, archivo: 'fixture.json' }], codigoSalida: 0 };
  });
  const consola = vi.spyOn(console, 'log').mockImplementation(() => {});
  const codigoPrevio = process.exitCode;
  try {
    await import('../../eval/cli');
    expect(dobles.pool).toHaveBeenCalledWith(expect.objectContaining({ max }));
    expect(dobles.ejecutar.mock.calls[0]![0].concurrencia).toBe(4);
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

test.each(['0', '-1', '1.2', '1e2', '9007199254740992'])('rechaza PG_POOL_MAX=%s antes de abrir el pool', async limite => {
  vi.stubEnv('DATABASE_URL', 'postgres://fixture@localhost/fixture');
  vi.stubEnv('PG_POOL_MAX', limite);
  await expect(import('../../eval/cli')).rejects.toThrow('PG_POOL_MAX');
  expect(dobles.pool).not.toHaveBeenCalled();
});

test('la CLI entrega el observador del plan solo cuando la evaluación lo pasa', async () => {
  vi.stubEnv('DATABASE_URL', 'postgres://fixture@localhost/fixture');
  dobles.crearConector.mockReturnValue(dobles.conector);
  const observar = vi.fn();
  dobles.ejecutar.mockImplementation(async (opciones) => {
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector, observar);
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector);
    return { informes: [{ resumen: {}, archivo: 'fixture.json' }], codigoSalida: 0 };
  });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const codigoPrevio = process.exitCode;
  try {
    await import('../../eval/cli');
    expect(dobles.montarPipeline).toHaveBeenCalledTimes(2);
    const [conObservador, sinObservador] = dobles.montarPipeline.mock.calls.map(([deps]) => deps);
    expect(conObservador.observarPlanEfectivoEval).toBe(observar);
    expect(sinObservador).not.toHaveProperty('observarPlanEfectivoEval');
    expect(conObservador).toMatchObject({ connectors: [dobles.conector] });
    expect(observar).not.toHaveBeenCalled();
  } finally {
    process.exitCode = codigoPrevio;
  }
});

test('la CLI entrega el observador de la selección solo cuando la evaluación lo pasa', async () => {
  vi.stubEnv('DATABASE_URL', 'postgres://fixture@localhost/fixture');
  dobles.crearConector.mockReturnValue(dobles.conector);
  const plan = vi.fn();
  const seleccion = vi.fn();
  dobles.ejecutar.mockImplementation(async (opciones) => {
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector, plan, seleccion);
    opciones.crearRunQuestion(parseIsoDate('2026-12-11'), opciones.boe.connector);
    return { informes: [{ resumen: {}, archivo: 'fixture.json' }], codigoSalida: 0 };
  });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const codigoPrevio = process.exitCode;
  try {
    await import('../../eval/cli');
    const [conObservador, sinObservador] = dobles.montarPipeline.mock.calls.map(([deps]) => deps);
    expect(conObservador.observarSeleccionEval).toBe(seleccion);
    expect(conObservador.observarPlanEfectivoEval).toBe(plan);
    expect(sinObservador).not.toHaveProperty('observarSeleccionEval');
    expect(seleccion).not.toHaveBeenCalled();
  } finally {
    process.exitCode = codigoPrevio;
  }
});
