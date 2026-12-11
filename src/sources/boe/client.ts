// NUEVO-PORQUE: encapsula el acceso al BOE con negociación de formato y ritmo de peticiones.
import { SourceUnavailableError, type SourceConnector } from '../types';
import { buildQueryString, parseBlock, parseFullText, parseIndex, parseMetadata, parseSearch, rankNormas } from './parse';

const BASE = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada';

interface BoeDeps {
  fetch: typeof fetch;
  minIntervalMs?: number;
  timeoutMs?: number;
}

function createRateLimiter(interval: number) {
  let queue = Promise.resolve();
  let lastStart = -Infinity;

  return function waitForTurn() {
    queue = queue.then(async () => {
      const remaining = lastStart + interval - performance.now();
      if (remaining > 0) await new Promise(resolve => setTimeout(resolve, Math.ceil(remaining)));
      lastStart = performance.now();
    });
    return queue;
  };
}

export function createBoeConnector({
  fetch, minIntervalMs = 1000, timeoutMs = 10_000,
}: BoeDeps): SourceConnector {
  const waitForTurn = createRateLimiter(minIntervalMs);

  async function attempt<T>(path: string, accept: string, read: (response: Response) => Promise<T>): Promise<T> {
    await waitForTurn();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(BASE + path, {
        headers: { Accept: accept, 'User-Agent': 'chat-juridico-local/0.1' },
        signal: controller.signal,
      });
      if (!response.ok) throw new SourceUnavailableError('boe', response.status);
      return await read(response);
    } catch (error) {
      if (controller.signal.aborted) throw new SourceUnavailableError('boe', 'timeout');
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  async function request<T>(path: string, accept: string, read: (response: Response) => Promise<T>) {
    try {
      return await attempt(path, accept, read);
    } catch (error) {
      if (error instanceof SourceUnavailableError && typeof error.status === 'number' && error.status >= 500) {
        return attempt(path, accept, read);
      }
      throw error;
    }
  }

  const getJson = (path: string) => request<unknown>(path, 'application/json', response => response.json());
  const getXml = (path: string) => request(path, 'application/xml', response => response.text());
  const normaPath = (id: string) => `/id/${encodeURIComponent(id)}`;

  return {
    source: 'boe',
    async search(q, limit) {
      const query = JSON.stringify({ query: { query_string: { query: buildQueryString(q) } } });
      const params = new URLSearchParams({ query, limit: String(limit) });
      return rankNormas(parseSearch(await getJson(`?${params}`)));
    },
    async getIndex(id) {
      return parseIndex(await getXml(`${normaPath(id)}/texto/indice`));
    },
    async getBlock(id, blockId) {
      return parseBlock(id, await getXml(`${normaPath(id)}/texto/bloque/${encodeURIComponent(blockId)}`));
    },
    async getMetadata(id) {
      return parseMetadata(await getJson(`${normaPath(id)}/metadatos`));
    },
    async getFullText(id) {
      return parseFullText(id, await getXml(`${normaPath(id)}/texto`));
    },
  };
}
