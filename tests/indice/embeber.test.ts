import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { embeber } from '../../src/indice/embeber';

const fixtures = new URL('../fixtures/openai-real/', import.meta.url);
const fixture = (nombre: string) => readFile(new URL(nombre, fixtures), 'utf8');
const json = async (nombre: string) => JSON.parse(await fixture(nombre));
const lineas = (texto: string) => texto.trimEnd().split('\n').map(linea => JSON.parse(linea));
const trozos = await fixture('trozos-3.jsonl');
const salida = lineas(await fixture('lote-salida.jsonl'));
const esperado = new Map(salida.map(fila => [fila.custom_id, fila.response.body.data[0].embedding]));
const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })));
});

async function rutas(contenido = trozos) {
  const dir = await mkdtemp(join(tmpdir(), 'embeber-'));
  dirs.push(dir);
  const entrada = join(dir, 'trozos.jsonl');
  await writeFile(entrada, contenido);
  return { entrada, directorio: join(dir, 'salida') };
}

type OpcionesApi = {
  cola?: boolean;
  consulta?: number;
  crear?: number;
  cortarCreacion?: boolean;
  ocultarCreacion?: boolean;
  cortarDescarga?: boolean;
  finales?: (n: number) => object;
  filas?: (n: number) => unknown[];
};

async function api(opciones: OpcionesApi = {}) {
  const [subido, creado, estado, final, finalVacio] = await Promise.all([
    json('fichero-subido.json'), json('lote-creado.json'), json('lote-estado.json'),
    json('lote-final.json'), json('lote-error-final.json'),
  ]);
  const solicitudes: { custom_id: string; method: string; url: string; body: Record<string, unknown> }[][] = [];
  const tamanos: number[] = [];
  const lotes: { id: string; metadata: unknown }[] = [];
  let consultas = 0;
  let creaciones = 0;
  let esperas = 0;
  function crearLote(init?: RequestInit) {
    const cuerpo = JSON.parse(String(init?.body));
    expect(new Headers(init?.headers).get('content-type')).toBe('application/json');
    expect(cuerpo).toMatchObject({ endpoint: '/v1/embeddings', completion_window: '24h' });
    creaciones++;
    if (opciones.cola && creaciones === 1) {
      return Response.json({ error: { code: 'token_limit_exceeded' } }, { status: 400 });
    }
    if (opciones.crear === creaciones) return new Response('denegado', { status: 401 });
    const lote = { ...creado, id: `batch-${lotes.length + 1}`, metadata: cuerpo.metadata, input_file_id: cuerpo.input_file_id };
    lotes.push(lote);
    if (opciones.cortarCreacion && creaciones === 1) throw new Error('red simulada');
    return Response.json(lote);
  }
  function consultarLote(ruta: URL) {
    consultas++;
    if (opciones.consulta === consultas) return new Response('denegado', { status: 401 });
    const id = ruta.pathname.split('/').at(-1)!;
    const n = Number(id.split('-').at(-1));
    if (consultas === 1 && !opciones.finales && !opciones.filas) return Response.json({ ...estado, id });
    return Response.json({
      ...(opciones.filas ? finalVacio : final), id, output_file_id: `file-salida-${n}`,
      ...opciones.finales?.(n),
    });
  }
  function listarOCrear(init?: RequestInit) {
    return init?.method === 'POST' ? crearLote(init) : Response.json({ data: opciones.ocultarCreacion ? [] : lotes, has_more: false });
  }
  const fetchFalso: typeof fetch = async (url, init) => {
    const ruta = new URL(String(url));
    expect(ruta.origin).toBe('https://api.openai.com');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sin-red');
    if (ruta.pathname === '/v1/files') {
      const datos = init?.body as FormData;
      expect(datos.get('purpose')).toBe('batch');
      const archivo = datos.get('file') as File;
      expect(archivo.name).toMatch(/^lote-\d+(?:-reintento-\d+)?\.jsonl$/);
      tamanos.push(archivo.size);
      solicitudes.push(lineas(await archivo.text()));
      return Response.json({ ...subido, id: `file-${solicitudes.length}` });
    }
    if (ruta.pathname === '/v1/batches') return listarOCrear(init);
    if (ruta.pathname.startsWith('/v1/batches/')) return consultarLote(ruta);
    const nombre = ruta.pathname.split('/').at(-2);
    const n = Number(nombre?.split('-').at(-1));
    expect(ruta.pathname).toBe(`/v1/files/${nombre}/content`);
    const filas = opciones.filas?.(n) ?? [...salida].reverse();
    const cuerpo = new ReadableStream({
      pull(control) {
        const fila = filas.shift();
        if (fila) control.enqueue(new TextEncoder().encode(JSON.stringify(fila) + '\n'));
        else if (opciones.cortarDescarga) control.error(new Error('descarga cortada'));
        else control.close();
      },
    });
    return new Response(cuerpo);
  };
  return {
    solicitudes, tamanos, lotes, creaciones: () => creaciones, esperas: () => esperas,
    config: { fetch: fetchFalso, clave: 'sin-red', topeUsd: 1, esperar: async () => { esperas++; } },
  };
}

