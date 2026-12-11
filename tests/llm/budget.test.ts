// NUEVO-PORQUE: comprueba la aritmética y el contrato de persistencia del gasto.
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { createMemorySpendStore, createPgSpendStore, eurCost } from '../../src/llm/budget';

const entry = { provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 1000, outTok: 500, eur: 0.00315 };

test.each([[1_000_000, 0, 0.9], [0, 2_000_000, 9], [1000, 500, 0.00315]])(
  'calcula el coste de %s tokens de entrada y %s de salida', (inTok, outTok, expected) => {
    expect(eurCost(inTok, outTok, 0.9, 4.5)).toBe(expected);
  },
);

test('el almacén en memoria suma y aísla sus instancias', async () => {
  const store = createMemorySpendStore();
  expect(await store.totalEur()).toBe(0);
  await store.add(entry);
  await store.add(entry);
  expect(await store.totalEur()).toBe(0.0063);
  expect(await createMemorySpendStore().totalEur()).toBe(0);
});

test('Postgres inserta los datos de gasto con parámetros y devuelve un total numérico', async () => {
  const pool = new pg.Pool();
  const query = vi.spyOn(pool, 'query')
    .mockImplementationOnce(async () => ({ rows: [] }))
    .mockImplementationOnce(async () => ({ rows: [{ total: '0.003150' }] }))
    .mockImplementationOnce(async () => ({ rows: [] }));
  try {
    const store = createPgSpendStore(pool);
    await store.add(entry);
    expect(query).toHaveBeenNthCalledWith(
      1, expect.stringMatching(/INSERT INTO llm_spend \(provider, model, input_tokens, output_tokens, eur\)/),
      ['anthropic', 'claude-haiku-5-5', 1000, 500, 0.00315],
    );
    expect(await store.totalEur()).toBe(0.00315);
    expect(query).toHaveBeenNthCalledWith(2, expect.stringMatching(/SELECT COALESCE\(SUM\(eur\), 0\) AS total FROM llm_spend/));
    expect(await store.totalEur()).toBeNaN();
  } finally {
    await pool.end();
  }
});
