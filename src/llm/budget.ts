// NUEVO-PORQUE: centraliza el cálculo y la persistencia del gasto en euros.
import type { Pool } from 'pg';

interface Charge { provider: string; model: string; inTok: number; outTok: number; eur: number; }

export interface SpendReservation {
  settle(charges: readonly Charge[]): Promise<void>;
  release(): Promise<void>;
}

export interface SpendStore {
  totalEur(): Promise<number>;
  add(entry: Charge): Promise<void>;
  reserve(eur: number, budget: number): Promise<SpendReservation | null>;
}

export function eurCost(inTok: number, outTok: number, priceInPerMTok: number, priceOutPerMTok: number): number {
  return (inTok * priceInPerMTok + outTok * priceOutPerMTok) / 1_000_000;
}

// El libro redondea cada cargo hacia arriba. El tope solo admite microeuros completos.
function micros(amount: number, up: boolean): bigint {
  if (!Number.isFinite(amount) || amount < 0) throw new Error('El gasto del modelo no es válido');
  // Los números de esta magnitud ya son enteros y toFixed usa notación exponencial.
  if (amount >= 1e21) return BigInt(amount) * 1_000_000n;
  const fixed = amount.toFixed(6);
  const rounded = Number(fixed);
  const difference = up ? Number(rounded < amount) : -Number(rounded > amount);
  return BigInt(fixed.replace('.', '')) + BigInt(difference);
}

export function createPgSpendStore(pool: Pool, onCharge?: (micros: bigint) => void): SpendStore {
  function recordCharges(rows: { micros: string }[]) {
    onCharge?.(rows.reduce((total, row) => total + BigInt(row.micros), 0n));
  }
  return {
    async totalEur() {
      const { rows } = await pool.query<{ total: string }>('SELECT COALESCE(SUM(eur), 0) AS total FROM llm_spend');
      return Number(rows[0]?.total);
    },
    async add({ provider, model, inTok, outTok, eur }) {
      // También permite importar cargos históricos.
      const { rows } = await pool.query<{ micros: string }>(
        `INSERT INTO llm_spend (provider, model, input_tokens, output_tokens, eur)
         VALUES ($1, $2, $3, $4, ceil($5::numeric * 1000000) / 1000000)
         RETURNING (eur * 1000000)::bigint::text AS micros`,
        [provider, model, inTok, outTok, eur],
      );
      recordCharges(rows);
    },
    async reserve(eur, budget) {
      const amount = micros(eur, true).toString();
      const limit = micros(budget, false).toString();
      const client = await pool.connect();
      let id: string | undefined;
      try {
        await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
        // La consulta siguiente obtiene su snapshot después de adquirir el bloqueo.
        await client.query('LOCK TABLE llm_spend_reservations IN SHARE ROW EXCLUSIVE MODE');
        const { rows } = await client.query<{ id: string }>(
          `INSERT INTO llm_spend_reservations (micros)
           SELECT $1::numeric
           WHERE (SELECT COALESCE(SUM(eur), 0) * 1000000 FROM llm_spend)
               + (SELECT COALESCE(SUM(micros), 0) FROM llm_spend_reservations) + $1::numeric <= $2::numeric
           RETURNING id`, [amount, limit],
        );
        id = rows[0]?.id;
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
      if (!id) return null;
      return {
        async settle(charges) {
          const values = charges.map(({ eur, ...entry }) => ({ ...entry, micros: micros(eur, true).toString() }));
          const { rows } = await pool.query<{ micros: string }>(
            `WITH held AS (DELETE FROM llm_spend_reservations WHERE id = $1 RETURNING id)
             INSERT INTO llm_spend (provider, model, input_tokens, output_tokens, eur)
             SELECT e.provider, e.model, e."inTok", e."outTok", e.micros / 1000000
             FROM held CROSS JOIN jsonb_to_recordset($2::jsonb)
             AS e(provider text, model text, "inTok" int, "outTok" int, micros numeric)
             RETURNING (eur * 1000000)::bigint::text AS micros`,
            [id, JSON.stringify(values)],
          );
          recordCharges(rows);
        },
        async release() {
          await pool.query('DELETE FROM llm_spend_reservations WHERE id = $1', [id]);
        },
      };
    },
  };
}

export function createMemorySpendStore(): SpendStore {
  let total = 0n;
  let reserved = 0n;
  return {
    async totalEur() {
      return Number(total) / 1_000_000;
    },
    async add({ eur }) {
      total += micros(eur, true);
    },
    async reserve(eur, budget) {
      const amount = micros(eur, true);
      if (total + reserved + amount > micros(budget, false)) return null;
      reserved += amount;
      let active = true;
      function finish(charge: bigint) {
        if (!active) return;
        total += charge;
        reserved -= amount;
        active = false;
      }
      return {
        async settle(charges) {
          finish(charges.reduce((sum, { eur }) => sum + micros(eur, true), 0n));
        },
        async release() {
          finish(0n);
        },
      };
    },
  };
}