async function artefactos(dir: string, sufijo: string) {
  const nombres = (await readdir(dir)).filter(nombre => nombre.endsWith(sufijo)).sort();
  return Promise.all(nombres.map(nombre => readFile(join(dir, nombre))));
}

test('120.000 entradas se envían en tres lotes antes de esperar su terminación', { timeout: 35_000 }, async () => {
  const entrada = Array.from({ length: 120_000 }, (_, i) => {
    const texto = String(i);
    return JSON.stringify({ id: texto, texto, sha256: createHash('sha256').update(texto).digest('hex') });
  }).join('\n');
  const modelo = await api({ consulta: 1 });
  const ruta = await rutas(entrada);
  await expect(embeber({ ...ruta, ...modelo.config, topeUsd: 80_000 * 65 / 1e9 })).rejects.toThrow('tope');
  expect(modelo.solicitudes).toHaveLength(0);
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('consultar lote: HTTP 401');
  const estado = JSON.parse(await readFile(join(ruta.directorio, 'estado.json'), 'utf8'));
  expect(estado.lotes.map((lote: { base: string }) => lote.base)).toEqual(['lote-1', 'lote-2', 'lote-3']);
  expect(modelo.solicitudes.map(lote => lote.length)).toEqual([50_000, 50_000, 20_000]);
  expect(modelo.lotes).toHaveLength(3);
  expect(modelo.solicitudes[0]?.[0]).toMatchObject({
    custom_id: createHash('sha256').update('0').digest('hex'), method: 'POST', url: '/v1/embeddings',
    body: { input: '0', model: 'text-embedding-3-large', encoding_format: 'base64', dimensions: 3072 },
  });
});

test('publica float32 y huellas en el orden de la salida, registra usage y reanuda sin duplicar', async () => {
  const ruta = await rutas();
  const modelo = await api();
  await embeber({ ...ruta, ...modelo.config });
  const [huellas] = await artefactos(ruta.directorio, '.huellas.jsonl');
  const [vectores] = await artefactos(ruta.directorio, '.f32');
  const ids = [...esperado.keys()].reverse();
  expect(lineas(huellas!.toString())).toEqual(ids.map(sha256 => ({ sha256 })));
  expect(vectores).toEqual(Buffer.concat(ids.map(id => Buffer.from(esperado.get(id), 'base64'))));
  expect(vectores!.readFloatLE(0)).toBe(Buffer.from(esperado.get(ids[0]), 'base64').readFloatLE(0));
  const estado = JSON.parse(await readFile(join(ruta.directorio, 'estado.json'), 'utf8'));
  expect(estado.huella).toBe(createHash('sha256').update(trozos.trimEnd() + '\n').digest('hex'));
  expect(estado.lotes[0].intentos[0]).toMatchObject({ estado: 'completed', tokensReales: 868, tokensPendientes: 0 });
  await embeber({ ...ruta, ...modelo.config, topeUsd: 0.00006 });
  expect(modelo.lotes).toHaveLength(1);
  expect(modelo.solicitudes).toHaveLength(1);
});

test('rechaza un tope insuficiente antes de llamar a la API', async () => {
  const modelo = await api();
  await expect(embeber({ ...await rutas(), ...modelo.config, topeUsd: 0.000001 })).rejects.toThrow('tope');
  expect(modelo.solicitudes).toHaveLength(0);
});

