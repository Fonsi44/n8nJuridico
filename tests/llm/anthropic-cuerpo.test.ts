// NUEVO-PORQUE: un éxito HTTP sin JSON legible puede haber consumido presupuesto (#0188).
import { randomUUID } from 'node:crypto';
import { inspect } from 'node:util';
import Anthropic from '@anthropic-ai/sdk';
import { Anthropic as Cjs } from '@anthropic-ai/sdk/index.js';
import pg from 'pg';
import { assert, describe, expect, test, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import { type AnthropicClient, createAnthropicProvider } from '../../src/llm/anthropic';
import { createMemorySpendStore, createPgSpendStore } from '../../src/llm/budget';
import { abrirObservacion } from '../../src/llm/observacion';
import { BudgetExceededError, LlmUnavailableError } from '../../src/llm/provider';

const prices = { input: 0, output: 1, cacheRead: 0, cacheWrite: 0 };
const config = {
  model: 'claude-haiku-5-5', prices, budget: 1,
  advisor: { model: 'claude-sonnet-5-5', maxUses: 1, prices },
};
const headers = {
  'content-type': 'application/json', 'request-id': 'privado-id', 'x-detalle': 'privado-cabecera',
};
const valido = {
  content: [{ type: 'text', text: 'respuesta' }], stop_reason: 'end_turn',
  usage: { input_tokens: 3, output_tokens: 2 },
};

function sdk(fetch: () => Promise<Response>) {
  return new Anthropic({ apiKey: 'privado-clave', maxRetries: 0, fetch });
}

// spyOn(create) invoca then para registrar el resultado y adelanta el parseo del SDK.
function contarPeticiones(client: AnthropicClient, advisor: boolean, promesas: Promise<unknown>[] = []) {
  const crear = vi.fn();
  if (advisor) {
    const messages = client.beta.messages;
    const original = messages.create.bind(messages);
    messages.create = (args, options) => { crear(); const p = original(args, options); promesas.push(p); return p; };
  } else {
    const messages = client.messages;
    const original = messages.create.bind(messages);
    messages.create = (args, options) => { crear(); const p = original(args, options); promesas.push(p); return p; };
  }
  return crear;
}

function ilegible(status = 200) {
  return new Response('privado-cuerpo', { status, headers });
}

function cuerpoNulo() {
  return new Response(null, { status: 200, headers });
}

function falloDeIdentificador(fallo: Error) {
  const response = Response.json(valido);
  const leer = response.json.bind(response);
  const get = response.headers.get.bind(response.headers);
  response.json = async () => {
    const datos = await leer();
    response.headers.get = nombre => {
      if (nombre === 'request-id') throw fallo;
      return get(nombre);
    };
    return datos;
  };
  return response;
}

function falloDeIteraciones(fallo: Error) {
  const response = Response.json(valido);
  const leer = response.json.bind(response);
  response.json = async () => {
    const datos = await leer();
    Object.defineProperty(datos.usage, 'iterations', { get() { throw fallo; } });
    return datos;
  };
  return response;
}

function falloInterno(caso: string) {
  return caso === 'APIError'
    ? Anthropic.APIError.generate(500, { error: 'privado-cuerpo' }, 'privado-mensaje', new Headers(headers))
    : new SyntaxError('privado-' + caso);
}

function corte() {
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode('{"privado-cuerpo":')); },
    pull(controller) { controller.error(new TypeError('privado-corte')); },
  });
  return new Response(stream, { headers });
}

function seguimiento() {
  const pasos: string[] = [];
  const settle = vi.fn(async () => { pasos.push('liquidar'); });
  const reserve = vi.fn(async () => {
    pasos.push('reservar');
    return { settle, release: async () => { pasos.push('liberar'); } };
  });
  const spend = { reserve, add: vi.fn(), totalEur: vi.fn() };
  return { pasos, spend, settle };
}

function desconexion() {
  const error = Object.assign(new SyntaxError('privado-corte'), { code: 'ECONNRESET' });
  return new ReadableStream({ start(controller) { controller.error(error); } });
}

const matriz = ['abierta', 'cerrada', 'fija', 'congelada', 'sinPropia', 'sellada', 'soloLectura', 'accesor', 'bloqueada', 'rechazaRestauración', 'congelaDurante', 'sellaDurante']
  .flatMap(modo => ['válido', 'inválido', 'nulo', 'corte', 'posterior']
    .filter(tipo => modo !== 'sinPropia' || tipo !== 'posterior')
    .map(tipo => ({ modo, tipo })));

function contenido(tipo: string) {
  if (tipo === 'nulo') return null;
  if (tipo === 'inválido') return '{';
  if (tipo === 'corte') return desconexion();
  return JSON.stringify(valido);
}

function transporte(modo: string, tipo: string) {
  const body = contenido(tipo);
  const base = new Response(body, { headers: { ...headers, 'anthropic-workspace-id': 'privado-espacio' } });
  let escrituras = 0;
  const proxy = ['bloqueada', 'rechazaRestauración'].includes(modo);
  const raw = proxy ? new Proxy(base, {
    get(target, key) { return Reflect.get(target, key); },
    defineProperty(target, key, descriptor) {
      if (key === 'json' && (++escrituras > 1 || modo === 'bloqueada')) throw new TypeError('privado-proxy');
      return Reflect.defineProperty(target, key, descriptor);
    },
  }) : base;
  const original = proxy ? base.json.bind(base) : raw.json;
  const posterior = new SyntaxError('privado-posterior');
  const receptores: Response[] = [];
  let rechazo: unknown;
  let datos: unknown;
  if (modo !== 'sinPropia') {
    Object.defineProperty(base, 'json', {
      configurable: modo !== 'fija', writable: modo !== 'fija' && modo !== 'soloLectura',
      value: async function (this: Response) {
        receptores.push(this);
        if (modo === 'congelaDurante') Object.freeze(this);
        if (modo === 'sellaDurante') Object.seal(this);
        try {
          datos = await original.call(this);
        } catch (error) {
          rechazo = error;
          throw error;
        }
        if (tipo === 'posterior') {
          const get = raw.headers.get.bind(raw.headers);
          raw.headers.get = key => {
            if (key === 'request-id') throw posterior;
            return get(key);
          };
        }
        return datos;
      },
    });
  }
  if (modo === 'accesor') {
    const leer = raw.json;
    Object.defineProperty(raw, 'json', { get() { return leer; } });
  }
  if (['sinPropia', 'cerrada'].includes(modo)) Object.preventExtensions(raw);
  if (modo === 'congelada') Object.freeze(raw);
  if (modo === 'sellada') Object.seal(raw);
  const descriptor = Object.getOwnPropertyDescriptor(raw, 'json');
  return {
    raw,
    comprobar(final: unknown) {
      expect(escrituras).toBe(0);
      if (!['congelaDurante', 'sellaDurante'].includes(modo)) {
        expect(Object.getOwnPropertyDescriptor(raw, 'json')).toEqual(descriptor);
      }
      if (descriptor) {
        expect(receptores).toHaveLength(1);
        expect(receptores[0]).toBe(raw);
      }
      if (tipo === 'válido') {
        if (descriptor) expect(final).toBe(datos);
        expect(final).toMatchObject({ _request_id: 'privado-id', _workspace_id: 'privado-espacio' });
      } else if (tipo === 'posterior') expect(final).toBe(posterior);
      else if (tipo === 'corte') {
        expect(final).toBeInstanceOf(Anthropic.APIConnectionError);
        if (descriptor) expect((final as Error).cause).toBe(rechazo);
      } else {
        expect(final).toBeInstanceOf(SyntaxError);
        if (descriptor) expect(final).toBe(rechazo);
      }
    },
  };
}

async function referenciaSdk(advisor: boolean, modo: string, tipo: string) {
  const control = transporte(modo, tipo);
  const directo = sdk(async () => control.raw);
  const params = { messages: [], model: config.model, max_tokens: 100 };
  const referencia = advisor ? directo.beta.messages.create(params) : directo.messages.create(params);
  expect(await referencia.asResponse()).toBe(control.raw);
  const esperado = await referencia.catch((e: unknown) => e);
  control.comprobar(esperado);
  return control;
}

const fronteras = ['propio', 'heredado'].flatMap(origen =>
  ['método', 'getter', 'falla'].flatMap(lectura =>
    ['abierta', 'cerrada'].flatMap(estado =>
      ['alterable', 'fija'].flatMap(propiedad =>
        ['normal', 'sella', 'congela'].map(acción => ({ origen, lectura, estado, propiedad, acción }))))));

function frontera({ origen, lectura, estado, propiedad, acción }: typeof fronteras[number]) {
  const raw = new Response('{}', { headers: { ...headers, 'anthropic-workspace-id': 'privado-espacio' } });
  const pasos: string[] = [];
  const fallo = new SyntaxError('privado-getter');
  const datos = { ...valido };
  const promesa = Promise.resolve(datos);
  const cabecera = raw.headers.get.bind(raw.headers);
  raw.headers.get = key => {
    if (key === 'content-type') pasos.push(key);
    return cabecera(key);
  };
  function json(this: Response) {
    expect(this).toBe(raw);
    pasos.push('json');
    if (acción === 'sella') Object.seal(this);
    if (acción === 'congela') Object.freeze(this);
    return promesa;
  }
  let accesos = 0;
  function get(this: Response) {
    expect(this).toBe(raw);
    pasos.push('get');
    if (++accesos === 1 && lectura === 'falla') throw fallo;
    return json;
  }
  if (acción === 'normal') Object.assign(json, { call: null });
  Object.assign(get, { call: null });
  const destino = origen === 'propio' ? raw : Object.create(Object.getPrototypeOf(raw));
  Object.defineProperty(destino, 'json', {
    configurable: propiedad === 'alterable', enumerable: true,
    ...(lectura === 'método' ? { value: json } : { get }),
  });
  if (destino !== raw) Object.setPrototypeOf(raw, destino);
  if (estado === 'cerrada') Object.preventExtensions(raw);
  const inicial = Object.getOwnPropertyDescriptor(destino, 'json');
  return {
    raw, pasos, fallo,
    comprobar(final: unknown) {
      if (lectura === 'falla') {
        expect(final).toBe(fallo);
        expect(pasos).toEqual(['content-type', 'get']);
      } else {
        expect(final).toBe(datos);
        expect(final).toMatchObject({ _request_id: 'privado-id', _workspace_id: 'privado-espacio' });
        expect(pasos).toEqual(lectura === 'getter' ? ['content-type', 'get', 'json'] : ['content-type', 'json']);
      }
      if (destino !== raw) expect(Object.getOwnPropertyDescriptor(destino, 'json')).toEqual(inicial);
      if (acción === 'normal' || lectura === 'falla') {
        expect(Object.getOwnPropertyDescriptor(raw, 'json')).toEqual(destino === raw ? inicial : undefined);
      } else {
        expect(Object.getOwnPropertyDescriptor(raw, 'json')).toEqual(
          destino === raw ? { ...inicial, configurable: false } : undefined,
        );
        expect(raw.json()).toBe(promesa);
      }
    },
  };
}

function estadoDeTexto() {
  const respuesta = new Response('{}', { status: 400, headers });
  return Object.defineProperty(respuesta, 'status', { value: 'CENTINELA-ESTADO' });
}

function simpleRecibida(fallo: Error) {
  return {
    content: [], stop_reason: null,
    usage: { ...valido.usage, get iterations(): never { throw fallo; } },
  };
}

async function comprobarFalloPg(caso: string, resultado: Promise<string>, fallo: Error) {
  if (caso === 'estado de texto') await expect(resultado).rejects.toMatchObject({
    causa: { sitio: 'conexion', clase: 'APIError', estadoHttp: null },
  });
  else if (['request-id', 'APIError', 'iteraciones', 'simple recibida'].includes(caso)) await expect(resultado).rejects.toBe(fallo);
  else await expect(resultado).rejects.toBeInstanceOf(SyntaxError);
}

function respuestaPg(caso: string, fallo: Error) {
  if (caso === 'estado de texto') return estadoDeTexto();
  if (caso === 'congela') return frontera({
    origen: 'propio', lectura: 'método', estado: 'abierta', propiedad: 'alterable', acción: 'congela',
  }).raw;
  if (caso === 'cerrado') return Object.preventExtensions(Response.json(valido));
  if (caso === 'inobservable') return Object.preventExtensions(ilegible());
  if (caso === 'iteraciones') return falloDeIteraciones(fallo);
  if (['request-id', 'APIError'].includes(caso)) return falloDeIdentificador(fallo);
  return caso === 'nulo' ? cuerpoNulo() : ilegible();
}

const envios = (['conexión', 429, 500] as const).flatMap(fallo =>
  [1, 2].map(importes => ({ fallo, importes })),
);

const delegados = envios.flatMap(caso =>
  (['enlazado', 'delegado'] as const).map(tipo => ({ ...caso, tipo })),
);

type Envio = typeof envios[number] & { tipo?: 'enlazado' | 'delegado' };

const peticion = { system: 'x'.repeat(13), messages: [{ role: 'user' as const, content: 'x' }], maxTokens: 1 };
const tarifa = { input: 1, output: 5, cacheRead: 1, cacheWrite: 1 };
const consumo = { input_tokens: 10, output_tokens: 1 };

function libro(memoria = createMemorySpendStore()) {
  const settle = vi.fn();
  const release = vi.fn();
  const reserve = vi.fn<typeof memoria.reserve>(async (eur, limite) => {
    const reserva = await memoria.reserve(eur, limite);
    if (!reserva) return null;
    return {
      async settle(cargos) { settle(cargos); await reserva.settle(cargos); },
      async release() { release(); await reserva.release(); },
    };
  });
  return { memoria, spend: { ...memoria, reserve }, settle, release };
}

async function comprobarBloqueo(
  llamar: () => Promise<string>, comprobarSaldo?: () => Promise<void>, primeraClase = 'Error',
) {
  const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  try {
    for (const clase of [primeraClase, 'RegistroGastoBloqueado']) {
      const error = await llamar().catch((e: unknown) => e);
      const causa = { sitio: 'gasto', clase, estadoHttp: null };
      await comprobarSaldo?.();
      expect(error).toBeInstanceOf(LlmUnavailableError);
      expect(error).toMatchObject({ causa, message: 'No se pudo registrar el gasto del modelo' });
      expect(inspect(error, { depth: null, showHidden: true })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'modelo_no_disponible', ...causa, estadoHttp: '[omitido]',
      }) + '\n');
      log.mockClear();
    }
  } finally {
    log.mockRestore();
  }
}

