// NUEVO-PORQUE: fija el contrato de Anthropic, su configuración y el gasto sin usar la API.
import { randomUUID } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import pg from 'pg';
import { assert, expect, test, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import type { AnthropicClient } from '../../src/llm/anthropic';
import { createMemorySpendStore, createPgSpendStore, type SpendReservation } from '../../src/llm/budget';
import { createFakeProvider } from '../../src/llm/fake';
import { limitarEntradaChat } from '../../src/server/limite-entrada';
import {
  ANTHROPIC_MODELOS_PERMITIDOS,
  BudgetExceededError,
  crearContadorEntrada,
  createProvider,
  LlmRefusalError,
  LlmUnavailableError,
  type LlmProvider,
} from '../../src/llm/provider';

const env = {
  NODE_ENV: 'test',
  LLM_PROVIDER: 'anthropic',
  LLM_MODEL: 'claude-haiku-5-5',
  ANTHROPIC_BUDGET_EUR: '5',
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '0.9',
  ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '4.5',
} satisfies NodeJS.ProcessEnv;
const advisor = {
  ANTHROPIC_ADVISOR_MODEL: 'claude-sonnet-5-5',
  ANTHROPIC_ADVISOR_MAX_USES: '2',
  ANTHROPIC_ADVISOR_PRICE_IN_EUR_PER_MTOK: '2',
  ANTHROPIC_ADVISOR_PRICE_OUT_EUR_PER_MTOK: '10',
};
const longPricing = {
  ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS: '100000',
  ANTHROPIC_PRICE_LONG_IN_EUR_PER_MTOK: '0.50',
  ANTHROPIC_PRICE_LONG_OUT_EUR_PER_MTOK: '2.50',
};
const haikuPrices = {
  ...longPricing,
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '0.10',
  ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '0.50',
};
const args: Parameters<LlmProvider['complete']>[0] = {
  system: 'Instrucciones',
  messages: [{ role: 'user', content: 'Consulta' }],
  maxTokens: 500,
};
const textBlock = (text: string): Anthropic.TextBlock => ({ type: 'text', text, citations: null });
const response = {
  content: [{ type: 'thinking', thinking: 'interno', signature: 'firma' }, textBlock('uno'), textBlock('dos')],
  stop_reason: 'end_turn',
  stop_details: null,
  usage: {
    input_tokens: 1000,
    output_tokens: 500,
    cache_creation_input_tokens: null,
  },
} satisfies Pick<Anthropic.Message, 'content' | 'stop_reason' | 'stop_details'> & { usage: Partial<Anthropic.Usage> };

function fixture(changes: Partial<NodeJS.ProcessEnv> = {}) {
  const create = vi.fn<AnthropicClient['messages']['create']>().mockResolvedValue(response);
  const createBeta = vi.fn<AnthropicClient['beta']['messages']['create']>().mockResolvedValue(response);
  const client = { messages: { create }, beta: { messages: { create: createBeta } } };
  const spend = createMemorySpendStore();
  const settle = vi.fn<SpendReservation['settle']>();
  const release = vi.fn<SpendReservation['release']>();
  const reserveFromMemory = spend.reserve;
  const reserve = vi.spyOn(spend, 'reserve').mockImplementation(async (eur, budget) => {
    const reservation = await reserveFromMemory(eur, budget);
    if (!reservation) return null;
    return {
      async settle(charges) {
        await settle(charges);
        await reservation.settle(charges);
      },
      async release() {
        await release();
        await reservation.release();
      },
    };
  });
  return { create, createBeta, spend, reserve, settle, release,
    start: () => createProvider({ ...env, ...changes }, { spend, client }),
    redactor: (general: LlmProvider) => createProvider({ ...env, ...changes }, { spend, client, general }, 'redactor') };

}

test('solo Haiku ejecuta el chat y la lista cerrada incluye Sonnet para el advisor', () => {
  expect(ANTHROPIC_MODELOS_PERMITIDOS).toEqual(['claude-haiku-5-5', 'claude-sonnet-5-5']);
  expect(fixture().start().complete).toBeTypeOf('function');
});

test.each([
  ['LLM_PROVIDER', 'otro'], ['LLM_MODEL', 'claude-opus-5-5'], ['LLM_MODEL', 'claude-sonnet-5-5'],
  ['ANTHROPIC_ADVISOR_MODEL', 'claude-opus-5-5'], ['ANTHROPIC_ADVISOR_MODEL', ''],
  ['ANTHROPIC_PRICE_IN_EUR_PER_MTOK', undefined], ['ANTHROPIC_PRICE_OUT_EUR_PER_MTOK', ''],
  ['ANTHROPIC_BUDGET_EUR', 'NaN'], ['ANTHROPIC_BUDGET_EUR', 'Infinity'],
  ['ANTHROPIC_BUDGET_EUR', '0'], ['ANTHROPIC_BUDGET_EUR', '-1'],
  ['ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK', 'hola'], ['ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK', '0'],
  ['ANTHROPIC_ADVISOR_MAX_USES', '1.5'], ['ANTHROPIC_ADVISOR_MAX_USES', '-1'],
  ['ANTHROPIC_ADVISOR_MAX_USES', '9007199254740992'], ['ANTHROPIC_ADVISOR_MAX_USES', '   '],
])('rechaza %s = %s antes de llamar al cliente', (key, value) => {
  const f = fixture({ [key]: value });
  expect(f.start).toThrow(key);
  expect(f.create).not.toHaveBeenCalled();
  expect(f.createBeta).not.toHaveBeenCalled();
});

test('exige los precios del advisor cuando se habilita', () => {
  expect(fixture({ ...advisor, ANTHROPIC_ADVISOR_PRICE_OUT_EUR_PER_MTOK: undefined }).start)
    .toThrow('ANTHROPIC_ADVISOR_PRICE_OUT_EUR_PER_MTOK');
});

test.each(Object.entries(longPricing))('rechaza configurar solo %s', (key, value) => {
  expect(fixture({ [key]: value }).start).toThrow('ANTHROPIC_PRICE_LONG_');
});

test.each(Object.keys(longPricing))('exige %s cuando se configura el resto del tramo', key => {
  expect(fixture({ ...longPricing, [key]: undefined }).start).toThrow(key);
});

test.each([
  ['ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS', '1.5'],
  ['ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS', '0'],
  ['ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS', '9007199254740992'],
  ['ANTHROPIC_PRICE_LONG_IN_EUR_PER_MTOK', ''],
  ['ANTHROPIC_PRICE_LONG_OUT_EUR_PER_MTOK', 'Infinity'],
])('valida %s = %s', (key, value) => {
  expect(fixture({ ...longPricing, [key]: value }).start).toThrow(key);
});

test.each([
  [99_000, 0, 0, 0.01015],
  [100_000, 0, 0, 0.01025],
  [99_000, 1000, 0, 0.01016],
  [60_000, 50_000, 0, 0.03375],
  [60_000, 0, 50_000, 0.06250],
  [60_000, 30_000, 10_001, 0.039000625],
])('liquida el prompt con %i tokens nuevos, %i leídos y %i escritos', async (input, read, write, eur) => {
  const f = fixture(haikuPrices);
  f.create.mockResolvedValueOnce({ ...response, usage: {
    input_tokens: input, output_tokens: 500, cache_read_input_tokens: read, cache_creation_input_tokens: write,
  } });
  await expect(f.start().complete(args)).resolves.toBe('unodos');
  const [recorded] = f.settle.mock.calls[0]!;
  expect(recorded).toHaveLength(1);
  expect(recorded[0]).toMatchObject({ inTok: input, outTok: 500 });
  expect(recorded[0]?.eur).toBeCloseTo(eur, 9);
});

test('reserva el tramo largo con su tarifa de escritura en caché y de salida', async () => {
  const f = fixture(haikuPrices);
  await expect(f.start().complete({ ...args, system: 'á'.repeat(50_000) })).resolves.toBe('unodos');
  const [params] = f.create.mock.calls[0]!;
  const estimate = Buffer.byteLength(JSON.stringify(params)) + 512;
  expect(estimate).toBeGreaterThan(100_000);
  expect(f.reserve).toHaveBeenCalledExactlyOnceWith((estimate * 0.625 + 500 * 2.50) / 1_000_000, 5);
});

test('reserva el tramo corto si la entrada estimada queda bajo el umbral', async () => {
  const f = fixture(haikuPrices);
  await expect(f.start().complete(args)).resolves.toBe('unodos');
  const [params] = f.create.mock.calls[0]!;
  const estimate = Buffer.byteLength(JSON.stringify(params)) + 512;
  expect(f.reserve).toHaveBeenCalledExactlyOnceWith((estimate * 0.125 + 500 * 0.50) / 1_000_000, 5);
});

test('protege el presupuesto si la escritura de caché del tramo corto cuesta más', async () => {
  const f = fixture({
    ...haikuPrices, ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: '10', ANTHROPIC_BUDGET_EUR: '0.1',
  });
  f.create.mockResolvedValueOnce({ ...response, usage: {
    input_tokens: 0, output_tokens: 500, cache_creation_input_tokens: 50_000,
  } });
  await expect(f.start().complete({ ...args, system: 'á'.repeat(50_000) })).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.reserve).toHaveBeenCalledExactlyOnceWith(1.00025, 0.1);
  expect(f.create).not.toHaveBeenCalled();
});

