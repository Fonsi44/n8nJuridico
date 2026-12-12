import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { ejecutarCopia, type RepositorioCopiaBoe } from '../../../src/sources/boe/copia';
import lau from '../../fixtures/boe/lau-metadatos.json';
import ley30 from '../../fixtures/boe/ley30-metadatos.json';

const id = lau.data[0]!.identificador;
const otro = ley30.data[0]!.identificador;
const texto = readFileSync(new URL('../../fixtures/boe/lau-texto.xml', import.meta.url), 'utf8');
const ficha = (meta = lau.data[0]!) => Response.json({ status: lau.status, data: { metadatos: meta } });
const lista = (...metas: unknown[]) => Response.json({ status: lau.status, data: metas });
const inicio = new Date('2026-12-11T22:00:00Z');

function preparar() {
  const repo = {
    fechaUltimaCopia: vi.fn<RepositorioCopiaBoe['fechaUltimaCopia']>().mockResolvedValue(null),
    revisionCopiada: vi.fn<RepositorioCopiaBoe['revisionCopiada']>().mockResolvedValue(null),
    guardar: vi.fn<RepositorioCopiaBoe['guardar']>().mockResolvedValue(true),
    marcarCopia: vi.fn<RepositorioCopiaBoe['marcarCopia']>().mockResolvedValue(),
    bytesDisco: vi.fn<RepositorioCopiaBoe['bytesDisco']>().mockResolvedValue(8192),
  };
  const fetch = vi.fn<typeof globalThis.fetch>();
  const dormir = vi.fn(async () => {});
  return { repo, fetch, dormir, ahora: () => inicio };
}

test('solicita toda la lista, guarda ficha y todos los bloques e informa las métricas', async () => {
  const deps = preparar();
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0]))
    .mockResolvedValueOnce(new Response(texto)).mockResolvedValueOnce(ficha());
  const result = await ejecutarCopia('completa', deps);
  expect(deps.fetch.mock.calls.map(([url]) => new URL(String(url)).pathname + new URL(String(url)).search)).toEqual([
    '/datosabiertos/api/legislacion-consolidada?limit=-1',
    '/datosabiertos/api/legislacion-consolidada/id/' + id + '/texto',
    '/datosabiertos/api/legislacion-consolidada/id/' + id,
  ]);
  expect(deps.repo.guardar).toHaveBeenCalledWith(
    expect.objectContaining({ id, fechaActualizacion: lau.data[0]!.fecha_actualizacion }),
    expect.arrayContaining([expect.objectContaining({ normaId: id, blockId: 'a9' })]),
  );
  expect(deps.repo.marcarCopia).toHaveBeenCalledWith(inicio);
  expect(result).toMatchObject({
    estado: 'completa', normas: 1, bloques: 90, bytesDisco: 8192, peticiones: 3, errores: {},
  });
  expect(result.duracionMs).toBeGreaterThan(0);
  expect(result.peticionesPorSegundo).toBeCloseTo(3000 / result.duracionMs);
});

test('reanuda con una revisión igual o más nueva aunque use otro formato de fecha', async () => {
  const deps = preparar();
  deps.repo.revisionCopiada.mockResolvedValueOnce('2026-11-13T08:41:05.000Z')
    .mockResolvedValueOnce('20261211T000001Z');
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0], ley30.data[0]));
  expect(await ejecutarCopia('completa', deps)).toMatchObject({ omitidas: 2, normas: 0 });
  expect(deps.fetch).toHaveBeenCalledTimes(1);
});

test.each([403, 429])('un HTTP %i aborta las otras descargas y evita nuevos trabajos', async code => {
  const deps = preparar();
  const tercero = { ...lau.data[0]!, identificador: 'otra-norma' };
  let abortada = false;
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0], ley30.data[0], tercero))
    .mockImplementationOnce(async (_url, init) => new Promise((_resolve, reject) => {
      init!.signal!.addEventListener('abort', () => {
        abortada = true;
        reject(init!.signal!.reason);
      });
    }))
    .mockResolvedValueOnce(new Response(null, { status: code }));
  const result = await ejecutarCopia('completa', { ...deps, concurrencia: 2 });
  expect(result).toMatchObject({ estado: 'parada', errores: { [code]: 1 }, peticiones: 3 });
  expect(abortada).toBe(true);
  expect(deps.repo.guardar).not.toHaveBeenCalled();
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test('reintenta 5xx con tres esperas crecientes y conserva todos los códigos en el informe', async () => {
  const deps = preparar();
  for (const status of [500, 502, 503]) deps.fetch.mockResolvedValueOnce(new Response(null, { status }));
  deps.fetch.mockResolvedValueOnce(lista());
  expect(await ejecutarCopia('completa', deps)).toMatchObject({
    estado: 'completa', errores: { 500: 1, 502: 1, 503: 1 }, peticiones: 4,
  });
  expect(deps.dormir.mock.calls).toEqual([[1000, expect.any(AbortSignal)],
    [2000, expect.any(AbortSignal)], [4000, expect.any(AbortSignal)]]);
});