test.each([-15, 0])('saldo de 720 µ€ con caché %i', async cache => {
  const { memoria, spend, settle, release } = libro();
  const fetch = vi.fn(async () => Response.json({
    content: [], usage: { ...consumo, cache_read_input_tokens: cache },
  }));
  const budget = 0.000720;
  const provider = createAnthropicProvider(sdk(fetch), spend, { model: 'fake', prices: tarifa, budget });
  const llamar = () => provider.complete(peticion);
  if (cache === -15) {
    await comprobarBloqueo(llamar);
    expect(spend.reserve).toHaveBeenCalledExactlyOnceWith(0.000714, budget);
    expect(settle).not.toHaveBeenCalled();
    expect(await memoria.totalEur()).toBe(0);
    expect(await memoria.reserve(0.000007, budget)).toBeNull();
    expect(await memoria.reserve(0.000006, budget)).not.toBeNull();
  } else {
    await expect(llamar()).resolves.toBe('');
    await expect(llamar()).rejects.toBeInstanceOf(BudgetExceededError);
    expect(settle).toHaveBeenCalledExactlyOnceWith([
      { provider: 'anthropic', model: 'fake', inTok: 10, outTok: 1, eur: 0.000015 },
    ]);
    expect(await memoria.totalEur()).toBe(0.000015);
  }
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(release).not.toHaveBeenCalled();
});

const coercion = vi.fn(() => { throw new Error('privado-coerción'); });
const campos = ['input_tokens', 'output_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'];
const invalidos = [
  -1, 0.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1, '1', true, { valueOf: coercion },
];
function creacion(cinco: number, hora = 0) {
  return { ephemeral_5m_input_tokens: cinco, ephemeral_1h_input_tokens: hora };
}

const desgloseInvalido: [string, unknown, number?][] = [
  ['total menor', creacion(3), 2],
  ['total mayor', creacion(2), 3],
  ['hora sin tarifa', creacion(0, 3), 3],
  ['mixto sin tarifa', creacion(2, 1), 3],
  ['suma insegura', creacion(Number.MAX_SAFE_INTEGER, 1), 1],
  ['vacío', {}],
  ['cadena', '0'],
  ['array con campos', Object.assign([], creacion(0))],
  ['falta hora', { ephemeral_5m_input_tokens: 0 }],
  ['faltan minutos', { ephemeral_1h_input_tokens: 0 }],
  ['hora heredada', Object.assign(Object.create(creacion(0)), { ephemeral_5m_input_tokens: 0 })],
  ['minutos heredados', Object.assign(Object.create(creacion(0)), { ephemeral_1h_input_tokens: 0 })],
  ['negativo', creacion(-1, 1)],
  ['hora negativa', creacion(1, -1)],
  ['fracciones', creacion(0.5, 0.5), 1],
  ['minutos nulos', { ...creacion(0), ephemeral_5m_input_tokens: null }],
  ['hora nula', { ...creacion(0), ephemeral_1h_input_tokens: null }],
  ['minutos en texto', { ...creacion(0), ephemeral_5m_input_tokens: '0' }],
  ['hora en texto', { ...creacion(0), ephemeral_1h_input_tokens: '0' }],
  ['coerción', { ...creacion(0), ephemeral_5m_input_tokens: { valueOf: coercion } }],
];
const filasInvalidas = [
  ...desgloseInvalido.map(([caso, cache_creation, total = 0]) => ({
    caso, fila: { ...consumo, cache_creation, cache_creation_input_tokens: total },
  })),
  { caso: 'lectura nula y creación inválida', fila: { ...consumo, cache_read_input_tokens: null, cache_creation_input_tokens: -1 } },
  { caso: 'creación nula y lectura inválida', fila: { ...consumo, cache_creation_input_tokens: null, cache_read_input_tokens: -1 } },
  { caso: 'sin total', fila: { ...consumo, cache_creation: creacion(1) } },
  { caso: 'total nulo', fila: { ...consumo, cache_creation_input_tokens: null, cache_creation: creacion(1) } },
  ...campos.flatMap(campo => invalidos.map((valor, indice) => ({
    caso: campo + ' #' + indice, fila: { ...consumo, [campo]: valor },
  }))),
  ...Object.keys(consumo).flatMap(campo => [
    { caso: campo + ' ausente', fila: Object.fromEntries(Object.entries(consumo).filter(([k]) => k !== campo)) },
    { caso: campo + ' nulo', fila: { ...consumo, [campo]: null } },
    { caso: campo + ' indefinido', fila: { ...consumo, [campo]: undefined } },
  ]),
  ...campos.slice(2).map(campo => ({
    caso: 'suma insegura con ' + campo, fila: { ...consumo, input_tokens: Number.MAX_SAFE_INTEGER, [campo]: 1 },
  })),
];

function directo(respuesta: object) {
  // Conserva los valores y accesores que se perderían al pasar por JSON.
  const create = vi.fn(async () => respuesta);
  const messages = { create };
  return { create, client: { messages, beta: { messages } } as unknown as AnthropicClient };
}

test.each([
  { parada: null, tokens: 0 }, { parada: 'max_tokens', tokens: 37 }, { parada: 'end_turn', tokens: 19 },
])('observa el cargo primario antes de cederlo a settle con $parada y $tokens', async ({ parada, tokens }) => {
  const uso = lecturaUnica({ input_tokens: 2, output_tokens: tokens });
  const respuesta = lecturaUnica({ usage: uso.fila, stop_reason: parada, content: valido.content });
  const { client } = directo(respuesta.fila);
  const { spend, settle } = libro();
  settle.mockImplementationOnce(cargos => { cargos[0].outTok = 900; });
  const proveedor = createAnthropicProvider(client, spend, config);
  const celda = abrirObservacion(peticion);
  expect(await celda.ejecutar(() => proveedor.complete(peticion))).toBe('respuesta');
  expect(celda.cerrar()).toStrictEqual({ stop_reason: parada, output_tokens: tokens });
  expect(settle).toHaveBeenCalledTimes(1);
  respuesta.comprobar();
  uso.comprobar();
});

test.each(['rechazo', 'liquidación', 'texto', 'clon', 'parada ajena', 'doble'])(
  'no deposita una pareja utilizable ante %s', async caso => {
    const convertir = vi.fn(() => { throw new Error('privado'); });
    const { client } = directo({
      ...valido,
      stop_reason: caso === 'rechazo' ? 'refusal' : caso === 'parada ajena' ? { [Symbol.toPrimitive]: convertir } : 'end_turn',
      get content() {
        if (caso === 'texto') throw new Error('sin texto');
        return valido.content;
      },
    });
    const { spend, settle } = libro();
    if (caso === 'liquidación') settle.mockImplementationOnce(() => { throw new Error('privado'); });
    const proveedor = createAnthropicProvider(client, spend, config);
    const celda = abrirObservacion(peticion);
    const llamada = () => proveedor.complete(caso === 'clon' ? { ...peticion } : peticion);
    const entrega = celda.ejecutar(llamada);
    if (caso === 'rechazo') await expect(entrega).rejects.toThrow('rechazó');
    else if (caso === 'liquidación') await expect(entrega).rejects.toThrow('registrar el gasto');
    else if (caso === 'texto') await expect(entrega).rejects.toThrow('sin texto');
    else await expect(entrega).resolves.toBe('respuesta');
    if (caso === 'doble') await celda.ejecutar(llamada);
    expect(celda.cerrar()).toBeUndefined();
    expect(convertir).not.toHaveBeenCalled();
  },
);

const asesor = { type: 'advisor_message', model: 'asesor-real' };
describe.each(['normal', 'beta', 'asesor'])('uso inválido en %s', ruta => {
  test.each(filasInvalidas)('$caso', async ({ fila }) => {
    const usage = ruta === 'asesor' ? {
      ...consumo, iterations: [{ ...asesor, ...consumo }, { ...asesor, ...fila }],
    } : fila;
    const { client, create } = directo({ ...valido, usage, content: [{ type: 'text', text: 'privado-cuerpo' }] });
    const { memoria, spend, settle, release } = libro();
    const provider = createAnthropicProvider(client, spend, config);
    await comprobarBloqueo(() => provider.complete({ ...peticion, advisor: ruta !== 'normal' }));
    expect(create).toHaveBeenCalledTimes(1);
    expect(spend.reserve).toHaveBeenCalledTimes(1);
    expect(settle).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
    expect(coercion).not.toHaveBeenCalled();
    expect(await memoria.reserve(config.budget, config.budget)).toBeNull();
  });
});

function lecturaUnica(datos: object) {
  const lecturas: Record<string, number> = {};
  const fila = {};
  for (const [campo, valor] of Object.entries(datos)) {
    lecturas[campo] = 0;
    Object.defineProperty(fila, campo, { get: () => ++lecturas[campo]! === 1 ? valor : -1 });
  }
  return { fila, comprobar: () => expect(Object.values(lecturas)).toEqual(Object.keys(datos).map(() => 1)) };
}

test.each([false, true])('una lectura por contador y uso con asesor %s', async advisor => {
  const detalleExtra = lecturaUnica(creacion(3));
  const detalle = lecturaUnica(creacion(1));
  const extra = lecturaUnica({
    ...consumo, cache_read_input_tokens: 2, cache_creation_input_tokens: 3, cache_creation: detalleExtra.fila,
  });
  const principal = lecturaUnica({
    ...consumo, cache_read_input_tokens: 4, cache_creation_input_tokens: 1, cache_creation: detalle.fila,
  });
  const iterations = [{ type: 'message', ...consumo }, Object.assign(extra.fila, asesor)];
  const respuesta = lecturaUnica({ usage: Object.assign(principal.fila, { iterations }) });
  const { client } = directo(Object.assign(respuesta.fila, { content: valido.content, stop_reason: null }));
  const { spend, settle } = seguimiento();
  const provider = createAnthropicProvider(client, spend, {
    ...config, budget: 100, prices: tarifa,
    advisor: { ...config.advisor, prices: { input: 2, output: 4, cacheRead: 3, cacheWrite: 5 } },
  });
  await expect(provider.complete({ ...peticion, advisor })).resolves.toBe('respuesta');
  respuesta.comprobar();
  principal.comprobar();
  detalle.comprobar();
  if (advisor) {
    extra.comprobar();
    detalleExtra.comprobar();
  }
  expect(settle).toHaveBeenCalledExactlyOnceWith([
    { provider: 'anthropic', model: config.model, inTok: 10, outTok: 1, eur: 15 / 1e6 + 5 / 1e6 },
    ...(advisor ? [{ provider: 'anthropic', model: asesor.model, inTok: 10, outTok: 1, eur: 24 / 1e6 + 21 / 1e6 }] : []),
  ]);
});

test.each([
  { usage: { input_tokens: 0, output_tokens: 0 }, base: 0, cache: 0 },
  { usage: consumo, base: 15, cache: 0 },
  { usage: { ...consumo, cache_read_input_tokens: null, cache_creation_input_tokens: null }, base: 15, cache: 0 },
  { usage: { ...consumo, cache_read_input_tokens: undefined, cache_creation_input_tokens: undefined }, base: 15, cache: 0 },
  { usage: { ...consumo, cache_read_input_tokens: 2, cache_creation_input_tokens: 3 }, base: 15, cache: 5 },
  { usage: { ...consumo, cache_read_input_tokens: 3, cache_creation_input_tokens: 3 }, base: 27, cache: 21 },
])('tarifa por entrada y cachés #%#', async ({ usage, base, cache }) => {
  const { client } = directo({ ...valido, usage });
  const { spend, settle } = seguimiento();
  const provider = createAnthropicProvider(client, spend, {
    ...config, prices: tarifa,
    longPricing: { threshold: 15, prices: { input: 2, output: 7, cacheRead: 3, cacheWrite: 4 } },
  });
  await expect(provider.complete(peticion)).resolves.toBe('respuesta');
  expect(settle).toHaveBeenCalledExactlyOnceWith([{
    provider: 'anthropic', model: config.model, inTok: usage.input_tokens, outTok: usage.output_tokens,
    eur: base / 1e6 + cache / 1e6,
  }]);
});

const beta = { ...peticion, system: 'x', advisor: true };
const conTarifa = { ...config, prices: tarifa, advisor: { ...config.advisor, prices: tarifa } };
const exito = {
  type: 'advisor_tool_result', tool_use_id: 'a',
  content: { type: 'advisor_result', text: 'x', stop_reason: 'end_turn' },
};
const opaco = {
  ...exito, tool_use_id: 'b', content: { type: 'advisor_redacted_result', encrypted_content: 'privado-cifrado' },
};
const respaldo = { type: 'advisor_message', model: config.advisor.model, ...consumo };
const reservaBeta = 2_000_725;

async function saldo(store: ReturnType<typeof createMemorySpendStore>, retenido: number, liquidado = 0) {
  expect(await store.totalEur()).toBe(liquidado / 1e6);
  // Sonda independiente de las llamadas del proveedor. Delimita el saldo al microeuro.
  const ocupado = retenido + liquidado;
  expect(await store.reserve(1e-6, ocupado / 1e6)).toBeNull();
  const prueba = await store.reserve(1e-6, (ocupado + 1) / 1e6);
  assert(prueba);
  await prueba.release();
}