test('reserva el tramo largo para el ejecutor si el advisor puede ampliar el prompt', async () => {
  const f = fixture({ ...haikuPrices, ...advisor, ANTHROPIC_BUDGET_EUR: '5.6' });
  await expect(f.start().complete({ ...args, advisor: true })).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.createBeta).not.toHaveBeenCalled();
});

test.each([undefined, '   '])('el proveedor real requiere una clave configurada (%s)', apiKey => {
  expect(() => createProvider({ ...env, ANTHROPIC_API_KEY: apiKey }, { spend: createMemorySpendStore() }))
    .toThrow('ANTHROPIC_API_KEY es obligatoria');
});

test.each([
  { modelo: 'claude-haiku-5-5', effort: undefined, jsonSchema: undefined },
  { modelo: 'claude-sonnet-5-5', effort: 'high' as const, jsonSchema: { type: 'object', properties: {} } },
])('cuenta la petición de $modelo con el transporte del SDK', async ({ modelo, effort, jsonSchema }) => {
  const peticiones: Request[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    peticiones.push(new Request(url, init));
    return Response.json({ input_tokens: 123 });
  });
  try {
    const contar = crearContadorEntrada('clave-sintetica');
    expect(await contar(modelo, { ...args, effort, jsonSchema })).toBe(123);
    expect(peticiones).toHaveLength(1);
    const solicitud = peticiones[0]!;
    expect(solicitud.method).toBe('POST');
    expect(new URL(solicitud.url).pathname).toBe('/v1/messages/count_tokens');
    expect(solicitud.headers.get('authorization')).toBe('Bearer clave-sintetica');
    expect(await solicitud.json()).toStrictEqual({
      model: modelo,
      system: [{ type: 'text', text: args.system, cache_control: { type: 'ephemeral' } }],
      messages: args.messages,
      output_config: jsonSchema
        ? { effort: 'high', format: { type: 'json_schema', schema: jsonSchema } }
        : { effort: 'medium' },
    });
  } finally {
    vi.unstubAllGlobals();
  }
});

