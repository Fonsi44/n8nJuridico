// NUEVO-PORQUE: aislar la copia y las cuatro migraciones para cada prueba de búsqueda y carga.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { test as base, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import { createPgBoeCopyRepo } from '../../src/cache/repo';
import { parseFullText, parseMetadata } from '../../src/sources/boe/parse';

export const fixture = (name: string) => readFileSync(new URL('../fixtures/boe/' + name, import.meta.url), 'utf8');
export const lau = parseMetadata(JSON.parse(fixture('lau-metadatos.json')));
export const blocks = parseFullText(lau.id, fixture('lau-texto.xml'));

export const test = base.extend<{ pool: pg.Pool }>({
  pool: async ({ task }, ejecutar) => {
    const schema = 't61_' + randomUUID().replaceAll('-', '');
    const url = new URL(process.env.DATABASE_URL!);
    url.searchParams.set('options', '-c search_path=' + schema);
    const pool = new pg.Pool({ connectionString: url.href, application_name: task.name });
    await pool.query('CREATE SCHEMA ' + schema);
    try {
      await migrate(pool, 'db/migrations');
      const repo = createPgBoeCopyRepo(pool);
      await repo.guardar(lau, blocks);
      await repo.marcarCopia(new Date(Date.now() - 60000));
      vi.stubEnv('DATABASE_URL', url.href);
      await ejecutar(pool);
    } finally {
      vi.unstubAllEnvs();
      await pool.query('DROP SCHEMA ' + schema + ' CASCADE');
      await pool.end();
    }
  },
});

export const cargar = async (pool: pg.Pool) => (await import('../../src/indice/cargar')).cargarIndice(pool);
