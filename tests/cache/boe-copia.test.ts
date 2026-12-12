import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { ejecutarCopia } from '../../src/sources/boe/copia';
import { createPgBoeCopyRepo, createPgCacheRepo } from '../../src/cache/repo';
import { getNormaConTexto, withCache } from '../../src/cache/cached-connector';
import { migrate } from '../../src/cache/migrate';
import { resolveVigencia } from '../../src/core/vigencia';
import { parseIsoDate } from '../../src/domain/types';
import { parseMetadata } from '../../src/sources/boe/parse';
import lau from '../fixtures/boe/lau-metadatos.json';

const raw = lau.data[0]!;
const id = raw.identificador;
const ref = parseIsoDate('2026-12-12');
const xml = (ids: string[]) => new Response(
  '<response><status><code>200</code></status><data><texto>' +
  ids.map(b => `<bloque id="${b}" titulo="Artículo"><version id_norma="${id}" fecha_publicacion="19941125" fecha_vigencia="19950101"><p>Texto.</p></version></bloque>`).join('') +
  '</texto></data></response>',
);

test.skipIf(!process.env.DATABASE_URL)('Postgres sustituye la copia completa y la caché reconoce la derogación', async () => {
  const connectionString = process.env.DATABASE_URL;
  const admin = new pg.Pool({ connectionString });
  const schema = 'test_boe_' + randomUUID().replaceAll('-', '');
  const pool = new pg.Pool({ connectionString, options: '-c search_path=' + schema });
  const repo = createPgBoeCopyRepo(pool);
  const cache = createPgCacheRepo(pool);
  const fetch = vi.fn<typeof globalThis.fetch>();
  const sincronizada = new Date(Date.now() - 3_600_000);
  const fin = () => sincronizada;
  const ahora = () => new Date(fin().getTime() - 3_600_000);
  const red = vi.fn(async () => { throw new Error('La lectura debía usar la caché'); });
  const fuente = {
    source: 'boe' as const, getMetadata: red, getBlock: red, search: red, getFullText: red, getIndex: red,
  };
  const chat = withCache(fuente, cache, { normaCheckTtlMs: 86_400_000, searchTtlMs: 30_000 });
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`);
    await migrate(pool, 'db/migrations');
    await cache.putNorma(parseMetadata(lau));
    fetch.mockResolvedValueOnce(Response.json({ ...lau, data: [raw] }))
      .mockResolvedValueOnce(xml(['a2', 'a1'])).mockResolvedValueOnce(Response.json(lau));
    expect(await ejecutarCopia('completa', { repo, fetch, ahora })).toMatchObject({
      estado: 'completa', normas: 1, bloques: 2, peticiones: 3,
    });
    expect(await repo.bytesDisco()).toBeGreaterThan(0);
    const primera = await getNormaConTexto(chat, id);
    expect(primera.blocks.map(block => block.blockId)).toEqual(['a2', 'a1']);
    expect(resolveVigencia(primera.norma, primera.blocks[1]!, ref).kind).toBe('vigente');

    const derogada = { ...raw, estatus_derogacion: 'S', vigencia_agotada: 'S',
      fecha_derogacion: '20261211', fecha_actualizacion: '20261211T180000Z' };
    fetch.mockResolvedValueOnce(Response.json({ ...lau, data: [derogada] }))
      .mockResolvedValueOnce(xml(['a1'])).mockResolvedValueOnce(Response.json({ ...lau, data: [derogada] }));
    expect(await ejecutarCopia('incremental', { repo, fetch, ahora: fin })).toMatchObject({
      estado: 'completa', normas: 1, bloques: 1,
    });
    const pareja = await getNormaConTexto(chat, id);
    const guardada = pareja.norma;
    expect(pareja.blocks).toHaveLength(1);
    const bloque = pareja.blocks[0]!;
    expect(resolveVigencia(guardada, bloque, ref)).toEqual({ kind: 'norma_derogada', desde: '2026-12-11' });
    expect(red).not.toHaveBeenCalled();
    expect(await cache.getBlock('boe', id, 'a2')).toBeNull();
    expect(await repo.fechaUltimaCopia()).toEqual(fin());

    expect(await repo.guardar(parseMetadata(lau), [bloque])).toBe(false);
    const futura = { ...guardada, fechaActualizacion: '20261213T000000Z' };
    await expect(repo.guardar(futura, [bloque, bloque])).rejects.toThrow();
    expect(await chat.getMetadata(id)).toEqual(guardada);
    expect(await chat.getBlock(id, 'a1')).toEqual(bloque);
    expect(await repo.revisionCopiada(id)).toBe(guardada.fechaActualizacion);
    await repo.marcarCopia(ahora());
    expect(await repo.fechaUltimaCopia()).toEqual(fin());

    const vencida = withCache(fuente, cache, { normaCheckTtlMs: 1, searchTtlMs: 30_000 });
    await expect(getNormaConTexto(vencida, id)).rejects.toThrow('La lectura debía usar la caché');
    expect(red).toHaveBeenCalledOnce();
  } finally {
    await pool.end();
    try {
      await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await admin.end();
    }
  }
});