test('el contador propaga un 500 sin reintentar', async () => {
  const transporte = vi.fn(async () => Response.json({ error: 'fallo' }, { status: 500 }));
  vi.stubGlobal('fetch', transporte);
  try {
    await expect(crearContadorEntrada('clave-sintetica')(env.LLM_MODEL, args)).rejects.toMatchObject({ status: 500 });
    expect(transporte).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

test('la instancia del SDK desactiva los reintentos automáticos', async () => {
  const post = vi.spyOn(Anthropic.prototype, 'post').mockImplementation(function (this: Anthropic) {
    throw new Error(`Reintentos del SDK: ${this.maxRetries}`);
  });
  try {
    const provider = createProvider({ ...env, ANTHROPIC_API_KEY: 'valor-sintetico' }, { spend: createMemorySpendStore() });
    await expect(provider.complete(args)).rejects.toThrow(/^Reintentos del SDK: 0$/);
    expect(post).toHaveBeenCalledTimes(1);
  } finally {
    post.mockRestore();
  }
});

test.each([5, 6])('corta antes del cliente cuando el gasto es %s', async amount => {
  const f = fixture(advisor);
  await f.spend.add({ provider: 'fixture', model: 'fixture', inTok: 0, outTok: 0, eur: amount });
  await expect(f.start().complete({ ...args, advisor: true }))
    .rejects.toThrow(new BudgetExceededError('Presupuesto de evaluación agotado'));
  expect(f.create).not.toHaveBeenCalled();
  expect(f.createBeta).not.toHaveBeenCalled();
  expect(f.settle).not.toHaveBeenCalled();
});

test('reserva el máximo de salida aunque la consulta sea corta', async () => {
  const f = fixture({ ANTHROPIC_BUDGET_EUR: '0.01' });
  await expect(f.start().complete({ ...args, maxTokens: 4000 })).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.create).not.toHaveBeenCalled();
});

test('la estimación incluye el esquema y el precio de entrada más caro, incluido el de caché', async () => {
  const f = fixture({ ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: '4', ANTHROPIC_BUDGET_EUR: '0.01' });
  const jsonSchema = { type: 'string', description: 'á'.repeat(2000) };
  await expect(f.start().complete({ ...args, jsonSchema })).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.create).not.toHaveBeenCalled();
});

test('envía el sistema cacheable y effort explícito, concatena texto y registra los tokens reales', async () => {
  const f = fixture();
  await expect(f.start().complete(args)).resolves.toBe('unodos');
  expect(f.create).toHaveBeenCalledExactlyOnceWith({
    model: 'claude-haiku-5-5',
    max_tokens: 500,
    system: [{ type: 'text', text: args.system, cache_control: { type: 'ephemeral' } }],
    messages: args.messages,
    output_config: { effort: 'medium' },
  }, { maxRetries: 0 });
  expect(f.createBeta).not.toHaveBeenCalled();
  expect(f.settle).toHaveBeenCalledExactlyOnceWith([{
    provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 1000, outTok: 500, eur: 0.00315,
  }]);
});

test('transmite el esquema sin modificarlo junto con el effort pedido', async () => {
  const f = fixture();
  const schema = { type: 'object', additionalProperties: false };
  await f.start().complete({ ...args, effort: 'high', jsonSchema: schema });
  const format = f.create.mock.calls[0]?.[0].output_config?.format;
  expect(f.create.mock.calls[0]?.[0].output_config).toEqual({ effort: 'high', format: { type: 'json_schema', schema } });
  expect(format?.schema).toBe(schema);
});

test.each(['general_harms', null] as const)('registra el gasto antes de rechazar una negativa (%s)', async category => {
  const f = fixture();
  f.create.mockResolvedValue({ ...response, stop_reason: 'refusal', stop_details: category ? {
    type: 'refusal', category, explanation: null,
  } : null });
  const error = f.start().complete(args);
  await expect(error).rejects.toBeInstanceOf(LlmRefusalError);
  await expect(error).rejects.toThrow(category ? /general_harms/ : /^El modelo rechazó la petición$/);
  expect(f.settle).toHaveBeenCalledTimes(1);
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(await f.spend.totalEur()).toBe(0.00315);
});

test.each([
  [{}, (100 * 0.09 + 200 * 1.125) / 1_000_000],
  [{ ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK: '   ', ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: '' }, 0.000234],
  [{ ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK: '2', ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: '3' }, 0.0008],
])('suma la lectura y la escritura de caché con %j', async (changes, cacheEur) => {
  const f = fixture(changes);
  f.create.mockResolvedValue({ ...response, usage: {
    ...response.usage, cache_read_input_tokens: 100, cache_creation_input_tokens: 200,
  } });
  await f.start().complete(args);
  expect(await f.spend.totalEur()).toBeCloseTo(0.00315 + cacheEur, 12);
});

test.each([
  { changes: { ...advisor, ANTHROPIC_ADVISOR_MAX_USES: '0' }, requested: true },
  { changes: { ...advisor, ANTHROPIC_ADVISOR_MAX_USES: undefined }, requested: true },
  { changes: { ...advisor, ANTHROPIC_ADVISOR_MODEL: undefined }, requested: true },
  { changes: advisor, requested: false },
])('omite la beta si falta una condición de activación %j', async ({ changes, requested }) => {
  const f = fixture(changes);
  await expect(f.start().complete({ ...args, advisor: requested })).resolves.toBe('unodos');
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(f.createBeta).not.toHaveBeenCalled();
});

test('envía la herramienta advisor y registra sus iteraciones a sus propios precios', async () => {
  const f = fixture({ ...advisor, ANTHROPIC_BUDGET_EUR: '10' });
  f.createBeta.mockResolvedValue({
    ...response,
    content: [...response.content, {
      type: 'advisor_tool_result', tool_use_id: 'error',
      content: { type: 'advisor_tool_result_error', error_code: 'overloaded' },
    }],
    usage: { ...response.usage, output_tokens: 1100, iterations: [{
      type: 'advisor_message', model: 'claude-sonnet-5-5', input_tokens: 400, output_tokens: 200,
      cache_creation_input_tokens: 20, cache_read_input_tokens: 10, cache_creation: null,
    }] },
  });
  await expect(f.start().complete({ ...args, advisor: true })).resolves.toBe('unodos');
  expect(f.create).not.toHaveBeenCalled();
  expect(f.createBeta).toHaveBeenCalledExactlyOnceWith({
    model: 'claude-haiku-5-5',
    max_tokens: 500,
    system: [{ type: 'text', text: args.system, cache_control: { type: 'ephemeral' } }],
    messages: args.messages,
    output_config: { effort: 'medium' },
    betas: ['advisor-tool-2026-03-01'],
    tools: [{ type: 'advisor_20260301', name: 'advisor', model: 'claude-sonnet-5-5', max_uses: 2, max_tokens: 500 }],
  }, { maxRetries: 0 });
  expect(f.settle).toHaveBeenCalledExactlyOnceWith([
    { provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 1000, outTok: 1100, eur: 0.00585 },
    { provider: 'anthropic', model: 'claude-sonnet-5-5', inTok: 400, outTok: 200, eur: 0.002852 },
  ]);
});

test('reserva la salida de cada iteración del ejecutor cuando hay advisor', async () => {
  const f = fixture({ ...advisor, ANTHROPIC_BUDGET_EUR: '7.265' });
  await expect(f.start().complete({ ...args, advisor: true })).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.createBeta).not.toHaveBeenCalled();
});

