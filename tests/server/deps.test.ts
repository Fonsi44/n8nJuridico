import { describe, expect, it, vi } from 'vitest';
import * as anthropic from '../../src/llm/anthropic';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import { WRITER_SYSTEM } from '../../src/pipeline/prompts';
import type { LlmProvider } from '../../src/llm/provider';
import * as local from '../../src/sources/boe/local';
import * as pipeline from '../../src/pipeline/run';
import { crearChatHandler, hoyEnMadrid, leerConfig, leerEsfuerzoRedactor, leerImplicacion, leerVerificador } from '../../src/server/deps';

const env: NodeJS.ProcessEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://chat:chat@127.0.0.1:5433/chat',
  LLM_PROVIDER: 'anthropic',
  LLM_MODEL: 'claude-haiku-5-5',
  ANTHROPIC_API_KEY: 'sk-ant-prueba',
  ANTHROPIC_BUDGET_EUR: '5',
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '0.10',
  ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '0.50',
  ANTHROPIC_ADVISOR_MAX_USES: '0',
  ABSTENTION_FAILED_RATIO: '0.3',
};

describe('leerConfig', () => {
  it('lee la base de datos y el umbral de abstención', () => {
    expect(leerConfig(env)).toEqual({ databaseUrl: 'postgres://chat:chat@127.0.0.1:5433/chat', failedRatioThreshold: 0.3, poolMax: 20 });
  });
  it('sin umbral usa 0.3', () => {
    expect(leerConfig({ ...env, ABSTENTION_FAILED_RATIO: undefined }).failedRatioThreshold).toBe(0.3);
  });
  it('sin DATABASE_URL o con un umbral fuera de 0-1 da un error claro', () => {
    expect(() => leerConfig({ ...env, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
    expect(() => leerConfig({ ...env, ABSTENTION_FAILED_RATIO: '1.5' })).toThrow(/ABSTENTION_FAILED_RATIO/);
    expect(() => leerConfig({ ...env, ABSTENTION_FAILED_RATIO: 'x' })).toThrow(/ABSTENTION_FAILED_RATIO/);
  });
});

describe('hoyEnMadrid', () => {
  it('cambia de fecha a medianoche de Madrid en invierno y verano', () => {
    expect(hoyEnMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(hoyEnMadrid(new Date('2026-06-30T21:59:59.999Z'))).toBe('2026-06-30');
    expect(hoyEnMadrid(new Date('2026-06-30T22:00:00Z'))).toBe('2026-07-01');
  });
});

it.each(['0', '-1', '1.2', 'abc', ''])('rechaza PG_POOL_MAX %j', valor => {
  expect(() => leerConfig({ ...env, PG_POOL_MAX: valor })).toThrow(/PG_POOL_MAX/);
});

describe('leerVerificador', () => {
  it.each([['on', true], ['off', false], [undefined, true]])('interpreta %s como %s', (valor, esperado) => {
    expect(leerVerificador({ ...env, VERIFICADOR: valor })).toBe(esperado);
  });

  it.each(['true', '', 'ON'])('rechaza el valor %j', valor => {
    expect(() => leerVerificador({ ...env, VERIFICADOR: valor })).toThrow(/Configuración inválida: VERIFICADOR/);
  });
});

describe('crearChatHandler', () => {
  const grande: Parameters<LlmProvider['complete']>[0] = {
    system: WRITER_SYSTEM, messages: [{ role: 'user', content: 'x'.repeat(200 * 1024) }], maxTokens: 4000,
  };

  it('sin contador bloquea la redacción grande antes de generar', { timeout: 35_000 }, async () => {
    const complete = vi.fn(async () => 'generado');
    using proveedor = vi.spyOn(anthropic, 'createAnthropicProvider').mockReturnValue({ complete });
    using crearRepo = vi.spyOn(local, 'createLocalBoeConnector');
    using crearOrquestador = vi.spyOn(pipeline, 'createRunQuestion');
    crearChatHandler(env, { fetch: vi.fn() });
    const pool = crearRepo.mock.calls[0]![0];
    try {
      expect(proveedor).toHaveBeenCalledOnce();
      await expect(crearOrquestador.mock.calls[0]![0].llmRedactor!.complete(grande)).rejects.toMatchObject({
        causa: { sitio: 'contador_tokens', clase: 'no_disponible' },
      });
      expect(complete).not.toHaveBeenCalled();
    } finally {
      await pool.end();
    }
  });

  it.each([undefined, 'claude-haiku-5-5'])('comparte una protección con redactor %s', { timeout: 35_000 }, async modelo => {
    const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('redacción');
    using proveedor = vi.spyOn(anthropic, 'createAnthropicProvider').mockReturnValue({ complete });
    using crearRepo = vi.spyOn(local, 'createLocalBoeConnector');
    using crearOrquestador = vi.spyOn(pipeline, 'createRunQuestion');
    const contarEntrada = vi.fn().mockResolvedValueOnce(95_000).mockRejectedValueOnce(new Error('privado'));
    crearChatHandler({ ...env, LLM_REDACTOR_MODEL: modelo }, { fetch: vi.fn(), contarEntrada });
    const pool = crearRepo.mock.calls[0]![0];
    try {
      const { llm, llmRedactor } = crearOrquestador.mock.calls[0]![0];
      expect(proveedor).toHaveBeenCalledOnce();
      expect(llmRedactor).toBe(llm);
      await expect(llmRedactor!.complete(grande)).resolves.toBe('redacción');
      expect(contarEntrada).toHaveBeenCalledExactlyOnceWith(env.LLM_MODEL, grande);
      await expect(llm.complete(grande)).rejects.toMatchObject({
        causa: { sitio: 'contador_tokens', clase: 'fallo_contador' },
      });
      expect(contarEntrada.mock.calls).toStrictEqual([[env.LLM_MODEL, grande], [env.LLM_MODEL, grande]]);
      expect(complete).toHaveBeenCalledExactlyOnceWith(grande);
    } finally {
      await pool.end();
    }
  });

  it('cuenta con el modelo y el esfuerzo de cada proveedor', { timeout: 35_000 }, async () => {
    const general = vi.fn<LlmProvider['complete']>().mockResolvedValue('verificación');
    const redactor = vi.fn<LlmProvider['complete']>().mockResolvedValue('redacción');
    using proveedor = vi.spyOn(anthropic, 'createAnthropicProvider')
      .mockReturnValueOnce({ complete: general }).mockReturnValueOnce({ complete: redactor });
    using crearRepo = vi.spyOn(local, 'createLocalBoeConnector');
    using crearOrquestador = vi.spyOn(pipeline, 'createRunQuestion');
    const contarEntrada = vi.fn().mockResolvedValue(1);
    const modelo = 'claude-sonnet-5-5';
    crearChatHandler({
      ...env, LLM_REDACTOR_MODEL: modelo, ESFUERZO_REDACTOR: 'high',
      ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2', ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
    }, { fetch: vi.fn(), contarEntrada });
    const pool = crearRepo.mock.calls[0]![0];
    try {
      const { llm, llmRedactor, esfuerzoRedactor, maxEvidence } = crearOrquestador.mock.calls[0]![0];
      expect(proveedor.mock.calls.map(([, , config]) => config.model)).toEqual([env.LLM_MODEL, modelo]);
      expect(llmRedactor).not.toBe(llm);
      expect(esfuerzoRedactor).toBe('high');
      expect(maxEvidence).toBe(8);
      const verificar: Parameters<LlmProvider['complete']>[0] = {
        ...grande, system: VERIFIER_SYSTEM, maxTokens: 1000, effort: 'low',
      };
      const redactar = { ...grande, effort: esfuerzoRedactor };
      await expect(llm.complete(verificar)).resolves.toBe('verificación');
      await expect(llmRedactor!.complete(redactar)).resolves.toBe('redacción');
      expect(contarEntrada.mock.calls).toStrictEqual([[env.LLM_MODEL, verificar], [modelo, redactar]]);
      expect(general).toHaveBeenCalledExactlyOnceWith(verificar);
      expect(redactor).toHaveBeenCalledExactlyOnceWith(redactar);
    } finally {
      await pool.end();
    }
  });

  it.each([1, 50])('monta el chat con el conector local y un máximo de %i conexiones', async max => {
    using crearRepo = vi.spyOn(local, 'createLocalBoeConnector');
    using crearOrquestador = vi.spyOn(pipeline, 'createRunQuestion');
    const fetchBoe = vi.fn(() => Promise.reject(new Error('sin red')));
    const handler = crearChatHandler({ ...env, PG_POOL_MAX: String(max) }, { fetch: fetchBoe });
    const pool = crearRepo.mock.calls[0]![0];
    try {
      expect(handler).toBeTypeOf('function');
      expect(pool.options.max).toBe(max);
      expect(pool.options.connectionString).toBe(env.DATABASE_URL);
      expect(crearOrquestador.mock.calls[0]![0].connectors.map(conector => conector.source)).toEqual(['boe']);
      expect(fetchBoe).not.toHaveBeenCalled();
    } finally {
      await pool.end();
    }
  });
  it('con una configuración del proveedor inválida falla al montar, no al responder', () => {
    expect(() => crearChatHandler({ ...env, LLM_MODEL: 'claude-opus-5-5' }, { fetch })).toThrow();
  });
  it('rechaza un valor inválido del verificador al montar', () => {
    expect(() => crearChatHandler({ ...env, VERIFICADOR: 'sí' }, { fetch })).toThrow(/VERIFICADOR/);
  });
  it('rechaza un valor inválido de implicación al montar', () => {
    expect(() => crearChatHandler({ ...env, IMPLICACION: 'sí' }, { fetch })).toThrow(/IMPLICACION/);
  });
});

describe('leerImplicacion', () => {
  it.each([['on', true], ['off', false], [undefined, false]])('interpreta %s como %s', (valor, esperado) => {
    expect(leerImplicacion({ ...env, IMPLICACION: valor })).toBe(esperado);
  });
  it.each(['true', '', 'ON'])('rechaza el valor %j', valor => {
    expect(() => leerImplicacion({ ...env, IMPLICACION: valor })).toThrow(/Configuración inválida: IMPLICACION/);
  });
});

describe('leerEsfuerzoRedactor', () => {
  it('medium por defecto; acepta medium y high; rechaza el resto', () => {
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test' })).toBe('medium');
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'high' })).toBe('high');
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'medium' })).toBe('medium');
    expect(() => leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'max' })).toThrow(/ESFUERZO_REDACTOR/);
  });
});

it('valida los precios del redactor Sonnet al montar el chat', () => {
  const configuracion = { ...env, LLM_REDACTOR_MODEL: 'claude-sonnet-5-5' };
  expect(() => crearChatHandler(configuracion, { fetch })).toThrow(/ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK/);
  expect(crearChatHandler({
    ...configuracion, ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2', ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
  }, { fetch })).toBeTypeOf('function');
});

it.each([
  ['x', 'ABSTENTION_FAILED_RATIO debe ser un número'],
  ['-0.1', 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1'],
  ['1.1', 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1'],
])('identifica ambos errores de configuración para un umbral %s', (umbral, error) => {
  expect(() => leerConfig({ ...env, DATABASE_URL: 'inválida', ABSTENTION_FAILED_RATIO: umbral })).toThrow(
    new Error('Configuración inválida: DATABASE_URL: DATABASE_URL debe ser una URL de Postgres; ' +
      `ABSTENTION_FAILED_RATIO: ${error}`),
  );
});
