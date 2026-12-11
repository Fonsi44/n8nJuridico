// NUEVO-PORQUE: fija la caducidad, la revalidación y el aislamiento de la caché de fuentes.
import { createHash, randomUUID } from 'node:crypto';
import { fc, test as property } from '@fast-check/vitest';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { getNormaConTexto, queryHash, withCache } from '../../src/cache/cached-connector';
import { migrate } from '../../src/cache/migrate';
import { createMemoryCacheRepo, createPgCacheRepo } from '../../src/cache/repo';
import { parseIsoDate, type Block, type NormaMeta } from '../../src/domain/types';
import { SourceUnavailableError, type SourceConnector } from '../../src/sources/types';

const meta: NormaMeta = {
  source: 'boe', id: 'norma', titulo: 'Norma', rango: 'Ley', ambito: 'Estatal',
  fechaVigencia: parseIsoDate('2026-01-01'), vigenciaAgotada: false,
  fechaDerogacion: null, anulada: false, fechaActualizacion: '20261113T084105Z',
  url: 'https://www.boe.es/', urlEli: null,
};
const block: Block = {
  source: 'boe', normaId: meta.id, blockId: 'a9', titulo: 'Artículo 9',
  versions: [{
    idNorma: meta.id, fechaPublicacion: parseIsoDate('2025-12-31'),
    fechaVigencia: parseIsoDate('2026-01-01'), text: 'Primera redacción.',
  }],
};
const query = { tituloWords: ['a', 'b'], textoPhrases: ['plazo mínimo'] };

function setup() {
  let ms = Date.parse('2026-12-11T00:00:00Z');
  const advance = (delta: number) => { ms += delta; };
  const now = () => new Date(ms);
  const repo = createMemoryCacheRepo(now);
  const inner = {
    source: 'boe',
    getBlock: vi.fn<SourceConnector['getBlock']>().mockResolvedValue(block),
    getMetadata: vi.fn<SourceConnector['getMetadata']>().mockResolvedValue(meta),
    search: vi.fn<SourceConnector['search']>().mockResolvedValue([meta]),
    getIndex: vi.fn<SourceConnector['getIndex']>().mockResolvedValue([{ blockId: block.blockId, titulo: block.titulo }]),
    getFullText: vi.fn<SourceConnector['getFullText']>().mockResolvedValue([block]),
  } satisfies SourceConnector;
  const cached = withCache(inner, repo, { normaCheckTtlMs: 100, searchTtlMs: 200 });
  return { repo, inner, cached, advance, now };
}

test('reutiliza un bloque mientras la ficha está fresca', async () => {
  const { cached, inner, advance } = setup();
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(block);
  advance(99);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(block);
  expect(inner.getBlock).toHaveBeenCalledExactlyOnceWith(meta.id, block.blockId);
  expect(inner.getMetadata).toHaveBeenCalledExactlyOnceWith(meta.id);
});

test('descarga el bloque si la ficha cambia justo al vencer el TTL', async () => {
  const { cached, inner, advance } = setup();
  await cached.getBlock(meta.id, block.blockId);
  advance(100);
  inner.getMetadata.mockResolvedValue({ ...meta, fechaActualizacion: '20261211T000000Z' });
  const updated = { ...block, titulo: 'Nueva redacción' };
  inner.getBlock.mockResolvedValue(updated);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(updated);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(updated);
  expect(inner.getBlock).toHaveBeenCalledTimes(2);
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
});

test('putBlock es idempotente y devuelve una copia del valor', async () => {
  const { repo, now } = setup();
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toBeNull();
  await repo.putBlock(block);
  const first = await repo.getBlock('boe', meta.id, block.blockId);
  await repo.putBlock(block);
  expect(first).toEqual({ block, fetchedAt: now() });
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toEqual(first);
  first?.block.versions.pop();
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toEqual({ block, fetchedAt: now() });
});

