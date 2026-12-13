// Cada excepción se retira al migrar la llamada correspondiente.
export const excepciones: readonly string[] = [
  'src/llm/provider.ts', // G-SALIDA-MIGRAR
  'src/llm/anthropic.ts', // G-SALIDA-MIGRAR
  'eval/cli.ts', // G-SALIDA-MIGRAR
];
