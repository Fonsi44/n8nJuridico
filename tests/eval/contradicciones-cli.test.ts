import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { ejecutarCli, guardarMedicion, medirDesdeCli } from '../../eval/medir-contradicciones';

import { huellasContradicciones } from '../../eval/contradicciones';

const { leer, git, query, end, complete, pool, proveedor } = vi.hoisted(() => ({
  leer: vi.fn(), git: vi.fn(), query: vi.fn(), end: vi.fn(), complete: vi.fn(), pool: vi.fn(), proveedor: vi.fn(),
}));

vi.mock('node:fs/promises', async (importOriginal) => {
  const real = await importOriginal<typeof import('node:fs/promises')>();
  return { ...real, readFile: (...args: Parameters<typeof real.readFile>) =>
    leer(...args) ?? real.readFile(...args) };
});
vi.mock('node:child_process', () => ({ execFileSync: git }));
vi.mock('pg', () => ({ default: { Pool: pool } }));
vi.mock('../../src/llm/provider', () => ({ createProvider: proveedor }));

const args = ['--', '--mitad', 'final', '--replicas', '2'];
const env = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://falso',
  ANTHROPIC_BUDGET_EUR: '10',
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '1',
  ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '5',
} satisfies NodeJS.ProcessEnv;

function preparar() {
  git.mockReturnValueOnce('  ejemplo-HEAD\n').mockReturnValueOnce('\n');
  pool.mockImplementation(function () { return { query, end }; });
  query.mockResolvedValue({ rows: [{ gasto: '1' }] });
  proveedor.mockReturnValue({ complete });
}

afterEach(() => vi.resetAllMocks());

test('el CLI usa la batería sellada real, contabiliza las réplicas y guarda un informe único', async () => {
  preparar();
  const tmp = join(process.env.TMPDIR ?? 'tmp_codex', 'salidas');
  await mkdir(tmp, { recursive: true });
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  const directorio = await mkdtemp(join(tmp, 'contradicciones-'));
  let llamadas = 0;
  proveedor.mockImplementation((_env, { spend }) => ({
    async complete() {
      llamadas++;
      await spend.add({ provider: 'doble', model: 'modelo', eur: 0.00001, inTok: 1, outTok: 1 });
      return JSON.stringify({ frases: [{ indice: 0, deduce: (llamadas - 1) % 104 >= 66, motivo: '' }] });
    },
  }));
  query.mockResolvedValueOnce({ rows: [{ gasto: '1' }] }).mockResolvedValue({ rows: [{ micros: '10' }] });
  try {
    expect(await ejecutarCli(args, env, join(directorio, 'resultados'))).toBe(0);
    const { archivo, ...informe } = JSON.parse(log.mock.calls[0]![0]);
    expect(informe).toMatchObject({
      revisionGit: 'ejemplo-HEAD', mitad: 'final', modelo: 'claude-haiku-5-5', esfuerzo: 'low',
      replicasPrevistas: 2, codigoSalida: 0,
      estimacion: { saldoEur: 9, precios: { entrada: 1, cacheRead: 0.1, cacheWrite: 1.25, salida: 5 } },
      replicas: [1, 2].map((replica) => ({
        replica, estado: 'valida', aprobado: true, costeEur: 0.00104,
        deteccion: { retiradas: 66, total: 66, tasa: 1 },
        falsasRetiradas: { retiradas: 0, total: 38, tasa: 0 },
      })),
    });
    expect(informe.estimacion!.costeEstimadoEur).toBeGreaterThan(0.00208);
    expect(llamadas).toBe(208);
    expect(JSON.parse(await readFile(archivo, 'utf8'))).toEqual(informe);
    expect(archivo).toMatch(/contradicciones-final-.*\.json$/u);
    const segundo = await guardarMedicion(join(directorio, 'resultados'), informe);
    expect(segundo).not.toBe(archivo);
    expect((await readdir(join(directorio, 'resultados'))).sort()).toEqual([archivo, segundo].map((e) => basename(e)).sort());
    expect(git).toHaveBeenNthCalledWith(1, 'git', ['rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 5000 });
    expect(git).toHaveBeenNthCalledWith(2, 'git', [
      '--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal',
      '--', 'src/', 'eval/', 'tests/fixtures/',
    ], { encoding: 'utf8', timeout: 5000 });
    expect(query.mock.calls[0]![0]).toContain('llm_spend_reservations');
    expect(end).toHaveBeenCalledOnce();
  } finally {
    log.mockRestore();
    await rm(directorio, { recursive: true, force: true });
  }
});

test('la negativa con árbol sucio precede a la configuración del proveedor', async () => {
  git.mockReturnValueOnce('HEAD').mockReturnValueOnce(' M eval/run.ts');
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    expect(await ejecutarCli(args, { NODE_ENV: 'test' })).toBe(2);
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/cambios sin comitear/u));
    expect(pool).not.toHaveBeenCalled();
    expect(proveedor).not.toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});

test('exige la base de gastos y cierra el pool si el lote no cabe', async () => {
  preparar();
  await expect(medirDesdeCli(args, { NODE_ENV: 'test' })).rejects.toThrow('Falta DATABASE_URL');
  expect(pool).not.toHaveBeenCalled();
  preparar();
  await expect(medirDesdeCli(args, { ...env, ANTHROPIC_BUDGET_EUR: '1' })).rejects.toThrow(/quedan 0 €/u);
  expect(complete).not.toHaveBeenCalled();
  expect(end).toHaveBeenCalledOnce();
});

test('la mitad de ajuste usa su lista sellada al estimar el presupuesto', async () => {
  preparar();
  await expect(medirDesdeCli(['--mitad', 'ajuste', '--replicas', '2'], {
    ...env, ANTHROPIC_BUDGET_EUR: '1',
  })).rejects.toThrow(/quedan 0 €/u);
  expect(complete).not.toHaveBeenCalled();
  expect(end).toHaveBeenCalledOnce();
});

test.each([
  'contradicciones-v1.jsonl',
  'contradicciones-v1.validas-ajuste.txt',
  'contradicciones-v1.validas-final.txt',
])('rechaza %s reordenado antes de configurar el proveedor', async (archivo) => {
  preparar();
  const url = new URL(`../../eval/cases/${archivo}`, import.meta.url);
  const original = await readFile(url, 'utf8');
  const lineas = original.trimEnd().split('\n');
  const reordenado = lineas.reverse().join('\n') + '\n';
  if (archivo.endsWith('final.txt')) expect(lineas).toHaveLength(66);
  leer.mockImplementation((ruta, encoding) => {
    if (ruta instanceof URL && ruta.href === url.href) {
      return Promise.resolve(encoding === 'utf8' ? reordenado : Buffer.from(reordenado));
    }
  });
  await expect(medirDesdeCli(args, { ...env, ANTHROPIC_BUDGET_EUR: '1' }))
    .rejects.toThrow(`SHA-256 de ${archivo}`);
  expect(pool).not.toHaveBeenCalled();
  expect(proveedor).not.toHaveBeenCalled();
  expect(complete).not.toHaveBeenCalled();
});

test('las tres huellas constantes figuran en el prerregistro', async () => {
  const texto = await readFile(new URL('../../eval/PRERREGISTRO.md', import.meta.url), 'utf8');
  expect(Object.values(huellasContradicciones)).toHaveLength(3);
  for (const huella of Object.values(huellasContradicciones)) expect(texto).toContain(huella);
});
