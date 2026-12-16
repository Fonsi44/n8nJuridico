// NUEVO-PORQUE: adapta el SDK de Anthropic al contrato del chat y contabiliza cada respuesta.
import type Anthropic from '@anthropic-ai/sdk';
import * as cjsErrors from '@anthropic-ai/sdk/core/error.js';
import pg from 'pg';
import { registrar } from '../core/registro';
import { eurCost, type SpendReservation, type SpendStore } from './budget';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type LlmFailureCause, type LlmProvider } from './provider';

type Usage = Pick<Anthropic.Usage, 'input_tokens' | 'output_tokens'>
  & Partial<Pick<Anthropic.Usage, 'cache_read_input_tokens' | 'cache_creation_input_tokens'>>;
type Response = Pick<Anthropic.Message, 'content' | 'stop_reason'>
  & Partial<Pick<Anthropic.Message, 'stop_details'>> & { usage: Usage };
type BetaResponse = Pick<Anthropic.Beta.BetaMessage, 'content' | 'stop_reason'>
  & Partial<Pick<Anthropic.Beta.BetaMessage, 'stop_details'>>
  & { usage: Usage & Partial<Pick<Anthropic.Beta.BetaUsage, 'iterations'>> };
type CompleteArgs = Parameters<LlmProvider['complete']>[0];

interface Messages<Params, Result> {
  // Al delegar al SDK hay que reenviar las opciones y devolver la APIPromise original.
  create(args: Params, options: { maxRetries: 0 }): Promise<Result>;
}

export interface AnthropicClient {
  messages: Messages<Anthropic.MessageCreateParamsNonStreaming, Response>;
  beta: { messages: Messages<Anthropic.Beta.MessageCreateParamsNonStreaming, BetaResponse> };
}

interface Prices { input: number; output: number; cacheRead: number; cacheWrite: number; }
interface LongPricing { threshold: number; prices: Prices; }
interface Advisor { model: string; maxUses: number; prices: Prices; }
interface Config { model: string; budget: number; prices: Prices; advisor?: Advisor; longPricing?: LongPricing; }

const blocked = new WeakSet<SpendStore>();
const PROMPT_OVERHEAD = 512;
const MAX_RETRIES = 2;
const RETRYABLE_STATUS = new Set<number | null>([429, 500, 502, 503, 529]);
const MAX_TIMER_DELAY = 2 ** 31 - 1;
// Cota de contexto conservadora para el contenido interno de la beta, que el cliente no puede estimar.
const TOOL_CONTEXT_TOKENS = 1_000_000;

function buildRequest(args: CompleteArgs, model: string): Anthropic.MessageCreateParamsNonStreaming {
  const output_config: Anthropic.OutputConfig = { effort: args.effort ?? 'medium' };
  if (args.jsonSchema) {
    output_config.format = { type: 'json_schema', schema: args.jsonSchema };
  }
  return {
    model,
    max_tokens: args.maxTokens,
    system: [{ type: 'text', text: args.system, cache_control: { type: 'ephemeral' } }],
    messages: args.messages,
    output_config,
  };
}

interface Attempt { phase: 'pending' | 'received' | 'simple'; }

async function readResponse<T>(pending: Promise<T>, attempt: Attempt): Promise<T> {
  if ('asResponse' in pending && typeof pending.asResponse === 'function') {
    // asResponse desactiva el reenvío del SDK al fallar la lectura. Cada envío exige su propia reserva.
    await pending.asResponse();
    attempt.phase = 'received';
    return pending;
  }
  attempt.phase = 'simple';
  const response = await pending;
  attempt.phase = 'received';
  return response;
}

async function request(
  client: AnthropicClient,
  attempt: Attempt,
  params: Anthropic.MessageCreateParamsNonStreaming,
  advisor: Advisor | undefined,
) {
  const options = { maxRetries: 0 } as const;
  if (!advisor) return { response: await readResponse(client.messages.create(params, options), attempt) };
  const response = await readResponse(client.beta.messages.create({
    ...params,
    betas: ['advisor-tool-2026-03-01'],
    tools: [{
      type: 'advisor_20260301', name: 'advisor', model: advisor.model,
      max_uses: advisor.maxUses, max_tokens: params.max_tokens,
    }],
  }, options), attempt);
  const usage = response.usage;
  return { response, beta: { usage, iterations: usage?.iterations } };
}

function unavailable(message: string, causa: LlmFailureCause): LlmUnavailableError {
  registrar('modelo_no_disponible', causa);
  return new LlmUnavailableError(message, causa);
}