test('respeta el límite antes de deduplicar, reintenta cola llena y conserva un solo fichero', async () => {
  const [primero, segundo] = trozos.trimEnd().split('\n');
  const modelo = await api({ cola: true, filas: () => [salida.find(fila => fila.custom_id === JSON.parse(primero!).sha256)] });
  await embeber({ ...await rutas([primero, primero, segundo].join('\n')), ...modelo.config, limite: 2 });
  expect(modelo.solicitudes.map(lote => lote.length)).toEqual([1]);
  expect(modelo.creaciones()).toBe(2);
  expect(modelo.esperas()).toBe(1);
});

test('registra el error por entrada con la forma de la guía', async () => {
  const id = salida[2].custom_id;
  const modelo = await api({
    finales: () => ({ error_file_id: 'file-errores-2' }),
    filas: n => n === 2 ? [{ id: 'batch_req_123', custom_id: id, response: null, error: {
      code: 'batch_expired', message: 'This request could not be executed before the completion window ended.',
    } }] : salida.slice(0, 2),
  });
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  const [errores] = await artefactos(ruta.directorio, '.errores.jsonl');
  expect(lineas(errores!.toString())).toEqual([expect.objectContaining({ sha256: id, codigo: 'batch_expired' })]);
  expect(modelo.lotes).toHaveLength(1);
});

test.each(['expired', 'failed', 'cancelled'])('reenvía solo huellas pendientes tras %s', async estado => {
  const modelo = await api({
    finales: n => n === 1 ? { status: estado } : {},
    filas: n => n === 1 ? salida.slice(0, 1) : salida.slice(1),
  });
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.solicitudes[1]?.map(fila => fila.custom_id).sort()).toEqual(salida.slice(1).map(fila => fila.custom_id).sort());
  expect((await artefactos(ruta.directorio, '.f32')).map(buf => buf.length).sort()).toEqual([12288, 24576]);
});

test('se niega a crear el reemplazo si el uso devuelto más lo pendiente supera el tope', async () => {
  const fila = structuredClone(salida[0]);
  fila.response.body.usage.total_tokens = 20_000;
  const modelo = await api({ finales: () => ({ status: 'expired' }), filas: () => [fila] });
  await expect(embeber({ ...await rutas(), ...modelo.config, topeUsd: 0.0002 })).rejects.toThrow('tope');
  expect(modelo.lotes).toHaveLength(1);
});

test('reconcilia una creación de respuesta perdida sin volver a crear el lote', async () => {
  const modelo = await api({ cortarCreacion: true });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('crear');
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.creaciones()).toBe(1);
  expect(modelo.lotes).toHaveLength(1);
});

test('registra un error HTTP ajeno a la cola y reusa la subida en la siguiente ejecución', async () => {
  const modelo = await api({ crear: 1 });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('HTTP 401');
  expect(await readFile(join(ruta.directorio, 'estado.json'), 'utf8')).toContain('HTTP 401');
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.solicitudes).toHaveLength(1);
  expect(modelo.lotes).toHaveLength(1);
});

test('sigue esperando si el límite de cola se informa con lotes fallidos repetidos', async () => {
  const modelo = await api({
    finales: n => n <= 3 ? {
      status: 'failed', output_file_id: null,
      errors: { data: [{ code: 'enqueued_token_limit_exceeded' }] },
    } : {},
  });
  await embeber({ ...await rutas(), ...modelo.config });
  expect(modelo.lotes).toHaveLength(4);
  expect(modelo.esperas()).toBe(3);
  expect(modelo.solicitudes.map(lote => lote.length)).toEqual([3]);
});

test('comprueba la identidad de la entrada al reanudar y mantiene intacta la salida', async () => {
  const modelo = await api();
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  await expect(embeber({ ...ruta, ...modelo.config, limite: 1 })).rejects.toThrow('selección');
  expect(modelo.lotes).toHaveLength(1);
});

test('un identificador ajeno detiene el lote y la reanudación rehace la descarga', async () => {
  let corrupto = true;
  const modelo = await api({
    filas: () => corrupto ? [salida[0], { ...salida[1], custom_id: 'ajeno' }] : [...salida],
  });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('desconocida');
  expect(await artefactos(ruta.directorio, '.f32')).toEqual([]);
  corrupto = false;
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.lotes).toHaveLength(1);
  expect((await artefactos(ruta.directorio, '.f32'))[0]?.length).toBe(36864);
});

