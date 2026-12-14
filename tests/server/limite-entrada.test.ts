// NUEVO-PORQUE: comprueba la cota por petición sin red y su efecto en cada etapa del chat.
import { expect, test, vi } from 'vitest';
import { limitarModeloEval } from '../../eval/run';
import { parseIsoDate, type Block, type NormaMeta } from '../../src/domain/types';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type LlmProvider } from '../../src/llm/provider';
import { comprobarImplicacion, IMPLICACION_JSON_SCHEMA, IMPLICACION_SYSTEM } from '../../src/pipeline/implicacion';
import { defaultPlan } from '../../src/pipeline/plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import { createRunQuestion } from '../../src/pipeline/run';
import { VERIFICACION_JSON_SCHEMA, VERIFIER_SYSTEM, verificarEvidencia } from '../../src/pipeline/verificador';
import { limitarEntradaChat, type ContarEntradaChat, type PeticionChat } from '../../src/server/limite-entrada';
import type { SourceConnector } from '../../src/sources/types';

const modelo = 'claude-haiku-5-5';
const limite = 95_000;
const mensaje = 'No se pudieron contar los tokens de entrada';
const espera = { timeout: 35_000 };

function estimar(p: PeticionChat) {
  return Buffer.byteLength(JSON.stringify(p)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024;
}

function peticion(bytes = 95_001, multibyte = false): PeticionChat {
  const p: PeticionChat = {
    system: WRITER_SYSTEM, maxTokens: 4000, effort: 'high',
    messages: [{ role: 'user', content: 'inicio' }, { role: 'assistant', content: 'respuesta' },
      { role: 'user', content: multibyte ? '¿ñ€?'.repeat(8000) : '' }],
    jsonSchema: { type: 'object', properties: { cita: { type: 'string' } } },
  };
  p.messages[2]!.content += 'x'.repeat(bytes - estimar(p));
  return p;
}

test.each([
  [94_999, 95_001], [95_000, 95_001], [95_001, 0],
  [95_001, 94_999], [95_001, 95_000], [95_001, 95_001],
] as const)('redacción con estimación %i y contador de prueba %i', espera, async (bytes, tokensEntrada) => {
  for (const multibyte of [false, true]) {
    const p = peticion(bytes, multibyte);
    const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('texto');
    const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(tokensEntrada);
    const chat = limitarEntradaChat({ complete }, modelo, contar);
    const original = structuredClone(p);
    const promesa = chat.complete(p);
    const excede = bytes > limite && tokensEntrada > limite;
    if (excede) {
      await expect(promesa).rejects.toMatchObject({
        message: 'La entrada supera el límite de la consulta',
        causa: { sitio: 'cota_entrada', clase: 'tokens_contados', estadoHttp: null, entradaEstimada: bytes, limite, tokensEntrada },
      });
    } else {
      await expect(promesa).resolves.toBe('texto');
    }
    expect(contar.mock.calls).toStrictEqual(bytes > limite ? [[modelo, original]] : []);
    expect(complete.mock.calls).toStrictEqual(excede ? [] : [[original]]);
    if (bytes > limite && !excede) expect(contar).toHaveBeenCalledBefore(complete);

    const generarEval = vi.fn<LlmProvider['complete']>().mockResolvedValue('texto');
    const contarEval = vi.fn<(p: PeticionChat) => Promise<number>>().mockResolvedValue(tokensEntrada);
    const control = limitarModeloEval({ complete: generarEval }, modelo, contarEval).complete(original);
    if (excede) await expect(control).rejects.toMatchObject({ causa: { sitio: 'cota_entrada' } });
    else await expect(control).resolves.toBe('texto');
    expect(generarEval.mock.calls).toStrictEqual(complete.mock.calls);
    expect(contarEval.mock.calls).toStrictEqual(contar.mock.calls.map(([, solicitud]) => [solicitud]));
  }
});

test('solo el sistema exacto del planificador delega sin estimar', espera, async () => {
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('plan');
  const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(95_001);
  const chat = limitarEntradaChat({ complete }, modelo, contar);
  const p = { ...peticion(200_000), system: PLANNER_SYSTEM, jsonSchema: { noSerializable: 1n } };
  await expect(chat.complete(p)).resolves.toBe('plan');
  expect(complete.mock.calls[0]![0]).toBe(p);
  expect(contar).not.toHaveBeenCalled();
  const similar = { ...peticion(200_000), system: PLANNER_SYSTEM + ' ' };
  await expect(chat.complete(similar)).rejects.toBeInstanceOf(LlmUnavailableError);
  expect(contar).toHaveBeenCalledExactlyOnceWith(modelo, similar);
  expect(complete).toHaveBeenCalledOnce();
});

function alterar(p: PeticionChat) {
  p.messages[0]!.content = 'cambio';
  p.messages.push({ role: 'user', content: 'otro' });
  const properties = p.jsonSchema?.properties;
  if (properties && typeof properties === 'object' && 'cita' in properties) {
    Object.assign(properties.cita ?? {}, { type: 'number' });
  }
  p.maxTokens = 1;
  p.effort = 'low';
}

test.each(['llamador', 'contador'])('aísla cambios del %s durante la espera', espera, async origen => {
  const p = peticion();
  const inicial = structuredClone(p);
  const diferido = Promise.withResolvers<number>();
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('texto');
  const alEntrar: PeticionChat[] = [];
  const contar = vi.fn<ContarEntradaChat>((_modelo, copia) => {
    alEntrar.push(structuredClone(copia));
    return diferido.promise;
  });
  const pendiente = limitarEntradaChat({ complete }, modelo, contar).complete(p);
  expect(alEntrar).toStrictEqual([inicial]);
  expect(contar).toHaveBeenCalledExactlyOnceWith(modelo, inicial);
  const delContador = contar.mock.calls[0]![1];
  alterar(origen === 'llamador' ? p : delContador);
  expect(origen === 'llamador' ? delContador : p).toStrictEqual(inicial);
  expect(complete).not.toHaveBeenCalled();
  diferido.resolve(95_000);
  await expect(pendiente).resolves.toBe('texto');
  expect(complete.mock.calls).toStrictEqual([[inicial]]);
});

const privado = Object.assign(new Error('texto privado'), { name: 'nombre privado', status: 403, headers: { dato: 'privado' } });

async function comprobarFallo(promesa: Promise<string>, clase: string, entradaEstimada?: number) {
  await expect(promesa).rejects.toBeInstanceOf(LlmUnavailableError);
  await expect(promesa).rejects.toThrow(mensaje);
  const error: unknown = await promesa.catch((e: unknown) => e);
  if (!(error instanceof LlmUnavailableError)) throw new Error('Falta el error técnico');
  expect(error.causa).toStrictEqual({
    sitio: 'contador_tokens', clase, estadoHttp: null, limite,
    ...(entradaEstimada === undefined ? {} : { entradaEstimada }),
  });
  expect(error.cause).toBeUndefined();
  expect(Object.hasOwn(error, 'cause')).toBe(false);
  expect(error.message).toBe(mensaje);
}

test.each([-1, 0.1, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1])('descarta el recuento inválido %s', espera, async valor => {
  const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(valor);
  const complete = vi.fn<LlmProvider['complete']>();
  const p = peticion();
  await comprobarFallo(limitarEntradaChat({ complete }, modelo, contar).complete(p), 'recuento_invalido', 95_001);
  expect(contar).toHaveBeenCalledExactlyOnceWith(modelo, p);
  expect(complete).not.toHaveBeenCalled();
});

test.each(['ausencia', 'excepción', 'rechazo'])('contador con %s', espera, async caso => {
  const contar = vi.fn<ContarEntradaChat>(() => {
    if (caso === 'excepción') throw privado;
    return Promise.reject(privado);
  });
  const complete = vi.fn<LlmProvider['complete']>();
  const falta = caso === 'ausencia';
  const chat = limitarEntradaChat({ complete }, modelo, falta ? undefined : contar);
  const p = peticion();
  await comprobarFallo(chat.complete(p), falta ? 'no_disponible' : 'fallo_contador', 95_001);
  expect(contar.mock.calls).toStrictEqual(falta ? [] : [[modelo, p]]);
  expect(complete).not.toHaveBeenCalled();
});

test.each(['circular', 'función', 'lectura', 'memoria compartida', 'vista compartida'])('instantánea imposible por %s', espera, async caso => {
  const p = peticion();
  if (caso === 'circular') p.jsonSchema = { valor: p };
  if (caso === 'función') p.jsonSchema = { valor: () => 'privado' };
  if (caso === 'lectura') Object.defineProperty(p, 'system', { get() { throw privado; } });
  if (caso === 'memoria compartida') p.jsonSchema = { valor: new SharedArrayBuffer(1) };
  if (caso === 'vista compartida') p.jsonSchema = { valor: new Uint8Array(new SharedArrayBuffer(1)) };
  const contar = vi.fn<ContarEntradaChat>();
  const complete = vi.fn<LlmProvider['complete']>();
  await comprobarFallo(limitarEntradaChat({ complete }, modelo, contar).complete(p), 'instantanea_invalida');
  expect(contar).not.toHaveBeenCalled();
  expect(complete).not.toHaveBeenCalled();
});

test.each([
  new BudgetExceededError(), new LlmRefusalError(),
  new LlmUnavailableError('generación', { sitio: 'conexion', clase: 'sin_servicio', estadoHttp: 503 }),
])('propaga intacto el error de generación %#', espera, async error => {
  const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(0);
  const complete = vi.fn<LlmProvider['complete']>().mockRejectedValue(error);
  const p = peticion();
  await expect(limitarEntradaChat({ complete }, modelo, contar).complete(p)).rejects.toBe(error);
  expect(contar).toHaveBeenCalledExactlyOnceWith(modelo, p);
  expect(complete).toHaveBeenCalledExactlyOnceWith(p);
  expect(contar).toHaveBeenCalledBefore(complete);
});

const fecha = parseIsoDate('2026-12-11');
const fragmento = 'El contrato de alquiler requiere consentimiento de las partes';

function fuente(text: string): SourceConnector {
  const norma: NormaMeta = {
    source: 'boe', id: 'sintetica', titulo: 'Alquiler', rango: 'Ley', ambito: 'civil',
    fechaVigencia: fecha, vigenciaAgotada: false, fechaDerogacion: null, anulada: false,
    fechaActualizacion: fecha, url: 'https://example.invalid/', urlEli: null,
  };
  const bloque: Block = {
    source: 'boe', normaId: norma.id, blockId: 'a1', titulo: 'Artículo 1. Alquiler',
    versions: [{ idNorma: norma.id, fechaPublicacion: fecha, fechaVigencia: fecha, text }],
  };
  return {
    source: 'boe', search: async () => [norma], getMetadata: async () => norma,
    getIndex: async () => [bloque], getBlock: async () => bloque, getFullText: async () => [bloque],
  };
}

const etapas = [
  { nombre: 'verificación', sistema: VERIFIER_SYSTEM, previas: [PLANNER_SYSTEM] },
  { nombre: 'redacción', sistema: WRITER_SYSTEM, previas: [PLANNER_SYSTEM, VERIFIER_SYSTEM] },
  { nombre: 'implicación', sistema: IMPLICACION_SYSTEM, previas: [PLANNER_SYSTEM, VERIFIER_SYSTEM, WRITER_SYSTEM] },
];

for (const exceso of [true, false]) {
  const sitio = exceso ? 'cota_entrada' : 'contador_tokens';
  test.each(etapas)(`abstención por ${sitio} en $nombre`, espera, async ({ sistema, previas }) => {
    const question = '¿Qué requiere el contrato de alquiler?';
    const relleno = 'x'.repeat(100_000);
    const implicacion = sistema === IMPLICACION_SYSTEM;
    const texto = implicacion ? fragmento : fragmento + ' ' + relleno;
    const borrador = (implicacion ? relleno + ' ' : '') + '«' + fragmento + '» [E1]';
    const complete = vi.fn<LlmProvider['complete']>(async ({ system }) => {
      if (system === PLANNER_SYSTEM) return JSON.stringify(defaultPlan(question, fecha));
      if (system === VERIFIER_SYSTEM) return JSON.stringify({ responde: true, refs: ['E1'], motivo: 'literal', fragmento });
      return borrador;
    });
    const contar = vi.fn<ContarEntradaChat>(async (_, p) => {
      if (p.system !== sistema) return 100;
      if (!exceso) throw privado;
      return 95_001;
    });
    const ejecutar = createRunQuestion({
      llm: limitarEntradaChat({ complete }, modelo, contar),
      llmRedactor: limitarEntradaChat({ complete }, 'claude-sonnet-5-5', contar),
      connectors: [fuente(texto)], today: () => fecha, failedRatioThreshold: 0.3, maxEvidence: 8,
      verificador: true, implicacion: true,
    });
    const resultado = await ejecutar({ question, history: [] }, vi.fn());
    const sistemas = sistema === WRITER_SYSTEM ? [VERIFIER_SYSTEM, WRITER_SYSTEM] : [sistema];
    expect(contar.mock.calls.map(([m, p]) => [m, p.system])).toStrictEqual(
      sistemas.map(s => [s === WRITER_SYSTEM ? 'claude-sonnet-5-5' : modelo, s]),
    );
    expect(complete.mock.calls.map(([p]) => p.system)).toStrictEqual(previas);
    expect(resultado).toMatchObject({ kind: 'abstention', reason: 'llm_no_disponible' });
    if (resultado.kind !== 'abstention') throw new Error('Falta la abstención');
    const [efectivo, solicitud] = contar.mock.calls.at(-1)!;
    expect(resultado.causaTecnica).toStrictEqual({
      sitio, estadoHttp: null, limite, clase: exceso ? 'tokens_contados' : 'fallo_contador',
      entradaEstimada: Buffer.byteLength(JSON.stringify(solicitud)) + Buffer.byteLength(JSON.stringify(efectivo)) + 1024,
      ...(exceso ? { tokensEntrada: 95_001 } : {}),
    });
  });
}

function planificador(): PeticionChat {
  return { system: PLANNER_SYSTEM, maxTokens: 60, messages: [{ role: 'user', content: 'x'.repeat(100_000) }] };
}

async function exigirRechazo(p: PeticionChat, recuento: ContarEntradaChat = async () => 95_001) {
  const contar = vi.fn(recuento);
  const reservar = vi.fn();
  const enviar = vi.fn();
  const liquidar = vi.fn();
  const complete = vi.fn<LlmProvider['complete']>(async q => {
    const campos = [q.advisor, q.effort, q.jsonSchema, q.maxTokens, q.system, q.messages];
    reservar();
    enviar();
    liquidar();
    return String(campos[4]);
  });
  const resultado = limitarEntradaChat({ complete }, modelo, contar).complete(p);
  try {
    await comprobarFallo(resultado, 'instantanea_invalida');
  } finally {
    // Solo observamos cantidades, sin entregar objetos malformados al formateador.
    expect([contar, complete, reservar, enviar, liquidar].map(fn => fn.mock.calls.length)).toEqual([0, 0, 0, 0, 0]);
  }
}

for (const proto of [null, Object.prototype]) {
  for (const n of [1, 100_000]) {
    const caso = `${proto === null ? 'nulo' : 'ordinario'}, ${n} caracteres`;
    function solicitud(system: string, caja: object = {}): PeticionChat {
      return Object.assign(Object.setPrototypeOf(caja, proto), {
        system, maxTokens: 4000, messages: [{ role: 'user' as const, content: 'x'.repeat(n) }],
      });
    }

    test.each(['map', 'set'])('no lee el hijo de %s con prototipo ' + caso, espera, async clase => {
      const p = solicitud(WRITER_SYSTEM);
      let lecturas = 0;
      const hijo = { get a() { lecturas++; p.maxTokens = 99; return 42; } };
      const caja = clase === 'map' ? new Map([['k', hijo]]) : new Set([hijo]);
      p.jsonSchema = { x: Object.setPrototypeOf(caja, proto) };
      await exigirRechazo(p, async () => 3);
      expect([lecturas, p.maxTokens]).toEqual([0, 4000]);
    });

    test.each(['Map', 'Set', 'Date'])('no exime la raíz %s con prototipo ' + caso, espera, async clase => {
      const caja = clase === 'Map' ? new Map() : clase === 'Set' ? new Set() : new Date(0);
      const p = solicitud(PLANNER_SYSTEM, caja);
      await exigirRechazo(p, async () => 3);
      expect(p.maxTokens).toBe(4000);
    });

    test.each(['plan', 'datos'])('control %s con prototipo ' + caso, espera, async clase => {
      const plan = clase === 'plan';
      const p = solicitud(plan ? PLANNER_SYSTEM : WRITER_SYSTEM);
      p.jsonSchema = plan ? { noSerializable: 1n } : { x: { a: 42 } };
      const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(3);
      const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('ok');
      await expect(limitarEntradaChat({ complete }, modelo, contar).complete(p)).resolves.toBe('ok');
      expect(complete).toHaveBeenCalledOnce();
      expect(contar).toHaveBeenCalledTimes(Number(!plan && n === 100_000));
      const q = complete.mock.calls[0]![0];
      expect(q === p).toBe(plan);
      expect(q).toStrictEqual(p);
      expect(p.maxTokens).toBe(4000);
      expect(Object.getPrototypeOf(q)).toBe(proto);
      if (!plan) expect(q.jsonSchema!.x).not.toBe(p.jsonSchema.x);
    });
  }
}

function conMarca(dato: unknown, grande = true) {
  const p = {
    system: WRITER_SYSTEM, maxTokens: 4000, effort: 'high' as const,
    messages: [{ role: 'user' as const, content: '' }],
    jsonSchema: { type: 'object', properties: { marca: { const: dato } } },
  };
  if (grande) p.messages[0]!.content = 'x'.repeat(95_001 - estimar(p));
  return p;
}

test.each([1, 100_000])('distingue JSON crudo de sus datos visibles con %i caracteres', espera, async n => {
  const crudo = (JSON as JSON & { rawJSON(texto: string): object }).rawJSON('1');
  const normal = Object.create(null, Object.getOwnPropertyDescriptors(crudo));
  expect(JSON.stringify(crudo)).toBe('1');
  expect(JSON.stringify(normal)).toBe('{"rawJSON":"1"}');
  const p = conMarca(crudo, false);
  p.messages[0]!.content = 'x'.repeat(n);
  await exigirRechazo(p);
  p.jsonSchema.properties.marca.const = normal;
  const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(3);
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('ok');
  await expect(limitarEntradaChat({ complete }, modelo, contar).complete(p)).resolves.toBe('ok');
  expect(contar).toHaveBeenCalledTimes(Number(n === 100_000));
  expect(complete).toHaveBeenCalledOnce();
  for (const q of [complete.mock.calls[0]![0], ...contar.mock.calls.map(([, copia]) => copia)]) {
    const dato = (q as typeof p).jsonSchema.properties.marca.const;
    expect(dato).not.toBe(normal);
    expect(Object.getPrototypeOf(dato)).toBeNull();
    expect(JSON.stringify(q)).toBe(JSON.stringify(p));
    expect(estimar(q)).toBe(estimar(p));
  }
});

test('descarta nativos de prototipo sustituido aunque no tengan datos enumerables', espera, async () => {
  const memoria = new SharedArrayBuffer(0);
  const nativos = [
    new Map(), new Set(), new WeakMap(), new WeakSet(), new Date(), new Map().keys(), new Set().values(),
    Promise.resolve(), /x/, new Error(), Object(false), Object(1), Object(''), Object(Symbol()), Object(1n),
    Buffer.alloc(0), new ArrayBuffer(0), memoria, new DataView(memoria), new Uint8Array(memoria),
    (function* () {})(),
  ];
  for (const dato of nativos) {
    Object.setPrototypeOf(dato, null);
    await exigirRechazo(conMarca(dato, false));
    await exigirRechazo(Object.assign(dato, planificador()));
  }
});

test('rechaza raíces de array, ocultas, simbólicas y proxies revocados', espera, async () => {
  await exigirRechazo([] as unknown as PeticionChat);
  await exigirRechazo(Object.assign([], planificador()));
  await exigirRechazo(Object.defineProperty(planificador(), 'oculto', { value: 1 }));
  await exigirRechazo(Object.assign(planificador(), { [Symbol()]: 1 }));
  const { proxy, revoke } = Proxy.revocable(planificador(), {});
  revoke();
  await exigirRechazo(proxy);
  await exigirRechazo(conMarca(proxy, false));
});

test('no consulta etiquetas, descriptores de proxies ni accesores de índices', espera, async () => {
  const trampa = vi.fn(() => { throw privado; });
  for (const dato of [
    Object.defineProperty({}, Symbol.toStringTag, { get: trampa }),
    Object.defineProperty([1], '0', { get: trampa }),
    new Proxy([], { getOwnPropertyDescriptor: trampa, has: trampa, ownKeys: trampa, get: trampa, getPrototypeOf: trampa }),
  ]) await exigirRechazo(conMarca(dato, false));
  expect(trampa.mock.calls.length).toBe(0);
});

test('no ejecuta el serializador heredado de un array', espera, async () => {
  const p = conMarca([], false);
  const trampa = vi.fn(() => { throw privado; });
  const anterior = Object.getOwnPropertyDescriptor(Array.prototype, 'toJSON');
  let resultado: Promise<void>;
  try {
    Object.defineProperty(Array.prototype, 'toJSON', { configurable: true, get: trampa });
    resultado = exigirRechazo(p);
  } finally {
    if (anterior) Object.defineProperty(Array.prototype, 'toJSON', anterior);
    else Reflect.deleteProperty(Array.prototype, 'toJSON');
  }
  await resultado;
  expect(trampa.mock.calls.length).toBe(0);
});

test('Buffer cambiaría la estimación y eludiría el recuento', espera, async () => {
  const p = conMarca(Buffer.from([1, 2, 3]));
  expect(estimar(p)).toBe(95_001);
  expect(estimar(structuredClone(p))).toBe(94_988);
  await exigirRechazo(p, async () => 95_001);
});

test('Map oculta una vista que compartiría el contador', espera, async () => {
  const vista = new Uint8Array(new SharedArrayBuffer(1));
  const p = conMarca(new Map([['dato', vista]]));
  expect(estimar(p)).toBe(95_001);
  await exigirRechazo(p, async (_, copia) => {
    const mapa = (copia as typeof p).jsonSchema.properties.marca.const as Map<string, Uint8Array>;
    mapa.get('dato')![0] = 77;
    return 3;
  });
  expect(vista[0]).toBe(0);
});

test.each(['system', 'advisor', 'effort', 'jsonSchema', 'maxTokens', 'messages', 'extra'])(
  'no ejecuta el accesor de %s al decidir la exención', espera, async campo => {
    const p = planificador();
    const valores: Record<string, unknown> = {
      advisor: false, effort: 'medium', jsonSchema: { type: 'object' }, maxTokens: 60, messages: p.messages,
    };
    let lecturas = 0;
    Object.defineProperty(p, campo, {
      enumerable: true,
      get() {
        lecturas++;
        if (campo === 'system') return lecturas === 1 ? PLANNER_SYSTEM : WRITER_SYSTEM;
        this.system = WRITER_SYSTEM;
        return valores[campo];
      },
    });
    await exigirRechazo(p);
    expect(lecturas).toBe(0);
  },
);

test('rechaza el proxy del planificador sin inspeccionarlo', espera, async () => {
  const trampa = vi.fn(() => { throw privado; });
  await exigirRechazo(new Proxy(planificador(), {
    get: trampa, getPrototypeOf: trampa, ownKeys: trampa, getOwnPropertyDescriptor: trampa, has: trampa,
  }));
  expect(trampa).not.toHaveBeenCalled();
});

test.each(['system', 'messages', 'maxTokens'])('rechaza la ausencia de %s', espera, async campo => {
  const p = planificador();
  Reflect.deleteProperty(p, campo);
  await exigirRechazo(p);
});

test.each([{}, { system: PLANNER_SYSTEM }, { advisor: true }, { effort: 'low' }, { jsonSchema: {} }])(
  'rechaza el prototipo ajeno y los campos heredados %#', espera, async prototipo => {
    const p = planificador();
    if ('system' in prototipo) Reflect.deleteProperty(p, 'system');
    Object.setPrototypeOf(p, prototipo);
    await exigirRechazo(p);
  },
);

test('delega sin añadir opcionales ni recorrer valores del planificador', espera, async () => {
  const contar = vi.fn<ContarEntradaChat>();
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('plan');
  const p = planificador();
  await expect(limitarEntradaChat({ complete }, modelo, contar).complete(p)).resolves.toBe('plan');
  expect(complete).toHaveBeenCalledOnce();
  expect(complete.mock.calls[0]![0]).toBe(p);
  expect(Object.keys(p)).toStrictEqual(['system', 'maxTokens', 'messages']);
  expect(contar).not.toHaveBeenCalled();
});

test.each(['advisor', 'effort', 'jsonSchema'])('tampoco hereda %s del prototipo ordinario', espera, async campo => {
  const p = planificador();
  const anterior = Object.getOwnPropertyDescriptor(Object.prototype, campo);
  let resultado: Promise<void>;
  try {
    Object.defineProperty(Object.prototype, campo, { configurable: true, value: true });
    resultado = exigirRechazo(p);
  } finally {
    if (anterior) Object.defineProperty(Object.prototype, campo, anterior);
    else Reflect.deleteProperty(Object.prototype, campo);
  }
  await resultado;
});

test.each(['oculto', '~standard'])('descarta el dato no enumerable %s de un esquema ajeno', espera, async clave => {
  const dato = Object.defineProperty({}, clave, { value: 'privado' });
  await exigirRechazo(conMarca(dato, false));
});

test.each([
  undefined, NaN, -Infinity, 1n, Symbol(), new Date(), new Map(), new Uint8Array(2),
  Object.setPrototypeOf(new Map(), null), Object.setPrototypeOf(new SharedArrayBuffer(1), Object.prototype),
  { [Symbol()]: 'dato' }, Array(2), Object.assign([1], { extra: 'dato' }),
  Object.assign(Array(1), { '01': 'dato' }), Object.create({}), Object.setPrototypeOf([], null),
  Object.defineProperty([1], '0', { enumerable: false }),
])('rechaza un valor no representable en una petición pequeña %#', espera, async dato => {
  await exigirRechazo(conMarca(dato, false));
});

test.each(['mensaje', 'esquema', 'proxy'])('no ejecuta código anidado en %s', espera, async caso => {
  const trampa = vi.fn(() => { throw privado; });
  const p = conMarca({}, false);
  if (caso === 'proxy') {
    p.jsonSchema.properties.marca.const = new Proxy({}, { getPrototypeOf: trampa, ownKeys: trampa, get: trampa });
  } else {
    const destino = caso === 'mensaje' ? p.messages[0]! : p.jsonSchema.properties.marca;
    Object.defineProperty(destino, caso === 'mensaje' ? 'content' : 'const', { get: trampa });
  }
  await exigirRechazo(p);
  expect(trampa).not.toHaveBeenCalled();
});

test('preserva claves, bytes y referencias repetidas en dos copias independientes', espera, async () => {
  const comun = { z: [null, true, false, '¿ñ€?', -2.5, -0], a: 42, vacio: [], length: 7, constructor: 'dato' };
  Object.setPrototypeOf(comun, null);
  const p: PeticionChat = {
    messages: [{ role: 'user', content: 'á'.repeat(50_000) }], system: WRITER_SYSTEM, maxTokens: 60,
    jsonSchema: { ultimo: comun, primero: [comun], ['__proto__']: 'dato', toJSON: false, '~standard': null },
  };
  Object.setPrototypeOf(p, null);
  const original = Object.setPrototypeOf(structuredClone(p), null);
  Object.setPrototypeOf(original.jsonSchema!.ultimo, null);
  const json = JSON.stringify(p);
  const diferido = Promise.withResolvers<number>();
  const contar = vi.fn<ContarEntradaChat>(() => diferido.promise);
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('texto');
  const pendiente = limitarEntradaChat({ complete }, modelo, contar).complete(p);
  function comprobar(copia: PeticionChat) {
    expect(copia).toStrictEqual(original);
    expect(Object.keys(copia)).toStrictEqual(Object.keys(original));
    expect(Object.keys(copia.jsonSchema!)).toStrictEqual(Object.keys(original.jsonSchema!));
    expect(JSON.stringify(copia)).toBe(json);
    expect(estimar(copia)).toBe(estimar(original));
    const dato = copia.jsonSchema!.ultimo as typeof comun;
    expect(Object.is(dato.z.at(-1), -0)).toBe(true);
    expect(Object.getPrototypeOf(dato)).toBeNull();
    expect(Object.hasOwn(copia.jsonSchema!, '__proto__')).toBe(true);
    expect(copia.jsonSchema!.primero).toStrictEqual([dato]);
    expect((copia.jsonSchema!.primero as unknown[])[0]).toBe(dato);
    expect(dato).not.toBe(comun);
    expect(dato.z).not.toBe(comun.z);
    return dato;
  }
  const contado = comprobar(contar.mock.calls[0]![1]);
  expect(Reflect.deleteProperty(contado, 'length')).toBe(true);
  expect(comun.length).toBe(7);
  comun.z.push('llamador');
  contado.z.push('contador');
  expect(contado.z).not.toContain('llamador');
  expect(comun.z).not.toContain('contador');
  expect(complete).not.toHaveBeenCalled();
  diferido.resolve(3);
  await expect(pendiente).resolves.toBe('texto');
  const generado = comprobar(complete.mock.calls[0]![0]);
  expect(generado.z).not.toBe(contado.z);
});

test.each([1, 100_000])('mantiene ausentes los opcionales con prototipo nulo y %i caracteres', espera, async longitud => {
  const p = Object.setPrototypeOf({ ...planificador(), system: WRITER_SYSTEM }, null);
  p.messages[0]!.content = 'x'.repeat(longitud);
  const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(3);
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue('texto');
  await limitarEntradaChat({ complete }, modelo, contar).complete(p);
  expect(contar).toHaveBeenCalledTimes(longitud === 1 ? 0 : 1);
  expect(complete).toHaveBeenCalledOnce();
  for (const copia of [complete.mock.calls[0]![0], ...contar.mock.calls.map(([, q]) => q)]) {
    expect(Object.getPrototypeOf(copia)).toBeNull();
    expect(Object.keys(copia)).toStrictEqual(['system', 'maxTokens', 'messages']);
    expect(JSON.stringify(copia)).toBe(JSON.stringify(p));
  }
});

const consumidores = [
  {
    nombre: 'verificación', esquema: VERIFICACION_JSON_SCHEMA,
    ejecutar: (llm: LlmProvider, texto: string) => verificarEvidencia(llm, texto, []),
    respuesta: { responde: false, refs: [], motivo: 'sin evidencia', fragmento: '' },
    resultado: { responde: false, evidencia: [] },
  },
  {
    nombre: 'implicación', esquema: IMPLICACION_JSON_SCHEMA,
    ejecutar: (llm: LlmProvider, texto: string) => comprobarImplicacion(llm, texto, ['Texto de prueba [E1]']),
    respuesta: { frases: [{ indice: 0, deduce: false, motivo: 'sin apoyo' }] },
    resultado: { kind: 'veredicto', rechazadas: new Set([0]) },
  },
];

for (const longitud of [1, 100_000]) {
  test.each(consumidores)(`$nombre con pregunta de ${longitud} caracteres`, espera, async caso => {
    const contar = vi.fn<ContarEntradaChat>().mockResolvedValue(3);
    const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(JSON.stringify(caso.respuesta));
    const chat = limitarEntradaChat({ complete }, 'local', contar);
    const entrada = vi.fn<LlmProvider['complete']>(p => chat.complete(p));
    const resultado = await caso.ejecutar({ complete: entrada }, 'x'.repeat(longitud));
    expect(resultado).toStrictEqual(caso.resultado);
    expect(entrada).toHaveBeenCalledOnce();
    const p = entrada.mock.calls[0]![0];
    const json = JSON.stringify({ ...p, jsonSchema: caso.esquema });
    const bytes = Buffer.byteLength(json) + Buffer.byteLength(JSON.stringify('local')) + 1024;
    expect(bytes > limite).toBe(longitud === 100_000);
    expect(contar.mock.calls).toStrictEqual(bytes > limite ? [['local', p]] : []);
    expect(complete.mock.calls).toStrictEqual([[p]]);
    for (const copia of [complete.mock.calls[0]![0], ...contar.mock.calls.map(([, q]) => q)]) {
      expect(JSON.stringify(copia)).toBe(json);
      expect(Buffer.byteLength(JSON.stringify(copia))).toBe(Buffer.byteLength(json));
    }
  });
}

test('no ejecuta un serializador heredado de los mensajes', espera, async () => {
  const p = peticion();
  const anterior = Object.getOwnPropertyDescriptor(Array.prototype, 'toJSON');
  let lecturas = 0;
  let resultado: Promise<void>;
  try {
    Object.defineProperty(Array.prototype, 'toJSON', {
      configurable: true, get() { lecturas++; return () => []; },
    });
    resultado = exigirRechazo(p);
  } finally {
    if (anterior) Object.defineProperty(Array.prototype, 'toJSON', anterior);
    else Reflect.deleteProperty(Array.prototype, 'toJSON');
  }
  await resultado;
  expect(lecturas).toBe(0);
});

test('un objeto invocable con campos propios tampoco es un planificador ordinario', espera, async () => {
  const p = Object.assign(() => undefined, planificador());
  Reflect.deleteProperty(p, 'name');
  Reflect.deleteProperty(p, 'length');
  Object.setPrototypeOf(p, Object.prototype);
  await exigirRechazo(p);
});