function spendFailure(clase: 'Error' | 'DatabaseError' | 'RegistroGastoBloqueado'): LlmUnavailableError {
  return unavailable('No se pudo registrar el gasto del modelo', { sitio: 'gasto', clase, estadoHttp: null });
}

function errorClass(error: unknown) {
  try {
    return error instanceof pg.DatabaseError ? 'DatabaseError' : 'Error';
  } catch {
    return 'Error';
  }
}

function retryAfterHeader(error: Pick<Anthropic.APIError, 'headers'>): string {
  try {
    return error.headers?.get('retry-after') ?? '';
  } catch {
    return '';
  }
}

function retryDelay(error: Pick<Anthropic.APIError, 'headers'>, attempt: number): number {
  const header = retryAfterHeader(error);
  const seconds = Number(header);
  const retryAfter = Number.isNaN(seconds) ? Date.parse(header) - Date.now() : seconds * 1000;
  const backoff = 250 * 2 ** attempt * (1 + Math.random() / 2);
  return Math.ceil(Math.max(backoff, retryAfter || 0));
}

function httpStatus(error: { readonly status: unknown }): number | null {
  try {
    const status = error.status;
    return typeof status === 'number' && Number.isInteger(status) && status >= 400 && status <= 599 ? status : null;
  } catch {
    return null;
  }
}

async function releaseReservation(reservation: SpendReservation, spend: SpendStore) {
  try {
    await reservation.release();
  } catch (releaseError) {
    blocked.add(spend);
    throw spendFailure(errorClass(releaseError));
  }
}

// Las subclases preceden a sus bases. Ni name ni el constructor del error son datos de confianza.
const sdkClasses = [
  'APIConnectionTimeoutError', 'APIConnectionError', 'APIUserAbortError',
  'BadRequestError', 'AuthenticationError', 'PaymentRequiredError', 'PermissionDeniedError',
  'NotFoundError', 'RequestTimeoutError', 'ConflictError', 'PreconditionFailedError',
  'ContentTooLargeError', 'UnprocessableEntityError', 'RateLimitError',
  'RequestHeaderFieldsTooLargeError', 'ClientClosedRequestError', 'NotImplementedError',
  'ServiceUnavailableError', 'GatewayTimeoutError', 'OverloadedError', 'InternalServerError',
] as const;

async function classifyError(error: unknown, phase: Attempt['phase']) {
  // Node carga constructores distintos con require e import, incluso para la misma versión.
  const sdkErrors = error instanceof cjsErrors.APIError ? cjsErrors : await import('@anthropic-ai/sdk/core/error');
  const connection = error instanceof sdkErrors.APIConnectionError;
  if (!connection && phase === 'received') throw error;
  const apiError = error instanceof sdkErrors.APIError ? error : undefined;
  const estadoHttp = apiError && !connection ? httpStatus(apiError) : null;
  return { apiError, connection, sdkErrors, estadoHttp };
}

async function retryRequest(
  error: unknown, attempt: number, phase: Attempt['phase'], reservation: SpendReservation, spend: SpendStore,
): Promise<void> {
  const { apiError, connection, sdkErrors, estadoHttp } = await classifyError(error, phase);
  // Antes de asResponse solo un rechazo HTTP explícito acredita coste cero.
  if (!connection && (phase === 'simple' || estadoHttp !== null)) await releaseReservation(reservation, spend);
  if (!apiError) throw error;
  if (attempt < MAX_RETRIES && (connection || RETRYABLE_STATUS.has(estadoHttp))) {
    const delay = retryDelay(apiError, attempt);
    // Node convierte esperas superiores al máximo del temporizador en 1 ms.
    if (delay <= MAX_TIMER_DELAY) {
      await new Promise<void>(resolve => setTimeout(resolve, delay));
      return;
    }
  }
  const clase = sdkClasses.find(key => error instanceof sdkErrors[key]) ?? 'APIError';
  throw unavailable('El modelo no responde', { sitio: 'conexion', clase, estadoHttp });
}

function pricesForPrompt(input: number, prices: Prices, longPricing?: LongPricing): Prices {
  return longPricing && input > longPricing.threshold ? longPricing.prices : prices;
}

function tokenCount(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError();
  return value;
}

