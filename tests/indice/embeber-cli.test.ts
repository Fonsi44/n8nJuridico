import { afterEach, expect, test, vi } from 'vitest';
import { embeber } from '../../src/indice/embeber';

vi.mock('../../src/indice/embeber', () => ({ embeber: vi.fn() }));

const argv = process.argv;
const codigo = process.exitCode;

afterEach(() => {
  process.argv = argv;
  process.exitCode = codigo;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.mocked(embeber).mockReset();
});

async function invocar(...args: string[]) {
  vi.resetModules();
  process.argv = ['node', 'embeber-cli.ts', ...args];
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  await import('../../src/indice/embeber-cli');
  return { codigo: process.exitCode, error: error.mock.lastCall?.[0] };
}

test('la CLI lee el entorno y pasa las opciones explícitas a la lógica', async () => {
  vi.stubEnv('OPENAI_API_KEY', 'sin-red');
  vi.stubEnv('OPENAI_TOPE_USD', '24.5');
  const oyentes = [process.listenerCount('SIGINT'), process.listenerCount('SIGTERM')];
  expect(await invocar('trozos.jsonl', 'salida', '--modelo', 'text-embedding-3-large', '--limite', '100'))
    .toEqual({ codigo: 0, error: undefined });
  expect(embeber).toHaveBeenCalledWith({
    entrada: 'trozos.jsonl', directorio: 'salida', modelo: 'text-embedding-3-large',
    limite: 100, clave: 'sin-red', topeUsd: 24.5, signal: expect.any(AbortSignal), progreso: expect.any(Function),
  });
  expect([process.listenerCount('SIGINT'), process.listenerCount('SIGTERM')]).toEqual(oyentes);
});

test('la CLI rechaza una invocación incompleta sin entrar en la lógica', async () => {
  expect(await invocar('trozos.jsonl')).toMatchObject({ codigo: 1, error: expect.stringContaining('Uso:') });
  expect(embeber).not.toHaveBeenCalled();
});

test('la señal interrumpe el trabajo y la CLI devuelve un código de error', async () => {
  vi.stubEnv('OPENAI_API_KEY', undefined);
  vi.stubEnv('OPENAI_TOPE_USD', undefined);
  vi.mocked(embeber).mockImplementation(async ({ signal }) => {
    process.emit('SIGTERM');
    signal?.throwIfAborted();
  });
  expect(await invocar('trozos.jsonl', 'salida')).toMatchObject({ codigo: 1, error: expect.stringContaining('interrumpida') });
  expect(embeber).toHaveBeenCalledWith(expect.objectContaining({ limite: undefined, clave: '', topeUsd: Number.NaN }));
});

test('imprime el progreso y devuelve 1 con el desglose del exceso real', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  const detalle = 'Coste real 0.000078 USD supera el tope de 0.00007 USD (1200 tokens reales, 1026 estimados)';
  vi.mocked(embeber).mockImplementation(async ({ progreso }) => {
    progreso?.('lote-2', 'completed', 1200, 0.000078);
    throw new Error(detalle);
  });
  expect(await invocar('trozos.jsonl', 'salida')).toEqual({ codigo: 1, error: 'Error: ' + detalle });
  expect(log.mock.calls).toEqual([['lote-2: completed, 1200 tokens reales acumulados, 0.000078 USD acumulados']]);
});