test('una interrupción libera el candado y reanuda el lote activo', async () => {
  const modelo = await api();
  const ruta = await rutas();
  const control = new AbortController();
  const config = {
    ...ruta, ...modelo.config, signal: control.signal,
    esperar: async () => { control.abort(new Error('interrupción simulada')); },
  };
  await expect(embeber(config)).rejects.toThrow('interrupción simulada');
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.lotes).toHaveLength(1);
});

test.each([
  [{ modelo: 'otro' }, 'Modelo'],
  [{ clave: ' ' }, 'OPENAI_API_KEY'],
  [{ topeUsd: Number.NaN }, 'OPENAI_TOPE_USD'],
  [{ topeUsd: 0 }, 'OPENAI_TOPE_USD'],
  [{ limite: 0 }, '--limite'],
  [{ limite: 1.5 }, '--limite'],
])('valida %j antes de preparar ficheros', async (cambio, error) => {
  const ruta = await rutas();
  const modelo = await api();
  await expect(embeber({ ...ruta, ...modelo.config, ...cambio })).rejects.toThrow(error);
  await expect(readdir(ruta.directorio)).rejects.toMatchObject({ code: 'ENOENT' });
});

test.each([
  ['{', 'JSON inválido'],
  ['null', 'Texto o huella'],
  [JSON.stringify({ texto: '', sha256: createHash('sha256').digest('hex') }), 'Texto o huella'],
  [JSON.stringify({ texto: 'á'.repeat(4001), sha256: createHash('sha256').update('á'.repeat(4001)).digest('hex') }), 'Texto o huella'],
  [JSON.stringify({ texto: 'otro', sha256: salida[0].custom_id }), 'Texto o huella'],
])('rechaza la entrada inválida antes de subirla %#', async (contenido, error) => {
  const modelo = await api();
  await expect(embeber({ ...await rutas(contenido), ...modelo.config })).rejects.toThrow(error);
  expect(modelo.solicitudes).toHaveLength(0);
});

test.each([
  [{ data: [] }, 'Embedding ausente'],
  [{ data: [{ embedding: 'AAAA' }] }, 'Embedding base64 inválido'],
  [{ data: [{ embedding: salida[0].response.body.data[0].embedding + ' ' }] }, 'Embedding base64 inválido'],
  [{ usage: {} }, 'Uso de tokens inválido'],
  [{ usage: { total_tokens: -1 } }, 'Uso de tokens inválido'],
  [{ usage: { total_tokens: 1.5 } }, 'Uso de tokens inválido'],
])('rechaza una respuesta 200 inválida %#', async (cambio, error) => {
  const fila = structuredClone(salida[0]);
  Object.assign(fila.response.body, cambio);
  const modelo = await api({ filas: () => [fila, ...salida.slice(1)] });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow(error);
  expect(await artefactos(ruta.directorio, '.f32')).toEqual([]);
});

test('detiene un lote completado si falta una respuesta', async () => {
  const modelo = await api({ filas: () => salida.slice(0, 2) });
  await expect(embeber({ ...await rutas(), ...modelo.config })).rejects.toThrow('Salida incompleta');
});

test('una descarga cortada de un lote parcial no cierra el uso ni genera un reemplazo', async () => {
  const modelo = await api({
    cortarDescarga: true,
    finales: () => ({ status: 'expired' }),
    filas: () => [salida[0]],
  });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('descarga cortada');
  expect(modelo.lotes).toHaveLength(1);
  expect(await artefactos(ruta.directorio, '.f32')).toEqual([]);
});

test('la creación indeterminada sin coincidencia se detiene sin repetir el POST', async () => {
  const modelo = await api({ cortarCreacion: true, ocultarCreacion: true });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('crear');
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('Creación indeterminada');
  expect(modelo.creaciones()).toBe(1);
});

test('detiene los reemplazos cuando vuelve a fallar un lote por un motivo ajeno a la cola', async () => {
  const modelo = await api({ finales: () => ({ status: 'failed', output_file_id: null }) });
  await expect(embeber({ ...await rutas(), ...modelo.config })).rejects.toThrow('terminó con huellas pendientes');
  expect(modelo.lotes).toHaveLength(2);
});