function charge(model: string, usage: Usage, basePrices: Prices, longPricing?: LongPricing) {
  const inTok = tokenCount(usage.input_tokens);
  const outTok = tokenCount(usage.output_tokens);
  const cacheRead = tokenCount(usage.cache_read_input_tokens ?? 0);
  const cacheWrite = tokenCount(usage.cache_creation_input_tokens ?? 0);
  const input = tokenCount(inTok + cacheRead + cacheWrite);
  const prices = pricesForPrompt(input, basePrices, longPricing);
  const eur = eurCost(inTok, outTok, prices.input, prices.output) + eurCost(
    cacheRead, cacheWrite, prices.cacheRead, prices.cacheWrite,
  );
  return { provider: 'anthropic', model, inTok, outTok, eur };
}

function maxInputPrice(prices: Prices): number {
  return Math.max(prices.input, prices.cacheRead, prices.cacheWrite);
}

function estimate(params: Anthropic.MessageCreateParamsNonStreaming, config: Config, advisor: Advisor | undefined): number {
  // Un token por byte UTF-8 y margen para el formato interno del prompt. Incluye el esquema JSON.
  const input = Buffer.byteLength(JSON.stringify(params)) + PROMPT_OVERHEAD;
  // El contexto de las iteraciones del ejecutor también puede activar el tramo largo de la petición.
  const extraTurns = advisor?.maxUses ?? 0;
  const totalInput = input + extraTurns * TOOL_CONTEXT_TOKENS;
  const totalOutput = params.max_tokens * (1 + extraTurns);
  const prices = pricesForPrompt(totalInput, config.prices, config.longPricing);
  const shortInput = Math.min(totalInput, config.longPricing?.threshold ?? totalInput);
  // La cota puede cruzar el umbral aunque la petición real siga en un tramo corto más caro.
  const shortCost = eurCost(shortInput, totalOutput, maxInputPrice(config.prices), config.prices.output);
  const primary = Math.max(shortCost, eurCost(totalInput, totalOutput, maxInputPrice(prices), prices.output));
  if (!advisor) return primary;
  const advisorTurn = eurCost(TOOL_CONTEXT_TOKENS, params.max_tokens, maxInputPrice(advisor.prices), advisor.prices.output);
  // Cada uso del advisor factura una fila propia, con redondeo a microeuros.
  return primary + extraTurns * (advisorTurn + 0.000001);
}

function chargesFor(result: Awaited<ReturnType<typeof request>>, config: Config, advisor: Advisor | undefined) {
  const usage = result.beta ? result.beta.usage : result.response.usage;
  const charges = [charge(config.model, usage, config.prices, config.longPricing)];
  if (advisor && result.beta) {
    for (const iteration of result.beta.iterations ?? []) {
      if (iteration.type === 'advisor_message') charges.push(charge(iteration.model, iteration, advisor.prices));
    }
  }
  return charges;
}

function getText(response: Response | BetaResponse): string {
  if (response.stop_reason === 'refusal') {
    const category = response.stop_details?.category;
    throw new LlmRefusalError(category ? `El modelo rechazó la petición (${category})` : 'El modelo rechazó la petición');
  }
  return response.content.map(block => block.type === 'text' ? block.text : '').join('');
}

export function createAnthropicProvider(client: AnthropicClient, spend: SpendStore, config: Config): LlmProvider {
  return {
    async complete(args) {
      const advisor = args.advisor ? config.advisor : undefined;
      const params = buildRequest(args, config.model);
      if (!Number.isSafeInteger(params.max_tokens) || params.max_tokens < 0) {
        throw unavailable('El límite de tokens de salida no es válido', {
          sitio: 'limite_salida', clase: 'RangeError', estadoHttp: null,
        });
      }
      const maximumCost = estimate(params, config, advisor);

      for (let attempt = 0; ; attempt++) {
        if (blocked.has(spend)) throw spendFailure('RegistroGastoBloqueado');
        let reservation: SpendReservation | null;
        try {
          reservation = await spend.reserve(maximumCost, config.budget);
        } catch (error) {
          throw spendFailure(errorClass(error));
        }
        if (!reservation) throw new BudgetExceededError('Presupuesto de evaluación agotado');

        const state: Attempt = { phase: 'pending' };
        let result: Awaited<ReturnType<typeof request>>;
        try {
          result = await request(client, state, params, advisor);
        } catch (error) {
          await retryRequest(error, attempt, state.phase, reservation, spend);
          continue;
        }

        try {
          await reservation.settle(chargesFor(result, config, advisor));
        } catch (error) {
          blocked.add(spend);
          throw spendFailure(errorClass(error));
        }
        return getText(result.response);
      }
    },
  };
}
