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

// Una instancia compartida del almacén comprueba y registra cada llamada en orden.
const pending = new WeakMap<SpendStore, Promise<void>>();
const blocked = new WeakSet<SpendStore>();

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
      tools: [{ type: 'advisor_20260301', name: 'advisor', model: advisor.model, max_uses: advisor.maxUses }],
    });
    return { response, iterations: response.usage.iterations };
  } catch (error) {
    if (error instanceof Anthropic.APIConnectionError) throw new LlmUnavailableError('El modelo no responde');
    throw error;
  }
}

function charge(spend: SpendStore, model: string, usage: Usage, prices: Prices): Promise<void> {
  const inTok = usage.input_tokens;
  const outTok = usage.output_tokens;
  const eur = eurCost(inTok, outTok, prices.input, prices.output) + eurCost(
    usage.cache_read_input_tokens ?? 0, usage.cache_creation_input_tokens ?? 0, prices.cacheRead, prices.cacheWrite,
  );
  return spend.add({ provider: 'anthropic', model, inTok, outTok, eur });
}

async function recordSpend(
  spend: SpendStore,
  config: Config,
  usage: Usage,
  advisor: Advisor | undefined,
  iterations: Anthropic.Beta.BetaUsage['iterations'] | undefined,
) {
  try {
    await charge(spend, config.model, usage, config.prices);
    if (!advisor) return;
    for (const iteration of iterations ?? []) {
      if (iteration.type === 'advisor_message') await charge(spend, iteration.model, iteration, advisor.prices);
    }
  } catch (error) {
    blocked.add(spend);
    throw error;
  }
}

function getText(response: Response | BetaResponse): string {
  if (response.stop_reason === 'refusal') {
    const category = response.stop_details?.category;
    throw new LlmRefusalError(category ? `El modelo rechazó la petición (${category})` : 'El modelo rechazó la petición');
  }
  return response.content.map(block => block.type === 'text' ? block.text : '').join('');
}

export function createAnthropicProvider(client: AnthropicClient, spend: SpendStore, config: Config): LlmProvider {
  async function complete(args: CompleteArgs): Promise<string> {
    if (blocked.has(spend)) throw new LlmUnavailableError('No se pudo registrar el gasto del modelo');
    const total = await spend.totalEur();
    if (!Number.isFinite(total) || total < 0) throw new LlmUnavailableError('El gasto del modelo no es válido');
    if (total >= config.budget) throw new BudgetExceededError('Presupuesto de evaluación agotado');

    const advisor = args.advisor ? config.advisor : undefined;
    const { response, iterations } = await request(client, buildRequest(args, config.model), advisor);
    await recordSpend(spend, config, response.usage, advisor, iterations);
    return getText(response);
  }

  return {
    complete(args) {
      const result = (pending.get(spend) ?? Promise.resolve()).then(() => complete(args));
      pending.set(spend, result.then(() => undefined, () => undefined));
      return result;
    },
  };
}
