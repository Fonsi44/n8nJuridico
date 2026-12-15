// NUEVO-PORQUE: adapta el SDK de Anthropic al contrato del chat y contabiliza cada respuesta.
import Anthropic from '@anthropic-ai/sdk';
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

export interface AnthropicClient {
  messages: { create(args: Anthropic.MessageCreateParamsNonStreaming): Promise<Response> };
  beta: { messages: { create(args: Anthropic.Beta.MessageCreateParamsNonStreaming): Promise<BetaResponse> } };
}

interface Prices { input: number; output: number; cacheRead: number; cacheWrite: number; }
interface LongPricing { threshold: number; prices: Prices; }
interface Advisor { model: string; maxUses: number; prices: Prices; }
interface Config { model: string; budget: number; prices: Prices; advisor?: Advisor; longPricing?: LongPricing; }

const blocked = new WeakSet<SpendStore>();
const PROMPT_OVERHEAD = 512;
const MAX_RETRIES = 2;
const RETRYABLE_STATUS = new Set<number | undefined>([429, 500, 502, 503, 529]);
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

async function request(
  client: AnthropicClient,
  params: Anthropic.MessageCreateParamsNonStreaming,
  advisor: Advisor | undefined,
) {
  if (!advisor) return { response: await client.messages.create(params) };
  const response = await client.beta.messages.create({
    ...params,
    betas: ['advisor-tool-2026-03-01'],
    tools: [{
      type: 'advisor_20260301', name: 'advisor', model: advisor.model,
      max_uses: advisor.maxUses, max_tokens: params.max_tokens,
    }],
  });
  return { response, iterations: response.usage.iterations };
}

function unavailable(message: string, causa: LlmFailureCause): LlmUnavailableError {
  registrar('modelo_no_disponible', causa);
  return new LlmUnavailableError(message, causa);
}

function spendFailure(clase: string): LlmUnavailableError {
  return unavailable('No se pudo registrar el gasto del modelo', { sitio: 'gasto', clase, estadoHttp: null });
}

function errorClass(error: unknown): string {
  return error instanceof Error ? error.constructor.name : 'Error';
}

function retryDelay(error: Anthropic.APIError, attempt: number): number {
  const header = error.headers?.get('retry-after') ?? '';
  const seconds = Number(header);
  const retryAfter = Number.isNaN(seconds) ? Date.parse(header) - Date.now() : seconds * 1000;
  const backoff = 250 * 2 ** attempt * (1 + Math.random() / 2);
  return Math.ceil(Math.max(backoff, retryAfter || 0));
}

async function releaseReservation(reservation: SpendReservation, spend: SpendStore) {
  try {
    await reservation.release();
  } catch (error) {
    blocked.add(spend);
    throw spendFailure(errorClass(error));
  }
}

async function retryRequest(error: unknown, attempt: number): Promise<void> {
  if (!(error instanceof Anthropic.APIError)) throw error;
  const estadoHttp = error.status ?? null;
  if (attempt < MAX_RETRIES && (error instanceof Anthropic.APIConnectionError || RETRYABLE_STATUS.has(error.status))) {
    const delay = retryDelay(error, attempt);
    // Node convierte esperas superiores al máximo del temporizador en 1 ms.
    if (delay <= MAX_TIMER_DELAY) {
      await new Promise<void>(resolve => setTimeout(resolve, delay));
      return;
    }
  }
  throw unavailable('El modelo no responde', { sitio: 'conexion', clase: error.name, estadoHttp });
}

function pricesForPrompt(input: number, prices: Prices, longPricing?: LongPricing): Prices {
  return longPricing && input > longPricing.threshold ? longPricing.prices : prices;
}

function charge(model: string, usage: Usage, basePrices: Prices, longPricing?: LongPricing) {
  const inTok = usage.input_tokens;
  const outTok = usage.output_tokens;
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  const cacheWrite = usage.cache_creation_input_tokens ?? 0;
  const prices = pricesForPrompt(inTok + cacheRead + cacheWrite, basePrices, longPricing);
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
  const charges = [charge(config.model, result.response.usage, config.prices, config.longPricing)];
  if (advisor) {
    for (const iteration of result.iterations ?? []) {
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
        const reservation = await spend.reserve(maximumCost, config.budget).catch(error => {
          throw spendFailure(errorClass(error));
        });
        if (!reservation) throw new BudgetExceededError('Presupuesto de evaluación agotado');

        let result: Awaited<ReturnType<typeof request>>;
        try {
          result = await request(client, params, advisor);
        } catch (error) {
          // Una desconexión no acredita coste cero. Su reserva queda pendiente de conciliación.
          if (!(error instanceof Anthropic.APIConnectionError)) {
            await releaseReservation(reservation, spend);
          }
          await retryRequest(error, attempt);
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