test('un candado existente protege el estado de una ejecución concurrente', async () => {
  const modelo = await api();
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  const candado = join(ruta.directorio, 'ejecucion.lock');
  await writeFile(candado, '123');
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('Hay un candado');
  expect(await readFile(candado, 'utf8')).toBe('123');
  expect(modelo.lotes).toHaveLength(1);
});

test('conserva la correspondencia huella-vector al cruzar el bloque interno de escritura', async () => {
  const entrada = Array.from({ length: 130 }, (_, i) => {
    const texto = String(i);
    return { id: texto, texto, sha256: createHash('sha256').update(texto).digest('hex') };
  });
  const filas = entrada.map(({ sha256 }, i) => ({ ...salida[i % 3], custom_id: sha256 })).reverse();
  const ruta = await rutas(entrada.map(fila => JSON.stringify(fila)).join('\n'));
  const modelo = await api({ filas: () => [...filas] });
  await embeber({ ...ruta, ...modelo.config });
  const [huellas] = await artefactos(ruta.directorio, '.huellas.jsonl');
  const [vectores] = await artefactos(ruta.directorio, '.f32');
  expect(lineas(huellas!.toString())).toEqual(filas.map(fila => ({ sha256: fila.custom_id })));
  expect(vectores).toEqual(Buffer.concat(filas.map(fila => Buffer.from(fila.response.body.data[0].embedding, 'base64'))));
});

test('admite un trozo de exactamente 8.000 bytes, con presupuesto exacto y uso cero', async () => {
  const texto = 'ñ'.repeat(4000);
  const sha256 = createHash('sha256').update(texto).digest('hex');
  const fila = structuredClone(salida[0]);
  fila.custom_id = sha256;
  fila.response.body.usage.total_tokens = 0;
  const modelo = await api({ filas: () => [fila] });
  const ruta = await rutas(JSON.stringify({ id: 'tope', texto, sha256 }));
  await embeber({ ...ruta, ...modelo.config, topeUsd: Math.ceil(8000 / 3) * 65 / 1e9 });
  expect(modelo.solicitudes[0]?.[0]?.custom_id).toBe(sha256);
});

test('la suma del uso real y la reserva remanente puede superar por un token el presupuesto', async () => {
  const fila = structuredClone(salida[0]);
  fila.response.body.usage.total_tokens = 111;
  const modelo = await api({ finales: () => ({ status: 'expired', errors: { data: [] } }), filas: () => [fila] });
  await expect(embeber({ ...await rutas(), ...modelo.config, topeUsd: 1026 * 65 / 1e9 })).rejects.toThrow('tope');
  expect(modelo.lotes).toHaveLength(1);
});

test.each([
  'The queue reached its capacity limit for this model.',
  'The token limit has been exceeded for requests enqueued with this model.',
])('reconoce por mensaje un límite de cola sin código', async message => {
  const modelo = await api({ filas: () => [...salida] });
  let rechazado = false;
  const fetchFalso: typeof fetch = (url, init) => {
    if (!rechazado && String(url).endsWith('/v1/batches')) {
      rechazado = true;
      return Promise.resolve(Response.json({ error: { message } }, { status: 429 }));
    }
    return modelo.config.fetch(url, init);
  };
  await embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso });
  expect(modelo.esperas()).toBe(1);
  expect(modelo.solicitudes).toHaveLength(1);
});

test('un 429 ajeno a la cola detiene el envío', async () => {
  const modelo = await api();
  const fetchFalso: typeof fetch = (url, init) => String(url).endsWith('/v1/batches')
    ? Promise.resolve(Response.json({ error: { code: 'rate_limit_exceeded' } }, { status: 429 }))
    : modelo.config.fetch(url, init);
  await expect(embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso })).rejects.toThrow('crear lote: HTTP 429');
  expect(modelo.esperas()).toBe(0);
});

test.each([500, 408])('reconcilia HTTP %i de creación con resultado indeterminado', async status => {
  const modelo = await api();
  const ruta = await rutas();
  const fetchFalso: typeof fetch = async (url, init) => {
    const respuesta = await modelo.config.fetch(url, init);
    if (init?.method === 'POST' && String(url).endsWith('/v1/batches')) return new Response('', { status });
    return respuesta;
  };
  await expect(embeber({ ...ruta, ...modelo.config, fetch: fetchFalso })).rejects.toThrow(`crear lote: HTTP ${status}`);
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.creaciones()).toBe(1);
});

