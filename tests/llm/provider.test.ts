// NUEVO-PORQUE: fija el contrato de Anthropic, su configuración y el gasto sin usar la API.
import Anthropic from '@anthropic-ai/sdk';
import { expect, test, vi } from 'vitest';
import type { AnthropicClient } from '../../src/llm/anthropic';
import { createMemorySpendStore } from '../../src/llm/budget';
import { createFakeProvider } from '../../src/llm/fake';
import {
  ANTHROPIC_MODELOS_PERMITIDOS,
  BudgetExceededError,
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
  const add = vi.spyOn(spend, 'add');
  const total = vi.spyOn(spend, 'totalEur');
  return { create, createBeta, spend, add, total, start: () => createProvider({ ...env, ...changes }, { spend, client }) };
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

test.each([undefined, '   '])('el proveedor real requiere una clave configurada (%s)', apiKey => {
  expect(() => createProvider({ ...env, ANTHROPIC_API_KEY: apiKey }, { spend: createMemorySpendStore() }))
    .toThrow('ANTHROPIC_API_KEY es obligatoria');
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
  f.total.mockResolvedValue(amount);
  await expect(f.start().complete({ ...args, advisor: true }))
    .rejects.toThrow(new BudgetExceededError('Presupuesto de evaluación agotado'));
  expect(f.create).not.toHaveBeenCalled();
  expect(f.createBeta).not.toHaveBeenCalled();
  expect(f.add).not.toHaveBeenCalled();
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
  });
  expect(f.createBeta).not.toHaveBeenCalled();
  expect(f.add).toHaveBeenCalledExactlyOnceWith({
    provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 1000, outTok: 500, eur: 0.00315,
  });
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
  expect(f.add).toHaveBeenCalledTimes(1);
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
  const f = fixture(advisor);
  f.createBeta.mockResolvedValue({
    ...response,
    content: [...response.content, {
      type: 'advisor_tool_result', tool_use_id: 'error',
      content: { type: 'advisor_tool_result_error', error_code: 'overloaded' },
    }],
    usage: { ...response.usage, iterations: [{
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
    tools: [{ type: 'advisor_20260301', name: 'advisor', model: 'claude-sonnet-5-5', max_uses: 2 }],
  });
  expect(f.add).toHaveBeenNthCalledWith(2, {
    provider: 'anthropic', model: 'claude-sonnet-5-5', inTok: 400, outTok: 200, eur: 0.002852,
  });
});

test('acepta una respuesta beta sin iteraciones del advisor', async () => {
  const f = fixture(advisor);
  await expect(f.start().complete({ ...args, advisor: true })).resolves.toBe('unodos');
  expect(f.add).toHaveBeenCalledTimes(1);
});

test.each([new Anthropic.APIConnectionError({ message: 'ECONNREFUSED' }), new Anthropic.APIConnectionTimeoutError()])(
  'traduce %s y no registra una respuesta inexistente', async error => {
    const f = fixture();
    f.create.mockRejectedValue(error);
    const result = f.start().complete(args);
    await expect(result).rejects.toBeInstanceOf(LlmUnavailableError);
    await expect(result).rejects.toThrow('El modelo no responde');
    expect(f.add).not.toHaveBeenCalled();
  },
);

test('propaga el error HTTP original incluso si su mensaje parece de conexión', async () => {
  const f = fixture();
  const error = new Anthropic.APIError(400, undefined, 'ECONNREFUSED', undefined);
  f.create.mockRejectedValue(error);
  await expect(f.start().complete(args)).rejects.toBe(error);
});

test('revisa el gasto de cada llamada concurrente después de contabilizar la anterior', async () => {
  const f = fixture({ ANTHROPIC_BUDGET_EUR: '0.00315' });
  const [first, second] = [f.start().complete(args), f.start().complete(args)];
  await expect(first).resolves.toBe('unodos');
  await expect(second).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.create).toHaveBeenCalledTimes(1);
});

test('el proveedor falso ejecuta el guion con el sistema y los mensajes', async () => {
  const script = vi.fn(() => 'respuesta');
  await expect(createFakeProvider(script).complete(args)).resolves.toBe('respuesta');
  expect(script).toHaveBeenCalledExactlyOnceWith({ system: args.system, messages: args.messages });
});

test.each([-1, NaN, Infinity])('cierra el acceso al cliente si el total es inválido (%s)', async amount => {
  const f = fixture();
  f.total.mockResolvedValue(amount);
  await expect(f.start().complete(args)).rejects.toThrow('El gasto del modelo no es válido');
  expect(f.create).not.toHaveBeenCalled();
});

test('impide nuevas llamadas desde el mismo almacén después de un fallo de registro', async () => {
  const f = fixture();
  const error = new Error('Base de datos no disponible');
  f.add.mockRejectedValueOnce(error);
  await expect(f.start().complete(args)).rejects.toBe(error);
  await expect(f.start().complete(args)).rejects.toThrow('No se pudo registrar el gasto del modelo');
  expect(f.create).toHaveBeenCalledTimes(1);
});

test('la cola permite continuar después de un rechazo contabilizado', async () => {
  const f = fixture();
  f.create.mockResolvedValueOnce({ ...response, stop_reason: 'refusal' });
  const provider = f.start();
  await expect(provider.complete(args)).rejects.toBeInstanceOf(LlmRefusalError);
  await expect(provider.complete(args)).resolves.toBe('unodos');
  expect(await f.spend.totalEur()).toBe(0.0063);
});
