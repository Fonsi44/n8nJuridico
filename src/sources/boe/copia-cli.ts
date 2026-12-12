import { parseArgs } from 'node:util';
import pg from 'pg';
import { createPgBoeCopyRepo } from '../../cache/repo';
import { ejecutarCopia } from './copia';

async function main() {
  const [modo, ...args] = process.argv.slice(2);
  if (modo !== 'completa' && modo !== 'incremental') {
    throw new Error('Usa pnpm boe:copiar o pnpm boe:sincronizar');
  }
  const { values } = parseArgs({ args, options: { concurrencia: { type: 'string' } } });
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString?.trim()) throw new Error('Falta DATABASE_URL');

  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 10_000 });
  try {
    const informe = await ejecutarCopia(modo, {
      repo: createPgBoeCopyRepo(pool),
      fetch: globalThis.fetch,
      concurrencia: values.concurrencia === undefined ? undefined : Number(values.concurrencia),
    });
    console.log(JSON.stringify(informe, null, 2));
    return { completa: 0, incompleta: 1, parada: 2 }[informe.estado];
  } finally {
    await pool.end();
  }
}

try {
  process.exitCode = await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
