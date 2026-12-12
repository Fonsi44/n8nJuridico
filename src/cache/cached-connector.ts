// NUEVO-PORQUE: revalida bloques y fichas del conector oficial y reutiliza búsquedas recientes.
import { createHash } from 'node:crypto';
import type { Block, NormaMeta } from '../domain/types';
import type { SearchQuery, SourceConnector } from '../sources/types';
import { cacheNow, sourceUpdateDate, type CacheRepo } from './repo';

type NormaConTexto = { norma: NormaMeta; blocks: Block[] };
const lecturasConTexto = new WeakMap<SourceConnector, (normaId: string) => Promise<NormaConTexto>>();

export async function getNormaConTexto(connector: SourceConnector, normaId: string): Promise<NormaConTexto> {
  const leer = lecturasConTexto.get(connector);
  if (leer) return leer(normaId);

  const norma = await connector.getMetadata(normaId);
  return { norma, blocks: await connector.getFullText(normaId) };
}

export function queryHash({ tituloWords, textoPhrases }: SearchQuery, limit: number): string {
  return createHash('sha256').update(JSON.stringify({ tituloWords, textoPhrases, limit })).digest('hex');
}

function capturedAfterUpdate(fetchedAt: Date, sourceUpdatedAt: string): boolean {
  // Si falta la ficha anterior, el bloque solo se reutiliza si su captura
  // es posterior a la marca de actualización que facilita el BOE.
  const updated = sourceUpdateDate(sourceUpdatedAt);
  return updated !== null && fetchedAt >= updated;
}

export function withCache(
  inner: SourceConnector, repo: CacheRepo, opts: { normaCheckTtlMs: number; searchTtlMs: number },
): SourceConnector {
  const { source } = inner;
  const fresh = (fetchedAt: Date) => cacheNow(repo).getTime() - fetchedAt.getTime() < opts.normaCheckTtlMs;

  const cached: SourceConnector = {
    source,
    async getBlock(normaId, blockId) {
      const norma = await repo.getNorma(source, normaId);
      const cached = await repo.getBlock(source, normaId, blockId);
      if (cached && norma && fresh(norma.fetchedAt)) return cached.block;

      const meta = await inner.getMetadata(normaId);
      const block = cached && (norma
        ? meta.fechaActualizacion === norma.meta.fechaActualizacion
        : capturedAfterUpdate(cached.fetchedAt, meta.fechaActualizacion))
        ? cached.block : await inner.getBlock(normaId, blockId);
      await repo.putNorma(meta, block);
      return block;
    },
    async getMetadata(normaId) {
      const cached = await repo.getNorma(source, normaId);
      if (cached && fresh(cached.fetchedAt)) return cached.meta;

      const meta = await inner.getMetadata(normaId);
      await repo.putNorma(meta);
      return meta;
    },
    async search(query, limit) {
      const hash = queryHash(query, limit);
      const cached = await repo.getSearch(source, hash);
      if (cached !== null) return cached;

      const results = await inner.search(query, limit);
      await repo.putSearch(source, hash, results, opts.searchTtlMs);
      return results;
    },
    // El índice y el texto completo siempre se recuperan de la fuente.
    getIndex: normaId => inner.getIndex(normaId),
    getFullText: normaId => inner.getFullText(normaId),
  };

  lecturasConTexto.set(cached, async normaId => {
    const desde = new Date(cacheNow(repo).getTime() - opts.normaCheckTtlMs);
    const copia = await repo.getCopiaNorma?.(source, normaId, desde);
    if (copia) return copia;

    const recuperada = await getNormaConTexto(inner, normaId);
    await repo.putNorma(recuperada.norma);
    return recuperada;
  });
  return cached;
}