test('usa la búsqueda hasta su vencimiento y luego la renueva', async () => {
  const { cached, repo, inner, advance } = setup();
  expect(await cached.search(query, 2)).toEqual([meta]);
  advance(199);
  expect(await cached.search(query, 2)).toEqual([meta]);
  expect(inner.search).toHaveBeenCalledExactlyOnceWith(query, 2);
  advance(1);
  expect(await repo.getSearch('boe', queryHash(query, 2))).toBeNull();
  inner.search.mockResolvedValue([]);
  expect(await cached.search(query, 2)).toEqual([]);
  expect(await cached.search(query, 2)).toEqual([]);
  expect(inner.search).toHaveBeenCalledTimes(2);
});

test('pide la ficha ausente y conserva el bloque capturado después de la actualización', async () => {
  const { repo, cached, inner, advance, now } = setup();
  await repo.putBlock(block);
  advance(100);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(block);
  expect(inner.getMetadata).toHaveBeenCalledExactlyOnceWith(meta.id);
  expect(inner.getBlock).not.toHaveBeenCalled();
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toEqual({ block, fetchedAt: now() });
  expect(await repo.getNorma('boe', meta.id)).toEqual({ meta, fetchedAt: now() });
});

test('revalidar la misma fecha renueva la ficha y el bloque', async () => {
  const { cached, inner, repo, advance, now } = setup();
  await cached.getBlock(meta.id, block.blockId);
  advance(100);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(block);
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
  expect(inner.getBlock).toHaveBeenCalledTimes(1);
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toEqual({ block, fetchedAt: now() });
});

test('getMetadata usa el TTL y una actualización invalida los bloques anteriores', async () => {
  const { cached, inner, repo, advance } = setup();
  await cached.getBlock(meta.id, block.blockId);
  expect(await cached.getMetadata(meta.id)).toEqual(meta);
  expect(inner.getMetadata).toHaveBeenCalledTimes(1);
  advance(100);
  const updated = { ...meta, fechaActualizacion: '20261211T000000Z' };
  inner.getMetadata.mockResolvedValue(updated);
  expect(await cached.getMetadata(meta.id)).toEqual(updated);
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toBeNull();
});

test.each(['20261212T000000Z', 'fecha desconocida'])('con ficha ausente y revisión %s vuelve a pedir el bloque', async fechaActualizacion => {
  const { repo, cached, inner } = setup();
  await repo.putBlock(block);
  inner.getMetadata.mockResolvedValue({ ...meta, fechaActualizacion });
  await cached.getBlock(meta.id, block.blockId);
  expect(inner.getBlock).toHaveBeenCalledExactlyOnceWith(meta.id, block.blockId);
});

test('hash SHA-256 estable y sensible al orden y al límite', () => {
  const expected = createHash('sha256')
    .update('{"tituloWords":["a","b"],"textoPhrases":["plazo mínimo"],"limit":2}').digest('hex');
  expect(queryHash(query, 2)).toBe(expected);
  expect(queryHash({ ...query }, 2)).toBe(expected);
  expect(queryHash({ ...query, tituloWords: ['b', 'a'] }, 2)).not.toBe(expected);
  expect(queryHash(query, 3)).not.toBe(expected);
});

test('propaga errores del conector sin guardar resultados parciales', async () => {
  const { cached, inner, repo } = setup();
  const error = new SourceUnavailableError('boe', 503);
  inner.getBlock.mockRejectedValue(error);
  inner.search.mockRejectedValue(error);
  await expect(cached.getBlock(meta.id, block.blockId)).rejects.toBe(error);
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toBeNull();
  expect(await repo.getNorma('boe', meta.id)).toBeNull();
  await expect(cached.search(query, 2)).rejects.toBe(error);
  expect(await repo.getSearch('boe', queryHash(query, 2))).toBeNull();
  inner.getMetadata.mockRejectedValue(error);
  await expect(cached.getMetadata(meta.id)).rejects.toBe(error);
  expect(await repo.getNorma('boe', meta.id)).toBeNull();
});

