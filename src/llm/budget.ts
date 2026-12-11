// NUEVO-PORQUE: centraliza el cálculo y la persistencia del gasto en euros.
import type { Pool } from 'pg';

export interface SpendStore {
  totalEur(): Promise<number>;
  add(e: { provider: string; model: string; inTok: number; outTok: number; eur: number }): Promise<void>;
}

export function eurCost(inTok: number, outTok: number, priceInPerMTok: number, priceOutPerMTok: number): number {
  return (inTok * priceInPerMTok + outTok * priceOutPerMTok) / 1_000_000;
}

export function createPgSpendStore(pool: Pool): SpendStore {
  return {
    async totalEur() {
      const { rows } = await pool.query<{ total: string }>('SELECT COALESCE(SUM(eur), 0) AS total FROM llm_spend');
      return Number(rows[0]?.total);
    },
    async add({ provider, model, inTok, outTok, eur }) {
      // La columna admite seis decimales. Redondear hacia arriba evita infracontabilizar el gasto.
      await pool.query(
        `INSERT INTO llm_spend (provider, model, input_tokens, output_tokens, eur)
         VALUES ($1, $2, $3, $4, ceil($5::numeric * 1000000) / 1000000)`,
        [provider, model, inTok, outTok, eur],
      );
    },
  };
}

export function createMemorySpendStore(): SpendStore {
  let total = 0;
  return {
    async totalEur() {
      return total;
    },
    async add({ eur }) {
      total += eur;
    },
  };
}
