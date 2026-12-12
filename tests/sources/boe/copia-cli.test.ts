import pg from 'pg';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const { ejecutarCopia, createPgBoeCopyRepo } = vi.hoisted(() => ({
  ejecutarCopia: vi.fn(),
  createPgBoeCopyRepo: vi.fn(),
}));

vi.mock('../../../src/sources/boe/copia', () => ({ ejecutarCopia }));
vi.mock('../../../src/cache/repo', () => ({ createPgBoeCopyRepo }));

const argv = process.argv;
const codigoPrevio = process.exitCode;
const url = 'postgres://fixture@localhost/fixture';
const repo = { bytesDisco: vi.fn() };

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubEnv('DATABASE_URL', url);
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(pg.Pool.prototype, 'end').mockResolvedValue();
  createPgBoeCopyRepo.mockReturnValue(repo);
});

afterEach(() => {
  process.argv = argv;
  process.exitCode = codigoPrevio;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function invocar(...args: string[]) {
  process.argv = ['node', 'copia-cli.ts', ...args];
  await import('../../../src/sources/boe/copia-cli');
  return process.exitCode;
}

test.each([
  { modo: 'completa', args: ['--concurrencia', '7'], concurrencia: 7, estado: 'completa', codigo: 0 },
  { modo: 'incremental', args: [], concurrencia: undefined, estado: 'incompleta', codigo: 1 },
  { modo: 'completa', args: [], concurrencia: undefined, estado: 'parada', codigo: 2 },
])('la CLI propaga el informe $estado y sale con $codigo', async ({ modo, args, concurrencia, estado, codigo }) => {
  const informe = { estado, normas: 2 };
  ejecutarCopia.mockResolvedValue(informe);

  expect(await invocar(modo, ...args)).toBe(codigo);
  expect(createPgBoeCopyRepo).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    options: expect.objectContaining({ connectionString: url, connectionTimeoutMillis: 10_000 }),
  }));
  expect(ejecutarCopia).toHaveBeenCalledExactlyOnceWith(modo, { repo, fetch: globalThis.fetch, concurrencia });
  expect(console.log).toHaveBeenCalledExactlyOnceWith(JSON.stringify(informe, null, 2));
  expect(pg.Pool.prototype.end).toHaveBeenCalledOnce();
});

test.each([undefined, '   '])('rechaza DATABASE_URL=%j antes de abrir Postgres', async (valor) => {
  vi.stubEnv('DATABASE_URL', valor);

  expect(await invocar('completa')).toBe(1);
  expect(console.error).toHaveBeenCalledExactlyOnceWith('Falta DATABASE_URL');
  expect(createPgBoeCopyRepo).not.toHaveBeenCalled();
});

test('rechaza un modo ajeno a los dos comandos', async () => {
  expect(await invocar('otro')).toBe(1);
  expect(console.error).toHaveBeenCalledExactlyOnceWith('Usa pnpm boe:copiar o pnpm boe:sincronizar');
  expect(ejecutarCopia).not.toHaveBeenCalled();
});

test('rechaza opciones desconocidas antes de abrir Postgres', async () => {
  expect(await invocar('completa', '--otra')).toBe(1);
  expect(console.error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('--otra'));
  expect(createPgBoeCopyRepo).not.toHaveBeenCalled();
});

test.each([new Error('copia fallida'), 'copia fallida'])('cierra Postgres si falla la copia (%s)', async (error) => {
  ejecutarCopia.mockRejectedValue(error);

  expect(await invocar('incremental')).toBe(1);
  expect(pg.Pool.prototype.end).toHaveBeenCalledOnce();
  expect(console.error).toHaveBeenCalledExactlyOnceWith('copia fallida');
  expect(console.log).not.toHaveBeenCalled();
});