test('busca la creación perdida en otra página y descarta lotes con solo una coincidencia', async () => {
  const modelo = await api({ cortarCreacion: true });
  const ruta = await rutas();
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('crear lote: fallo de transporte');
  const paginas: string[] = [];
  const fetchFalso: typeof fetch = (url, init) => {
    const { pathname, search } = new URL(String(url));
    if (pathname !== '/v1/batches') return modelo.config.fetch(url, init);
    paginas.push(search);
    if (search === '?limit=100') {
      return Promise.resolve(Response.json({
        data: [
          { ...modelo.lotes[0], id: 'otro-1', input_file_id: 'distinto' },
          { id: 'otro-2', metadata: { n8njuridico: 'distinto' }, input_file_id: 'file-1' },
        ],
        has_more: true, last_id: 'otro-2',
      }));
    }
    return modelo.config.fetch(url, init);
  };
  await embeber({ ...ruta, ...modelo.config, fetch: fetchFalso });
  expect(paginas).toEqual(['?limit=100', '?limit=100&after=otro-2']);
  expect(modelo.creaciones()).toBe(1);
});

test.each([{}, { id: '@file-1' }, { id: 'file-1/..' }])('rechaza identificadores de fichero inválidos %j', async respuesta => {
  const modelo = await api();
  const fetchFalso: typeof fetch = async () => Response.json(respuesta);
  await expect(embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso })).rejects.toThrow('Identificador de OpenAI inválido');
});

test('un HTTP de descarga queda registrado para poder reanudarlo', async () => {
  const modelo = await api({ filas: () => [...salida] });
  const ruta = await rutas();
  const fetchFalso: typeof fetch = (url, init) => String(url).endsWith('/content')
    ? Promise.resolve(new Response('sin permisos', { status: 403 }))
    : modelo.config.fetch(url, init);
  await expect(embeber({ ...ruta, ...modelo.config, fetch: fetchFalso })).rejects.toThrow('descargar fichero: HTTP 403');
  expect(await readFile(join(ruta.directorio, 'estado.json'), 'utf8')).toContain('descargar fichero: HTTP 403');
  await embeber({ ...ruta, ...modelo.config });
  expect(modelo.lotes).toHaveLength(1);
});

test('registra el código y el HTTP de un error en body y contabiliza su uso', async () => {
  const fila = structuredClone(salida[0]);
  fila.response.status_code = 400;
  fila.response.body = { error: { code: 'invalid_value' }, usage: { total_tokens: 7 } };
  const modelo = await api({ filas: () => [fila, ...salida.slice(1)] });
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  const [errores] = await artefactos(ruta.directorio, '.errores.jsonl');
  expect(errores!.toString()).toBe(JSON.stringify({ sha256: fila.custom_id, codigo: 'invalid_value', http: 400 }) + '\n');
  expect(JSON.parse(await readFile(join(ruta.directorio, 'estado.json'), 'utf8')).lotes[0].intentos[0].tokensReales).toBe(770);
});

test('distingue estado ilegible de un estado ausente', async () => {
  const modelo = await api();
  const ruta = await rutas();
  await mkdir(join(ruta.directorio, 'estado.json'), { recursive: true });
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toMatchObject({ code: 'EISDIR' });
  expect(modelo.solicitudes).toHaveLength(0);
});

test('consulta cada estado transitorio y se detiene ante un estado desconocido', async () => {
  const modelo = await api();
  const estados = ['validating', 'in_progress', 'finalizing', 'cancelling', 'desconocido'];
  const fetchFalso: typeof fetch = async (url, init) => {
    const respuesta = await modelo.config.fetch(url, init);
    if (!String(url).includes('/v1/batches/')) return respuesta;
    return Response.json({ ...await respuesta.json(), status: estados.shift() });
  };
  await expect(embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso })).rejects.toThrow('Estado de lote desconocido');
  expect(modelo.esperas()).toBe(4);
  expect(modelo.lotes).toHaveLength(1);
});

