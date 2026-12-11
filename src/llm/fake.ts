// NUEVO-PORQUE: permite probar los consumidores del LLM con respuestas deterministas.
import type { ChatMsg, LlmProvider } from './provider';

export function createFakeProvider(script: (args: { system: string; messages: ChatMsg[] }) => string): LlmProvider {
  return {
    async complete({ system, messages }) {
      return script({ system, messages });
    },
  };
}