test.each([0, null, undefined, 1400])('saldo de #0279 con total %s del asesor', async total => {
  const { memoria, spend, settle, release } = libro();
  const fila = { ...respaldo, cache_creation_input_tokens: total, cache_creation: creacion(1400) };
  const fetch = vi.fn(async () => Response.json({
    ...valido, content: [...valido.content, exito], usage: { ...consumo, iterations: [fila] },
  }));
  const budget = 2.0048;
  const provider = createAnthropicProvider(sdk(fetch), spend, { ...conTarifa, budget });
  const llamar = () => provider.complete({ ...beta, maxTokens: 250 });
  if (total === 1400) {
    await expect(llamar()).resolves.toBe('respuesta');
    await expect(llamar()).rejects.toBeInstanceOf(BudgetExceededError);
    expect(spend.reserve).toHaveBeenCalledTimes(2);
    expect(settle).toHaveBeenCalledExactlyOnceWith([
      { provider: 'anthropic', model: config.model, inTok: 10, outTok: 1, eur: 15e-6 },
      { provider: 'anthropic', model: respaldo.model, inTok: 10, outTok: 1, eur: 1415e-6 },
    ]);
    await saldo(memoria, 0, 1430);
  } else {
    await comprobarBloqueo(llamar, () => saldo(memoria, 2_004_462));
    expect(spend.reserve).toHaveBeenCalledExactlyOnceWith(2.004462, budget);
    expect(settle).not.toHaveBeenCalled();
  }
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(release).not.toHaveBeenCalled();
});

describe.each(['normal', 'beta', 'asesor'])('orden del cálculo en %s', ruta => {
  const normal = ruta === 'normal';
  const objetivo = ruta === 'asesor' ? 'asesor' : 'principal';
  const modelos = normal ? [config.model] : [config.model, respaldo.model];
  const principal = ['principal:precio', 'principal:desglose'];
  const completa = normal ? principal : [...principal, 'asesor:precio', 'asesor:desglose'];

  test.each(['suma de lectura', 'suma de creación', 'última tarifa', 'desglose', 'éxito'])('%s', async caso => {
    const desborda = caso.startsWith('suma');
    const traza: string[] = [];
    let recibida = false;
    function precios(cargo: string) {
      return {
        ...tarifa,
        get cacheWrite() {
          if (recibida) {
            traza.push(cargo + ':precio');
            if (cargo === objetivo && caso === 'última tarifa') {
              throw new pg.DatabaseError('privado-tarifa', 0, 'error');
            }
          }
          return tarifa.cacheWrite;
        },
      };
    }
    function uso(cargo: string) {
      const probado = cargo === objetivo;
      const lectura = probado && caso === 'suma de lectura';
      return {
        input_tokens: probado && desborda ? Number.MAX_SAFE_INTEGER : 1,
        output_tokens: 0,
        cache_read_input_tokens: lectura ? 1 : 0,
        cache_creation_input_tokens: lectura ? 0 : 1,
        get cache_creation() {
          traza.push(cargo + ':desglose');
          if (probado && caso !== 'éxito') throw new Error('privado-desglose');
          return creacion(1);
        },
      };
    }
    const fila = Object.assign(uso('asesor'), { type: 'advisor_message', model: respaldo.model });
    const usage = Object.assign(uso('principal'), { iterations: normal ? [] : [fila] });
    const content = normal ? valido.content : [...valido.content, exito];
    const respuesta = { ...valido, usage, content };
    const { client, create } = directo(respuesta);
    create.mockImplementation(async () => {
      recibida = true;
      return respuesta;
    });
    const { memoria, spend, settle, release } = libro();
    const provider = createAnthropicProvider(client, spend, {
      ...config, budget: 10, prices: precios('principal'), advisor: { ...config.advisor, prices: precios('asesor') },
    });
    const llamar = () => provider.complete(normal ? peticion : beta);
    if (caso === 'éxito') {
      await expect(llamar()).resolves.toBe('respuesta');
      expect(traza).toEqual(completa);
      expect(settle).toHaveBeenCalledExactlyOnceWith(modelos.map(model => ({
        provider: 'anthropic', model, inTok: 1, outTok: 0, eur: 2e-6,
      })));
      await saldo(memoria, 0, 2 * modelos.length);
    } else {
      const esperada = ruta === 'asesor' ? [...principal] : [];
      if (!desborda) esperada.push(objetivo + ':precio');
      if (caso === 'desglose') esperada.push(objetivo + ':desglose');
      const clase = caso === 'última tarifa' && ruta !== 'asesor' ? 'DatabaseError' : 'Error';
      await comprobarBloqueo(llamar, async () => {
        recibida = false;
        await saldo(memoria, normal ? 726 : reservaBeta);
      }, clase);
      expect(settle).not.toHaveBeenCalled();
      expect(traza).toEqual(esperada);
    }
    expect(create).toHaveBeenCalledTimes(1);
    expect(spend.reserve).toHaveBeenCalledTimes(1);
    expect(release).not.toHaveBeenCalled();
  });
});

describe.each(['normal', 'beta', 'asesor'])('diagnóstico del consumo en %s', ruta => {
  const historicos = ruta === 'asesor' ? campos : ['usage', ...campos];
  const nuevos = ['cache_creation', 'ephemeral_5m_input_tokens', 'ephemeral_1h_input_tokens'];
  const orden = [...historicos, ...nuevos];
  const falloPg = new pg.DatabaseError('privado-consumo', 0, 'error');
  const casos = orden.flatMap(campo => {
    const previo = ruta !== 'asesor' && historicos.includes(campo);
    return [
      { campo, fallo: 'DatabaseError', clase: previo ? 'DatabaseError' : 'Error' },
      { campo, fallo: 'normal', clase: 'Error' },
      ...(previo ? [] : [{ campo, fallo: 'opaco', clase: 'Error' }]),
    ];
  });

  test.each(casos)('$campo lanza $fallo y se registra $clase', async ({ campo, fallo, clase }) => {
    const consultar = vi.fn(() => { throw new Error('privado-inspección'); });
    const error = fallo === 'normal' ? new Error('privado-normal')
      : fallo === 'opaco' ? new Proxy(falloPg, { getPrototypeOf: consultar, get: consultar }) : falloPg;
    const lecturas: string[] = [];
    function observar(objeto: object, valores: Record<string, unknown>) {
      for (const [clave, valor] of Object.entries(valores)) {
        Object.defineProperty(objeto, clave, { get() {
          lecturas.push(clave);
          if (clave === campo) throw error;
          return valor;
        } });
      }
    }

    const detalle = {};
    observar(detalle, creacion(3));
    const fila = ruta === 'asesor' ? { ...respaldo } : {};
    observar(fila, {
      ...consumo, cache_read_input_tokens: 2, cache_creation_input_tokens: 3, cache_creation: detalle,
    });
    const respuesta = { content: [exito], usage: { ...consumo, iterations: [fila] } };
    if (ruta !== 'asesor') {
      observar(fila, { iterations: [respaldo] });
      observar(respuesta, { usage: fila });
    }
    const { client, create } = directo(respuesta);
    const datos = libro();
    const provider = createAnthropicProvider(client, datos.spend, { ...conTarifa, budget: 10 });
    const normal = ruta === 'normal';
    const llamar = () => provider.complete(normal ? peticion : beta);
    await comprobarBloqueo(llamar, async () => {
      expect(lecturas).toEqual(orden.slice(0, orden.indexOf(campo) + 1));
      expect(consultar).not.toHaveBeenCalled();
      comprobarEnvios({ ...datos, create, llamar }, 1, false);
      await saldo(datos.memoria, normal ? 726 : reservaBeta);
    }, clase);
  });
});

describe.each(['normal', 'beta', 'asesor'])('lectura de la creación en %s', ruta => {
  test.each(['cache_creation', 'ephemeral_5m_input_tokens', 'ephemeral_1h_input_tokens'])(
    'el getter de %s falla como dato del proveedor', async campo => {
      const leer = vi.fn(() => { throw new pg.DatabaseError('privado-dato', 0, 'error'); });
      const fila = { ...respaldo, cache_creation_input_tokens: 0, cache_creation: creacion(0) };
      Object.defineProperty(campo === 'cache_creation' ? fila : fila.cache_creation, campo, { get: leer });
      const iterations = vi.fn(() => { throw new Error('privado-iterations'); });
      const usage = ruta === 'asesor' ? { ...consumo, iterations: [respaldo, fila] }
        : Object.defineProperty(fila, 'iterations', { get: iterations });
      const { client, create } = directo({ ...valido, usage });
      const { memoria, spend, settle, release } = libro();
      const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
      const args = ruta === 'normal' ? peticion : beta;
      const retenido = ruta === 'normal' ? 726 : reservaBeta;
      await comprobarBloqueo(() => provider.complete(args), () => saldo(memoria, retenido));
      expect(leer).toHaveBeenCalledTimes(1);
      expect(iterations).not.toHaveBeenCalled();
      expect(create).toHaveBeenCalledTimes(1);
      expect(spend.reserve).toHaveBeenCalledTimes(1);
      expect(settle).not.toHaveBeenCalled();
      expect(release).not.toHaveBeenCalled();
    },
  );
});

test.each([
  { datos: { cache_creation: null, cache_creation_input_tokens: 3 }, coste: 20 },
  { datos: { cache_creation: creacion(0) }, coste: 17 },
  { datos: { cache_creation: creacion(0), cache_creation_input_tokens: null }, coste: 17 },
  { datos: { cache_creation: creacion(0), cache_creation_input_tokens: 0 }, coste: 17 },
  { datos: { cache_creation: creacion(3), cache_creation_input_tokens: 3 }, coste: 20 },
  { datos: { cache_creation: creacion(4), cache_creation_input_tokens: 4 }, coste: 36 },
])('umbral de 15 tokens con lectura y creación #%#', async ({ datos, coste }) => {
  const usage = { ...consumo, cache_read_input_tokens: 2, ...datos };
  const { client } = directo({ ...valido, usage });
  const { memoria, spend } = libro();
  const provider = createAnthropicProvider(client, spend, {
    ...conTarifa, longPricing: { threshold: 15, prices: { input: 2, output: 4, cacheRead: 2, cacheWrite: 2 } },
  });
  await expect(provider.complete(peticion)).resolves.toBe('respuesta');
  await saldo(memoria, 0, coste);
});

test('dos creaciones del asesor se redondean por separado sin éxitos visibles', async () => {
  const fila = { ...respaldo, cache_creation_input_tokens: 1, cache_creation: creacion(1) };
  const { client } = directo({ ...valido, usage: { ...consumo, iterations: [fila, { ...fila }] } });
  const { memoria, spend } = libro();
  const provider = createAnthropicProvider(client, spend, {
    ...conTarifa, budget: 10, advisor: { ...config.advisor, maxUses: 2, prices: { ...tarifa, cacheWrite: 0.25 } },
  });
  await expect(provider.complete(beta)).resolves.toBe('respuesta');
  await saldo(memoria, 0, 47);
});