test('acepta una respuesta beta sin iteraciones del advisor', async () => {
  const f = fixture({ ...advisor, ANTHROPIC_BUDGET_EUR: '10' });
  await expect(f.start().complete({ ...args, advisor: true })).resolves.toBe('unodos');
  expect(f.settle).toHaveBeenCalledTimes(1);
});

function httpError(status: number, headers = new Headers()) {
  return Anthropic.APIError.generate(status, undefined, 'detalle privado', headers);
}

test('reintenta una conexión fallida y liquida solo la respuesta, con reservas distintas', async () => {
  const f = fixture();
  f.create.mockRejectedValueOnce(new Anthropic.APIConnectionError({}));
  await expect(f.start().complete(args)).resolves.toBe('unodos');
  expect(f.reserve).toHaveBeenCalledTimes(2);
  expect(f.release).not.toHaveBeenCalled();
  expect(f.settle).toHaveBeenCalledTimes(1);
  expect(await f.spend.totalEur()).toBe(0.00315);
  expect(f.reserve.mock.calls[0]).toEqual(f.reserve.mock.calls[1]);
  await expect(f.spend.reserve(4.99685, 5)).resolves.toBeNull();
  expect(f.reserve.mock.invocationCallOrder[1]).toBeLessThan(f.create.mock.invocationCallOrder[1]!);
});

