// NUEVO-PORQUE: centraliza el formato de los eventos SSE del chat.
export function toSse(event: string, data: unknown): string {
  const json = JSON.stringify(data) ?? 'null';
  return `event: ${event}\ndata: ${json.replaceAll('\n', '\ndata: ')}\n\n`;
}