test('delega índice y texto completo en cada llamada', async () => {
  const { cached, inner } = setup();
  for (let run = 0; run < 2; run += 1) {
    expect(await cached.getIndex(meta.id)).toEqual([{ blockId: block.blockId, titulo: block.titulo }]);
    expect(await cached.getFullText(meta.id)).toEqual([block]);
  }
  expect(inner.getIndex).toHaveBeenCalledTimes(2);
  expect(inner.getFullText).toHaveBeenCalledTimes(2);
});

test('revalida la fecha de derogación al recuperar texto completo con la ficha todavía en TTL', async () => {
  const { cached, inner, repo, advance } = setup();
  await cached.getMetadata(meta.id);
  advance(50);
  const derogada = { ...meta, fechaActualizacion: '20261211T000000Z', fechaDerogacion: parseIsoDate('2026-12-11') };
  const textoNuevo = { ...block, titulo: 'Texto consolidado' };
  inner.getMetadata.mockResolvedValue(derogada);
  inner.getFullText.mockResolvedValue([textoNuevo]);

  const recuperada = await getNormaConTexto(cached, meta.id);

  expect(recuperada).toEqual({ norma: derogada, blocks: [textoNuevo] });
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
  expect(await repo.getNorma(meta.source, meta.id)).toMatchObject({ meta: derogada });
});

test('una ficha anterior que termina más tarde no sustituye la ficha ni invalida sus bloques', async () => {
  const { cached, inner, repo } = setup();
  const solicitada = Promise.withResolvers<void>();
  const anterior = Promise.withResolvers<NormaMeta>();
  const derogada = {
    ...meta, fechaActualizacion: '2026-12-11T00:00:00.000Z', fechaDerogacion: parseIsoDate('2026-12-11'),
  };
  inner.getMetadata.mockImplementationOnce(() => {
    solicitada.resolve();
    return anterior.promise;
  }).mockResolvedValueOnce(derogada);

  const pendiente = cached.getMetadata(meta.id);
  await solicitada.promise;
  expect(await cached.getMetadata(meta.id)).toEqual(derogada);
  await repo.putBlock(block);
  anterior.resolve(meta);
  await pendiente;

  expect(await cached.getMetadata(meta.id)).toEqual(derogada);
  expect(await repo.getBlock(meta.source, meta.id, block.blockId)).toMatchObject({ block });
});

test('una descarga anterior no restaura el bloque debajo de una ficha más reciente', async () => {
  const { cached, inner } = setup();
  const solicitada = Promise.withResolvers<void>();
  const bloqueAnterior = Promise.withResolvers<Block>();
  inner.getBlock.mockImplementationOnce(() => {
    solicitada.resolve();
    return bloqueAnterior.promise;
  });

  const pendiente = cached.getBlock(meta.id, block.blockId);
  await solicitada.promise;
  const derogada = { ...meta, fechaActualizacion: '20261211T000000Z' };
  const nuevo = { ...block, titulo: 'Bloque de la revisión actual' };
  inner.getMetadata.mockResolvedValue(derogada);
  inner.getBlock.mockResolvedValue(nuevo);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(nuevo);
  bloqueAnterior.resolve(block);
  await pendiente;

  expect(await cached.getMetadata(meta.id)).toEqual(derogada);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(nuevo);
});

property.prop([fc.array(fc.integer({ min: 0, max: 31_535_999 }), { minLength: 1, maxLength: 12 })])(
  'la fecha guardada es la máxima para cualquier orden de llegada de las fichas',
  async segundos => {
    const repo = createMemoryCacheRepo();
    const inicio = Date.parse('2026-01-01');
    const marca = (delta: number) => new Date(inicio + delta * 1000).toISOString();
    for (const delta of segundos) await repo.putNorma({ ...meta, fechaActualizacion: marca(delta) });

    expect(await repo.getNorma(meta.source, meta.id)).toMatchObject({
      meta: { fechaActualizacion: marca(Math.max(...segundos)) },
    });
  },
);