test('un timeout durante el cuerpo también se reintenta y agota tras tres esperas', async () => {
  const deps = preparar();
  deps.fetch.mockImplementation(async (_url, init) => new Response(new ReadableStream({
    start: controller => init!.signal!.addEventListener('abort', () => controller.error(init!.signal!.reason)),
  })));
  expect(await ejecutarCopia('completa', { ...deps, timeoutMs: 5 })).toMatchObject({
    estado: 'incompleta', errores: { timeout: 4 }, peticiones: 4,
  });
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test('sincroniza con solape desde la última copia y conserva el punto de avance al fallar una ficha', async () => {
  const deps = preparar();
  deps.repo.fechaUltimaCopia.mockResolvedValue(new Date('2026-12-09T23:59:59Z'));
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0], ley30.data[0]))
    .mockResolvedValueOnce(new Response(texto)).mockResolvedValueOnce(ficha())
    .mockResolvedValueOnce(new Response(texto))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  expect(await ejecutarCopia('incremental', { ...deps, concurrencia: 1 })).toMatchObject({
    estado: 'incompleta', normas: 1, fallidas: 1, errores: { 404: 1 },
  });
  expect(new URL(String(deps.fetch.mock.calls[0]![0])).search).toBe('?limit=-1&from=20261208');
  expect(String(deps.fetch.mock.calls[4]![0])).toContain(otro);
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test('una sincronización sin punto de avance exige una copia completa', async () => {
  const deps = preparar();
  expect(await ejecutarCopia('incremental', deps)).toMatchObject({
    estado: 'incompleta', errores: { configuracion: 1 },
    incidencias: [{ norma: null, detalle: expect.stringContaining('copia completa') }],
  });
  expect(deps.fetch).not.toHaveBeenCalled();
});

test('limita por defecto a cuatro descargas aunque queden más normas en la cola', async () => {
  const deps = preparar();
  const entradas = Array.from({ length: 5 }, (_, i) => ({ ...lau.data[0]!, identificador: 'norma-' + i }));
  const pendientes: Array<(r: Response) => void> = [];
  deps.fetch.mockResolvedValueOnce(lista(...entradas)).mockImplementation(
    async () => new Promise(resolve => pendientes.push(resolve)),
  );
  const copia = ejecutarCopia('completa', deps);
  await vi.waitFor(() => expect(pendientes).toHaveLength(4));
  pendientes[0]!(new Response('error', { status: 404 }));
  await vi.waitFor(() => expect(pendientes).toHaveLength(5));
  for (const resolver of pendientes.slice(1)) resolver(new Response(null, { status: 404 }));
  expect(await copia).toMatchObject({ estado: 'incompleta', fallidas: 5, errores: { 404: 5 } });
});

test('valida la configuración antes de consultar la fuente', async () => {
  const deps = preparar();
  for (const concurrencia of [0, 1.5]) {
    await expect(ejecutarCopia('completa', { ...deps, concurrencia })).rejects.toThrow('entero positivo');
  }
  expect(deps.fetch).not.toHaveBeenCalled();
});

test.each([
  { identificador: 'otra-norma' },
  { fecha_actualizacion: '20261113T084104Z' },
  { fecha_actualizacion: 'fecha incoherente' },
])('rechaza una ficha incompatible con la lista %o', async cambio => {
  const deps = preparar();
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0])).mockResolvedValueOnce(new Response(texto))
    .mockResolvedValueOnce(ficha({ ...lau.data[0]!, ...cambio }));
  expect(await ejecutarCopia('completa', deps)).toMatchObject({
    estado: 'incompleta', normas: 0, fallidas: 1, errores: { datos: 1 }, peticiones: 3,
  });
  expect(deps.repo.guardar).not.toHaveBeenCalled();
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test.each([null, '20261113T084104Z', '20261113T084105Z'])(
  'al detectar una ficha concurrente verifica que exista una copia completa suficiente: %s', async revision => {
    const deps = preparar();
    deps.repo.revisionCopiada.mockResolvedValueOnce(null).mockResolvedValueOnce(revision);
    deps.repo.guardar.mockResolvedValue(false);
    deps.fetch.mockResolvedValueOnce(lista(lau.data[0]))
      .mockResolvedValueOnce(new Response(texto)).mockResolvedValueOnce(ficha());
    const omitidas = Number(revision === '20261113T084105Z');
    expect(await ejecutarCopia('completa', deps)).toMatchObject({
      estado: omitidas ? 'completa' : 'incompleta', omitidas, normas: 0, fallidas: 1 - omitidas,
    });
  },
);

