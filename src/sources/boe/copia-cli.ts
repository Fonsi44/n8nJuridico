import { parseArgs } from 'node:util';
import pg from 'pg';
import { createPgBoeCopyRepo } from '../../cache/repo';
import { concurrenciaPorDefecto, ejecutarCopia } from './copia';

async function main() {
  const [modo, ...args] = process.argv.slice(2);
  if (modo !== 'completa' && modo !== 'incremental') {
    throw new Error('Usa pnpm boe:copiar o pnpm boe:sincronizar');
  }
  const { values } = parseArgs({
    args, options: { concurrencia: { type: 'string' }, 'tamano-pagina': { type: 'string' } },
  });
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString?.trim()) throw new Error('Falta DATABASE_URL');

  const concurrencia = Number(values.concurrencia ?? concurrenciaPorDefecto);
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 10_000, max: concurrencia + 2 });
  const parada = new AbortController();
  const detener = (senal: NodeJS.Signals) => parada.abort(new Error(senal));
  process.on('SIGINT', detener);
  process.on('SIGTERM', detener);
  try {
    const informe = await ejecutarCopia(modo, {
      repo: createPgBoeCopyRepo(pool),
      fetch: globalThis.fetch,
      concurrencia,
      tamanoPagina: values['tamano-pagina'] === undefined ? undefined : Number(values['tamano-pagina']),
      signal: parada.signal,
      informar: console.error,
    });
    console.log(JSON.stringify(informe, null, 2));
    return { completa: 0, incompleta: 1, parada: 2 }[informe.estado];
  } finally {
    try {
      await pool.end();
    } finally {
      process.off('SIGINT', detener);
      process.off('SIGTERM', detener);
    }
  }
}

try {
  process.exitCode = await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