test('la descarga debe contener un cuerpo JSONL legible', async () => {
  const modelo = await api({ filas: () => [...salida] });
  const ruta = await rutas();
  const fetchRespuesta = (cuerpo: string | null): typeof fetch => (url, init) => String(url).endsWith('/content')
    ? Promise.resolve(new Response(cuerpo))
    : modelo.config.fetch(url, init);
  await expect(embeber({ ...ruta, ...modelo.config, fetch: fetchRespuesta(null) })).rejects.toThrow('Descarga sin cuerpo');
  await expect(embeber({ ...ruta, ...modelo.config, fetch: fetchRespuesta('{\n') })).rejects.toThrow('JSON inválido en salida del lote');
  expect(modelo.lotes).toHaveLength(1);
});

test('un fichero subido con respuesta JSON inválida pone fin al envío', async () => {
  const modelo = await api();
  const fetchFalso: typeof fetch = async () => new Response('{');
  await expect(embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso })).rejects.toThrow('JSON inválido en respuesta de OpenAI');
});

test('una respuesta de subida denegada no crea un lote', async () => {
  const modelo = await api();
  const fetchFalso: typeof fetch = (url, init) => String(url).endsWith('/v1/files')
    ? Promise.resolve(new Response('', { status: 401 }))
    : modelo.config.fetch(url, init);
  await expect(embeber({ ...await rutas(), ...modelo.config, fetch: fetchFalso })).rejects.toThrow('subir fichero: HTTP 401');
  expect(modelo.creaciones()).toBe(0);
});

test('rechaza un estado corrupto o de otro modelo antes de consultar', async () => {
  const modelo = await api();
  const ruta = await rutas();
  await embeber({ ...ruta, ...modelo.config });
  const fichero = join(ruta.directorio, 'estado.json');
  const estado = JSON.parse(await readFile(fichero, 'utf8'));
  await writeFile(fichero, JSON.stringify({ ...estado, modelo: 'otro' }));
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('el modelo difieren');
  await writeFile(fichero, '{');
  await expect(embeber({ ...ruta, ...modelo.config })).rejects.toThrow('JSON inválido en estado');
  expect(modelo.lotes).toHaveLength(1);
});

test('liquida el exceso antes de volver a enviar y conserva el desglose al reanudar', async () => {
  const filas = structuredClone(salida);
  for (const fila of filas) fila.response.body.usage.total_tokens = 400;
  const modelo = await api({ filas: () => filas });
  const progreso = vi.fn();
  const config = { ...await rutas(), ...modelo.config, progreso, topeUsd: 1199 * 65 / 1e9 };
  const error = 'Coste real 0.000078 USD supera el tope de 0.000077935 USD (1200 tokens reales, 1026 estimados)';
  await expect(embeber(config)).rejects.toThrow(error);
  expect(progreso).toHaveBeenCalledWith('lote-1', 'completed', 1200, 0.000078);
  await expect(embeber(config)).rejects.toThrow(error);
  expect(modelo.creaciones()).toBe(1);
  expect(progreso).toHaveBeenCalledTimes(1);
});

test.each([868, 1026, 1027, 1200])('avisa solo si el real acumulado excede la estimación con %i tokens', async total => {
  const filas = structuredClone(salida);
  filas[0].response.body.usage.total_tokens = 100;
  filas[1].response.body.usage.total_tokens = total - 100;
  filas[2].response.body.usage.total_tokens = 0;
  const modelo = await api({
    finales: n => n === 1 ? { status: 'expired' } : {},
    filas: n => n === 1 ? filas.slice(0, 1) : filas.slice(1),
  });
  const progreso = vi.fn();
  using aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const config = { ...await rutas(), ...modelo.config, progreso, topeUsd: 0.000078 };
  await embeber(config);
  expect(progreso.mock.calls).toEqual([
    ['lote-1', 'expired', 100, 0.0000065],
    ['lote-1-reintento-1', 'completed', total, total * 65 / 1e9],
  ]);
  const avisos = total > 1026 ? [[`Aviso: ${total} tokens reales superan los 1026 estimados`]] : [];
  expect(aviso.mock.calls).toEqual(avisos);
  aviso.mockClear();
  await embeber(config);
  expect(aviso.mock.calls).toEqual(avisos);
  expect(progreso).toHaveBeenCalledTimes(2);
});