test('informa los errores de red, JSON y Postgres sin avanzar el punto de sincronización', async () => {
  const deps = preparar();
  deps.repo.bytesDisco.mockRejectedValue(new Error('Postgres indisponible'));
  const opts = { ...deps, concurrencia: 1 };
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0], ley30.data[0]))
    .mockRejectedValueOnce(new TypeError('conexión cerrada'))
    .mockResolvedValueOnce(new Response(texto)).mockResolvedValueOnce(new Response('{'));
  expect(await ejecutarCopia('completa', opts)).toMatchObject({
    estado: 'incompleta', errores: { postgres: 1, red: 1, json: 1 }, bytesDisco: null, fallidas: 2,
  });
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test('los valores por defecto usan el reloj del sistema y la primera espera de un segundo', async () => {
  const deps = preparar();
  deps.fetch.mockResolvedValueOnce(new Response(null, { status: 500 })).mockResolvedValueOnce(lista());
  expect(await ejecutarCopia('completa', { repo: deps.repo, fetch: deps.fetch })).toMatchObject({
    estado: 'completa', peticiones: 2, errores: { 500: 1 },
  });
  expect(deps.repo.marcarCopia).toHaveBeenCalledWith(expect.any(Date));
});

test('si la ficha posterior al texto anuncia un cambio, descarga y confirma la nueva revisión', async () => {
  const deps = preparar();
  const actual = { ...lau.data[0]!, fecha_actualizacion: '20261211T180000Z',
    fecha_derogacion: '20261211', estatus_derogacion: 'S', vigencia_agotada: 'S' };
  const textoActual = texto.replace('JUAN CARLOS I', 'TEXTO ACTUALIZADO');
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0]))
    .mockResolvedValueOnce(new Response(texto))
    .mockResolvedValueOnce(ficha(actual))
    .mockResolvedValueOnce(new Response(textoActual))
    .mockResolvedValueOnce(ficha(actual));
  expect(await ejecutarCopia('completa', deps)).toMatchObject({ estado: 'completa', normas: 1, peticiones: 5 });
  expect(deps.repo.guardar).toHaveBeenCalledWith(
    expect.objectContaining({
      fechaActualizacion: actual.fecha_actualizacion, fechaDerogacion: '2026-12-11', derogada: true,
    }),
    expect.arrayContaining([expect.objectContaining({ versions: expect.arrayContaining([
      expect.objectContaining({ text: expect.stringContaining('TEXTO ACTUALIZADO') }),
    ]) })]),
  );
});

test('si la revisión vuelve a cambiar, no guarda el texto ni acredita el lote', async () => {
  const deps = preparar();
  const actual = { ...lau.data[0]!, fecha_actualizacion: '20261211T180000Z' };
  deps.fetch.mockResolvedValueOnce(lista(lau.data[0]))
    .mockResolvedValueOnce(new Response(texto))
    .mockResolvedValueOnce(ficha(actual))
    .mockResolvedValueOnce(new Response(texto))
    .mockResolvedValueOnce(ficha({ ...actual, fecha_actualizacion: '20261211T180001Z' }));
  expect(await ejecutarCopia('completa', deps)).toMatchObject({
    estado: 'incompleta', normas: 0, fallidas: 1, errores: { datos: 1 }, peticiones: 5,
  });
  expect(deps.repo.guardar).not.toHaveBeenCalled();
  expect(deps.repo.marcarCopia).not.toHaveBeenCalled();
});

test.each(['completa', 'incremental'] as const)('sin Postgres informa del fallo antes de acceder al BOE (%s)', async modo => {
  const deps = preparar();
  deps.repo.fechaUltimaCopia.mockRejectedValue(new Error('Falta la migración'));
  expect(await ejecutarCopia(modo, deps)).toMatchObject({
    estado: 'incompleta', errores: { postgres: 1 }, peticiones: 0,
    incidencias: [{ norma: null, detalle: 'Falta la migración' }],
  });
  expect(deps.fetch).not.toHaveBeenCalled();
});
