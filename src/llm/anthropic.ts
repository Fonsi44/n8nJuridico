// NUEVO-PORQUE: adapta el SDK de Anthropic al contrato del chat y contabiliza cada respuesta.
import Anthropic from '@anthropic-ai/sdk';
import { eurCost, type SpendStore } from './budget';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type LlmProvider } from './provider';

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
interface Advisor { model: string; maxUses: number; prices: Prices; }
interface Config { model: string; budget: number; prices: Prices; advisor?: Advisor; }

const blocked = new WeakSet<SpendStore>();
const PROMPT_OVERHEAD = 512;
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
  try {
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
  } catch (error) {
    if (error instanceof Anthropic.APIConnectionError) throw new LlmUnavailableError('El modelo no responde');
    throw error;
  }
}

function charge(model: string, usage: Usage, prices: Prices) {
  const inTok = usage.input_tokens;
  const outTok = usage.output_tokens;
  const eur = eurCost(inTok, outTok, prices.input, prices.output) + eurCost(
    usage.cache_read_input_tokens ?? 0, usage.cache_creation_input_tokens ?? 0, prices.cacheRead, prices.cacheWrite,
  );
  return { provider: 'anthropic', model, inTok, outTok, eur };
}

function maxInputPrice(prices: Prices): number {
  return Math.max(prices.input, prices.cacheRead, prices.cacheWrite);
}

function estimate(params: Anthropic.MessageCreateParamsNonStreaming, prices: Prices, advisor: Advisor | undefined): number {
  // Un token por byte UTF-8 y margen para el formato interno del prompt. Incluye el esquema JSON.
  const input = Buffer.byteLength(JSON.stringify(params)) + PROMPT_OVERHEAD;
  const primary = eurCost(input, params.max_tokens, maxInputPrice(prices), prices.output);
  if (!advisor) return primary;
  const advisorTurn = eurCost(TOOL_CONTEXT_TOKENS, params.max_tokens, maxInputPrice(advisor.prices), advisor.prices.output);
  // El máximo de salida se aplica por iteración del ejecutor. Cada uso factura otra fila del advisor.
  const primaryTurn = eurCost(TOOL_CONTEXT_TOKENS, params.max_tokens, maxInputPrice(prices), prices.output);
  return primary + advisor.maxUses * (advisorTurn + primaryTurn + 0.000001);
}

function chargesFor(result: Awaited<ReturnType<typeof request>>, config: Config, advisor: Advisor | undefined) {
  const charges = [charge(config.model, result.response.usage, config.prices)];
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
      if (blocked.has(spend)) throw new LlmUnavailableError('No se pudo registrar el gasto del modelo');
      const advisor = args.advisor ? config.advisor : undefined;
      const params = buildRequest(args, config.model);
      if (!Number.isSafeInteger(params.max_tokens) || params.max_tokens < 0) {
        throw new LlmUnavailableError('El límite de tokens de salida no es válido');
      }
      const reservation = await spend.reserve(estimate(params, config.prices, advisor), config.budget);
      if (!reservation) throw new BudgetExceededError('Presupuesto de evaluación agotado');

      let result: Awaited<ReturnType<typeof request>>;
      try {
        result = await request(client, params, advisor);
      } catch (error) {
        await reservation.release();
        throw error;
      }

      try {
        await reservation.settle(chargesFor(result, config, advisor));
      } catch (error) {
        blocked.add(spend);
        throw error;
      }
      return getText(result.response);
    },
  };
}
