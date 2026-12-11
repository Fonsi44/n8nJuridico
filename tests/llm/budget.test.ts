// NUEVO-PORQUE: comprueba la aritmética y el contrato de persistencia del gasto.
import { assert, expect, test } from 'vitest';
import { createMemorySpendStore, eurCost } from '../../src/llm/budget';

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

test('volver a liquidar o liberar en memoria conserva el cargo y el saldo disponible', async () => {
  const store = createMemorySpendStore();
  const reservation = await store.reserve(0.005, 0.005);
  assert(reservation);
  await reservation.settle([entry]);
  await reservation.settle([entry]);
  await reservation.release();

  expect(await store.totalEur()).toBe(0.00315);
  await expect(store.reserve(0.001851, 0.005)).resolves.toBeNull();
});
