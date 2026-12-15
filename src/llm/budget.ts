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

interface ReservationIdentity {
  id: string;
  micros: string;
  at: string;
}

interface PgSpendStore extends SpendStore {
  /** Solo tras comprobar externamente el fin de la llamada y todos sus cargos ([] confirma coste cero). */
  reconcile(reservation: ReservationIdentity, confirmation: {
    completed: true;
    confirmedCharges: readonly Charge[];
  }): Promise<void>;
}

// UTC con seis decimales. Pasar por Date perdería los microsegundos de la reserva.
const exactTime = `to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

export function createPgSpendStore(pool: Pool, onCharge?: (micros: bigint) => void): PgSpendStore {
  async function settle({ id, micros: amount, at }: ReservationIdentity, charges: readonly Charge[]) {
    if (!Array.isArray(charges)) throw new Error('Falta confirmar la llamada y sus cargos');
    // La colección recibida no debe decidir qué cargos llegan al libro.
    const length = charges.length;
    if (!Number.isInteger(length) || length < 0 || length > 0xffff_ffff) {
      throw new Error('Falta confirmar la llamada y sus cargos');
    }
    const values = [];
    for (let i = 0; i < length; i++) {
      const { provider, model, inTok, outTok, eur } = charges[i]!;
      values.push({ provider, model, inTok, outTok, micros: micros(eur, true).toString() });
    }
    // La fila de resultado depende del DELETE incluso si no hay cargos que insertar.
    const { rows } = await pool.query<{ micros: string }>(
      `WITH held AS (
         DELETE FROM llm_spend_reservations
         WHERE id::text = $1 AND micros::text = $2 AND ${exactTime} = $3
         RETURNING id
       ), posted AS (
         INSERT INTO llm_spend (provider, model, input_tokens, output_tokens, eur)
         SELECT e.provider, e.model, e."inTok", e."outTok", e.micros / 1000000
         FROM held CROSS JOIN jsonb_to_recordset($4::jsonb)
         AS e(provider text, model text, "inTok" int, "outTok" int, micros numeric)
         RETURNING eur
       )
       SELECT (SELECT COALESCE(SUM(eur), 0) * 1000000 FROM posted)::bigint::text AS micros FROM held`,
      [id, amount, at, JSON.stringify(values)],
    );
    if (!rows[0]) throw new Error('Reserva ausente');
    onCharge?.(BigInt(rows[0].micros));
  }
  return {
    async reconcile(reservation, confirmation) {
      if (confirmation.completed !== true) {
        throw new Error('Falta confirmar la llamada y sus cargos');
      }
      await settle(reservation, confirmation.confirmedCharges);
    },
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
      onCharge?.(BigInt(rows[0]!.micros));
    },
    async reserve(eur, budget) {
      const amount = micros(eur, true).toString();
      const limit = micros(budget, false).toString();
      const client = await pool.connect();
      let held: ReservationIdentity | undefined;
      try {
        await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
        // La consulta siguiente obtiene su snapshot después de adquirir el bloqueo.
        await client.query('LOCK TABLE llm_spend_reservations IN SHARE ROW EXCLUSIVE MODE');
        const { rows } = await client.query<ReservationIdentity>(
          `INSERT INTO llm_spend_reservations (micros)
           SELECT $1::numeric
           WHERE (SELECT COALESCE(SUM(eur), 0) * 1000000 FROM llm_spend)
               + (SELECT COALESCE(SUM(micros), 0) FROM llm_spend_reservations) + $1::numeric <= $2::numeric
           RETURNING id::text, micros::text, ${exactTime} AS at`, [amount, limit],
        );
        held = rows[0];
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
      if (!held) return null;
      const reservation = held;
      return {
        settle: (charges) => settle(reservation, charges),
        async release() {
          await pool.query('DELETE FROM llm_spend_reservations WHERE id = $1', [reservation.id]);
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