test.each([
  {
    error: new Anthropic.APIConnectionError({ message: 'detalle privado', cause: new Error('credencial-prueba') }),
    clase: 'APIConnectionError', estadoHttp: null,
  },
  {
    error: new Anthropic.APIConnectionTimeoutError({ message: 'detalle privado' }),
    clase: 'APIConnectionTimeoutError', estadoHttp: null,
  },
  ...[429, 500, 502, 503, 529].map(estadoHttp => {
    const error = httpError(estadoHttp);
    return { error, clase: error.name, estadoHttp };
  }),
])('agota tres intentos ante $clase ($estadoHttp) con causa segura', async ({ error, clase, estadoHttp }) => {
  const f = fixture();
  Object.defineProperty(error, 'request', {
    value: { body: args, headers: { authorization: 'credencial-prueba' } }, enumerable: true, configurable: true,
  });
  f.create.mockRejectedValue(error);
  const causa = { sitio: 'conexion', clase, estadoHttp };
  const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  try {
    const result = f.start().complete(args);
    await expect(result).rejects.toBeInstanceOf(LlmUnavailableError);
    await expect(result).rejects.toMatchObject({ message: 'El modelo no responde', causa });
    const exposed = await result.catch((failure: unknown) => failure);
    expect(exposed).not.toHaveProperty('cause');
    expect(exposed).not.toHaveProperty('request');
    expect(JSON.stringify(exposed)).not.toMatch(/detalle privado|credencial-prueba|Consulta|Instrucciones/);
    expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
      evento: 'modelo_no_disponible', ...causa, estadoHttp: estadoHttp ?? '[omitido]',
    }) + '\n');
    expect(f.create).toHaveBeenCalledTimes(3);
    expect(f.reserve).toHaveBeenCalledTimes(3);
    expect(f.release).toHaveBeenCalledTimes(estadoHttp === null ? 0 : 3);
    expect(f.settle).not.toHaveBeenCalled();
    expect(await f.spend.totalEur()).toBe(0);
    const held = estadoHttp === null
      ? f.reserve.mock.calls.reduce((sum, [eur]) => sum + Math.ceil(eur * 1_000_000), 0)
      : 0;
    const available = 5_000_000 - held;
    await expect(f.spend.reserve((available + 1) / 1_000_000, 5)).resolves.toBeNull();
    const rest = await f.spend.reserve(available / 1_000_000, 5);
    assert(rest);
    await rest.release();
  } finally {
    log.mockRestore();
  }
});

test.each([400, 401, 403, 408, 501])('el HTTP %s termina sin reintento ni datos brutos', async status => {
  const f = fixture();
  const error = httpError(status);
  f.create.mockRejectedValue(error);
  await expect(f.start().complete(args)).rejects.toMatchObject({
    message: 'El modelo no responde',
    causa: { sitio: 'conexion', clase: error.name, estadoHttp: status },
  });
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(f.reserve).toHaveBeenCalledTimes(1);
  expect(f.release).toHaveBeenCalledTimes(1);
});

test('la reserva pendiente impide el reintento si solo cabe una llamada', async () => {
  const f = fixture({ ANTHROPIC_BUDGET_EUR: '0.004' });
  f.create.mockRejectedValueOnce(new Anthropic.APIConnectionError({}));
  await expect(f.start().complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.reserve).toHaveBeenCalledTimes(2);
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(f.release).not.toHaveBeenCalled();
  expect(f.settle).not.toHaveBeenCalled();
  expect(await f.spend.totalEur()).toBe(0);
});

