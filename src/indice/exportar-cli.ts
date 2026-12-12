import { parseArgs } from 'node:util';
import pg from 'pg';
import { parseIsoDate } from '../domain/types';
import { exportarCopia } from './exportar';

async function main() {
  const { values, positionals } = parseArgs({
    options: { fecha: { type: 'string' } },
    allowPositionals: true,
  });
  const [salida] = positionals;
  if (positionals.length !== 1 || !salida || values.fecha === undefined) {
    throw new Error('Uso: pnpm indice:exportar <salida.jsonl> --fecha AAAA-MM-DD');
  }
  const fecha = parseIsoDate(values.fecha);
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString?.trim()) throw new Error('Falta DATABASE_URL');

  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 10_000 });
  try {
    await exportarCopia(pool, salida, fecha);
  } finally {
    await pool.end();
  }
}

try {
  await main();
  process.exitCode = 0;
} catch (error) {
  console.error(String(error));
  process.exitCode = 1;
}