test('una revisión con fecha válida reemplaza una desconocida y conserva su prioridad', async () => {
  const { repo } = setup();
  await repo.putNorma({ ...meta, fechaActualizacion: 'fecha desconocida' });
  await repo.putNorma(meta);
  await repo.putNorma({ ...meta, fechaActualizacion: '20261131T084105Z' });
  expect(await repo.getNorma(meta.source, meta.id)).toMatchObject({ meta });
});

test('la caché en memoria conserva el indicador de derogación sin fecha', async () => {
  const { repo } = setup();
  const derogada = { ...meta, derogada: true };
  await repo.putNorma(derogada);
  await repo.putSearch(meta.source, 'derogada', [derogada], 100);
  expect(await repo.getNorma(meta.source, meta.id)).toMatchObject({ meta: derogada });
  expect(await repo.getSearch(meta.source, 'derogada')).toEqual([derogada]);
});

test.skipIf(!process.env.DATABASE_URL)('el UPSERT de Postgres preserva la ficha más reciente y su bloque', async () => {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const repo = createPgCacheRepo(pool);
  const id = `test-${randomUUID()}`;
  const anterior = { ...meta, id };
  const actual = {
    ...anterior, fechaActualizacion: '2026-12-11T00:00:00.000Z', fechaDerogacion: parseIsoDate('2026-12-11'),
  };
  const texto = { ...block, normaId: id };
  try {
    await migrate(pool, 'db/migrations');
    await repo.putNorma(actual, texto);
    await repo.putNorma(anterior, { ...texto, titulo: 'Texto antiguo' });
    await repo.putNorma({ ...actual, fechaActualizacion: 'fecha desconocida' });

    expect(await repo.getNorma(meta.source, id)).toMatchObject({ meta: actual });
    expect(await repo.getBlock(meta.source, id, block.blockId)).toMatchObject({ block: texto });
    const posterior = { ...actual, fechaActualizacion: '20261211T000001Z' };
    await repo.putNorma(posterior);
    expect(await repo.getNorma(meta.source, id)).toMatchObject({ meta: posterior });
    expect(await repo.getBlock(meta.source, id, block.blockId)).toBeNull();
  } finally {
    try {
      await pool.query('DELETE FROM source_blocks WHERE source = $1 AND doc_id = $2', [meta.source, id]);
      await pool.query('DELETE FROM source_docs WHERE source = $1 AND doc_id = $2', [meta.source, id]);
    } finally {
      await pool.end();
    }
  }
});

test('descarga un bloque ausente y vuelve a pedir la ficha', async () => {
  const { cached, inner } = setup();
  await cached.getMetadata(meta.id);
  expect(await cached.getBlock(meta.id, block.blockId)).toEqual(block);
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
});

test('la primera ficha descarta un bloque anterior a su actualización y conserva los de otras normas', async () => {
  const { cached, repo, inner } = setup();
  const other = { ...block, normaId: 'otra-norma' };
  await repo.putBlock(block);
  await repo.putBlock(other);
  inner.getMetadata.mockResolvedValue({ ...meta, fechaActualizacion: '20261211T000001Z' });
  await cached.getMetadata(meta.id);
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toBeNull();
  expect(await repo.getBlock('boe', other.normaId, other.blockId)).toMatchObject({ block: other });
});

test('rechaza una marca de actualización normalizada por Date a otro día', async () => {
  const { cached, repo, inner } = setup();
  await repo.putBlock(block);
  inner.getMetadata.mockResolvedValue({ ...meta, fechaActualizacion: '20261131T084105Z' });
  await cached.getBlock(meta.id, block.blockId);
  expect(inner.getBlock).toHaveBeenCalledTimes(1);
});

