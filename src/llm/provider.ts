// NUEVO-PORQUE: define el contrato del LLM y valida su configuración antes de activarlo.
import Anthropic from '@anthropic-ai/sdk';
import { createAnthropicProvider, type AnthropicClient } from './anthropic';
import type { SpendStore } from './budget';

export interface ChatMsg { role: 'user' | 'assistant'; content: string; }

export interface LlmProvider {
  complete(args: {
    system: string;
    messages: ChatMsg[];
    maxTokens: number;
    effort?: 'low' | 'medium' | 'high';
    jsonSchema?: Record<string, unknown>;
    advisor?: boolean;
  }): Promise<string>;
}

export interface LlmFailureCause {
  sitio: 'conexion' | 'gasto' | 'limite_salida' | 'cota_entrada' | 'contador_tokens';
  clase: string;
  estadoHttp: number | null;
  entradaEstimada?: number;
  limite?: number;
  tokensEntrada?: number;
}

export class LlmUnavailableError extends Error {
  constructor(message: string, readonly causa?: LlmFailureCause) {
    super(message);
  }
}
export class BudgetExceededError extends Error {}
export class LlmRefusalError extends Error {}

export const ANTHROPIC_MODELOS_PERMITIDOS = ['claude-haiku-5-5', 'claude-sonnet-5-5'] as const;

function configuracion(key: string, expected: string): Error {
  return new Error(`Configuración inválida: ${key} ${expected}`);
}

function positivo(env: NodeJS.ProcessEnv, key: string, fallback?: number): number {
  const raw = env[key];
  const value = raw === undefined || raw.trim() === '' ? (fallback ?? NaN) : Number(raw);
  if (!Number.isFinite(value) || value <= 0) throw configuracion(key, 'debe ser un número mayor que 0');
  return value;
}

function modeloAdvisor(value: string | undefined) {
  if (value === undefined) return undefined;
  const model = ANTHROPIC_MODELOS_PERMITIDOS.find(allowed => allowed === value);
  if (!model) throw configuracion('ANTHROPIC_ADVISOR_MODEL', 'debe estar en la lista de modelos permitidos');
  return model;
}

function configurarAdvisor(env: NodeJS.ProcessEnv) {
  const model = modeloAdvisor(env.ANTHROPIC_ADVISOR_MODEL);
  const raw = env.ANTHROPIC_ADVISOR_MAX_USES ?? '0';
  const maxUses = Number(raw);
  if (raw.trim() === '' || !Number.isSafeInteger(maxUses) || maxUses < 0) {
    throw configuracion('ANTHROPIC_ADVISOR_MAX_USES', 'debe ser un entero no negativo');
  }
  if (!model || maxUses === 0) return undefined;
  const input = positivo(env, 'ANTHROPIC_ADVISOR_PRICE_IN_EUR_PER_MTOK');
  const output = positivo(env, 'ANTHROPIC_ADVISOR_PRICE_OUT_EUR_PER_MTOK');
  return { model, maxUses, prices: { input, output, cacheRead: input * 0.1, cacheWrite: input * 1.25 } };
}

function configurarTarifaLarga(env: NodeJS.ProcessEnv) {
  const thresholdKey = 'ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS';
  const inputKey = 'ANTHROPIC_PRICE_LONG_IN_EUR_PER_MTOK';
  const outputKey = 'ANTHROPIC_PRICE_LONG_OUT_EUR_PER_MTOK';
  if ([thresholdKey, inputKey, outputKey].every(key => env[key] === undefined)) return undefined;
  const threshold = positivo(env, thresholdKey);
  if (!Number.isSafeInteger(threshold)) throw configuracion(thresholdKey, 'debe ser un entero positivo');
  const input = positivo(env, inputKey);
  const output = positivo(env, outputKey);
  return { threshold, prices: { input, output, cacheRead: input * 0.1, cacheWrite: input * 1.25 } };
}

function crearCliente(apiKey: string | undefined): Anthropic {
  if (!apiKey?.trim()) throw configuracion('ANTHROPIC_API_KEY', 'es obligatoria');
  return new Anthropic({ apiKey, maxRetries: 0 });
}

export function crearContadorEntrada(apiKey: string | undefined) {
  const client = crearCliente(apiKey);
  return async (modelo: string, { system, messages, effort, jsonSchema }: Parameters<LlmProvider['complete']>[0]) => {
    const { input_tokens } = await client.messages.countTokens({
      model: modelo,
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages,
      output_config: {
        effort: effort ?? 'medium',
        ...(jsonSchema && { format: { type: 'json_schema', schema: jsonSchema } }),
      },
    });
    return input_tokens;
  };
}

export function leerPreciosRedactor(env: NodeJS.ProcessEnv) {
  const modelo = env.LLM_REDACTOR_MODEL;
  if (modelo === undefined || modelo === env.LLM_MODEL) return undefined;
  if (modelo !== 'claude-sonnet-5-5') throw configuracion('LLM_REDACTOR_MODEL', 'debe ser LLM_MODEL o claude-sonnet-5-5');
  const input = positivo(env, 'ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK');
  const output = positivo(env, 'ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK');
  const cacheRead = positivo(env, 'ANTHROPIC_REDACTOR_PRICE_CACHE_READ_EUR_PER_MTOK', input * 0.05);
  const cacheWrite = positivo(env, 'ANTHROPIC_REDACTOR_PRICE_CACHE_WRITE_EUR_PER_MTOK', input * 1.25);
  return { modelo, prices: { input, output, cacheRead, cacheWrite } };
}

type ProviderDeps = { spend: SpendStore; client?: AnthropicClient };

export function createProvider(env: NodeJS.ProcessEnv, deps: ProviderDeps, papel?: 'general'): LlmProvider;
export function createProvider(env: NodeJS.ProcessEnv, deps: ProviderDeps & { general: LlmProvider }, papel: 'redactor'): LlmProvider;
export function createProvider(
  env: NodeJS.ProcessEnv,
  deps: ProviderDeps & { general?: LlmProvider },
  papel: 'general' | 'redactor' = 'general',
): LlmProvider {
  if (env.LLM_PROVIDER !== 'anthropic') throw configuracion('LLM_PROVIDER', 'debe ser anthropic');
  const [model] = ANTHROPIC_MODELOS_PERMITIDOS;
  if (env.LLM_MODEL !== model) throw configuracion('LLM_MODEL', `debe ser ${model}`);
  const budget = positivo(env, 'ANTHROPIC_BUDGET_EUR');
  if (papel === 'redactor') {
    const redactor = leerPreciosRedactor(env);
    if (!redactor) return deps.general!;
    return createAnthropicProvider(deps.client ?? crearCliente(env.ANTHROPIC_API_KEY), deps.spend, {
      model: redactor.modelo, prices: redactor.prices, budget,
    });
  }
  const input = positivo(env, 'ANTHROPIC_PRICE_IN_EUR_PER_MTOK');
  const output = positivo(env, 'ANTHROPIC_PRICE_OUT_EUR_PER_MTOK');
  const cacheRead = positivo(env, 'ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK', input * 0.1);
  const cacheWrite = positivo(env, 'ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK', input * 1.25);
  const advisor = configurarAdvisor(env);
  const longPricing = configurarTarifaLarga(env);
  const client = deps.client ?? crearCliente(env.ANTHROPIC_API_KEY);
  return createAnthropicProvider(client, deps.spend, {
    model, budget, advisor, prices: { input, output, cacheRead, cacheWrite }, longPricing,
  });
}