test('beta retiene el timeout del SDK y liquida solo el reintento', async () => {
  const f = fixture({ ...advisor, ANTHROPIC_BUDGET_EUR: '20' });
  f.createBeta.mockRejectedValueOnce(new Anthropic.APIConnectionTimeoutError());
  await expect(f.start().complete({ ...args, advisor: true })).resolves.toBe('unodos');
  expect(f.createBeta).toHaveBeenCalledTimes(2);
  expect(f.reserve).toHaveBeenCalledTimes(2);
  expect(f.release).not.toHaveBeenCalled();
  expect(f.settle).toHaveBeenCalledTimes(1);
  expect(await f.spend.totalEur()).toBe(0.00315);
});

test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1').each([
  { tope: 8000, reintenta: true, acreditado: 90 },
  { tope: 4000, reintenta: false, acreditado: 0 },
])('conexión con reserva en Postgres y tope de $tope microeuros', async ({ tope, reintenta, acreditado }) => {
  const connectionString = process.env.DATABASE_URL;
  const schema = 'conexion_' + randomUUID().replaceAll('-', '');
  const admin = new pg.Pool({ connectionString });
  const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
  const spend = createPgSpendStore(pool);
  const budget = tope / 1_000_000;
  async function reservas() {
    return (await pool.query<{ id: string; micros: string; at: string }>(`
      SELECT id::text, micros::text, to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at
      FROM llm_spend_reservations`)).rows;
  }
  async function libro() {
    return (await pool.query(`
      SELECT provider, model, input_tokens, output_tokens, (eur * 1000000)::int AS micros
      FROM llm_spend ORDER BY micros DESC`)).rows;
  }
  async function comprobarSaldo(micros: number) {
    await expect(spend.reserve((micros + 1) / 1_000_000, budget)).resolves.toBeNull();
    const resto = await spend.reserve(micros / 1_000_000, budget);
    assert(resto);
    await resto.release();
  }
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    await migrate(pool, 'db/migrations');
    const intentos: Awaited<ReturnType<typeof reservas>>[] = [];
    const create = vi.fn<AnthropicClient['messages']['create']>(async () => {
      intentos.push(await reservas());
      if (intentos.length === 1) throw new Anthropic.APIConnectionError({});
      return response;
    });
    const client = { messages: { create }, beta: { messages: { create: vi.fn() } } };
    const provider = createProvider({ ...env, ANTHROPIC_BUDGET_EUR: String(budget) }, { spend, client });
    const result = provider.complete(args);
    if (reintenta) await expect(result).resolves.toBe('unodos');
    else await expect(result).rejects.toBeInstanceOf(BudgetExceededError);
    expect(create).toHaveBeenCalledTimes(reintenta ? 2 : 1);
    expect(intentos[0]).toHaveLength(1);
    const primera = intentos[0]![0];
    assert(primera);
    expect(primera.at).toMatch(/\.\d{6}Z$/);
    const entrada = Buffer.byteLength(JSON.stringify(create.mock.calls[0]![0])) + 512;
    const retenido = Math.ceil(entrada * 1.125 + args.maxTokens * 4.5);
    expect(primera.micros).toBe(String(retenido));
    if (reintenta) {
      expect(intentos[1]).toHaveLength(2);
      expect(intentos[1]).toContainEqual(primera);
      const segunda = intentos[1]!.find(r => r.id !== primera.id);
      assert(segunda);
      expect(segunda.micros).toBe(primera.micros);
    }
    const modelo = { provider: 'anthropic', model: env.LLM_MODEL };
    const cargos = reintenta ? [{ ...modelo, input_tokens: 1000, output_tokens: 500, micros: 3150 }] : [];
    const saldo = tope - (reintenta ? 3150 : 0);
    expect(await reservas()).toEqual([primera]);
    expect(await libro()).toEqual(cargos);
    await comprobarSaldo(saldo - retenido);

    const confirmacion = {
      completed: true,
      confirmedCharges: acreditado ? [{ ...modelo, inTok: 100, outTok: 0, eur: acreditado / 1_000_000 }] : [],
    } as const;
    await spend.reconcile(primera, confirmacion);
    await expect(spend.reconcile(primera, confirmacion)).rejects.toThrow('Reserva ausente');
    expect(await reservas()).toEqual([]);
    if (acreditado) cargos.push({ ...modelo, input_tokens: 100, output_tokens: 0, micros: acreditado });
    expect(await libro()).toEqual(cargos);
    await comprobarSaldo(saldo - acreditado);
  } finally {
    try {
      await pool.end();
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await admin.end();
    }
  }
});

