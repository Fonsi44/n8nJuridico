// NUEVO-PORQUE: verifica el contrato HTTP del BOE con reloj y transporte controlados.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createBoeConnector } from '../../../src/sources/boe/client';
import { SourceUnavailableError } from '../../../src/sources/types';

const lau = 'BOE-A-1994-26003';
const base = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada';
const q = { tituloWords: ['arrendamientos'], textoPhrases: ['plazo mínimo'] };
const ok = (name = 'busqueda-lau.json') =>
  new Response(readFileSync(new URL(`../../fixtures/boe/${name}`, import.meta.url), 'utf8'));
const url = (input: Parameters<typeof fetch>[0]) => new URL(String(input));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('espacia los inicios concurrentes con el intervalo predeterminado', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(async () => ok());
  const client = createBoeConnector({ fetch });
  const requests = Promise.all([client.search(q, 20), client.search(q, 20), client.search(q, 20)]);

  await vi.advanceTimersByTimeAsync(0);
  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(999);
  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(fetch).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(999);
  expect(fetch).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(fetch).toHaveBeenCalledTimes(3);
  await requests;
});

it.each([403, 404])('informa HTTP %i sin reintentar', async (status) => {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(new Response(null, { status }));
  const promise = createBoeConnector({ fetch }).search(q, 20);
  await expect(promise).rejects.toBeInstanceOf(SourceUnavailableError);
  await expect(promise).rejects.toMatchObject({ source: 'boe', status });
  expect(fetch).toHaveBeenCalledTimes(1);
});

it.each([200, 503])('reintenta el 503 una sola vez con segunda respuesta %i', async (status) => {
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(status === 200 ? ok() : new Response(null, { status }));
  const promise = createBoeConnector({ fetch, minIntervalMs: 25 }).search(q, 20);
  const check = status === 200
    ? expect(promise).resolves.toContainEqual(expect.objectContaining({ id: lau }))
    : expect(promise).rejects.toMatchObject({ source: 'boe', status: 503 });
  await vi.advanceTimersByTimeAsync(24);
  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  await check;
  expect(fetch).toHaveBeenCalledTimes(2);
});

it.each([['personalizado', 50], ['predeterminado', 10_000]] as const)(
  'aborta una petición con el timeout %s', async (mode, ms) => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation((_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      }),
    );
    const options = mode === 'personalizado' ? { timeoutMs: ms } : {};
    const promise = createBoeConnector({ fetch, ...options }).search(q, 20);
    const check = expect(promise).rejects.toMatchObject({ source: 'boe', status: 'timeout' });
    await vi.advanceTimersByTimeAsync(ms - 1);
    expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await check;
    expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);

it('envía consulta codificada, límite y cabeceras a cada endpoint', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockImplementationOnce(async () => ok())
    .mockImplementationOnce(async () => ok('lau-metadatos.json'))
    .mockImplementationOnce(async () => ok('lau-indice.xml'))
    .mockImplementationOnce(async () => ok('lau-a9.xml'))
    .mockImplementationOnce(async () => ok('lau-texto.xml'));
  const client = createBoeConnector({ fetch, minIntervalMs: 0 });
  expect(client.source).toBe('boe');
  const search = await client.search(q, 20);
  expect(search[0]?.id).toBe(lau);
  expect(await client.getMetadata(lau)).toMatchObject({ id: lau });
  expect(await client.getIndex(lau)).toContainEqual({ blockId: 'a9', titulo: 'Artículo 9' });
  expect(await client.getBlock(lau, 'a9')).toMatchObject({ blockId: 'a9', normaId: lau });
  expect(await client.getFullText(lau)).toHaveLength(90);

  const [address] = fetch.mock.calls[0]!;
  expect(url(address).searchParams.get('limit')).toBe('20');
  expect(url(address).searchParams.get('query')).toBe(JSON.stringify({
    query: { query_string: { query: 'titulo:arrendamientos and texto:"plazo mínimo"' } },
  }));
  expect(String(address)).toContain('%C3%AD');
  const endpoints = ['', `/id/${lau}/metadatos`, `/id/${lau}/texto/indice`, `/id/${lau}/texto/bloque/a9`, `/id/${lau}/texto`];
  expect(fetch.mock.calls).toHaveLength(endpoints.length);
  for (const [i, [input, init]] of fetch.mock.calls.entries()) {
    expect(url(input).href.split('?')[0]).toBe(base + endpoints[i]);
    const headers = new Headers(init?.headers);
    expect(headers.get('accept')).toBe(i < 2 ? 'application/json' : 'application/xml');
    expect(headers.get('user-agent')).toBe('chat-juridico-local/0.1');
  }
});

// Casos añadidos por la auditoría con Stryker (D27).
it('un 500 exacto también se reintenta una vez', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(ok());
  const promise = createBoeConnector({ fetch, minIntervalMs: 25 }).search(q, 20);
  await vi.advanceTimersByTimeAsync(25);
  await expect(promise).resolves.toContainEqual(expect.objectContaining({ id: lau }));
  expect(fetch).toHaveBeenCalledTimes(2);
});