async function conLibro(pgTemporal: boolean, probar: (datos: ReturnType<typeof libro>) => Promise<void>) {
  if (!pgTemporal) return probar(libro());
  const connectionString = process.env.DATABASE_URL;
  assert(process.env.N8N_VERIFICAR === '1' && connectionString);
  const schema = 'asesor_' + randomUUID().replaceAll('-', '');
  const admin = new pg.Pool({ connectionString });
  const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    await migrate(pool, 'db/migrations');
    await probar(libro(createPgSpendStore(pool)));
  } finally {
    await pool.end();
    try { await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`); } finally { await admin.end(); }
  }
}

const desgloses = [
  { caso: 'cadena', iterations: 'x' }, { caso: 'sin tipo', iterations: [{}] },
  { caso: 'nulo', iterations: null }, { caso: 'vacío', iterations: [] },
  { caso: 'válido', iterations: [respaldo] },
  { caso: 'opaco sin fila', iterations: undefined, content: [opaco] },
  { caso: 'dos éxitos y una fila', iterations: [respaldo, { type: 'message', ...consumo }], content: [exito, opaco] },
];

function duplicarFila() {
  const filas = [respaldo];
  return Object.defineProperty(filas, Symbol.iterator, {
    *value(this: typeof filas) { yield this[0]; yield this[0]; },
  });
}

function ocultarExito(bloque: object) {
  return Object.defineProperty([bloque], Symbol.iterator, { value: () => [][Symbol.iterator]() });
}

describe.each([false, true])('saldo beta con Pg %s', pgTemporal => {
  const verificar = test.skipIf(pgTemporal && (!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1'));
  verificar.each([
    { caso: 'fila repetida por el iterador', content: [exito, opaco], iterations: duplicarFila() },
    { caso: 'éxito oculto por el iterador', content: ocultarExito(exito), iterations: null },
    { caso: 'opaco oculto por el iterador', content: ocultarExito(opaco), iterations: null },
    { caso: 'sin respaldo', content: [exito], iterations: null },
  ])('posiciones propias #0271 $caso', async ({ content, iterations }) => {
    await conLibro(pgTemporal, async ({ memoria, spend, settle, release }) => {
      const { client, create } = directo({ content, usage: { ...consumo, iterations } });
      const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
      await saldo(memoria, 0);
      await comprobarBloqueo(() => provider.complete(beta), () => saldo(memoria, reservaBeta));
      expect(spend.reserve).toHaveBeenCalledExactlyOnceWith(reservaBeta / 1e6, 10);
      expect(create).toHaveBeenCalledTimes(1);
      expect(settle).not.toHaveBeenCalled();
      expect(release).not.toHaveBeenCalled();
    });
  });

  verificar.each(desgloses)('#0271 $caso', async ({ caso, iterations, content }) => {
    await conLibro(pgTemporal, async ({ memoria, spend, settle, release }) => {
      const fetch = vi.fn(async () => Response.json({
        content: content ?? [exito], stop_reason: 'end_turn', usage: { ...consumo, iterations },
      }));
      const budget = 2.000745;
      const provider = createAnthropicProvider(sdk(fetch), spend, { ...conTarifa, budget });
      await saldo(memoria, 0);
      const llamar = () => provider.complete(beta);
      if (caso === 'válido') {
        await expect(llamar()).resolves.toBe('');
        await saldo(memoria, 0, 30);
        await expect(llamar()).rejects.toBeInstanceOf(BudgetExceededError);
        expect(settle).toHaveBeenCalledExactlyOnceWith([config.model, config.advisor.model].map(model => ({
          provider: 'anthropic', model, inTok: 10, outTok: 1, eur: 15e-6,
        })));
        expect(spend.reserve).toHaveBeenCalledTimes(2);
        await saldo(memoria, 0, 30);
      } else {
        await comprobarBloqueo(llamar, () => saldo(memoria, reservaBeta));
        expect(settle).not.toHaveBeenCalled();
        expect(spend.reserve).toHaveBeenCalledTimes(1);
      }
      expect(spend.reserve).toHaveBeenCalledWith(reservaBeta / 1e6, budget);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(release).not.toHaveBeenCalled();
    });
  });

  verificar.each([[-1, 0], [1, 0], [0, 0], [1, -1]] as const)('entrada %i y caché %i antes de iterations', async (input, cache) => {
    await conLibro(pgTemporal, async ({ memoria, spend, settle, release }) => {
      const fallo = new Error('privado-iteraciones');
      const leer = vi.fn(() => { throw fallo; });
      const { create, client } = directo({
        content: [], usage: { input_tokens: input, output_tokens: 1, cache_read_input_tokens: cache,
          get iterations() { return leer(); } },
      });
      const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
      const llamar = () => provider.complete(beta);
      await saldo(memoria, 0);
      const invalida = input < 0 || cache < 0;
      if (invalida) {
        await comprobarBloqueo(llamar, () => saldo(memoria, reservaBeta));
      } else {
        for (const n of [1, 2]) {
          await expect(llamar()).rejects.toBe(fallo);
          await saldo(memoria, n * reservaBeta);
        }
      }
      expect(leer).toHaveBeenCalledTimes(invalida ? 0 : 2);
      expect(create).toHaveBeenCalledTimes(invalida ? 1 : 2);
      expect(spend.reserve).toHaveBeenCalledTimes(invalida ? 1 : 2);
      expect(settle).not.toHaveBeenCalled();
      expect(release).not.toHaveBeenCalled();
    });
  });
});

function proveedorBeta(content: object, usage: object) {
  const { client, create } = directo({ content, usage });
  const datos = libro();
  const provider = createAnthropicProvider(client, datos.spend, { ...conTarifa, budget: 10 });
  return { ...datos, create, llamar: () => provider.complete(beta) };
}

function comprobarEnvios(datos: ReturnType<typeof proveedorBeta>, envios: number, liquida: boolean) {
  expect(datos.create).toHaveBeenCalledTimes(envios);
  expect(datos.spend.reserve).toHaveBeenCalledTimes(envios);
  expect(datos.release).not.toHaveBeenCalled();
  if (!liquida) expect(datos.settle).not.toHaveBeenCalled();
  else expect(datos.settle).toHaveBeenCalledExactlyOnceWith([config.model, respaldo.model].map(model => ({
    provider: 'anthropic', model, inTok: 10, outTok: 1, eur: 15e-6,
  })));
}

async function bloqueoBeta(datos: ReturnType<typeof proveedorBeta>) {
  await comprobarBloqueo(datos.llamar, async () => {
    comprobarEnvios(datos, 1, false);
    await saldo(datos.memoria, reservaBeta);
  });
}

describe.each(['principal', 'asesor'])('primera observación de caché en %s', ruta => {
  function preparar(cache_creation: unknown) {
    const detalle = { cache_creation_input_tokens: 0, cache_creation };
    const principal = ruta === 'principal' ? detalle : {};
    const fila = ruta === 'asesor' ? detalle : {};
    return proveedorBeta([exito], { ...consumo, ...principal, iterations: [{ ...respaldo, ...fila }] });
  }

  const hora = 'ephemeral_1h_input_tokens';
  const minutos = 'ephemeral_5m_input_tokens';
  test.each(['borrado', 'reasignación', 'redefinición'])('conserva el dato propio tras %s', async cambio => {
    const detalle = Object.setPrototypeOf(creacion(0, 1400), creacion(0));
    const sustituto = vi.fn(() => 0);
    const leer = vi.fn(() => {
      if (cambio === 'borrado') Reflect.deleteProperty(detalle, hora);
      else if (cambio === 'reasignación') detalle[hora] = 0;
      else Object.defineProperty(detalle, hora, { get: sustituto });
      return 0;
    });
    Object.defineProperty(detalle, minutos, { get: leer });
    await bloqueoBeta(preparar(detalle));
    expect(leer).toHaveBeenCalledTimes(1);
    expect(sustituto).not.toHaveBeenCalled();
  });

  test.each(['dato', 'getter'])('conserva el getter de hora sustituido por %s', async cambio => {
    const pasos: string[] = [];
    const sustituto = vi.fn(() => 0);
    const detalle = {
      get ephemeral_5m_input_tokens() {
        pasos.push('minutos');
        Object.defineProperty(this, hora, cambio === 'dato' ? { value: 0 } : { get: sustituto });
        return 0;
      },
      get ephemeral_1h_input_tokens() {
        pasos.push('hora');
        return 1400;
      },
    };
    await bloqueoBeta(preparar(detalle));
    expect(pasos).toEqual(['minutos', 'hora']);
    expect(sustituto).not.toHaveBeenCalled();
  });

  test.each(['dato', 'getter'])('liquida con %s propio y hora cero', async modo => {
    const detalle = creacion(0);
    const pasos: string[] = [];
    if (modo === 'getter') {
      for (const campo of [minutos, hora]) {
        const get = function (this: unknown) {
          'use strict';
          if (this !== detalle) throw new Error('receptor');
          pasos.push(campo);
          return 0;
        };
        Object.defineProperty(detalle, campo, { get: Object.assign(get, { call: null, apply: null }) });
      }
    }
    const datos = preparar(Object.freeze(detalle));
    await expect(datos.llamar()).resolves.toBe('');
    expect(pasos).toEqual(modo === 'getter' ? [minutos, hora] : []);
    comprobarEnvios(datos, 1, true);
    await saldo(datos.memoria, 0, 30);
  });

  test('comprueba ambas propiedades antes del primer getter', async () => {
    const leer = vi.fn(() => 0);
    await bloqueoBeta(preparar(Object.defineProperty({}, minutos, { get: leer })));
    expect(leer).not.toHaveBeenCalled();
  });

  test.each(['setter', 'inválido'])('cortocircuito con primer contador %s', async modo => {
    const leer = vi.fn(() => 0);
    const set = vi.fn();
    const detalle = Object.defineProperty({}, hora, { get: leer });
    Object.defineProperty(detalle, minutos, modo === 'setter' ? { set } : { value: -1 });
    await bloqueoBeta(preparar(detalle));
    expect(set).not.toHaveBeenCalled();
    expect(leer).not.toHaveBeenCalled();
  });

  test.each([false, 0, '', 0n, Symbol(), Object.assign(() => 0, creacion(0))])(
    'rechaza primitivo o función #%#', async valor => { await bloqueoBeta(preparar(valor)); },
  );

  test.each(['transparente', 'revocado'])('rechaza Proxy %s sin trampas', async modo => {
    const trampa = vi.fn();
    const { proxy, revoke } = Proxy.revocable(creacion(0), {
      get(target, key, receiver) { trampa(); return Reflect.get(target, key, receiver); },
      getOwnPropertyDescriptor(target, key) { trampa(); return Reflect.getOwnPropertyDescriptor(target, key); },
      getPrototypeOf(target) { trampa(); return Reflect.getPrototypeOf(target); },
    });
    if (modo === 'revocado') revoke();
    await bloqueoBeta(preparar(proxy));
    expect(trampa).not.toHaveBeenCalled();
  });
});

describe('204013-P3-2', () => {
  test('iterations crece al leer type sin perder índices', async () => {
    const iterations: object[] = [{
      ...respaldo, get type() { iterations.push(respaldo); return respaldo.type; },
    }];
    await bloqueoBeta(proveedorBeta([exito], { ...consumo, iterations }));
    expect(iterations).toHaveLength(2);
  });

  test('modelo numérico no cero en advisor_message', async () => {
    await bloqueoBeta(proveedorBeta([exito], { ...consumo, iterations: [{ ...respaldo, model: 1 }] }));
  });

  test('rechazo opaco del cuerpo después de asResponse conserva identidad y reserva', async () => {
    const leer = vi.fn(() => { throw new Error('privado-trampa'); });
    const original = new Proxy({}, { getPrototypeOf: leer });
    const asResponse = vi.fn(async () => ({}));
    const create = vi.fn(() => Object.assign(Promise.reject(original), { asResponse }));
    const messages = { create };
    const { memoria, spend, settle, release } = libro();
    const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, { ...conTarifa, budget: 10 });
    const error = await provider.complete(beta).catch((e: unknown) => e);
    expect(error === original).toBe(true);
    expect(asResponse).toHaveBeenCalledTimes(1);
    expect(leer).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);
    expect(spend.reserve).toHaveBeenCalledTimes(1);
    expect(settle).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
    await saldo(memoria, reservaBeta);
  });
});

const conexion = new Anthropic.APIConnectionError({ message: 'privado-conexión' });

describe.each([false, true])('primer cumplimiento con asesor %s', advisor => {
  test.each([false, true])('solo el cliente consulta then, con asResponse %s', async conCabeceras => {
    const pasos: string[] = [];
    let lecturas = 0;
    let envios = 0;
    function create(_: unknown, opciones: { maxRetries: 0 }) {
      pasos.push('enviar ' + opciones.maxRetries);
      const dato = {
        get usage() { pasos.push('uso'); return { ...consumo, iterations: [respaldo] }; },
        content: advisor ? [exito] : [],
      };
      if (++envios === 1) Object.defineProperty(dato, 'then', {
        get() {
          pasos.push('then');
          if (++lecturas === 2) throw conexion;
          return undefined;
        },
      });
      const pendiente = Promise.resolve(dato);
      return conCabeceras ? Object.assign(pendiente, {
        async asResponse() { pasos.push('cabeceras'); return {}; },
      }) : pendiente;
    }
    const messages = { create };
    const client = { messages, beta: { messages } } as unknown as AnthropicClient;
    const datos = libro();
    const provider = createAnthropicProvider(client, datos.spend, { ...conTarifa, budget: 10 });
    const cabeceras = conCabeceras ? ['cabeceras'] : [];
    const importes = advisor ? [15e-6, 15e-6] : [15e-6];
    for (let i = 0; i < 2; i++) await expect(provider.complete({ ...beta, advisor })).resolves.toBe('');
    expect(pasos).toEqual(['enviar 0', 'then', ...cabeceras, 'uso', 'enviar 0', ...cabeceras, 'uso']);
    expect(lecturas).toBe(1);
    expect(datos.spend.reserve).toHaveBeenCalledTimes(2);
    expect(datos.release).not.toHaveBeenCalled();
    expect(datos.settle.mock.calls.map(([cargos]) => cargos.map((c: { eur: number }) => c.eur)))
      .toEqual([importes, importes]);
    await saldo(datos.memoria, 0, advisor ? 60 : 30);
  });
});

test('conexión durante el cuerpo del SDK permite otro envío con reserva propia', async () => {
  const pasos: string[] = [];
  const client = sdk(async () => {
    pasos.push('enviar');
    const raw = Response.json({ content: [exito], usage: { ...consumo, iterations: [respaldo] } });
    if (pasos.length === 1) raw.json = async () => { pasos.push('leer'); throw conexion; };
    return raw;
  });
  const create = contarPeticiones(client, true);
  const datos = libro();
  const provider = createAnthropicProvider(client, datos.spend, { ...conTarifa, budget: 10 });
  await expect(provider.complete(beta)).resolves.toBe('');
  expect(pasos).toEqual(['enviar', 'leer', 'enviar']);
  comprobarEnvios({ ...datos, create, llamar: () => provider.complete(beta) }, 2, true);
  await saldo(datos.memoria, reservaBeta, 30);
});

describe('dominio al obtener iterations', () => {
  test.each(['acortar', 'borrar', 'rellenar', 'estable'])('content puede %s', async cambio => {
    const pasos: string[] = [];
    const iterations = [respaldo, respaldo];
    if (cambio === 'rellenar') Reflect.deleteProperty(iterations, '0');
    for (const i of Object.keys(iterations)) {
      Object.defineProperty(iterations, i, { get() { pasos.push('fila ' + i); return respaldo; } });
    }
    const { client, create } = directo({
      usage: {
        ...consumo,
        get output_tokens() { pasos.push('principal'); return 1; },
        get iterations() { pasos.push('iterations'); return iterations; },
      },
      get content() {
        pasos.push('content');
        if (cambio === 'acortar') iterations.length = 1;
        if (cambio === 'borrar') Reflect.deleteProperty(iterations, '0');
        if (cambio === 'rellenar') iterations[0] = respaldo;
        return [exito];
      },
    });
    const datos = libro();
    const provider = createAnthropicProvider(client, datos.spend, { ...conTarifa, budget: 10 });
    const llamar = () => provider.complete(beta);
    if (cambio !== 'estable') {
      await comprobarBloqueo(llamar, async () => {
        comprobarEnvios({ ...datos, create, llamar }, 1, false);
        await saldo(datos.memoria, reservaBeta);
      });
      expect(pasos).toEqual(cambio === 'rellenar'
        ? ['principal', 'iterations'] : ['principal', 'iterations', 'content']);
      return;
    }
    for (let i = 0; i < 2; i++) await expect(llamar()).resolves.toBe('');
    const orden = ['principal', 'iterations', 'content', 'fila 0', 'fila 1', 'content'];
    expect(pasos).toEqual([...orden, ...orden]);
    expect(create).toHaveBeenCalledTimes(2);
    expect(datos.spend.reserve).toHaveBeenCalledTimes(2);
    expect(datos.release).not.toHaveBeenCalled();
    const cargos = [config.model, respaldo.model, respaldo.model].map(model => ({
      provider: 'anthropic', model, inTok: 10, outTok: 1, eur: 15e-6,
    }));
    expect(datos.settle.mock.calls).toEqual([[cargos], [cargos]]);
    await saldo(datos.memoria, 0, 90);
  });
});

describe('frontera de recepción', () => {
  test('el cargo inválido bloquea antes del getter que lanzaría conexión', async () => {
    const leer = vi.fn(() => { throw conexion; });
    const datos = proveedorBeta([exito], { ...consumo, input_tokens: -1, get iterations() { return leer(); } });
    await comprobarBloqueo(datos.llamar, () => saldo(datos.memoria, reservaBeta));
    comprobarEnvios(datos, 1, false);
    expect(leer).not.toHaveBeenCalled();
  });

  test('conexión al leer iterations solo afecta a la primera llamada', async () => {
    const leer = vi.fn(() => [respaldo]).mockImplementationOnce(() => { throw conexion; });
    const datos = proveedorBeta([exito], { ...consumo, get iterations() { return leer(); } });
    await expect(datos.llamar()).rejects.toBe(conexion);
    comprobarEnvios(datos, 1, false);
    expect(leer).toHaveBeenCalledTimes(1);
    await saldo(datos.memoria, reservaBeta);
    await expect(datos.llamar()).resolves.toBe('');
    comprobarEnvios(datos, 2, true);
    expect(leer).toHaveBeenCalledTimes(2);
    await saldo(datos.memoria, reservaBeta, 30);
  });
});

describe('contenedores y origen del fallo de desglose', () => {
  test.each([
    ['iterations', -1], ['iterations', 0], ['iterations', 'transparente'], ['iterations', 'revocado'],
    ['content', 0], ['content', 'transparente'], ['content', 'revocado'],
  ] as const)('rechaza Proxy de %s (%s) sin activar trampas', async (campo, modo) => {
    const trampas = { get: 0, has: 0, ownKeys: 0, getOwnPropertyDescriptor: 0 };
    const filas = campo === 'iterations';
    const { proxy, revoke } = Proxy.revocable<object[]>(filas ? [respaldo] : [exito], {
      get(target, key, receiver) {
        trampas.get++;
        if (key === 'length' && typeof modo === 'number') return modo;
        return Reflect.get(target, key, receiver);
      },
      has(target, key) { trampas.has++; return Reflect.has(target, key); },
      ownKeys(target) { trampas.ownKeys++; return Reflect.ownKeys(target); },
      getOwnPropertyDescriptor(target, key) {
        trampas.getOwnPropertyDescriptor++;
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });
    if (modo === 'revocado') revoke();
    const iterations = filas ? proxy : modo === 0 ? [] : [respaldo];
    const datos = proveedorBeta(filas ? [] : proxy, { ...consumo, iterations });
    await comprobarBloqueo(datos.llamar, async () => {
      expect(trampas).toEqual({ get: 0, has: 0, ownKeys: 0, getOwnPropertyDescriptor: 0 });
      comprobarEnvios(datos, 1, false);
      await saldo(datos.memoria, reservaBeta);
    });
  });

  const falloPg = new pg.DatabaseError('privado-almacén', 0, 'error');
  test.each(['DatabaseError', 'opaco'])('type lanza %s sin inspección del error', async modo => {
    const consultar = vi.fn(() => Object.getPrototypeOf(falloPg));
    const fallo = modo === 'opaco' ? new Proxy(falloPg, { getPrototypeOf: consultar, get: consultar }) : falloPg;
    const fila = { ...respaldo, get type(): never { throw fallo; } };
    const datos = proveedorBeta([exito], { ...consumo, iterations: [fila] });
    await comprobarBloqueo(datos.llamar, async () => {
      expect(consultar).not.toHaveBeenCalled();
      comprobarEnvios(datos, 1, false);
      await saldo(datos.memoria, reservaBeta);
    });
  });

  test.each([
    ['directo', falloPg, 'DatabaseError'],
    ['rechazo', falloPg, 'DatabaseError'],
    ['rechazo', new Error('privado-normal'), 'Error'],
  ] as const)('settle %s con %s da %s', async (modo, fallo, clase) => {
    const datos = proveedorBeta([exito], { ...consumo, iterations: [respaldo] });
    datos.spend.reserve.mockImplementationOnce(async (eur, limite) => {
      const reserva = await datos.memoria.reserve(eur, limite);
      assert(reserva);
      return {
        settle(cargos) {
          datos.settle(cargos);
          if (modo === 'directo') throw fallo;
          return Promise.reject(fallo);
        },
        async release() { datos.release(); await reserva.release(); },
      };
    });
    await comprobarBloqueo(datos.llamar, async () => {
      comprobarEnvios(datos, 1, true);
      await saldo(datos.memoria, reservaBeta);
    }, clase);
  });

  test.each(['JSON', 'getters'])('liquida una fila sin éxitos con arrays de %s', async modo => {
    const leer = vi.fn(() => respaldo);
    const iterations = modo === 'JSON' ? JSON.parse(JSON.stringify([respaldo])) : Object.defineProperty([], 0, { get: leer });
    const datos = proveedorBeta(JSON.parse('[]'), { ...consumo, iterations });
    await expect(datos.llamar()).resolves.toBe('');
    comprobarEnvios(datos, 1, true);
    expect(leer).toHaveBeenCalledTimes(modo === 'JSON' ? 0 : 1);
    await saldo(datos.memoria, 0, 30);
  });
});

describe('integridad del desglose', () => {
  test('un error del asesor sin filas solo liquida el principal', async () => {
    const resultado = lecturaUnica({ type: 'advisor_tool_result_error' });
    const datos = proveedorBeta([{ ...exito, content: resultado.fila }], { ...consumo, iterations: null });
    await expect(datos.llamar()).resolves.toBe('');
    resultado.comprobar();
    expect(datos.settle).toHaveBeenCalledExactlyOnceWith([
      { provider: 'anthropic', model: config.model, inTok: 10, outTok: 1, eur: 15e-6 },
    ]);
    expect(datos.release).not.toHaveBeenCalled();
    await saldo(datos.memoria, 0, 15);
  });

  test.each(['fila', 'opaco'])('un getter rellena un hueco inicial de %s', async destino => {
    const content = [exito, opaco];
    const iterations = [respaldo, respaldo];
    const lista = destino === 'fila' ? iterations : content;
    const [primero, segundo] = lista;
    Reflect.deleteProperty(lista, '1');
    Object.defineProperty(lista, 0, {
      get() { Reflect.set(lista, 1, segundo); return primero; },
    });
    const datos = proveedorBeta(content, { ...consumo, iterations });
    await comprobarBloqueo(datos.llamar, () => saldo(datos.memoria, reservaBeta));
    comprobarEnvios(datos, 1, false);
  });

  test.each(['fila', 'opaco'])('se elimina un índice ya leído sin acortar el array de %s', async destino => {
    const content = [opaco, exito];
    const iterations = [respaldo, respaldo];
    const datos = proveedorBeta(content, { ...consumo, iterations });
    const lista = destino === 'fila' ? iterations : content;
    const segundo = lista[1];
    Object.defineProperty(lista, 1, { get() { Reflect.deleteProperty(lista, '0'); return segundo; } });
    await comprobarBloqueo(datos.llamar, () => saldo(datos.memoria, reservaBeta));
    comprobarEnvios(datos, 1, false);
  });

  test('el contenido inválido se detecta antes de consultar filas', async () => {
    const leer = vi.fn(() => respaldo);
    const iterations = Object.defineProperty([], 0, { get: leer });
    const datos = proveedorBeta({}, { ...consumo, iterations });
    await comprobarBloqueo(datos.llamar, () => saldo(datos.memoria, reservaBeta));
    comprobarEnvios(datos, 1, false);
    expect(leer).not.toHaveBeenCalled();
  });

  test.each(['contenido', 'filas'])('cruce que acorta %s', async destino => {
    const acortaContenido = destino === 'contenido';
    const content = acortaContenido ? [exito, exito] : [exito];
    const iterations = acortaContenido ? [respaldo] : [respaldo, respaldo];
    if (acortaContenido) {
      Object.defineProperty(iterations, 0, { get() { content.length = 1; return respaldo; } });
    } else {
      Object.defineProperty(content, 0, { get() { iterations.length = 1; return exito; } });
    }
    const datos = proveedorBeta(content, { ...consumo, iterations });
    await comprobarBloqueo(datos.llamar, async () => {
      comprobarEnvios(datos, 1, false);
      await saldo(datos.memoria, reservaBeta);
    });
  });
});

describe('controles de transporte', () => {
  test('la misma conexión antes de recibir permite reintentar con otra reserva', async () => {
    const datos = proveedorBeta([exito], { ...consumo, iterations: [respaldo] });
    datos.create.mockRejectedValueOnce(conexion);
    await expect(datos.llamar()).resolves.toBe('');
    comprobarEnvios(datos, 2, true);
    await saldo(datos.memoria, reservaBeta, 30);
  });
});

function huecoConHerencia(valor: object) {
  return Object.setPrototypeOf(new Array(1), [valor]);
}

function pierdeSegundaPosicion(valor: object) {
  const datos = [valor, valor];
  return Object.defineProperty(datos, 0, {
    get() { datos.length = 1; return valor; },
  });
}

test.each([
  { caso: 'contenido acortado', content: pierdeSegundaPosicion(exito), iterations: [respaldo] },
  { caso: 'filas acortadas', content: [exito], iterations: pierdeSegundaPosicion(respaldo) },
  { caso: 'contenido heredado', content: huecoConHerencia(exito), iterations: [respaldo] },
  { caso: 'fila heredada', content: [exito], iterations: huecoConHerencia(respaldo) },
  { caso: 'contenido iterable sin array', content: new Set([exito]), iterations: [respaldo] },
  { caso: 'posición de contenido ilegible', content: Object.defineProperty([], 0, {
    get() { throw new Error('privado-bloque'); },
  }), iterations: [] },
  { caso: 'posición de fila ilegible', iterations: Object.defineProperty([], 0, {
    get() { throw new Error('privado-fila'); },
  }) },
  { caso: 'cadena sin éxito', iterations: 'x' },
  { caso: 'objeto iterable', iterations: new Set([respaldo]) },
  { caso: 'tipo desconocido', iterations: [{ type: 'privado-otro' }] },
  { caso: 'modelo ausente', iterations: [{ ...respaldo, model: undefined }] },
  { caso: 'modelo vacío', iterations: [{ ...respaldo, model: '' }] },
  { caso: 'tipo ilegible', iterations: [{ get type() { throw new Error('privado-tipo'); } }] },
  { caso: 'resultado ilegible', iterations: [], content: [{ ...exito, content: { get type() { throw new Error('privado-tipo'); } } }] },
  { caso: 'resultado desconocido', iterations: [], content: [{ ...exito, content: { type: 'privado-otro' } }] },
])('desglose inválido $caso', async ({ iterations, content }) => {
  const { client, create } = directo({ content: content ?? [], usage: { ...consumo, iterations } });
  const { spend, settle, release } = libro();
  const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
  await comprobarBloqueo(() => provider.complete(beta));
  expect(create).toHaveBeenCalledTimes(1);
  expect(spend.reserve).toHaveBeenCalledTimes(1);
  expect(settle).not.toHaveBeenCalled();
  expect(release).not.toHaveBeenCalled();
});

test.each([null, undefined, ['message', 'compaction', 'fallback_message'].map(type => ({
  type, ...consumo, get cache_creation() { throw new Error('sin cargo propio'); },
}))].map(iterations => ({ iterations })))(
  'sin éxito basta el consumo principal #%#', async ({ iterations }) => {
    const { client } = directo({ ...valido, usage: { ...consumo, iterations } });
    const { spend, settle } = libro();
    const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
    await expect(provider.complete(beta)).resolves.toBe('respuesta');
    expect(settle).toHaveBeenCalledExactlyOnceWith([
      { provider: 'anthropic', model: config.model, inTok: 10, outTok: 1, eur: 15e-6 },
    ]);
  },
);

test('dos peticiones con una fila propia cada una', async () => {
  const { client, create } = directo({ content: [exito], usage: { ...consumo, iterations: [respaldo] } });
  const { spend, memoria, settle, release } = libro();
  const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
  for (const n of [1, 2]) {
    await expect(provider.complete(beta)).resolves.toBe('');
    await saldo(memoria, 0, 30 * n);
    expect(settle).toHaveBeenNthCalledWith(n, [config.model, respaldo.model].map(model => ({
      provider: 'anthropic', model, inTok: 10, outTok: 1, eur: 15e-6,
    })));
  }
  expect(create).toHaveBeenCalledTimes(2);
  expect(spend.reserve).toHaveBeenCalledTimes(2);
  expect(settle).toHaveBeenCalledTimes(2);
  expect(release).not.toHaveBeenCalled();
});

test('dos posiciones propias de igual consumo sin consultar los iteradores', async () => {
  const iterador = vi.fn(() => { throw new Error('privado-iterador'); });
  const filas = [lecturaUnica(respaldo), lecturaUnica(respaldo)];
  const lecturas = filas.map(({ fila }) => vi.fn(() => fila));
  const iterations: object[] = [];
  lecturas.forEach((get, i) => Object.defineProperty(iterations, i, { get }));
  const bloques = [exito, opaco];
  const resultados = bloques.map(bloque => lecturaUnica({ type: bloque.content.type }));
  const content = bloques.map((bloque, i) => ({ ...bloque, content: resultados[i]!.fila }));
  Object.defineProperty(content, Symbol.iterator, { get: iterador });
  Object.defineProperty(iterations, Symbol.iterator, { get: iterador });
  const uso = lecturaUnica({ ...consumo, iterations });
  const { client } = directo({ content, usage: uso.fila });
  const { spend, settle, release } = libro();
  const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
  await expect(provider.complete(beta)).resolves.toBe('');
  expect(iterador).not.toHaveBeenCalled();
  uso.comprobar();
  for (const leer of lecturas) expect(leer).toHaveBeenCalledTimes(1);
  for (const registro of [...filas, ...resultados]) registro.comprobar();
  expect(settle).toHaveBeenCalledExactlyOnceWith([config.model, respaldo.model, respaldo.model].map(model => ({
    provider: 'anthropic', model, inTok: 10, outTok: 1, eur: 15e-6,
  })));
  expect(release).not.toHaveBeenCalled();
});

test('dos éxitos con sus filas, sin acceder a texto ni cifrado', async () => {
  const secreto = vi.fn(() => { throw new Error('privado-contenido'); });
  const fila = lecturaUnica(respaldo);
  const uso = lecturaUnica({ ...consumo, iterations: [fila.fila, { ...respaldo, input_tokens: 0 }] });
  const content = [
    { ...exito, content: { type: 'advisor_result', get text() { return secreto(); } } },
    { ...opaco, content: { type: 'advisor_redacted_result', get encrypted_content() { return secreto(); } } },
  ];
  const { client } = directo({ content, usage: uso.fila });
  const { spend, settle } = libro();
  const provider = createAnthropicProvider(client, spend, { ...conTarifa, budget: 10 });
  await expect(provider.complete(beta)).resolves.toBe('');
  uso.comprobar();
  fila.comprobar();
  expect(secreto).not.toHaveBeenCalled();
  expect(settle).toHaveBeenCalledExactlyOnceWith([10, 10, 0].map((inTok, i) => ({
    provider: 'anthropic', model: i ? respaldo.model : config.model, inTok, outTok: 1, eur: (inTok + 5) / 1e6,
  })));
});

test.each(['simple', 'pending', 'received'])('prototipo ilegible desde %s', async fase => {
  const leer = vi.fn(() => { throw new Error('privado-trampa'); });
  const original = new Proxy({}, { getPrototypeOf: leer });
  const messages = { create: vi.fn(() => {
    if (fase === 'simple') return Promise.reject(original);
    const respuesta = Promise.resolve({ content: [], stop_reason: null, usage: {
      ...consumo, get iterations(): never { throw original; },
    } });
    return Object.assign(respuesta, { asResponse: async () => {
      if (fase === 'pending') throw original;
    } });
  }) };
  const { memoria, spend, settle, release } = libro();
  const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  try {
    const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, { ...conTarifa, budget: 10 });
    const error = await provider.complete(beta).catch((e: unknown) => e);
    expect(leer).toHaveBeenCalledTimes(fase === 'received' ? 0 : 1);
    if (fase === 'received') {
      expect(error === original).toBe(true);
      expect(log).not.toHaveBeenCalled();
    } else {
      assert(error instanceof LlmUnavailableError);
      expect(error.causa).toStrictEqual({ sitio: 'conexion', clase: 'Error', estadoHttp: null });
      expect(inspect(error, { depth: null, showHidden: true })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'modelo_no_disponible', sitio: 'conexion', clase: 'Error', estadoHttp: '[omitido]',
      }) + '\n');
    }
    expect(messages.create).toHaveBeenCalledTimes(1);
    expect(spend.reserve).toHaveBeenCalledTimes(1);
    expect(settle).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
    await saldo(memoria, reservaBeta);
  } finally { log.mockRestore(); }
});

describe.each([Anthropic, Cjs])('inspección SDK #%#', SDK => {
  test.each([400, null])('prototipo ilegible tras acreditar APIError con estado %s', async estadoHttp => {
    const estado = vi.fn(() => estadoHttp);
    const trampa = vi.fn(() => { throw new Error('privado-prototipo'); });
    const api = SDK.APIError.generate(400, {}, 'privado-mensaje', new Headers());
    Object.defineProperty(api, 'status', { get: estado });
    const original = new Proxy(api, {
      getPrototypeOf(target) { return estado.mock.calls.length ? trampa() : Reflect.getPrototypeOf(target); },
    });
    const messages = { create: vi.fn(() => { throw original; }) };
    const { memoria, spend, settle, release } = libro();
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, { ...conTarifa, budget: 10 });
      const error = await provider.complete(beta).catch((e: unknown) => e);
      assert(error instanceof LlmUnavailableError);
      expect(error.causa).toStrictEqual({ sitio: 'conexion', clase: 'APIError', estadoHttp });
      expect(inspect(error, { depth: null, showHidden: true })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'modelo_no_disponible', sitio: 'conexion', clase: 'APIError', estadoHttp: estadoHttp ?? '[omitido]',
      }) + '\n');
      expect(trampa).toHaveBeenCalledTimes(1);
      expect(estado).toHaveBeenCalledTimes(1);
      expect(messages.create).toHaveBeenCalledTimes(1);
      expect(spend.reserve).toHaveBeenCalledTimes(1);
      expect(settle).not.toHaveBeenCalled();
      expect(release).toHaveBeenCalledTimes(estadoHttp === null ? 0 : 1);
      await saldo(memoria, estadoHttp === null ? reservaBeta : 0);
    } finally { log.mockRestore(); }
  });
});

test('excepción síncrona previa al envío sin estado conserva la reserva', async () => {
  const fallo = new Error('privado-síncrono');
  const messages = { create: vi.fn(() => { throw fallo; }) };
  const { memoria, spend, settle, release } = libro();
  const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, { ...conTarifa, budget: 10 });
  await expect(provider.complete(beta)).rejects.toBe(fallo);
  expect(messages.create).toHaveBeenCalledTimes(1);
  expect(spend.reserve).toHaveBeenCalledTimes(1);
  expect(settle).not.toHaveBeenCalled();
  expect(release).not.toHaveBeenCalled();
  await saldo(memoria, reservaBeta);
});

test.each([true, false])('2xx ilegible del SDK con delegado async %s', async delegado => {
  const fetch = vi.fn(async () => ilegible());
  const client = sdk(fetch);
  const recurso = client.beta.messages;
  const messages: AnthropicClient['beta']['messages'] = delegado
    ? { create: async (args, options) => recurso.create(args, options) }
    : { create: recurso.create.bind(recurso) };
  const { memoria, spend, settle, release } = libro();
  const provider = createAnthropicProvider({ messages: client.messages, beta: { messages } }, spend, { ...conTarifa, budget: 10 });
  await expect(provider.complete(beta)).rejects.toBeInstanceOf(SyntaxError);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(spend.reserve).toHaveBeenCalledTimes(1);
  expect(settle).not.toHaveBeenCalled();
  expect(release).toHaveBeenCalledTimes(delegado ? 1 : 0);
  await saldo(memoria, delegado ? 0 : reservaBeta);
});

const estados: [unknown, number | null, 'lanza'?][] = [
  [399, null], [400, 400], [429, 429], [500, 500], [599, 599], [600, null], [500.5, null],
  ['500', null], ['privado-estado', null], [NaN, null], [null, null], [Symbol('privado'), null],
  [{ valueOf: coercion }, null], [undefined, null], [undefined, null, 'lanza'],
];
const fases = ['pendiente', 'recibida', 'simple-rechazada'].flatMap(fase =>
  estados.map(([dato, estadoHttp, acceso], indice) => ({ fase, dato, estadoHttp, acceso, indice })),
);

test('promesa simple beta recibida antes del getter de iteraciones', async () => {
  const { pasos, spend } = seguimiento();
  const fallo = new Error('privado-iteraciones');
  const messages = { create: async () => { pasos.push('pedir'); return simpleRecibida(fallo); } };
  const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, config);
  await expect(provider.complete({ system: '', messages: [], maxTokens: 100, advisor: true })).rejects.toBe(fallo);
  expect(pasos).toEqual(['reservar', 'pedir']);
});

const cabeceras = [
  { caso: 'ausente', esperas: [250, 500] },
  { caso: 'headers', esperas: [250, 500] },
  { caso: 'get', esperas: [250, 500] },
  { caso: '2', esperas: [2000, 2000] },
  { caso: '2147484', esperas: [] },
];

describe.each(['simple', 'asResponse'])('429 en rechazo %s', fase => {
  test.each(cabeceras)('retry-after $caso', async ({ caso, esperas }) => {
    const { spend, pasos, settle } = seguimiento();
    const tiempos: number[] = [];
    const estados: number[] = [];
    const centinela = new Error('privado-centinela');
    const get = vi.fn((nombre: string) => {
      if (caso === 'get') throw centinela;
      return nombre === 'retry-after' && caso !== 'ausente' ? caso : null;
    });
    const leer = vi.fn(() => {
      if (caso === 'headers') throw centinela;
      return { get };
    });
    const messages = { create() {
      pasos.push('pedir');
      tiempos.push(Date.now());
      const i = estados.push(0) - 1;
      const error = Anthropic.APIError.generate(429, {}, 'privado-error', new Headers());
      Object.defineProperties(error, {
        status: { get: () => ++estados[i]! === 1 ? 429 : 503 },
        headers: { get: leer },
      });
      if (fase === 'simple') return Promise.reject(error);
      return Object.assign(Promise.resolve(simpleRecibida(error)), { asResponse: async () => { throw error; } });
    } };
    vi.useFakeTimers();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const resultado = createAnthropicProvider({ messages, beta: { messages } }, spend, config)
        .complete(peticion).catch((e: unknown) => e);
      await vi.runAllTimersAsync();
      const error = await resultado;
      const causa = { sitio: 'conexion', clase: 'RateLimitError', estadoHttp: 429 };
      expect(error).toBeInstanceOf(LlmUnavailableError);
      expect(error).toMatchObject({ causa, message: 'El modelo no responde' });
      expect(inspect(error, { depth: null, showHidden: true })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ evento: 'modelo_no_disponible', ...causa }) + '\n');
      expect(tiempos.slice(1).map((t, i) => t - tiempos[i]!)).toEqual(esperas);
      expect(estados).toEqual(Array(esperas.length + 1).fill(1));
      expect(leer).toHaveBeenCalledTimes(Math.min(esperas.length + 1, 2));
      if (caso !== 'headers') expect(get.mock.calls).toEqual(leer.mock.calls.map(() => ['retry-after']));
      expect(pasos).toEqual(estados.flatMap(() => ['reservar', 'pedir', 'liberar']));
      expect(settle).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
      random.mockRestore();
      vi.useRealTimers();
    }
  });
});

const rutas = [
  { ruta: 'normal', advisor: false, micros: 100 },
  // Dos salidas del ejecutor, una del asesor y un micro de redondeo.
  { ruta: 'beta', advisor: true, micros: 301 },
];

describe.each(rutas)('$ruta', ({ advisor, micros }) => {
  const args = { system: 'privado-sistema', messages: [], maxTokens: 100, advisor };

  test('estado de texto del SDK real', async () => {
    const { pasos, spend } = seguimiento();
    const client = new Cjs({ apiKey: 'privado', fetch: async () => {
      pasos.push('pedir');
      return estadoDeTexto();
    } });
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const fallo = await createAnthropicProvider(client, spend, config).complete(args).catch((e: unknown) => e);
      expect.soft(pasos).toEqual(['reservar', 'pedir']);
      expect.soft(fallo).toMatchObject({ causa: { sitio: 'conexion', clase: 'APIError', estadoHttp: null } });
      expect(inspect([fallo, log.mock.calls], { depth: null })).not.toContain('CENTINELA');
    } finally {
      log.mockRestore();
    }
  });

  test.each(fases)('$fase con estado #$indice', async ({ fase, dato, estadoHttp, acceso }) => {
    const { pasos, spend } = seguimiento();
    const errores: Error[] = [];
    const lecturas: number[] = [];
    const messages = { create() {
      pasos.push('pedir');
      const error = Anthropic.APIError.generate(400, {}, 'privado-error', new Headers());
      const i = errores.push(error) - 1;
      lecturas.push(0);
      Object.defineProperty(error, 'status', { get() {
        if (++lecturas[i]! > 1) return 503;
        if (acceso === 'lanza') throw new Error('privado-acceso');
        return dato;
      } });
      if (fase === 'simple-rechazada') return Promise.reject(error);
      if (fase === 'recibida') return Object.assign(Promise.reject(error), { asResponse: async () => ({}) });
      return Object.assign(Promise.resolve(simpleRecibida(error)), { asResponse: async () => { throw error; } });
    } };
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    vi.useFakeTimers();
    try {
      const resultado = createAnthropicProvider({ messages, beta: { messages } }, spend, config)
        .complete(args).catch((e: unknown) => e);
      await vi.runAllTimersAsync();
      const fallo = await resultado;
      const recibida = fase === 'recibida';
      const intentos = !recibida && (estadoHttp === 429 || estadoHttp === 500) ? 3 : 1;
      const liberar = fase === 'simple-rechazada' || (!recibida && estadoHttp !== null);
      expect(lecturas).toEqual(Array(intentos).fill(recibida ? 0 : 1));
      expect(coercion).not.toHaveBeenCalled();
      expect(pasos).toEqual(Array(intentos).fill(['reservar', 'pedir', ...(liberar ? ['liberar'] : [])]).flat());
      if (recibida) {
        expect(fallo).toBe(errores[0]);
        expect(log).not.toHaveBeenCalled();
      } else {
        const causa = { sitio: 'conexion', clase: 'BadRequestError', estadoHttp };
        expect(fallo).toBeInstanceOf(LlmUnavailableError);
        expect(fallo).toMatchObject({ causa, message: 'El modelo no responde' });
        expect(inspect(fallo, { depth: null, showHidden: true })).not.toContain('privado-');
        expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
          evento: 'modelo_no_disponible', ...causa, estadoHttp: estadoHttp ?? '[omitido]',
        }) + '\n');
      }
    } finally {
      vi.useRealTimers();
      log.mockRestore();
    }
  });

  test.each(['setter', 'ok', 'status'].flatMap(modo => [true, false].map(hereda => ({ modo, hereda }))))(
    'SDK respeta $modo (heredado $hereda)', async ({ modo, hereda }) => {
      const raw = Response.json(valido);
      const objeto = hereda ? Object.create(Object.getPrototypeOf(raw)) : raw;
      const fallo = new SyntaxError('privado-json');
      const metodo = vi.fn(async function (this: Response) {
        expect(this).toBe(raw);
        if (modo === 'status') {
          Object.defineProperty(this, 'status', { get() { throw new Error('lectura extra'); } });
          throw fallo;
        }
        return valido;
      });
      const setter = vi.fn(function (this: Response, value: Response['json']) {
        Object.defineProperty(this, 'json', { value, configurable: true });
      });
      if (modo === 'setter') Object.defineProperty(objeto, 'json', {
        configurable: true, get() { this.json = metodo; return this.json; }, set: setter,
      });
      else Object.defineProperty(objeto, 'json', { configurable: true, value: metodo });
      let lecturas = 0;
      if (modo === 'ok') Object.defineProperty(objeto, 'ok', { get() {
        if (++lecturas > 2) throw new Error('lectura extra');
        return true;
      } });
      if (hereda) Object.setPrototypeOf(raw, objeto);
      const { spend, pasos } = seguimiento();
      const fetch = vi.fn(async () => raw);
      const resultado = createAnthropicProvider(sdk(fetch), spend, config).complete(args);
      if (modo === 'status') await expect(resultado).rejects.toBe(fallo);
      else await expect(resultado).resolves.toBe('respuesta');
      expect(pasos).toEqual(modo === 'status' ? ['reservar'] : ['reservar', 'liquidar']);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(metodo).toHaveBeenCalledTimes(1);
      expect(setter).toHaveBeenCalledTimes(Number(modo === 'setter'));
      expect(raw.json).toBe(metodo);
      if (modo === 'ok') expect(lecturas).toBe(2);
    });

  async function comprobarEnvios(
    { fallo, importes, tipo }: Envio, spend: ReturnType<typeof createMemorySpendStore>,
  ) {
    const budget = micros * importes / 1e6;
    const pasos: string[] = [];
    let enviosRealizados = 0;
    const client = new Anthropic({ apiKey: 'privado', maxRetries: 2, fetch: async () => {
      pasos.push('pedir');
      if (++enviosRealizados > 1) return Response.json(valido);
      if (fallo === 'conexión') throw new TypeError('privado-red');
      return new Response('{}', { status: fallo, headers: { 'retry-after-ms': '1' } });
    } });
    const inyectado: AnthropicClient = tipo === 'enlazado' ? {
      messages: { create: client.messages.create.bind(client.messages) },
      beta: { messages: { create: client.beta.messages.create.bind(client.beta.messages) } },
    } : tipo === 'delegado' ? {
      messages: { create: (body, options) => client.messages.create(body, options) },
      beta: { messages: { create: (body, options) => client.beta.messages.create(body, options) } },
    } : client;
    let intento = 0;
    const provider = createAnthropicProvider(inyectado, {
      ...spend,
      async reserve(eur, limite) {
        const id = ++intento;
        const reserva = await spend.reserve(eur, limite);
        pasos.push(reserva ? 'reservar' + id : 'denegar');
        if (!reserva) return null;
        return {
          release() { pasos.push('liberar' + id); return reserva.release(); },
          settle(charges) { pasos.push('liquidar' + id); return reserva.settle(charges); },
        };
      },
    }, { ...config, budget });
    const retenido = fallo === 'conexión' ? micros : 0;
    const agotado = retenido === micros * importes;
    const resultado = provider.complete(args);
    if (agotado) await expect(resultado).rejects.toBeInstanceOf(BudgetExceededError);
    else await expect(resultado).resolves.toBe('respuesta');
    expect(pasos).toEqual([
      'reservar1', 'pedir', ...(retenido ? [] : ['liberar1']),
      ...(agotado ? ['denegar'] : ['reservar2', 'pedir', 'liquidar2']),
    ]);
    const cargo = agotado ? 0 : 2;
    expect(await spend.totalEur()).toBe(cargo / 1e6);
    const libre = micros * importes - retenido - cargo;
    await expect(spend.reserve((libre + 1) / 1e6, budget)).resolves.toBeNull();
    if (libre) {
      const saldo = await spend.reserve(libre / 1e6, budget);
      assert(saldo);
      await saldo.release();
    }
    return { retenido, cargo };
  }

  test.each(envios)('reserva por envío tras $fallo con $importes importes', async caso => {
    await comprobarEnvios(caso, createMemorySpendStore());
  });

  test.each(delegados)('$tipo tras $fallo con $importes importes', async caso => {
    await comprobarEnvios(caso, createMemorySpendStore());
  });

  test.each([Anthropic, Cjs].flatMap((SDK, i) =>
    (['inválido', 'conexión', 429, 500, 400] as const).map(fallo => ({ SDK, carga: i ? 'CJS' : 'ESM', fallo })),
  ))('SDK $carga con $fallo', async ({ SDK, fallo }) => {
    const { spend, pasos } = seguimiento();
    let envios = 0;
    const client = new SDK({ apiKey: 'privado', maxRetries: 2, fetch: async () => {
      pasos.push('pedir');
      if (++envios > 1) return Response.json(valido);
      if (fallo === 'inválido') return ilegible();
      if (fallo === 'conexión') throw new TypeError('privado-red');
      return new Response('{}', { status: fallo, headers: { 'retry-after-ms': '1' } });
    } });
    const resultado = createAnthropicProvider(client, spend, config).complete(args);
    if (fallo === 'inválido') {
      await expect(resultado).rejects.toBeInstanceOf(SyntaxError);
      expect(pasos).toEqual(['reservar', 'pedir']);
    } else if (fallo === 400) {
      await expect(resultado).rejects.toMatchObject({
        causa: { sitio: 'conexion', clase: 'BadRequestError', estadoHttp: 400 },
      });
      expect(pasos).toEqual(['reservar', 'pedir', 'liberar']);
    } else {
      await expect(resultado).resolves.toBe('respuesta');
      expect(pasos).toEqual(['reservar', 'pedir', ...(fallo === 'conexión' ? [] : ['liberar']),
        'reservar', 'pedir', 'liquidar']);
    }
  });

  test('un fallo incierto en asResponse conserva la reserva y el error interno', async () => {
    const { spend, pasos } = seguimiento();
    const fallo = Object.assign(new Error('interno'), { name: 'APIConnectionError', status: 500 });
    const pending = Object.assign(Promise.resolve({ ...valido, content: [], stop_reason: null }), {
      async asResponse() { expect(this).toBe(pending); throw fallo; },
    });
    const messages = { create: () => pending };
    await expect(createAnthropicProvider({ messages, beta: { messages } }, spend, config)
      .complete(args)).rejects.toBe(fallo);
    expect(pasos).toEqual(['reservar']);
  });

  test.each(['recurso', 'cliente delegado'])('reserva por envío con %s del SDK', async tipo => {
    const { spend, pasos } = seguimiento();
    const client = new Anthropic({ apiKey: 'privado', maxRetries: 2, fetch: async () => {
      pasos.push('pedir');
      if (pasos.length === 2) throw new TypeError('privado-red');
      return Response.json(valido);
    } });
    const delegado: AnthropicClient & { maxRetries: number } = {
      maxRetries: client.maxRetries,
      messages: { create: (body, options) => client.messages.create(body, options) },
      beta: { messages: { create: (body, options) => client.beta.messages.create(body, options) } },
    };
    const inyectado = tipo === 'recurso' ? { messages: client.messages, beta: client.beta } : delegado;
    await expect(createAnthropicProvider(inyectado, spend, config).complete(args)).resolves.toBe('respuesta');
    expect(pasos).toEqual(['reservar', 'pedir', 'reservar', 'pedir', 'liquidar']);
  });

  test('asResponse impide el reenvío del SDK al cortarse la lectura', async () => {
    const { spend, pasos } = seguimiento();
    const client = new Anthropic({ apiKey: 'privado', maxRetries: 2, fetch: async () => {
      pasos.push('pedir');
      return pasos.length === 2 ? corte() : Response.json(valido);
    } });
    await expect(createAnthropicProvider(client, spend, config).complete(args)).resolves.toBe('respuesta');
    expect(pasos).toEqual(['reservar', 'pedir', 'reservar', 'pedir', 'liquidar']);
  });

  test.each(fronteras)('SDK $lectura $origen $estado $propiedad $acción', async caso => {
    const control = frontera(caso);
    const directo = sdk(async () => control.raw);
    const params = { messages: [], model: config.model, max_tokens: 100 };
    const referencia = advisor ? directo.beta.messages.create(params) : directo.messages.create(params);
    expect(await referencia.asResponse()).toBe(control.raw);
    control.comprobar(await referencia.catch((e: unknown) => e));

    const observado = frontera(caso);
    const client = sdk(async () => observado.raw);
    const promesas: Promise<unknown>[] = [];
    const crear = contarPeticiones(client, advisor, promesas);
    const { spend, pasos } = seguimiento();
    const resultado = await createAnthropicProvider(client, spend, config).complete(args).catch((e: unknown) => e);
    expect(resultado).toBe(caso.lectura === 'falla' ? observado.fallo : 'respuesta');
    expect(crear).toHaveBeenCalledTimes(1);
    expect(pasos).toEqual(caso.lectura === 'falla' ? ['reservar'] : ['reservar', 'liquidar']);
    const primera = promesas[0];
    assert(primera);
    observado.comprobar(await primera.catch((e: unknown) => e));
    expect(observado.pasos).toEqual(control.pasos);
  });

  test.each(matriz)('SDK $modo con $tipo', async ({ modo, tipo }) => {
    const control = await referenciaSdk(advisor, modo, tipo);
    const observado = transporte(modo, tipo);
    const { pasos, spend, settle } = seguimiento();
    const client = sdk(async () => {
      pasos.push('pedir');
      return pasos.length === 2 ? observado.raw : Response.json(valido);
    });
    const promesas: Promise<unknown>[] = [];
    const crear = contarPeticiones(client, advisor, promesas);
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const resultado = await createAnthropicProvider(client, spend, config).complete(args).catch((e: unknown) => e);
      const primera = promesas[0];
      assert(primera);
      const final = await primera.catch((e: unknown) => e);
      observado.comprobar(final);
      expect(observado.raw.bodyUsed).toBe(control.raw.bodyUsed);
      expect(crear).toHaveBeenCalledTimes(tipo === 'corte' ? 2 : 1);
      if (tipo === 'válido' || tipo === 'corte') {
        expect(resultado).toBe('respuesta');
        expect(pasos).toEqual(tipo === 'corte'
          ? ['reservar', 'pedir', 'reservar', 'pedir', 'liquidar'] : ['reservar', 'pedir', 'liquidar']);
        expect(settle).toHaveBeenCalledExactlyOnceWith([
          { provider: 'anthropic', model: config.model, inTok: 3, outTok: 2, eur: 0.000002 },
        ]);
      } else {
        expect(settle).not.toHaveBeenCalled();
        expect(pasos).toEqual(['reservar', 'pedir']);
        expect(resultado).toBe(final);
      }
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  test.each([
    new Anthropic.APIConnectionError({ message: 'privado-mensaje', cause: new Error('privado-causa') }),
    new Anthropic.APIConnectionTimeoutError({ message: 'privado-timeout' }),
    new Anthropic.APIUserAbortError({ message: 'privado-aborto' }),
    new (class ErrorPrivado extends Anthropic.APIError {})(418, {}, 'privado-mensaje', new Headers(headers)),
    ...[400, 401, 402, 403, 404, 408, 409, 412, 413, 418, 422, 429, 431, 499, 500, 501, 503, 504, 529]
      .map(status => Anthropic.APIError.generate(status, { error: 'privado-cuerpo' }, 'privado-mensaje',
        new Headers({ ...headers, authorization: 'privado-credencial', 'retry-after': '999999999' }))),
  ].map(error => ({ error, clase: error.name })))('diagnóstico fijo de $clase', async ({ error, clase }) => {
    const { spend, pasos } = seguimiento();
    const nombre = vi.fn(() => 'privado-nombre');
    Object.defineProperty(error, 'name', { get: nombre });
    Object.defineProperty(error, 'constructor', { value: class Privado {} });
    const messages = { create: async () => { throw error; } };
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    vi.useFakeTimers();
    try {
      const resultado = createAnthropicProvider({ messages, beta: { messages } }, spend, config)
        .complete(args).catch((e: unknown) => e);
      await vi.runAllTimersAsync();
      const fallo = await resultado;
      const causa = { sitio: 'conexion', clase, estadoHttp: error.status ?? null };
      expect(fallo).toBeInstanceOf(LlmUnavailableError);
      expect(fallo).toMatchObject({ causa, message: 'El modelo no responde' });
      expect(inspect(fallo, { showHidden: true, depth: null })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'modelo_no_disponible', ...causa, estadoHttp: error.status ?? '[omitido]',
      }) + '\n');
      expect(nombre).not.toHaveBeenCalled();
      expect(pasos).toEqual(error instanceof Anthropic.APIConnectionError
        ? ['reservar', 'reservar', 'reservar'] : ['reservar', 'liberar']);
    } finally {
      vi.useRealTimers();
      log.mockRestore();
    }
  });

  test.each([
    { cuerpo: corte, clase: 'APIConnectionError', estadoHttp: null, intentos: 3 },
    { cuerpo: () => ilegible(500), clase: 'InternalServerError', estadoHttp: 500, intentos: 3 },
  ])('$clase ($estadoHttp) protege los datos y respeta las reservas', async ({
    cuerpo, clase, estadoHttp, intentos,
  }) => {
    const { pasos, spend, settle } = seguimiento();
    const client = sdk(async () => { pasos.push('pedir'); return cuerpo(); });
    const crear = contarPeticiones(client, advisor);
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const result = createAnthropicProvider(client, spend, config).complete(args);
      await expect(result).rejects.toBeInstanceOf(LlmUnavailableError);
      const error = await result.catch((e: unknown) => e);
      const causa = { sitio: 'conexion', clase, estadoHttp };
      expect(error).toMatchObject({ message: 'El modelo no responde', causa });
      expect(Object.getOwnPropertyNames(error).sort()).toEqual(['causa', 'message', 'stack']);
      expect(inspect(error, { showHidden: true, depth: null })).not.toContain('privado-');
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'modelo_no_disponible', ...causa, estadoHttp: estadoHttp ?? '[omitido]',
      }) + '\n');
      const intento = estadoHttp === 500 ? ['reservar', 'pedir', 'liberar'] : ['reservar', 'pedir'];
      expect(pasos).toEqual(Array(intentos).fill(intento).flat());
      expect(crear).toHaveBeenCalledTimes(intentos);
      expect(spend.reserve).toHaveBeenCalledWith(micros / 1e6, config.budget);
      expect(settle).not.toHaveBeenCalled();
      expect(spend.add).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  test.each(['nulo', 'inválido', '201', 'request-id', 'APIError'])('una lectura con %s', async caso => {
    const { pasos, spend, settle } = seguimiento();
    const fallo = falloInterno(caso);
    const interno = ['request-id', 'APIError'].includes(caso);
    const response = interno ? falloDeIdentificador(fallo)
      : caso === 'nulo' ? cuerpoNulo() : ilegible(caso === '201' ? 201 : 200);
    const leer = vi.spyOn(response, 'json');
    const fetch = vi.fn(async () => response);
    const client = sdk(fetch);
    const crear = contarPeticiones(client, advisor);
    const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    try {
      const error = await createAnthropicProvider(client, spend, config).complete(args).catch((e: unknown) => e);
      expect(crear).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(leer).toHaveBeenCalledTimes(1);
      expect(leer.mock.contexts).toEqual([response]);
      expect(response.json).toBe(leer);
      expect(spend.reserve).toHaveBeenCalledExactlyOnceWith(micros / 1e6, config.budget);
      expect(settle).not.toHaveBeenCalled();
      expect(spend.add).not.toHaveBeenCalled();
      if (interno) expect(error).toBe(fallo);
      else expect(error).toBeInstanceOf(SyntaxError);
      expect(log).not.toHaveBeenCalled();
      expect(pasos).toEqual(['reservar']);
    } finally {
      log.mockRestore();
    }
  });

  test('el corte agota el saldo de un intento antes de volver a pedir', async () => {
    const spend = createMemorySpendStore();
    const reserve = vi.spyOn(spend, 'reserve');
    const fetch = vi.fn(async () => corte());
    const provider = createAnthropicProvider(sdk(fetch), spend, { ...config, budget: micros / 1e6 });
    await expect(provider.complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(reserve).toHaveBeenCalledTimes(2);
    expect(await spend.totalEur()).toBe(0);
  });

  test('un fallo interno del SDK antes de consumir el cuerpo no acredita JSON ilegible', async () => {
    const { pasos, spend } = seguimiento();
    const fallo = new SyntaxError('antes de leer');
    const client = sdk(async () => {
      pasos.push('pedir');
      const response = Response.json(valido);
      Object.defineProperty(response, 'json', { get() { throw fallo; } });
      return response;
    });
    await expect(createAnthropicProvider(client, spend, config).complete(args)).rejects.toBe(fallo);
    expect(pasos).toEqual(['reservar', 'pedir']);
  });

  test('liquida el éxito válido una vez', async () => {
    const { pasos, spend, settle } = seguimiento();
    const response = Response.json(valido);
    const client = sdk(async () => { pasos.push('pedir'); return response; });
    await expect(createAnthropicProvider(client, spend, config).complete(args)).resolves.toBe('respuesta');
    expect(Object.hasOwn(response, 'json')).toBe(false);
    expect(pasos).toEqual(['reservar', 'pedir', 'liquidar']);
    expect(settle).toHaveBeenCalledExactlyOnceWith([
      { provider: 'anthropic', model: config.model, inTok: 3, outTok: 2, eur: 0.000002 },
    ]);
  });

  test('propaga el SyntaxError de una promesa ordinaria', async () => {
    const { pasos, spend } = seguimiento();
    const fallo = new SyntaxError('interno');
    const messages = { create: async () => { pasos.push('pedir'); throw fallo; } };
    const provider = createAnthropicProvider({ messages, beta: { messages } }, spend, config);
    await expect(provider.complete(args)).rejects.toBe(fallo);
    expect(pasos).toEqual(['reservar', 'pedir', 'liberar']);
  });

  test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1').each([
    'inválido', 'nulo', 'request-id', 'cerrado', 'congela', 'inobservable', 'corte', 'APIError',
    'estado de texto', ...(advisor ? ['iteraciones', 'simple recibida'] : []),
    ...envios,
    ...delegados.filter(caso => caso.tipo === 'delegado' && caso.fallo === 'conexión'),
  ])(
    'cuerpo ilegible con reserva en Postgres (%s)', async caso => {
      const connectionString = process.env.DATABASE_URL;
      const schema = 'cuerpo_' + randomUUID().replaceAll('-', '');
      const admin = new pg.Pool({ connectionString });
      const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
      const spend = createPgSpendStore(pool);
      const modelo = { provider: 'anthropic', model: config.model };
      async function reservas() {
        return (await pool.query<{ id: string; micros: string; at: string }>(`
          SELECT id::text, micros::text, to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at
          FROM llm_spend_reservations ORDER BY at, id`)).rows;
      }
      async function libro() {
        return (await pool.query(`
          SELECT provider, model, input_tokens, output_tokens, (eur * 1000000)::int AS micros
          FROM llm_spend ORDER BY micros DESC
        `)).rows;
      }
      async function comprobarEnviosPg(casoEnvio: Envio) {
        const { retenido, cargo } = await comprobarEnvios(casoEnvio, spend);
        expect((await reservas()).map(fila => fila.micros)).toEqual(retenido ? [String(retenido)] : []);
        expect(await libro()).toEqual(cargo ? [{ ...modelo, input_tokens: 3, output_tokens: 2, micros: cargo }] : []);
      }
      try {
        await admin.query(`CREATE SCHEMA ${schema}`);
        await migrate(pool, 'db/migrations');
        if (typeof caso !== 'string') {
          await comprobarEnviosPg(caso);
          return;
        }
        const budget = (micros * (caso === 'corte' ? 3 : 1) + 10) / 1e6;
        const intentos: Awaited<ReturnType<typeof reservas>>[] = [];
        const fallo = falloInterno(caso);
        const simple = { create: async () => {
          intentos.push(await reservas());
          if (intentos.length > 1) return {
            ...valido, content: [{ type: 'text' as const, text: 'respuesta', citations: null }], stop_reason: null,
          };
          return simpleRecibida(fallo);
        } };
        const client = caso === 'simple recibida' ? { messages: simple, beta: { messages: simple } } : sdk(async () => {
          intentos.push(await reservas());
          if (caso === 'corte') return new Response(desconexion(), { headers });
          if (intentos.length > 1) return Response.json(valido);
          return respuestaPg(caso, fallo);
        });
        const operaciones: string[] = [];
        const provider = createAnthropicProvider(client, {
          ...spend,
          async reserve(eur, limite) {
            const reserva = await spend.reserve(eur, limite);
            if (!reserva) return null;
            return {
              settle(charges) { operaciones.push('liquidar'); return reserva.settle(charges); },
              release() { operaciones.push('liberar'); return reserva.release(); },
            };
          },
        }, { ...config, budget });
        const resultado = provider.complete(args);
        if (['cerrado', 'congela'].includes(caso)) {
          await expect(resultado).resolves.toBe('respuesta');
          expect(operaciones).toEqual(['liquidar']);
          expect(intentos).toMatchObject([[{ micros: String(micros) }]]);
          expect(await reservas()).toEqual([]);
          expect(await libro()).toEqual([{ ...modelo, input_tokens: 3, output_tokens: 2, micros: 2 }]);
          expect(await spend.totalEur()).toBe(0.000002);
          await expect(spend.reserve((micros + 9) / 1e6, budget)).resolves.toBeNull();
          const saldo = await spend.reserve((micros + 8) / 1e6, budget);
          assert(saldo);
          await saldo.release();
          return;
        }
        if (caso === 'corte') {
          await expect(resultado).rejects.toMatchObject({
            causa: { sitio: 'conexion', clase: 'APIConnectionError', estadoHttp: null },
          });
          const filas = await reservas();
          expect(new Set(filas.map(f => f.id)).size).toBe(3);
          expect(filas.map(f => f.micros)).toEqual(Array(3).fill(String(micros)));
          expect(intentos).toEqual([filas.slice(0, 1), filas.slice(0, 2), filas]);
          await expect(provider.complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
          expect(intentos).toHaveLength(3);
          expect(operaciones).toEqual([]);
          expect(await libro()).toEqual([]);
          await expect(spend.reserve(11 / 1e6, budget)).resolves.toBeNull();
          for (const [i, fila] of filas.entries()) {
            await spend.reconcile(fila, {
              completed: true, confirmedCharges: [{ ...modelo, inTok: 7, outTok: 10, eur: 0.000010 }],
            });
            expect(await reservas()).toEqual(filas.slice(i + 1));
          }
          expect(await libro()).toEqual(Array(3).fill({ ...modelo, input_tokens: 7, output_tokens: 10, micros: 10 }));
          expect(await spend.totalEur()).toBe(0.000030);
          const saldo = await spend.reserve((3 * micros - 20) / 1e6, budget);
          assert(saldo);
          await saldo.release();
          return;
        }
        await comprobarFalloPg(caso, resultado, fallo);
        expect(operaciones).toEqual([]);
        const [primero] = intentos;
        assert(primero);
        const [fila] = primero;
        assert(fila);
        expect(fila.micros).toBe(String(micros));
        expect(fila.at).toMatch(/\.\d{6}Z$/);
        expect(await spend.totalEur()).toBe(0);
        await expect(spend.reserve(11 / 1e6, budget)).resolves.toBeNull();
        const resto = await spend.reserve(10 / 1e6, budget);
        assert(resto);
        await resto.release();
        expect(await reservas()).toEqual([fila]);
        await expect(provider.complete(args)).rejects.toBeInstanceOf(BudgetExceededError);
        expect(intentos).toEqual([[fila]]);
        expect(await libro()).toEqual([]);
        expect(await reservas()).toEqual([fila]);

        await spend.reconcile(fila, {
          completed: true, confirmedCharges: [{ ...modelo, inTok: 7, outTok: 10, eur: 0.000010 }],
        });
        expect(await reservas()).toEqual([]);
        const asiento = { ...modelo, input_tokens: 7, output_tokens: 10, micros: 10 };
        expect(await libro()).toEqual([asiento]);
        await expect(spend.reserve((micros + 1) / 1e6, budget)).resolves.toBeNull();
        await expect(provider.complete(args)).resolves.toBe('respuesta');
        expect(intentos).toHaveLength(2);
        expect(intentos[1]).toMatchObject([{ micros: fila.micros }]);
        expect(intentos[1]?.[0]?.id).not.toBe(fila.id);
        expect(await reservas()).toEqual([]);
        expect(await libro()).toEqual([
          asiento, { ...modelo, input_tokens: 3, output_tokens: 2, micros: 2 },
        ]);
        expect(operaciones).toEqual(['liquidar']);
        expect(await spend.totalEur()).toBe(0.000012);
      } finally {
        try {
          await pool.end();
          await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
        } finally {
          await admin.end();
        }
      }
    });
});

test('beta propaga el fallo interno al consultar iteraciones después de recibir los datos', async () => {
  const { pasos, spend } = seguimiento();
  const fallo = new SyntaxError('iteraciones');
  const client = sdk(async () => {
    pasos.push('pedir');
    return falloDeIteraciones(fallo);
  });
  const provider = createAnthropicProvider(client, spend, config);
  await expect(provider.complete({ system: '', messages: [], maxTokens: 100, advisor: true })).rejects.toBe(fallo);
  expect(pasos).toEqual(['reservar', 'pedir']);
});

const fallosGasto = ['reserva', 'liberación', 'cálculo', 'liquidación'].flatMap(fase =>
  ['subclase', 'name', 'constructor', 'prototipo', ...(fase === 'reserva' ? ['síncrona'] : [])].map(propiedad => ({ fase, propiedad })),
);

test.each(fallosGasto)('diagnóstico cerrado en $fase con $propiedad', async ({ fase, propiedad }) => {
  class CentinelaPrivado extends Error {}
  const original = Object.assign(new CentinelaPrivado('privado-mensaje'), { detalle: 'privado-detalle' });
  const leer = vi.fn(() => { throw new Error('privado-acceso'); });
  const fallo = propiedad === 'prototipo'
    ? new Proxy(original, { getPrototypeOf() { throw new Error('privado-prototipo'); } }) : original;
  if (propiedad === 'name' || propiedad === 'constructor') Object.defineProperty(fallo, propiedad, { get: leer });
  const memoria = createMemorySpendStore();
  const budget = 301 / 1e6;
  const pasos: string[] = [];
  const client = sdk(async () => {
    pasos.push('pedir');
    if (fase === 'liberación') return new Response('{}', { status: 500 });
    const raw = Response.json(valido);
    if (fase === 'cálculo') {
      const iterations = [{ get type() { pasos.push('type'); throw fallo; } }];
      raw.json = async () => ({ ...valido, usage: { ...valido.usage, iterations } });
    }
    return raw;
  });
  const provider = createAnthropicProvider(client, {
    ...memoria,
    reserve(eur, limite) {
      pasos.push('reservar');
      if (fase === 'reserva' && pasos.length === 1) {
        if (propiedad === 'síncrona') throw fallo;
        return Promise.reject(fallo);
      }
      return reservar(eur, limite);
    },
  }, { ...config, budget });
  async function reservar(eur: number, limite: number): ReturnType<typeof memoria.reserve> {
    const reserva = await memoria.reserve(eur, limite);
    assert(reserva);
    return {
      async release() { pasos.push('liberar'); throw fallo; },
      async settle(charges) {
        pasos.push('liquidar');
        if (fase === 'liquidación') throw fallo;
        await reserva.settle(charges);
      },
    };
  }
  const args = { system: '', messages: [], maxTokens: 100, advisor: true };
  const log = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  async function comprobarFallo(clase: string) {
    const error = await provider.complete(args).catch((e: unknown) => e);
    expect(leer).not.toHaveBeenCalled();
    expect(error).toBeInstanceOf(LlmUnavailableError);
    const causa = { sitio: 'gasto', clase, estadoHttp: null };
    expect(error).toMatchObject({ causa });
    expect(inspect(error, { showHidden: true, depth: null })).not.toMatch(/CentinelaPrivado|privado-/);
    expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
      evento: 'modelo_no_disponible', ...causa, estadoHttp: '[omitido]',
    }) + '\n');
    log.mockClear();
  }
  try {
    await comprobarFallo('Error');
    expect(await memoria.totalEur()).toBe(0);
    if (fase === 'reserva') {
      expect(pasos).toEqual(['reservar']);
      await expect(provider.complete(args)).resolves.toBe('respuesta');
      expect(await memoria.totalEur()).toBe(0.000002);
    } else {
      await comprobarFallo('RegistroGastoBloqueado');
      const ultimo = fase === 'liberación' ? 'liberar' : fase === 'cálculo' ? 'type' : 'liquidar';
      expect(pasos).toEqual(['reservar', 'pedir', ultimo]);
      await expect(memoria.reserve(0.000001, budget)).resolves.toBeNull();
    }
  } finally {
    log.mockRestore();
  }
});