test('un fallo al liberar retiene la reserva y bloquea el almacén', async () => {
  const f = fixture();
  f.create.mockRejectedValueOnce(httpError(500));
  f.release.mockRejectedValueOnce(new Error('detalle privado'));
  await expect(f.start().complete(args)).rejects.toMatchObject({
    causa: { sitio: 'gasto', clase: 'Error', estadoHttp: null },
  });
  await expect(f.start().complete(args)).rejects.toMatchObject({
    causa: { sitio: 'gasto', clase: 'RegistroGastoBloqueado', estadoHttp: null },
  });
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(f.reserve).toHaveBeenCalledTimes(1);
  expect(f.settle).not.toHaveBeenCalled();
  await expect(f.spend.reserve(5, 5)).resolves.toBeNull();
});

test('un Retry-After superior al temporizador de Node evita el reintento prematuro', async () => {
  const f = fixture();
  f.create.mockRejectedValueOnce(httpError(429, new Headers({ 'Retry-After': '2147484' })));
  await expect(f.start().complete(args)).rejects.toMatchObject({
    causa: { sitio: 'conexion', clase: 'RateLimitError', estadoHttp: 429 },
  });
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(f.release).toHaveBeenCalledTimes(1);
});

test.each([
  ['2', 2000, 0, 500],
  ['Fri, 11 Dec 2026 12:00:03 GMT', 3000, 0, 500],
  ['inválido', 250, 0, 500],
  ['0', 313, 0.5, 625],
])('respeta Retry-After %s y la segunda espera creciente', async (header, primeraEspera, jitter, segundaEspera) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-11T12:00:00Z'));
  const random = vi.spyOn(Math, 'random').mockReturnValue(jitter);
  try {
    const f = fixture();
    f.create.mockRejectedValueOnce(httpError(429, new Headers({ 'Retry-After': header })));
    f.create.mockRejectedValueOnce(httpError(503));
    const result = Promise.allSettled([f.start().complete(args)]);
    await vi.advanceTimersByTimeAsync(primeraEspera - 1);
    expect(f.create).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(f.create).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(segundaEspera - 1);
    expect(f.create).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toEqual([{ status: 'fulfilled', value: 'unodos' }]);
    expect(f.create).toHaveBeenCalledTimes(3);
  } finally {
    random.mockRestore();
    vi.useRealTimers();
  }
});

test('revisa el gasto de cada llamada concurrente después de contabilizar la anterior', async () => {
  const f = fixture({ ANTHROPIC_BUDGET_EUR: '0.00315' });
  await Promise.all([
    expect(f.start().complete(args)).resolves.toBe('unodos'),
    expect(f.start().complete(args)).rejects.toBeInstanceOf(BudgetExceededError),
  ]);
  expect(f.create).toHaveBeenCalledTimes(1);
});

test('el proveedor falso ejecuta el guion con el sistema y los mensajes', async () => {
  const script = vi.fn(() => 'respuesta');
  await expect(createFakeProvider(script).complete(args)).resolves.toBe('respuesta');
  expect(script).toHaveBeenCalledExactlyOnceWith({ system: args.system, messages: args.messages });
});

test.each([-1, 0.5, NaN, Infinity])('rechaza un máximo de salida inválido (%s) antes de reservar', async maxTokens => {
  const f = fixture();
  await expect(f.start().complete({ ...args, maxTokens })).rejects.toMatchObject({
    message: 'El límite de tokens de salida no es válido',
    causa: { sitio: 'limite_salida', clase: 'RangeError', estadoHttp: null },
  });
  expect(f.reserve).not.toHaveBeenCalled();
  expect(f.create).not.toHaveBeenCalled();
});

test('impide la llamada si falla el acceso a la reserva', async () => {
  const f = fixture();
  f.reserve.mockRejectedValueOnce(new Error('Base de datos no disponible'));
  await expect(f.start().complete(args)).rejects.toMatchObject({ causa: { sitio: 'gasto', clase: 'Error', estadoHttp: null } });
  expect(f.create).not.toHaveBeenCalled();
});

test('impide nuevas llamadas desde el mismo almacén después de un fallo de registro', async () => {
  const f = fixture();
  const error = new Error('Base de datos no disponible');
  f.settle.mockRejectedValueOnce(error);
  await expect(f.start().complete(args)).rejects.toMatchObject({
    message: 'No se pudo registrar el gasto del modelo', causa: { sitio: 'gasto', clase: 'Error', estadoHttp: null },
  });
  await expect(f.start().complete(args)).rejects.toMatchObject({
    causa: { sitio: 'gasto', clase: 'RegistroGastoBloqueado', estadoHttp: null },
  });
  expect(f.create).toHaveBeenCalledTimes(1);
});