test('el adaptador de Postgres valida JSON y fechas al leer y parametriza las escrituras', async () => {
  const pool = new pg.Pool();
  const repo = createPgCacheRepo(pool);
  const now = new Date('2026-12-11T00:00:00Z');
  const query = vi.spyOn(pool, 'query');
  const respond = (...rows: object[]) => query.mockImplementationOnce(async () => ({ rows }));

  respond();
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toBeNull();
  respond({ titulo: block.titulo, versions: block.versions, fetched_at: now });
  expect(await repo.getBlock('boe', meta.id, block.blockId)).toEqual({ block, fetchedAt: now });
  respond({ titulo: block.titulo, versions: [{ ...block.versions[0], fechaVigencia: '2026-02-30' }], fetched_at: now });
  await expect(repo.getBlock('boe', meta.id, block.blockId)).rejects.toThrow('Fecha de calendario');

  respond();
  expect(await repo.getNorma('boe', meta.id)).toBeNull();
  respond({ metadata: meta, fetched_at: now });
  expect(await repo.getNorma('boe', meta.id)).toEqual({ meta, fetchedAt: now });
  respond({ metadata: { ...meta, fechaVigencia: '2026-01' }, fetched_at: now });
  await expect(repo.getNorma('boe', meta.id)).rejects.toThrow('Formato de fecha');

  respond();
  expect(await repo.getSearch('boe', 'hash')).toBeNull();
  respond({ results: [meta] });
  expect(await repo.getSearch('boe', 'hash')).toEqual([meta]);
  respond({ results: { id: meta.id } });
  await expect(repo.getSearch('boe', 'hash')).rejects.toThrow();

  respond();
  await repo.putBlock(block);
  expect(query).toHaveBeenLastCalledWith(expect.stringContaining('ON CONFLICT (source, doc_id, block_id)'),
    ['boe', meta.id, block.blockId, block.titulo, JSON.stringify(block.versions)]);
  respond();
  await repo.putSearch('boe', 'hash', [meta], 200);
  expect(query).toHaveBeenLastCalledWith(expect.stringContaining('ON CONFLICT (source, query_hash)'),
    ['boe', 'hash', JSON.stringify([meta]), 200]);
  await pool.end();
});

test('Postgres escribe los bloques con la ficha aceptada en la misma transacción', async () => {
  const pool = new pg.Pool();
  const repo = createPgCacheRepo(pool);
  const client = {
    query: vi.fn<(sql: string, values?: unknown[]) => Promise<{ rows: object[] }>>(),
    release: vi.fn(),
  };
  vi.spyOn(pool, 'connect').mockImplementation(async () => client);
  client.query.mockImplementation(async sql => ({ rows: sql.includes('SELECT 1 FROM accepted') ? [{}] : [] }));
  await repo.putNorma(meta, block);
  expect(client.query.mock.calls).toEqual([
    ['BEGIN'],
    [expect.stringContaining('pg_advisory_xact_lock'), [meta.source, meta.id]],
    [expect.stringContaining('ON CONFLICT (source, doc_id)'),
      [meta.source, meta.id, JSON.stringify(meta), meta.fechaActualizacion, new Date('2026-11-13T08:41:05Z')]],
    [expect.stringContaining('ON CONFLICT (source, doc_id, block_id)'),
      [block.source, block.normaId, block.blockId, block.titulo, JSON.stringify(block.versions)]],
    ['COMMIT'],
  ]);
  expect(client.release).toHaveBeenCalledOnce();

  client.query.mockClear().mockResolvedValue({ rows: [] });
  await repo.putNorma(meta, block);
  expect(client.query).toHaveBeenCalledTimes(4);
  expect(client.query).toHaveBeenLastCalledWith('COMMIT');

  client.query.mockClear().mockImplementation(async sql => {
    if (sql.includes('INSERT INTO source_blocks')) throw new Error('fallo de bloque');
    return { rows: [{}] };
  });
  await expect(repo.putNorma(meta, block)).rejects.toThrow('fallo de bloque');
  expect(client.query).toHaveBeenLastCalledWith('ROLLBACK');
  expect(client.release).toHaveBeenCalledTimes(3);
  await pool.end();
});

test('el repositorio en memoria usa el reloj del sistema por defecto', async () => {
  const repo = createMemoryCacheRepo();
  await repo.putSearch('boe', 'hash', [meta], 60_000);
  expect(await repo.getSearch('boe', 'hash')).toEqual([meta]);
});
