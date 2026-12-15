// NUEVO-PORQUE: reproduce el cruce del tope y la carrera entre instancias de T16 P1-8.
import { randomUUID } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import { fc, test as property } from '@fast-check/vitest';
import pg from 'pg';
import { assert, expect, test, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import type { AnthropicClient } from '../../src/llm/anthropic';
import { createMemorySpendStore, createPgSpendStore, type SpendStore } from '../../src/llm/budget';
import { BudgetExceededError, createProvider } from '../../src/llm/provider';
import { createRunQuestion } from '../../src/pipeline/run';
import { parseIsoDate } from '../../src/domain/types';

const args = { system: 'á'.repeat(5000), messages: [], maxTokens: 1 };
const cargo = { provider: 'fixture', model: 'fixture', inTok: 0, outTok: 0 };
const env = {
  NODE_ENV: 'test',
  LLM_PROVIDER: 'anthropic', LLM_MODEL: 'claude-haiku-5-5',
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '1', ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '1',
  ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: '1', ANTHROPIC_BUDGET_EUR: '5',
} satisfies NodeJS.ProcessEnv;

function fixture() {
  const create = vi.fn<AnthropicClient['messages']['create']>().mockResolvedValue({
    content: [], stop_reason: 'end_turn', usage: { input_tokens: 10_000, output_tokens: 1 },
  });
  const client: AnthropicClient = {
    messages: { create }, beta: { messages: { create: vi.fn() } },
  };
  return { create, provider: (spend: SpendStore, budget = '5') =>
    createProvider({ ...env, ANTHROPIC_BUDGET_EUR: budget }, { spend, client }) };
}

async function concurrencia(primero: SpendStore, segundo: SpendStore) {
  const f = fixture();
  await primero.add({ ...cargo, eur: 4.989 });
  const resultados = await Promise.allSettled([
    f.provider(primero).complete(args), f.provider(segundo).complete(args),
  ]);
  expect(resultados).toContainEqual({ status: 'fulfilled', value: '' });
  expect(resultados.some(result => result.status === 'rejected' && result.reason instanceof BudgetExceededError)).toBe(true);
  expect(f.create).toHaveBeenCalledTimes(1);
  expect(await segundo.totalEur()).toBeCloseTo(4.999001, 6);
}

async function liquidacion(primero: SpendStore, segundo: SpendStore) {
  const f = fixture();
  const budget = '0.02';
  const started = Promise.withResolvers<void>();
  const response = Promise.withResolvers<Awaited<ReturnType<AnthropicClient['messages']['create']>>>();
  f.create.mockImplementationOnce(() => {
    started.resolve();
    return response.promise;
  });
  const call = f.provider(primero, budget).complete(args);
  try {
    await Promise.race([started.promise, call]);
    await expect(f.provider(segundo, budget).complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(await segundo.totalEur()).toBe(0);
  } finally {
    response.resolve({ content: [], stop_reason: 'end_turn', usage: { input_tokens: 90, output_tokens: 1 } });
    await call;
  }
  expect(await segundo.totalEur()).toBe(0.000091);
  const failure = new Error('Fallo del proveedor');
  f.create.mockRejectedValueOnce(failure);
  await expect(f.provider(segundo, budget).complete(args)).rejects.toBe(failure);
  expect(await primero.totalEur()).toBe(0.000091);
  await expect(f.provider(primero, budget).complete(args)).resolves.toBe('');
  expect(await segundo.totalEur()).toBe(0.010092);
}

test('D3_CRUCE_5_EUROS rechaza antes del primer cargo que cruzaría el tope', async () => {
  const f = fixture();
  const spend = createMemorySpendStore();
  await spend.add({ ...cargo, eur: 4.999 });
  await expect(f.provider(spend).complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
  expect(f.create).not.toHaveBeenCalled();
  expect(await spend.totalEur()).toBe(4.999);
});

test('la denegación del proveedor llega al chat como abstención presupuesto', async () => {
  const f = fixture();
  const run = createRunQuestion({
    llm: f.provider(createMemorySpendStore(), '0.000001'), connectors: [],
    today: () => parseIsoDate('2026-12-11'), failedRatioThreshold: 0.3, maxEvidence: 8,
  });
  await expect(run({ question: 'Consulta', history: [] }, () => {}))
    .resolves.toMatchObject({ kind: 'abstention', reason: 'presupuesto' });
  expect(f.create).not.toHaveBeenCalled();
});

test('D3_DOS_INSTANCIAS admite una sola llamada con dos referencias al mismo saldo en memoria', async () => {
  const spend = createMemorySpendStore();
  await concurrencia({ ...spend }, { ...spend });
});

test('mantiene la reserva durante la llamada y recupera el saldo después en memoria', async () => {
  const spend = createMemorySpendStore();
  await liquidacion({ ...spend }, { ...spend });
});

async function conPostgres(run: (
  a: SpendStore, b: SpendStore, pool: pg.Pool, admin: pg.Pool, poolB: pg.Pool,
) => Promise<void>) {
  const connectionString = process.env.DATABASE_URL;
  const admin = new pg.Pool({ connectionString });
  const schema = 't20_' + randomUUID().replaceAll('-', '');
  const options = `-c search_path=${schema}`;
  const poolA = new pg.Pool({ connectionString, options, max: 1, connectionTimeoutMillis: 1000 });
  const poolB = new pg.Pool({ connectionString, options });
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    await migrate(poolA, 'db/migrations');
    await run(createPgSpendStore(poolA), createPgSpendStore(poolB), poolA, admin, poolB);
  } finally {
    await Promise.all([poolA.end(), poolB.end()]);
    try {
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await admin.end();
    }
  }
}

const pruebaPg = test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1');
const tope = 0.000100;
const sinCargo = { completed: true, confirmedCharges: [] } as const;
const confirmado = { completed: true, confirmedCharges: [{ ...cargo, eur: 0.000045 }] } as const;

async function inventario(pool: pg.Pool) {
  const { rows } = await pool.query<{ id: string; micros: string; at: string }>(`
    SELECT id::text, micros::text, to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at
    FROM llm_spend_reservations ORDER BY llm_spend_reservations.id`);
  return rows;
}

pruebaPg.each([45, 110, 0])('tras perder la sesión concilia %i micros acreditados', async (importe) => {
  await conPostgres(async (primero, segundo, pool, _, poolB) => {
    assert(await primero.reserve(0.000060, tope));
    // Destruye la única conexión del primer pool sin liquidar ni liberar.
    (await pool.connect()).release(true);
    const [fila] = await inventario(poolB);
    assert(fila);
    expect(fila.micros).toBe('60');
    expect(await segundo.reserve(0.000041, tope)).toBeNull();
    const aviso = vi.fn();
    const store = createPgSpendStore(poolB, aviso);
    await store.reconcile(fila, importe === 0 ? sinCargo : {
      completed: true, confirmedCharges: [{ ...cargo, eur: importe / 1e6 }],
    });
    expect(await segundo.totalEur()).toBe(importe / 1e6);
    expect((await poolB.query('SELECT id FROM llm_spend')).rows).toHaveLength(importe ? 1 : 0);
    expect(await inventario(poolB)).toEqual([]);
    await expect(store.reconcile(fila, confirmado)).rejects.toThrow(/^Reserva ausente$/);
    expect(aviso.mock.calls).toEqual([[BigInt(importe)]]);
    const libre = Math.max(100 - importe, 0);
    expect(await segundo.reserve((libre + 1) / 1e6, tope)).toBeNull();
    if (libre) assert(await segundo.reserve(libre / 1e6, tope));
  });
});

pruebaPg.each(['toJSON', 'BigInt'])(
  'la conciliación conserva el cargo acreditado e ignora el campo enumerable %s',
  async (campo) => {
    await conPostgres(async (primero, segundo, pool, _, poolB) => {
      assert(await primero.reserve(0.000060, tope));
      const [fila] = await inventario(pool);
      assert(fila);
      const acreditado = { provider: 'proveedor', model: 'modelo', inTok: 17, outTok: 9, eur: 0.000045 };
      const toJSON = vi.fn(() => ({ ...acreditado, micros: '0' }));
      const entrada = campo === 'toJSON' ? { ...acreditado, toJSON } : { ...acreditado, extra: 1n };
      const onCharge = vi.fn();
      await createPgSpendStore(poolB, onCharge).reconcile(fila, {
        completed: true, confirmedCharges: [entrada],
      });

      expect(toJSON).not.toHaveBeenCalled();
      const { rows } = await pool.query(`
        SELECT provider, model, input_tokens, output_tokens, eur FROM llm_spend`);
      expect(rows).toEqual([{
        provider: acreditado.provider, model: acreditado.model,
        input_tokens: acreditado.inTok, output_tokens: acreditado.outTok, eur: '0.000045',
      }]);
      expect(await inventario(pool)).toEqual([]);
      expect(onCharge.mock.calls).toEqual([[45n]]);
      expect(await segundo.reserve(0.000056, tope)).toBeNull();
      assert(await segundo.reserve(0.000055, tope));
    });
  },
);

type Cargo = typeof cargo & { eur: number };
class Cargos extends Array<Cargo> {
  toJSON() { return []; }
}

const variantes = {
  ordinaria: (lista) => lista,
  subclase: (lista) => new Cargos(...lista),
  mapa: (lista) => Object.assign(lista, { map: () => [] }),
  especie: (lista) => Object.assign(lista, { constructor: { [Symbol.species]: Cargos } }),
  iterador: (lista) => Object.assign(lista, { [Symbol.iterator]: () => [][Symbol.iterator]() }),
  crecimiento: (lista) => {
    const primero = lista[0];
    if (primero) Object.defineProperty(lista, 0, {
      get() {
        lista.push(primero);
        return primero;
      },
    });
    return lista;
  },
  filas: (lista) => lista.map((fila) => ({ ...fila, toJSON: () => ({}), extra: 1n })),
} satisfies Record<string, (lista: Cargo[]) => Cargo[]>;

function fronteraSql() {
  const fila = { id: '1', micros: '60', at: 't' };
  const envios: unknown[] = [];
  const aviso = vi.fn();
  const pool = {
    async connect() {
      return { query: async () => ({ rows: [fila] }), release() {} };
    },
    async query(_sql: string, args: string[]) {
      const filas: { micros: string }[] = JSON.parse(args[3]!);
      envios.push(filas);
      const total = filas.reduce((suma, f) => suma + BigInt(f.micros), 0n);
      return { rows: [{ micros: total.toString() }] };
    },
  };
  return { store: createPgSpendStore(pool as unknown as pg.Pool, aviso), fila, envios, aviso };
}

const faltaConfirmar = /^Falta confirmar la llamada y sus cargos$/;

function alternante(primero: unknown, segundo: unknown) {
  const leer = vi.fn(() => segundo).mockReturnValueOnce(primero);
  return { leer, datos: { completed: true as const, get confirmedCharges() { return leer() as readonly Cargo[]; } } };
}

test('reconcile asienta la primera y única lectura de los cargos confirmados', async () => {
  const { store, fila, envios, aviso } = fronteraSql();
  const { leer, datos } = alternante(confirmado.confirmedCharges, []);
  await store.reconcile(fila, datos);
  expect(leer).toHaveBeenCalledTimes(1);
  expect(envios).toStrictEqual([[{ ...cargo, micros: '45' }]]);
  expect(aviso.mock.calls).toEqual([[45n]]);
});

test('reconcile rechaza la primera lectura inválida aunque la segunda sea válida', async () => {
  const { store, fila, envios, aviso } = fronteraSql();
  const { leer, datos } = alternante({}, confirmado.confirmedCharges);
  await expect(store.reconcile(fila, datos)).rejects.toThrow(faltaConfirmar);
  expect(leer).toHaveBeenCalledTimes(1);
  expect(envios).toEqual([]);
  expect(aviso).not.toHaveBeenCalled();
});

test.each([false, 1])('reconcile con completed=%s no lee cargos', async (completed) => {
  const { store, fila, envios, aviso } = fronteraSql();
  const leer = vi.fn(() => confirmado.confirmedCharges);
  const datos = { completed, get confirmedCharges() { return leer(); } };
  // @ts-expect-error Desde JavaScript puede llegar un valor distinto del literal true.
  await expect(store.reconcile(fila, datos)).rejects.toThrow(faltaConfirmar);
  expect(leer).not.toHaveBeenCalled();
  expect(envios).toEqual([]);
  expect(aviso).not.toHaveBeenCalled();
});

// Entradas de JavaScript que el tipo de la interfaz excluye.
const noListas = [{}, { length: 0 }].map((dato) => ({ dato: dato as unknown as Cargo[] }));

const vias = ['settle', 'reconcile'] as const;
const longitudMaxima = 2 ** 32 - 1;
const conversionObservable = Symbol('conversión observable');
const longitudesInvalidas = [
  { caso: 'NaN', valor: NaN },
  { caso: 'infinito positivo', valor: Infinity },
  { caso: 'infinito negativo', valor: -Infinity },
  { caso: 'negativo', valor: -1 },
  { caso: 'fracción', valor: 0.5 },
  { caso: 'entero superior al máximo', valor: longitudMaxima + 1 },
  { caso: 'cadena numérica', valor: '1' },
  { caso: 'undefined', valor: undefined },
  { caso: 'bigint', valor: 1n },
  { caso: 'objeto con conversión observable', valor: conversionObservable },
];

function observarLongitud(cargos: readonly Cargo[], leerLongitud: () => unknown) {
  const leer = vi.fn((lista: readonly Cargo[], propiedad: string | symbol): unknown =>
    propiedad === 'length' ? leerLongitud() : Reflect.get(lista, propiedad));
  const lista = new Proxy(cargos, { get: leer });
  return { lista, propiedades: () => leer.mock.calls.map(([, propiedad]) => propiedad) };
}

function longitudManipulada(valor: unknown) {
  const convertir = vi.fn(() => 1);
  const longitud = valor === conversionObservable ? { [Symbol.toPrimitive]: convertir } : valor;
  const leerLongitud = vi.fn(() => longitud);
  return { ...observarLongitud(confirmado.confirmedCharges, leerLongitud), leerLongitud, convertir };
}

for (const via of vias) {
  test.each(longitudesInvalidas)(`${via} rechaza longitud $caso antes de proyectar o enviar SQL`, async ({ valor }) => {
    const { store, fila, envios, aviso } = fronteraSql();
    const reserva = await store.reserve(0.000060, tope);
    assert(reserva);
    const { lista, propiedades, convertir } = longitudManipulada(valor);
    expect(Array.isArray(lista)).toBe(true);

    await expect(via === 'settle'
      ? reserva.settle(lista)
      : store.reconcile(fila, { completed: true, confirmedCharges: lista })).rejects.toThrow(faltaConfirmar);
    expect(propiedades()).toEqual(['length']);
    expect(convertir).not.toHaveBeenCalled();
    expect(envios).toEqual([]);
    expect(aviso).not.toHaveBeenCalled();
  });

  pruebaPg.each(longitudesInvalidas)(`longitud de cargos en Postgres: ${via} rechaza $caso`, async ({ valor }) => {
    await conPostgres(async (primero, _, pool, _admin, poolB) => {
      const aviso = vi.fn();
      const store = createPgSpendStore(poolB, aviso);
      const reserva = await store.reserve(0.000060, tope);
      assert(reserva);
      assert(await primero.reserve(0.000020, tope));
      const [fila, ajena] = await inventario(pool);
      assert(fila && ajena);
      expect([fila.micros, ajena.micros]).toEqual(['60', '20']);

      const liquidar = (lista: readonly Cargo[]) => via === 'settle'
        ? reserva.settle(lista)
        : store.reconcile(fila, { completed: true, confirmedCharges: lista });
      const cargosAsentados = async () => (await pool.query(`
        SELECT provider, model, input_tokens, output_tokens, (eur * 1000000)::bigint::text AS micros
        FROM llm_spend ORDER BY id`)).rows;
      const { lista, propiedades, leerLongitud, convertir } = longitudManipulada(valor);

      const [intento] = await Promise.allSettled([liquidar(lista)]);
      expect({
        reservas: await inventario(pool),
        cargos: await cargosAsentados(),
        avisos: aviso.mock.calls,
      }).toEqual({ reservas: [fila, ajena], cargos: [], avisos: [] });
      expect(intento).toMatchObject({ status: 'rejected', reason: new Error('Falta confirmar la llamada y sus cargos') });
      expect(propiedades()).toEqual(['length']);
      expect(convertir).not.toHaveBeenCalled();

      leerLongitud.mockReturnValue(1);
      await liquidar(lista);
      expect(propiedades()).toEqual(['length', 'length', '0']);
      await expect(liquidar(lista)).rejects.toThrow(/^Reserva ausente$/);
      expect(await inventario(pool)).toEqual([ajena]);
      expect(await cargosAsentados()).toEqual([
        { provider: 'fixture', model: 'fixture', input_tokens: 0, output_tokens: 0, micros: '45' },
      ]);
      expect(aviso.mock.calls).toEqual([[45n]]);
    });
  });

  test.each([0, 1])(`${via} respeta la primera longitud válida (%i) de un array`, async (length) => {
    const { store, fila, envios, aviso } = fronteraSql();
    const reserva = await store.reserve(0.000060, tope);
    assert(reserva);
    const leerLongitud = vi.fn(() => NaN).mockReturnValueOnce(length);
    const cargos = length === 0 ? [] : confirmado.confirmedCharges;
    const { lista, propiedades } = observarLongitud(cargos, leerLongitud);

    await (via === 'settle'
      ? reserva.settle(lista)
      : store.reconcile(fila, { completed: true, confirmedCharges: lista }));
    expect(propiedades()).toEqual(length === 0 ? ['length'] : ['length', '0']);
    expect(envios).toStrictEqual([length === 0 ? [] : [{ ...cargo, micros: '45' }]]);
    expect(aviso.mock.calls).toEqual([[length === 0 ? 0n : 45n]]);
  });

  test(`${via} alcanza el índice cero con la longitud máxima de un array`, async () => {
    const { store, fila, envios, aviso } = fronteraSql();
    const reserva = await store.reserve(0.000060, tope);
    assert(reserva);
    const centinela = new Error('lectura del primer cargo');
    const cargos = [...confirmado.confirmedCharges];
    Object.defineProperty(cargos, '0', { get() { throw centinela; } });
    const { lista, propiedades } = observarLongitud(cargos, () => longitudMaxima);

    await expect(via === 'settle'
      ? reserva.settle(lista)
      : store.reconcile(fila, { completed: true, confirmedCharges: lista })).rejects.toBe(centinela);
    expect(propiedades()).toEqual(['length', '0']);
    expect(envios).toEqual([]);
    expect(aviso).not.toHaveBeenCalled();
  });
}

for (const via of vias) {
  test.each(noListas)(`${via} rechaza $dato sin SQL ni aviso`, async ({ dato }) => {
    const { store, fila, envios, aviso } = fronteraSql();
    const reserva = await store.reserve(0.000060, tope);
    assert(reserva);
    const intento = via === 'settle'
      ? reserva.settle(dato)
      : store.reconcile(fila, { completed: true, confirmedCharges: dato });
    await expect(intento).rejects.toThrow(faltaConfirmar);
    expect(envios).toEqual([]);
    expect(aviso).not.toHaveBeenCalled();
  });

  pruebaPg.each(noListas)(`${via} conserva la reserva tras rechazar $dato`, async ({ dato }) => {
    await conPostgres(async (_, segundo, pool, _admin, poolB) => {
      const aviso = vi.fn();
      const store = createPgSpendStore(poolB, aviso);
      const reserva = await store.reserve(0.000060, tope);
      assert(reserva);
      const [fila] = await inventario(pool);
      assert(fila);
      expect(fila.micros).toBe('60');
      const intento = via === 'settle'
        ? reserva.settle(dato)
        : store.reconcile(fila, { completed: true, confirmedCharges: dato });
      await expect(intento).rejects.toThrow(faltaConfirmar);
      expect(await inventario(pool)).toEqual([fila]);
      expect((await pool.query('SELECT id FROM llm_spend')).rows).toEqual([]);
      expect(aviso).not.toHaveBeenCalled();

      if (via === 'settle') {
        await reserva.settle(confirmado.confirmedCharges);
      } else {
        const { leer, datos } = alternante(confirmado.confirmedCharges, []);
        await store.reconcile(fila, datos);
        expect(leer).toHaveBeenCalledTimes(1);
      }
      const { rows } = await pool.query('SELECT provider, model, input_tokens, output_tokens, eur FROM llm_spend');
      expect(rows).toEqual([
        { provider: 'fixture', model: 'fixture', input_tokens: 0, output_tokens: 0, eur: '0.000045' },
      ]);
      expect(await inventario(pool)).toEqual([]);
      expect(aviso.mock.calls).toEqual([[45n]]);
      expect(await segundo.reserve(0.000056, tope)).toBeNull();
      assert(await segundo.reserve(0.000055, tope));
    });
  });

  for (const [modo, alterar] of Object.entries(variantes)) {
    test(`${via} conserva la proyección por índice en SQL (${modo})`, async () => {
      const decimas = fc.integer({ min: 0, max: 1000 });
      await fc.assert(fc.asyncProperty(fc.array(decimas, { maxLength: 10 }), async (valores) => {
        const lista = valores.map((n) => ({
          provider: 'p' + n, model: 'm' + n, inTok: n, outTok: n + 1, eur: n / 1e7,
        }));
        const esperado = lista.map(({ provider, model, inTok, outTok }, i) => ({
          provider, model, inTok, outTok, micros: String(Math.ceil(valores[i]! / 10)),
        }));
        const { store, fila, envios } = fronteraSql();
        const cargos = alterar(lista);
        if (via === 'settle') {
          const reserva = await store.reserve(0.000060, tope);
          assert(reserva);
          await reserva.settle(cargos);
        } else {
          await store.reconcile(fila, { completed: true, confirmedCharges: cargos });
        }
        expect(envios).toStrictEqual([esperado]);
      }), { seed: 168, numRuns: 100, endOnFailure: true, examples: [[[450]], [[450, 450]], [[]], [[21, 0, 21, 9]]] });
    });
  }
}

pruebaPg.each(vias)('%s mantiene la reserva si falla la lectura y asienta la lista completa al reintentar', async (via) => {
  await conPostgres(async (_, segundo, pool, _admin, poolB) => {
    const aviso = vi.fn();
    const store = createPgSpendStore(poolB, aviso);
    const reserva = await store.reserve(0.000060, tope);
    assert(reserva);
    const [fila] = await inventario(pool);
    assert(fila);
    expect(fila.micros).toBe('60');
    const liquidar = (lista: Cargo[]) => via === 'settle'
      ? reserva.settle(lista)
      : store.reconcile(fila, { completed: true, confirmedCharges: lista });
    const a = { provider: 'p', model: 'm', inTok: 17, outTok: 9, eur: 0.0000141 };
    const b = { provider: 'q', model: 'n', inTok: 2, outTok: 3, eur: 0.000030 };
    const ilegible = variantes.mapa([a, b]);
    Object.defineProperty(ilegible, 1, { get() { throw new Error('cargo ilegible'); } });
    await expect(liquidar(ilegible)).rejects.toThrow('cargo ilegible');
    expect(await inventario(pool)).toEqual([fila]);
    expect((await pool.query('SELECT id FROM llm_spend')).rows).toEqual([]);
    expect(aviso).not.toHaveBeenCalled();

    await liquidar(variantes.iterador(variantes.subclase([a, b])));
    const { rows } = await pool.query(`
      SELECT provider, model, input_tokens, output_tokens, eur FROM llm_spend ORDER BY provider`);
    expect(rows).toEqual([
      { provider: 'p', model: 'm', input_tokens: 17, output_tokens: 9, eur: '0.000015' },
      { provider: 'q', model: 'n', input_tokens: 2, output_tokens: 3, eur: '0.000030' },
    ]);
    expect(await inventario(pool)).toEqual([]);
    expect(aviso.mock.calls).toEqual([[45n]]);
    expect(await segundo.reserve(0.000056, tope)).toBeNull();
    assert(await segundo.reserve(0.000055, tope));
  });
});

pruebaPg('settle vacío consume una sola vez y la ausencia nunca notifica ni carga', async () => {
  await conPostgres(async (_, segundo, pool) => {
    const aviso = vi.fn();
    const reserva = await createPgSpendStore(pool, aviso).reserve(tope, tope);
    assert(reserva);
    await reserva.settle([]);
    expect(await inventario(pool)).toEqual([]);
    await expect(reserva.settle([])).rejects.toThrow(/^Reserva ausente$/);
    await expect(reserva.settle(confirmado.confirmedCharges)).rejects.toThrow(/^Reserva ausente$/);
    expect(aviso.mock.calls).toEqual([[0n]]);
    expect(await segundo.totalEur()).toBe(0);
  });
});

pruebaPg('exige confirmación e identidad exacta hasta el microsegundo y respeta la reserva ajena', async () => {
  await conPostgres(async (primero, segundo, pool, _, poolB) => {
    assert(await primero.reserve(0.000060, tope));
    await pool.query("UPDATE llm_spend_reservations SET at = '2001-01-01 00:00:00.123456+00'");
    expect(await segundo.reserve(0.000041, tope)).toBeNull();
    assert(await segundo.reserve(0.000040, tope));
    const filas = await inventario(pool);
    const [fila, ajena] = filas;
    assert(fila && ajena);
    const aviso = vi.fn();
    const store = createPgSpendStore(poolB, aviso);
    for (const cambio of [{ id: ajena.id }, { micros: '59' }, { at: '2001-01-01T00:00:00.123455Z' }]) {
      await expect(store.reconcile({ ...fila, ...cambio }, confirmado)).rejects.toThrow(/^Reserva ausente$/);
    }
    // @ts-expect-error Una llamada aún en curso tampoco se puede conciliar desde JS.
    await expect(store.reconcile(fila, { ...sinCargo, completed: false })).rejects.toThrow();
    // @ts-expect-error La falta de cargos acreditados no equivale a confirmar cero.
    await expect(store.reconcile(fila, { completed: true })).rejects.toThrow();
    expect(await inventario(pool)).toEqual(filas);
    expect(aviso).not.toHaveBeenCalled();
    await store.reconcile(fila, sinCargo);
    expect(await inventario(pool)).toEqual([ajena]);
    expect(await primero.totalEur()).toBe(0);
  });
});

pruebaPg('settle y conciliación concurrentes solo asientan y notifican una vez', async () => {
  await conPostgres(async (_, segundo, pool, _admin, poolB) => {
    const aviso = vi.fn();
    const reserva = await createPgSpendStore(pool, aviso).reserve(0.000060, tope);
    assert(reserva);
    const [fila] = await inventario(poolB);
    assert(fila);
    const resultados = await Promise.allSettled([
      reserva.settle(confirmado.confirmedCharges),
      createPgSpendStore(poolB, aviso).reconcile(fila, confirmado),
    ]);
    expect(resultados).toHaveLength(2);
    expect(resultados).toContainEqual({ status: 'fulfilled', value: undefined });
    expect(resultados).toContainEqual({ status: 'rejected', reason: new Error('Reserva ausente') });
    expect(aviso.mock.calls).toEqual([[45n]]);
    expect(await segundo.totalEur()).toBe(0.000045);
    expect(await inventario(pool)).toEqual([]);
  });
});

pruebaPg('un error SQL en el segundo cargo revierte la conciliación completa', async () => {
  await conPostgres(async (primero, _, pool, _admin, poolB) => {
    assert(await primero.reserve(tope, tope));
    const [fila] = await inventario(pool);
    assert(fila);
    const aviso = vi.fn();
    const store = createPgSpendStore(poolB, aviso);
    const primeroReal = { ...cargo, eur: 0.0000011 };
    await expect(store.reconcile(fila, {
      completed: true, confirmedCharges: [primeroReal, { ...cargo, eur: 10000 }],
    })).rejects.toMatchObject({ code: '22003' });
    expect(await inventario(pool)).toEqual([fila]);
    expect(await primero.totalEur()).toBe(0);
    expect(aviso).not.toHaveBeenCalled();
    await store.reconcile(fila, { completed: true, confirmedCharges: [primeroReal, primeroReal] });
    expect(await primero.totalEur()).toBe(0.000004);
    expect(aviso.mock.calls).toEqual([[4n]]);
  });
});

test.skipIf(!process.env.DATABASE_URL)('Postgres retiene y liquida la tarifa larga de Haiku', async () => {
  await conPostgres(async (primero, segundo, pool) => {
    let heldMicros: string | undefined;
    const create = vi.fn<AnthropicClient['messages']['create']>().mockImplementation(async () => {
      const { rows } = await pool.query<{ micros: string }>('SELECT micros FROM llm_spend_reservations');
      expect(rows).toHaveLength(1);
      heldMicros = rows[0]?.micros;
      return { content: [], stop_reason: 'end_turn', usage: {
        input_tokens: 60_000, output_tokens: 500, cache_read_input_tokens: 50_000, cache_creation_input_tokens: 10_000,
      } };
    });
    const client = { messages: { create }, beta: { messages: { create: vi.fn() } } };
    const config = {
      ...env,
      ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '0.10', ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '0.50',
      ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK: undefined,
      ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS: '100000',
      ANTHROPIC_PRICE_LONG_IN_EUR_PER_MTOK: '0.50', ANTHROPIC_PRICE_LONG_OUT_EUR_PER_MTOK: '2.50',
    };
    const request = { ...args, system: 'a'.repeat(100_000), maxTokens: 500 };
    const blocked = createProvider({ ...config, ANTHROPIC_BUDGET_EUR: '0.03' }, { spend: primero, client });
    await expect(blocked.complete(request)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(create).not.toHaveBeenCalled();

    await expect(createProvider(config, { spend: primero, client }).complete(request)).resolves.toBe('');
    expect(Number(heldMicros)).toBeGreaterThan(62_500);
    expect(await segundo.totalEur()).toBe(0.04);
    const { rows } = await pool.query('SELECT model, input_tokens, output_tokens, eur FROM llm_spend');
    expect(rows).toEqual([{ model: 'claude-haiku-5-5', input_tokens: 60_000, output_tokens: 500, eur: '0.040000' }]);
    expect((await pool.query('SELECT id FROM llm_spend_reservations')).rows).toEqual([]);
  });
});

test.skipIf(!process.env.DATABASE_URL)('D3_DOS_INSTANCIAS con dos pools Postgres y un único saldo', async () => {
  await conPostgres(async (primero, segundo, pool, admin) => {
    const bloqueo = await admin.connect();
    try {
      await bloqueo.query('BEGIN');
      const { rows: [sesion] } = await bloqueo.query<{ pid: number }>('SELECT pg_backend_pid() AS pid');
      assert(sesion);
      await bloqueo.query('SELECT pg_advisory_xact_lock($1)', [sesion.pid]);
      // Retiene la primera inserción hasta que la segunda transacción también esté esperando.
      await pool.query(`
        CREATE FUNCTION esperar_reserva() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
          PERFORM pg_advisory_xact_lock(TG_ARGV[0]::bigint);
          RETURN NEW;
        END; $$;
        CREATE TRIGGER esperar_reserva BEFORE INSERT ON llm_spend_reservations
        FOR EACH ROW EXECUTE FUNCTION esperar_reserva('${sesion.pid}');
      `);
      const carrera = concurrencia(primero, segundo);
      const espera = expect.poll(async () => {
        const { rows: [fila] } = await admin.query<{ esperando: number }>(`
          WITH RECURSIVE bloqueados(pid) AS (
            SELECT $1::int
            UNION
            SELECT a.pid FROM pg_stat_activity a
            JOIN bloqueados b ON b.pid = ANY(pg_blocking_pids(a.pid))
          )
          SELECT count(*)::int - 1 AS esperando FROM bloqueados
        `, [sesion.pid]);
        return fila?.esperando;
      }, { timeout: 2_000 }).toBe(2);
      const resultados = await Promise.allSettled([carrera, espera.finally(() => bloqueo.query('ROLLBACK'))]);
      expect(resultados[1]).toMatchObject({ status: 'fulfilled' });
      expect(resultados[0]).toMatchObject({ status: 'fulfilled' });
    } finally {
      await bloqueo.query('ROLLBACK').finally(() => bloqueo.release());
    }
  });
});

test.skipIf(!process.env.DATABASE_URL)('la liquidación y liberación se ven desde otro pool Postgres', async () => {
  await conPostgres(liquidacion);
});

test.skipIf(!process.env.DATABASE_URL)('D3_CRUCE_5_EUROS conserva el gasto histórico en Postgres', async () => {
  await conPostgres(async (primero, segundo, pool) => {
    const f = fixture();
    const cargoHistorico = { provider: 'importación', model: 'modelo histórico', inTok: 1000, outTok: 500 };
    await primero.add({ ...cargoHistorico, eur: 4.9989991 });
    const { rows } = await pool.query(`SELECT provider, model, input_tokens, output_tokens, eur FROM llm_spend`);
    expect(rows).toEqual([{
      provider: 'importación', model: 'modelo histórico', input_tokens: 1000, output_tokens: 500, eur: '4.999000',
    }]);
    await expect(f.provider(segundo).complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(f.create).not.toHaveBeenCalled();
    expect(await segundo.totalEur()).toBe(4.999);
  });
});

test.skipIf(!process.env.DATABASE_URL)('un fallo de conexión impide llamar al proveedor', async () => {
  const connectionString = new URL(process.env.DATABASE_URL!);
  connectionString.pathname = '/t20_' + randomUUID().replaceAll('-', '');
  const pool = new pg.Pool({ connectionString: connectionString.href, connectionTimeoutMillis: 1000 });
  try {
    const f = fixture();
    await expect(f.provider(createPgSpendStore(pool)).complete(args)).rejects.toMatchObject({ causa: { sitio: 'gasto', clase: 'DatabaseError', estadoHttp: null } });
    expect(f.create).not.toHaveBeenCalled();
  } finally {
    await pool.end();
  }
});

test.skipIf(!process.env.DATABASE_URL)('un fallo al consultar el saldo revierte la reserva y devuelve la conexión', async () => {
  await conPostgres(async (primero, segundo, pool) => {
    const f = fixture();
    await pool.query('ALTER TABLE llm_spend RENAME TO llm_spend_temporal');
    await expect(f.provider(primero).complete(args)).rejects.toMatchObject({ causa: { sitio: 'gasto', clase: 'DatabaseError', estadoHttp: null } });
    expect(f.create).not.toHaveBeenCalled();

    await pool.query('ALTER TABLE llm_spend_temporal RENAME TO llm_spend');
    expect(await segundo.totalEur()).toBe(0);
    const reservation = await primero.reserve(5, 5);
    assert(reservation);
    await reservation.release();
  });
});

test.skipIf(!process.env.DATABASE_URL)('una liquidación rechazada conserva íntegra la reserva de Postgres', async () => {
  await conPostgres(async (primero, segundo) => {
    const reservation = await primero.reserve(0.01, 0.01);
    assert(reservation);
    await expect(reservation.settle([
      { ...cargo, eur: 0.001 },
      { ...cargo, inTok: 2_147_483_648, eur: 0.002 },
    ])).rejects.toMatchObject({ code: '22003' });
    expect(await segundo.totalEur()).toBe(0);
    await expect(segundo.reserve(0.000001, 0.01)).resolves.toBeNull();

    await reservation.settle([{ ...cargo, eur: 0.002 }]);
    expect(await segundo.totalEur()).toBe(0.002);
    const siguiente = await segundo.reserve(0.008, 0.01);
    assert(siguiente);
    await siguiente.release();
  });
});

test.skipIf(!process.env.DATABASE_URL)('Postgres rechaza importes inválidos y permite reservar con saldo cero', async () => {
  await conPostgres(async (primero, segundo) => {
    await expect(primero.reserve(Infinity, 5)).rejects.toThrow('El gasto del modelo no es válido');
    await expect(primero.reserve(-0.01, 5)).rejects.toThrow('El gasto del modelo no es válido');
    const reservation = await segundo.reserve(0, 0);
    assert(reservation);
    await reservation.release();
    expect(await primero.totalEur()).toBe(0);
  });
});

test.skipIf(!process.env.DATABASE_URL)('Postgres reserva con un tope en notación exponencial sin perder microeuros', async () => {
  await conPostgres(async (primero, segundo) => {
    await expect(primero.reserve(1e21, 1e15)).resolves.toBeNull();
    const reservation = await primero.reserve(1e21, 1e21);
    assert(reservation);
    await expect(segundo.reserve(0.000001, 1e21)).resolves.toBeNull();
    await reservation.release();
  });
});

test.skipIf(!process.env.DATABASE_URL)('Postgres redondea reservas y cargos hacia arriba y el tope hacia abajo', async () => {
  await conPostgres(async (primero, segundo) => {
    await expect(primero.reserve(0.0000011, 0.000001)).resolves.toBeNull();
    await expect(primero.reserve(0.000002, 0.0000019)).resolves.toBeNull();
    const reservation = await primero.reserve(0.0000011, 0.000002);
    assert(reservation);
    await reservation.settle([{ ...cargo, eur: 0.0000011 }]);
    expect(await segundo.totalEur()).toBe(0.000002);
  });
});

test('D3_CONFIG_SUPERIOR_PERMITIDA autoriza una reserva con saldo de 5 € y tope de 6 €', async () => {
  const f = fixture();
  const spend = createMemorySpendStore();
  await spend.add({ ...cargo, eur: 5 });
  await expect(f.provider(spend, '6').complete(args)).resolves.toBe('');
  expect(await spend.totalEur()).toBeCloseTo(5.010001, 6);
});

property.prop([fc.integer({ min: 11_000, max: 50_000 }), fc.integer({ min: 2, max: 12 })], { seed: 208 })(
  'ninguna ráfaga concurrente contabiliza más que el presupuesto', async (margen, cantidad) => {
    const f = fixture();
    const spend = createMemorySpendStore();
    await spend.add({ ...cargo, eur: 5 - margen / 1_000_000 });
    await Promise.allSettled(Array.from({ length: cantidad }, () => f.provider({ ...spend }).complete(args)));
    expect(f.create.mock.calls.length).toBeGreaterThan(0);
    expect(await spend.totalEur()).toBeLessThanOrEqual(5);
  },
);

test.skipIf(!process.env.DATABASE_URL).each([1, 3])(
  'Postgres libera %i intentos fallidos y conserva solo el cargo que corresponde', async fallos => {
    await conPostgres(async (primero, segundo, pool) => {
      const f = fixture();
      const ids: string[] = [];
      let exitos = 0;
      f.create.mockImplementation(async () => {
        const { rows } = await pool.query<{ id: string }>('SELECT id FROM llm_spend_reservations');
        expect(rows).toHaveLength(1);
        const [held] = rows;
        assert(held);
        ids.push(held.id);
        if (ids.length <= fallos) throw Anthropic.APIError.generate(500, undefined, 'fallo', new Headers());
        exitos++;
        return { content: [], stop_reason: 'end_turn', usage: { input_tokens: 90, output_tokens: 1 } };
      });
      const result = f.provider(primero).complete(args);
      if (fallos === 1) await expect(result).resolves.toBe('');
      else await expect(result).rejects.toMatchObject({
        causa: { sitio: 'conexion', clase: 'InternalServerError', estadoHttp: 500 },
      });
      expect(exitos).toBe(fallos === 1 ? 1 : 0);
      expect(ids).toHaveLength(fallos === 1 ? 2 : 3);
      expect(new Set(ids).size).toBe(ids.length);
      expect(await segundo.totalEur()).toBe(exitos * 0.000091);
      expect((await pool.query('SELECT id FROM llm_spend_reservations')).rows).toEqual([]);
      expect((await pool.query('SELECT id FROM llm_spend')).rows).toHaveLength(exitos);
    });
  },
);

test.skipIf(!process.env.DATABASE_URL)('Postgres deniega el reintento si otro pool agotó el saldo tras la liberación', async () => {
  await conPostgres(async (primero, segundo, pool) => {
    const f = fixture();
    f.create.mockRejectedValueOnce(Anthropic.APIError.generate(500, undefined, 'fallo', new Headers()));
    const spend: SpendStore = {
      ...primero,
      async reserve(eur, budget) {
        const held = await primero.reserve(eur, budget);
        if (!held) return null;
        return {
          settle: held.settle,
          async release() {
            await held.release();
            const concurrente = await segundo.reserve(5, 5);
            assert(concurrente);
            await concurrente.settle([{ ...cargo, eur: 5 }]);
          },
        };
      },
    };
    await expect(f.provider(spend).complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(f.create).toHaveBeenCalledTimes(1);
    expect(await primero.totalEur()).toBe(5);
    expect((await pool.query('SELECT id FROM llm_spend_reservations')).rows).toEqual([]);
  });
});

test.skipIf(!process.env.DATABASE_URL)('Sonnet factura en el mismo esquema y se detiene por el gasto de Haiku', async () => {
  await conPostgres(async (spend, mismoSaldo, pool) => {
    const config = {
      ...env, LLM_REDACTOR_MODEL: 'claude-sonnet-5-5', ANTHROPIC_BUDGET_EUR: '0.045',
      ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2', ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
    };
    const { create } = fixture();
    const client = { messages: { create }, beta: { messages: { create: vi.fn() } } };
    const general = createProvider(config, { spend, client });
    const redactor = createProvider(config, { spend: mismoSaldo, client, general }, 'redactor');
    await general.complete(args);
    await redactor.complete(args);
    await expect(redactor.complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(create).toHaveBeenCalledTimes(2);
    const { rows } = await pool.query('SELECT model, eur::float8 AS eur FROM llm_spend ORDER BY id');
    expect(rows).toEqual([
      { model: 'claude-haiku-5-5', eur: 0.010001 },
      { model: 'claude-sonnet-5-5', eur: 0.02001 },
    ]);
  });
});