test('el proveedor permite continuar después de un rechazo contabilizado', async () => {
  const f = fixture();
  f.create.mockResolvedValueOnce({ ...response, stop_reason: 'refusal' });
  const provider = f.start();
  await expect(provider.complete(args)).rejects.toBeInstanceOf(LlmRefusalError);
  await expect(provider.complete(args)).resolves.toBe('unodos');
  expect(await f.spend.totalEur()).toBe(0.0063);
});

const sonnet = {
  LLM_REDACTOR_MODEL: 'claude-sonnet-5-5',
  ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2',
  ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
};

test.each([undefined, env.LLM_MODEL])('reutiliza el proveedor general con modelo redactor %s', (modelo) => {
  const f = fixture({ LLM_REDACTOR_MODEL: modelo, ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: 'inválido' });
  const general = f.start();
  expect(f.redactor(general)).toBe(general);
});

test.each([
  ['LLM_REDACTOR_MODEL', 'otro'],
  ['ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK', undefined],
  ['ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK', undefined],
  ['ANTHROPIC_REDACTOR_PRICE_CACHE_READ_EUR_PER_MTOK', '-1'],
  ['ANTHROPIC_REDACTOR_PRICE_CACHE_WRITE_EUR_PER_MTOK', 'NaN'],
])('valida la configuración del redactor %s', (key, value) => {
  const f = fixture({ ...sonnet, [key]: value });
  expect(() => f.redactor(f.start())).toThrow(key);
});

test.each([
  [{}, 0.00755],
  [{
    ANTHROPIC_REDACTOR_PRICE_CACHE_READ_EUR_PER_MTOK: '0.2',
    ANTHROPIC_REDACTOR_PRICE_CACHE_WRITE_EUR_PER_MTOK: '3',
  }, 0.0077],
] as const)('liquida el precio de Sonnet con caché %j, sin tramo largo ni advisor', async (cache, eur) => {
  const f = fixture({ ...sonnet, ...advisor, ...longPricing, ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS: '1', ...cache });
  f.create.mockResolvedValueOnce({
    ...response, usage: { ...response.usage, cache_read_input_tokens: 500, cache_creation_input_tokens: 200 },
  });
  await f.redactor(f.start()).complete({ ...args, advisor: true });
  expect(f.create.mock.calls[0]?.[0].model).toBe(sonnet.LLM_REDACTOR_MODEL);
  expect(f.createBeta).not.toHaveBeenCalled();
  expect(f.settle).toHaveBeenCalledExactlyOnceWith([expect.objectContaining({ model: sonnet.LLM_REDACTOR_MODEL, eur })]);
});

test('Sonnet comparte el saldo consumido por Haiku', async () => {
  const config = { ...sonnet, ANTHROPIC_BUDGET_EUR: '0.008' };
  const sinGasto = fixture(config);
  await expect(sinGasto.redactor(sinGasto.start()).complete(args)).resolves.toBe('unodos');
  const f = fixture(config);
  const general = f.start();
  const redactor = f.redactor(general);
  await general.complete(args);
  await expect(redactor.complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.create).toHaveBeenCalledTimes(1);
});

test.each(['exceso', 'fallo', 'ausencia', 'inválido', 'circular', 'función'])(
  'el corte por %s no reserva ni consume y mantiene el gasto anterior', { timeout: 35_000 }, async caso => {
    const f = fixture();
    const general = f.start();
    await general.complete(args);
    const anterior = await f.spend.totalEur();
    expect(anterior).toBeGreaterThan(0);
    f.reserve.mockClear();
    f.create.mockClear();
    f.settle.mockClear();
    const p = { ...args, messages: [{ ...args.messages[0]!, content: 'a'.repeat(100_000) }] };
    if (caso === 'circular') p.jsonSchema = { circular: p };
    if (caso === 'función') p.jsonSchema = { valor: () => 'privado' };
    const contar = vi.fn(async () => {
      if (caso === 'fallo') throw new Error('privado');
      return caso === 'inválido' ? -1 : 95_001;
    });
    const chat = limitarEntradaChat(general, env.LLM_MODEL, caso === 'ausencia' ? undefined : contar);
    await expect(chat.complete(p)).rejects.toBeInstanceOf(LlmUnavailableError);
    expect(contar).toHaveBeenCalledTimes(['exceso', 'fallo', 'inválido'].includes(caso) ? 1 : 0);
    expect(f.reserve).not.toHaveBeenCalled();
    expect(f.create).not.toHaveBeenCalled();
    expect(f.createBeta).not.toHaveBeenCalled();
    expect(f.settle).not.toHaveBeenCalled();
    expect(f.release).not.toHaveBeenCalled();
    expect(await f.spend.totalEur()).toBe(anterior);
  },
);
