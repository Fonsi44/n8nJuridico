// NUEVO-PORQUE: controles de desarrollo sobre una copia jurídica inventada.
import { createHash, createSecretKey } from 'node:crypto';
import { runInNewContext, runInThisContext } from 'node:vm';
import { expect, test, vi } from 'vitest';
import { CaseSchema } from '../../eval/schema';
import { leerEntradaPublica, validarLote, validarReferencia } from '../../eval/referencias';

const id = 'a'.repeat(32);
const otro = 'b'.repeat(32);
const sello = { ambito: 'desarrollo', instantanea: 'c'.repeat(64) };
const consulta = '2025-01-01';
const antes = '2023-12-31';
const cambio = '2024-01-01';
const entrada = { id, version_esquema: '2.0', pregunta: '¿Cabe?', fecha_referencia: consulta };
const base = { id, version_esquema: '2.0', fecha_referencia: consulta, ...sello };
const clave = { norma: 'BOE-A-2020-123', bloque: 'a1' };
const hechos = { sujeto: 'A', objeto: 'B' };
const si = { tipo: 'si_no', polaridad: true };
const no = { ...si, polaridad: false };
const inicio = { tipo: 'modificacion', disposicion: 'D2', efecto: 'inicio', fecha: cambio };
const fin = { ...inicio, tipo: 'sustitucion', efecto: 'fin' };

function version(nueva: boolean, literal = nueva ? 'Sí.' : 'No.') {
  return {
    ...clave, redaccion: nueva ? 'v2' : 'v1', rubrica: 'Artículo 1 bis. Prueba',
    disposicion: nueva ? 'D2' : 'D1', publicacion: nueva ? '2023-12-01' : '2020-01-01',
    vigor: nueva ? cambio : '2020-02-01', actos: [nueva ? inicio : fin],
    texto: 'Ámbito\n\n' + literal + '\nOtro.',
  };
}
const actual = version(true);
const vieja = version(false);
function pasaje(v = actual, literal = 'Sí.') {
  const { texto, ...datos } = v;
  const desde = Buffer.byteLength('Ámbito\n\n');
  const hasta = desde + Buffer.byteLength(literal);
  return { ...datos, desde: v.vigor, hasta: v === vieja ? cambio : null,
    huella: createHash('sha256').update(texto).digest('hex'), ordinal: 3,
    parrafo: [desde, hasta], cita: [desde, hasta], literal, funcion: 'condición' };
}
const p = pasaje();
const q = pasaje(vieja, 'No.');
function fila(valor: unknown = si, soporte = p, dato: string | null = null) {
  const { norma, bloque, redaccion, literal, funcion, disposicion } = soporte;
  return { dato, valor, anclas: { sujeto: 1, condicion: 1, fecha: 1, objeto: 1 }, soportes: [{ norma, bloque, redaccion, literal, funcion, disposicion }] };
}
const regla = { decision: 'responder', codigo: 'r1', revisada: true, entrada, hechos, fechaHecho: cambio,
  campo: null, original: null, filas: [fila()] };
const ref = { ...base, decision: 'responder', hechos, fechaHecho: cambio,
  regla: 'r1', valor: si, pasajes: [p] };
function lector(r: unknown = regla, versiones: unknown[] = [actual, vieja]) {
  const leer = vi.fn(async () => ({ ...sello, versiones }));
  return { ...sello, leer, reglas: [r], inventario: [clave.norma] };
}
const comprobar = (raw: unknown, copia = lector()) => validarReferencia(leerEntradaPublica(entrada), raw, copia);

test('1.0 conserva su lector y los formatos se excluyen', async () => {
  const legado = { ...entrada, version_esquema: '1.0', tipo: 'LITERAL',
    respuesta_oro: { texto: 'Sí.', abstencion_esperada: false }, respuesta_corrupta: 'No.',
    borrador_oro: 'Sí.', citas_esperadas: [], terminos_clave: [] };
  expect(CaseSchema.parse(legado)).toEqual(legado);
  for (const raw of [entrada, ref]) expect(CaseSchema.safeParse(raw).success).toBe(false);
  for (const raw of [legado, ref, { ...entrada, hechos }]) expect(() => leerEntradaPublica(raw)).toThrow('entrada');
  for (const raw of [legado, entrada, { ...ref, pregunta: 'privada' }]) await expect(comprobar(raw)).rejects.toThrow('referencia');
});

test('historial estricto y límites inclusivos', () => {
  const turno = { role: 'user', content: 'a'.repeat(2000) };
  const seis = Array(6).fill(turno);
  const completa = { ...entrada, historial: seis };
  expect(leerEntradaPublica(completa)).toEqual(completa);
  for (const historial of [[...seis, turno], [{ ...turno, content: turno.content + 'x' }],
    [{ ...turno, role: 'system' }], [{ ...turno, valor: si }], [{ ...turno, content: ' ' }]]) {
    expect(() => leerEntradaPublica({ ...entrada, historial })).toThrow('entrada');
  }
  for (const cambio of [{ id: 'caso' }, { id: id + '0' }, { pregunta: '' },
    { fecha_referencia: '2023-02-29' }, { version_esquema: '1.0' }]) {
    expect(() => leerEntradaPublica({ ...entrada, ...cambio })).toThrow('entrada');
  }
});

test('aplica la redacción de la víspera y la del día del cambio', async () => {
  const historica = { ...ref, valor: no, pasajes: [q], fechaHecho: antes };
  expect(await comprobar(historica, lector({ ...regla, fechaHecho: antes, filas: [fila(no, q)] }))).toEqual(historica);
  const copia = lector();
  const validada = await comprobar(ref, copia);
  expect(validada).toEqual(ref);
  expect(copia.leer.mock.calls).toEqual([[clave.norma, clave.bloque]]);
});

const canario = { ...base, decision: 'canario', imposible: true, pasajes: [] };
const fuera = { ...base, decision: 'fuera', norma: 'BOE-A-2000-999', pasajes: [] };
const segunda = { ...entrada, id: otro };
const segundo = { ...canario, id: otro };

const imposible = { entrada, codigo: 'c', revisada: true, decision: 'canario', imposible: true };
const ausente = { entrada, codigo: 'f', revisada: true, decision: 'fuera', norma: fuera.norma };

test('lote en orden público y sin lecturas para controles', async () => {
  const copia = { ...lector(), reglas: [ausente, { ...imposible, entrada: segunda }] };
  expect(await validarLote([entrada, segunda], [segundo, fuera], copia)).toEqual([fuera, segundo]);
  expect(copia.leer).not.toHaveBeenCalled();
  for (const raw of [{ ...canario, imposible: false }, { ...fuera, norma: clave.norma },
    { ...fuera, pasajes: [p] }, { ...canario, pasajes: [p] }]) await expect(comprobar(raw)).rejects.toThrow();
  await expect(comprobar(fuera, { ...copia, inventario: [] })).rejects.toThrow();
});

test('la unión completa precede a cualquier lectura', async () => {
  const copia = lector();
  for (const [a, b] of [
    [[entrada, entrada], [ref, segundo]], [[entrada, segunda], [ref, ref]],
    [[entrada], []], [[entrada], [ref, segundo]], [[entrada], [segundo]],
    [[entrada, segunda], [ref, { ...segundo, fecha_referencia: cambio }]],
    [[entrada, segunda], [ref, { ...segundo, ambito: 'reserva' }]],
    [[entrada, segunda], [ref, { ...segundo, instantanea: 'd'.repeat(64) }]],
  ] as const) await expect(validarLote(a, b, copia)).rejects.toThrow();
  await expect(validarLote([], [], { ...copia, ambito: 'reserva' })).rejects.toThrow('copia');
  await expect(comprobar({ ...ref, instantanea: 'd'.repeat(64) })).rejects.toThrow();
  expect(copia.leer).not.toHaveBeenCalled();
});

test('lector por claves, errores sin datos privados y sello en cada lectura', async () => {
  const copia = lector();
  const original = structuredClone(entrada);
  await comprobar(ref, copia);
  await expect(comprobar({ ...ref, pasajes: [{ ...p, literal: 'CENTINELA' }] }, copia)).rejects.toThrow('pasaje');
  expect(copia.leer.mock.calls).toEqual(Array(2).fill([clave.norma, clave.bloque]));
  expect(entrada).toEqual(original);
  for (const alteracion of [{ ambito: 'ciega' }, { instantanea: 'f'.repeat(64) }]) {
    copia.leer.mockResolvedValueOnce({ ...sello, ...alteracion, versiones: [actual] });
    await expect(comprobar(ref, copia)).rejects.toThrow('copia');
  }
  copia.leer.mockRejectedValueOnce(new Error('CENTINELA'));
  await expect(comprobar(ref, copia)).rejects.toThrow(/^lectura$/);
});

async function esperarErrorSeguro(resultado: Promise<unknown>, mensaje: string) {
  const error: unknown = await resultado.catch((motivo: unknown) => motivo);
  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({ name: 'Error', message: mensaje });
  expect(Object.getOwnPropertyNames(error).sort()).toEqual(['message', 'stack']);
  expect(error).not.toHaveProperty('stack', expect.stringContaining('CENTINELA'));
}

function lanzarDesdeLector(mensaje = 'CENTINELA-MENSAJE'): never {
  const error = new Error(mensaje, { cause: 'CENTINELA-CAUSA' });
  error.name = 'CENTINELA-NOMBRE';
  Object.assign(error, { detalle: 'CENTINELA-DETALLE' });
  throw error;
}

test.each([
  ['ambito', 'copia'], ['instantanea', 'copia'], ['inventario', 'inventario'],
  ['reglas', 'regla'], ['leer', 'lectura'],
] as const)('acceso diferido al campo %s del lector', async (campo, causa) => {
  const copia = lector();
  Object.defineProperty(copia, campo, { get: lanzarDesdeLector });
  await esperarErrorSeguro(comprobar(ref, copia), causa);
});

test.each(['envoltura', 'versión'])('protege la respuesta con lectura diferida en %s', async sitio => {
  const copia = lector();
  const respuesta = { ...sello, versiones: [{ ...actual }, vieja] };
  if (sitio === 'envoltura') Object.defineProperty(respuesta, 'versiones', { get: lanzarDesdeLector });
  else Object.defineProperty(respuesta.versiones[0]!, 'texto', { get: () => lanzarDesdeLector('vigencia') });
  copia.leer.mockResolvedValueOnce(respuesta);
  await esperarErrorSeguro(comprobar(ref, copia), 'copia');
});

test('distingue el rechazo del lector, la copia inválida y el cotejo posterior', async () => {
  const copia = lector();
  copia.leer.mockImplementationOnce(async () => lanzarDesdeLector('copia'));
  await esperarErrorSeguro(comprobar(ref, copia), 'lectura');
  copia.leer.mockResolvedValueOnce({ ...sello, versiones: [{ texto: 'CENTINELA' }] });
  await esperarErrorSeguro(comprobar(ref, copia), 'copia');
  for (const [soporte, versiones, causa] of [
    [p, [], 'vigencia'],
    [{ ...p, huella: 'f'.repeat(64) }, [actual, vieja], 'huella'],
    [{ ...p, literal: 'CENTINELA' }, [actual, vieja], 'pasaje'],
  ] as const) {
    copia.leer.mockResolvedValueOnce({ ...sello, versiones: [...versiones] });
    await esperarErrorSeguro(comprobar({ ...ref, pasajes: [soporte] }, copia), causa);
  }
});

test.each([
  ['B', null, 'referencia'], [null, 'B', 'regla'],
  ['B', 'B', 'referencia'], ['B', 'C', 'referencia'],
] as const)('rechaza __proto__ propio en hechos de referencia (%s) y regla (%s)', async (a, b, causa) => {
  const mapa = (valor: string | null) => valor === null ? hechos : { ...hechos, ['__proto__']: valor };
  const raw = { ...ref, hechos: mapa(a) };
  const copia = lector({ ...regla, hechos: mapa(b) });
  await esperarErrorSeguro(comprobar(raw, copia), causa);
  await esperarErrorSeguro(validarLote([entrada], [raw], copia), causa);
  expect(copia.leer).not.toHaveBeenCalled();
});

test.each(['referencia', 'regla', 'ambos'] as const)('no ejecuta accesores de hechos en %s', async lado => {
  for (const validar of [comprobar, (raw: unknown, copia: ReturnType<typeof lector>) => validarLote([entrada], [raw], copia)]) {
    for (const accesor of ['constructor', 'centinela', 'corriente', 'setter'] as const) {
      let lecturas = 0;
      let escrituras = 0;
      const mapa = (valor: string) => {
        const datos = { profesion: 'C' };
        if (accesor === 'setter') {
          return Object.defineProperty(datos, 'profesion', {
            set() { escrituras++; },
          });
        }
        return Object.defineProperty(datos, accesor === 'corriente' ? 'profesion' : 'constructor', {
          enumerable: true,
          get() {
            lecturas++;
            if (accesor === 'centinela') lanzarDesdeLector();
            if (accesor === 'constructor') {
              Object.defineProperty(datos, '__proto__', { value: valor, enumerable: true });
            }
            return 'C';
          },
        });
      };
      const ordinario = { profesion: 'C', ...(accesor === 'constructor' ? { constructor: 'C' } : {}) };
      const raw = { ...ref, hechos: lado === 'regla' ? ordinario : mapa('B') };
      const copia = lector({ ...regla, hechos: lado === 'referencia' ? ordinario : mapa('D') });
      await esperarErrorSeguro(validar(raw, copia), lado === 'regla' ? 'regla' : 'referencia');
      expect({ lecturas, escrituras }).toEqual({ lecturas: 0, escrituras: 0 });
      expect(copia.leer).not.toHaveBeenCalled();
    }
  }
});
test('conserva claves ordinarias y coteja sus desacuerdos en ambas entradas públicas', async () => {
  const raw = { ...ref, hechos: { ...hechos, profesion: 'B', constructor: 'C', prototype: 'P',
    toString: 'T', hasOwnProperty: 'H' } };
  const copia = lector({ ...regla, hechos: raw.hechos });
  expect(await comprobar(raw, copia)).toEqual(raw);
  expect(await validarLote([entrada], [raw], copia)).toEqual([raw]);
  for (const clave of ['profesion', 'constructor', 'prototype', 'toString', 'hasOwnProperty']) {
    const distinta = { ...raw, hechos: { ...raw.hechos, [clave]: 'D' } };
    await esperarErrorSeguro(comprobar(distinta, copia), 'hechos');
    await esperarErrorSeguro(validarLote([entrada], [distinta], copia), 'hechos');
  }
});
test('coteja mapas vacíos y de prototipo nulo sin copiar hechos heredados', async () => {
  let lecturas = 0;
  const prototipo = { get constructor() { lecturas++; return lanzarDesdeLector(); }, profesion: 'heredada' };
  for (const propios of [{}, { ...hechos, constructor: 'C' }]) {
    const esperado = { ...ref, hechos: propios };
    const raw = { ...ref, hechos: Object.create(prototipo, Object.getOwnPropertyDescriptors(propios)) };
    const copia = lector({ ...regla, hechos: Object.assign(Object.create(null), propios) });
    expect(await comprobar(raw, copia)).toEqual(esperado);
    expect(await validarLote([entrada], [raw], copia)).toEqual([esperado]);
  }
  expect(lecturas).toBe(0);
});
test('coteja solo datos propios enumerables cuando se hereda un constructor de texto', async () => {
  const mapa = Object.assign(Object.create({ constructor: 'CENTINELA' }), hechos);
  Object.defineProperty(mapa, 'oculto', { value: 'CENTINELA' });
  const raw = { ...ref, hechos: mapa };
  expect(await comprobar(raw)).toEqual(ref);
  expect(await validarLote([entrada], [raw], lector())).toEqual([ref]);
});
test('rechaza mapas que convertirían datos ajenos a JSON en hechos vacíos', async () => {
  class DatosInternos {}
  const instancia = new DatosInternos();
  Object.setPrototypeOf(instancia, Object.create(DatosInternos.prototype));
  const prestado = Object.create({ constructor: Object });
  for (const mapa of [new Date(0), new Map(), [], null, 'CENTINELA', () => 'CENTINELA', instancia,
    prestado, { [Symbol('hecho')]: 'C' }, { constructor: () => 'C' }]) {
    const raw = { ...ref, hechos: mapa };
    const copia = lector({ ...regla, hechos: {} });
    await esperarErrorSeguro(comprobar(raw, copia), 'referencia');
    await esperarErrorSeguro(validarLote([entrada], [raw], copia), 'referencia');
  }
});

const formasDeHechos = [
  { familia: 'JSON', expresion: 'JSON.parse(\'{"profesion":"C"}\')', valido: true },
  { familia: 'Map', expresion: 'new Map([["profesion", "CENTINELA"]])', valido: false },
  { familia: 'Set', expresion: 'new Set(["CENTINELA"])', valido: false },
  { familia: 'Date', expresion: 'new Date(0)', valido: false },
];
const escenariosDeHechos = [
  { contexto: 'local', ejecutar: runInThisContext },
  { contexto: 'vm', ejecutar: runInNewContext },
].flatMap(entorno => formasDeHechos.flatMap(forma => [0, 1, 2, null].map(capas => ({
  ...entorno, ...forma, capas,
}))));
test.each(escenariosDeHechos)('hechos $familia en $contexto con capas $capas', async escenario => {
  const moldear = (): object => {
    const mapa = escenario.ejecutar(escenario.expresion) as object;
    if (escenario.capas === null) return Object.setPrototypeOf(mapa, null);
    for (let i = 0; i < escenario.capas; i++) {
      Object.setPrototypeOf(mapa, Object.create(Object.getPrototypeOf(mapa)));
    }
    return mapa;
  };
  await cotejarMapas(moldear, escenario.valido ? { profesion: 'C' } : undefined);
});

async function cotejarMapas(moldear: () => object, validos?: Record<string, string>) {
  const propios = validos ?? {};
  const esperado = { ...ref, hechos: propios };
  for (const lado of ['referencia', 'regla', 'ambos']) {
    const raw = { ...ref, hechos: lado === 'regla' ? propios : moldear() };
    const copia = lector({ ...regla, hechos: lado === 'referencia' ? propios : moldear() });
    const individual = () => comprobar(raw, copia);
    const lote = () => validarLote([entrada], [raw], copia);
    if (validos) {
      expect(await individual()).toEqual(esperado);
      expect(await lote()).toEqual([esperado]);
    } else {
      const causa = lado === 'regla' ? 'regla' : 'referencia';
      await esperarErrorSeguro(individual(), causa);
      await esperarErrorSeguro(lote(), causa);
      expect(copia.leer).not.toHaveBeenCalled();
    }
  }
}

test.each([
  ['URLSearchParams', () => new URLSearchParams('a=B')],
  ['WeakRef', () => new WeakRef({})],
  ['Intl.Collator', () => new Intl.Collator()],
  ['iterador de array', () => [][Symbol.iterator]()],
  ['WebAssembly.Module', () => new WebAssembly.Module(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0))],
  ['WebAssembly.Memory', () => new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true })],
  ['KeyObject', () => createSecretKey(Buffer.alloc(16))],
] as const)('rechaza %s sin su prototipo aunque parezca vacío', async (_, crear) => {
  for (const capas of [0, 1, 2]) {
    let base = null;
    for (let i = 0; i < capas; i++) base = Object.create(base);
    await cotejarMapas(() => Object.setPrototypeOf(crear(), base));
  }
});

test.each([runInThisContext, runInNewContext])('admite registros ordinarios y solo coteja datos propios en %s', async ejecutar => {
  await cotejarMapas(() => ejecutar('Object.create({ profesion: "heredada" })'), {});
  for (const base of ['null', 'Object.create(null)', 'Object.create(Object.create(null))']) {
    await cotejarMapas(() => ejecutar(`Object.create(${base})`), {});
    await cotejarMapas(() => ejecutar(`Object.assign(Object.create(${base}), { profesion: "C" })`), { profesion: 'C' });
  }
});

test.each(['regenerado', 'cíclico', 'centinela'])('evita toda trampa de un Proxy %s', async modo => {
  for (const capas of [0, 1, 2]) {
    let consultas = 0;
    const trampas: ProxyHandler<object> = {
      get() { consultas++; return lanzarDesdeLector(); },
      ownKeys() { consultas++; return lanzarDesdeLector(); },
      getOwnPropertyDescriptor() { consultas++; return lanzarDesdeLector(); },
      getPrototypeOf(): object {
        consultas++;
        if (modo === 'centinela' || consultas > 4) return lanzarDesdeLector();
        return modo === 'regenerado' ? new Proxy({}, trampas) : proxy;
      },
    };
    const proxy = new Proxy({}, trampas);
    let mapa = proxy;
    for (let i = 0; i < capas; i++) mapa = Object.create(mapa);
    await cotejarMapas(() => mapa);
    expect(consultas).toBe(0);
  }
});

test('regla cerrada sobre los mismos turnos, hechos y dos fechas del hecho', async () => {
  const r = { ...regla, decision: 'aclarar', fechaHecho: null, campo: 'fechaHecho', filas: [fila(no, q), fila()] };
  const aclarar = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'fechaHecho',
    fechaHecho: null, formulaciones: ['¿Cuándo?'], alternativas: [
      { dato: antes, valor: no, pasajes: [q] }, { dato: cambio, valor: si, pasajes: [p] }] };
  expect(await comprobar(aclarar, lector(r))).toEqual(aclarar);
  const [a, b] = aclarar.alternativas;
  for (const alternativas of [[a, a], [a, { ...b, dato: antes }], [a, { ...b, valor: no }],
    [a, { ...b, pasajes: [q] }], [a], [b, { ...a, dato: 'ayer' }]]) {
    await expect(comprobar({ ...aclarar, alternativas }, lector(r))).rejects.toThrow();
  }
  for (const cambio of [{ revisada: false }, { campo: 'otro' }, { filas: [fila()] },
    { entrada: { ...entrada, historial: [{ role: 'user', content: 'ayer' }] } }, { hechos: {} }]) {
    await expect(comprobar(aclarar, lector({ ...r, ...cambio }))).rejects.toThrow();
  }
});

test('otro dato decisivo, sin cambio de fecha, y premisa falsa desde el original', async () => {
  const r = { ...regla, decision: 'aclarar', campo: 'clase', filas: [fila(si, p, 'A'), fila(no, p, 'B')] };
  const aclarar = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'clase',
    fechaHecho: cambio, formulaciones: ['¿Qué clase?'], alternativas: [
      { dato: 'A', valor: si, pasajes: [p] }, { dato: 'B', valor: no, pasajes: [p] }] };
  expect(await comprobar(aclarar, lector(r))).toEqual(aclarar);
  for (const filas of [[fila()], [fila(si, p, 'A'), fila(si, p, 'B')], [...r.filas, r.filas[0]]]) {
    await expect(comprobar(aclarar, lector({ ...r, filas }))).rejects.toThrow();
  }
  const premisa = { ...ref, decision: 'rectificar', campo: 'clase', falso: 'B', original: 'A' };
  const revisada = lector({ ...r, decision: 'rectificar', original: 'A', falso: 'B' });
  expect(await comprobar(premisa, revisada)).toEqual(premisa);
  for (const delta of [{ campo: 'x' }, { falso: 'A' }, { original: 'C' }, { valor: no }]) {
    await expect(comprobar({ ...premisa, ...delta }, revisada)).rejects.toThrow();
  }
});

test('tipos completos y decimales exactos', async () => {
  for (const valor of [si, { tipo: 'plazo', cantidad: 2, unidad: 'días', computo: 'hábiles' },
    { tipo: 'cifra', decimal: '123456789012345678.01', unidad: 'EUR' },
    { tipo: 'fecha', dia: cambio, funcion: 'devengo' },
    { tipo: 'articulo', norma: clave.norma, numero: '1 bis', apartado: '2' },
    { tipo: 'vigencia', estado: 'vigente', fecha: cambio, disposicion: 'D2', efecto: 'inicio' }]) {
    const raw = { ...ref, valor };
    expect(await comprobar(raw, lector({ ...regla, filas: [fila(valor)] }))).toEqual(raw);
    for (const k of Object.keys(valor)) {
      await expect(comprobar({ ...raw, valor: { ...valor, [k]: undefined } })).rejects.toThrow('referencia');
    }
  }
  for (const decimal of [0.1, '1e10', '1.', '.10', '1.0x', 'x1', '00', '']) {
    await expect(comprobar({ ...ref, valor: { tipo: 'cifra', decimal, unidad: '€' } })).rejects.toThrow('referencia');
  }
});

test('excepción y transitoria resueltas desplazan los efectos, derogación documentada', async () => {
  for (const tipo of ['excepcion', 'transitoria']) {
    const actos = [{ tipo, efecto: 'inicio', fecha: cambio, disposicion: 'DT' }];
    const v = { ...actual, vigor: antes, actos };
    const raw = { ...ref, pasajes: [{ ...p, vigor: antes, actos }] };
    expect(await comprobar(raw, lector(regla, [v]))).toEqual(raw);
    await expect(comprobar(ref, lector(regla, [v]))).rejects.toThrow();
  }
  const derogacion = { ...inicio, tipo: 'derogacion', efecto: 'deroga' };
  const valor = { tipo: 'vigencia', estado: 'derogado', fecha: cambio, disposicion: 'D2', efecto: 'deroga' };
  const raw = { ...ref, valor, pasajes: [{ ...p, actos: [derogacion] }] };
  const r = { ...regla, filas: [fila(valor)] };
  expect(await comprobar(raw, lector(r, [{ ...actual, actos: [derogacion] }]))).toEqual(raw);
  await expect(comprobar({ ...ref, valor }, lector(r))).rejects.toThrow();
});

test('conflictos de la copia, aunque el pasaje parezca correcto', async () => {
  for (const delta of [{ actos: [] }, { actos: [{ ...fin, fecha: consulta }] },
    { actos: [{ ...fin, efecto: 'inicio' }] }, { actos: [{ ...fin, disposicion: '' }] },
    { actos: [{ ...fin, tipo: 'transitoria', efecto: 'pendiente' }] },
    { actos: [{ ...fin, fecha: vieja.vigor }] }, { actos: [{ ...fin, fecha: '2019-01-01' }] },
    { vigor: null }, { publicacion: cambio }, { norma: 'BOE-A-2000-2' }, { bloque: 'otro' },
    { redaccion: actual.redaccion }]) {
    await expect(comprobar(ref, lector(regla, [actual, { ...vieja, ...delta }]))).rejects.toThrow();
  }
  for (const versiones of [[], [vieja], [actual, { ...actual, redaccion: 'v3' }]]) {
    await expect(comprobar(ref, lector(regla, versiones))).rejects.toThrow();
  }
});

test('identidad, ordinal, intervalos absolutos y unicidad de la cita', async () => {
  const [a, b] = [9, 13];
  for (const delta of [{ redaccion: 'v1' }, { disposicion: 'X' }, { rubrica: 'Otra' },
    { publicacion: cambio }, { desde: antes }, { hasta: consulta }, { funcion: 'X' },
    { huella: 'f'.repeat(64) }, { ordinal: 2 }, { ordinal: 4 }, { ordinal: 0 },
    { parrafo: [a - 1, b] }, { parrafo: [a, b + 1] }, { cita: [a - 1, b] },
    { cita: [a, b + 1] }, { cita: [a, a] }, { cita: [a + 2, b], literal: '�.' },
    { cita: [a, a + 2], literal: 'S�' }, { cita: [a, b - 1] }]) {
    await expect(comprobar({ ...ref, pasajes: [{ ...p, ...delta }] })).rejects.toThrow();
  }
  for (const pasajes of [[p, p], []]) await expect(comprobar({ ...ref, pasajes })).rejects.toThrow();
  for (const literal of ['', ' ', 'Dato\tOtro', 'Tabla 1', '| una | dos |', '1 20 30', 'Otro.', 'Año Importe']) {
    const v = version(true, literal);
    const soporte = pasaje(v, literal);
    await expect(comprobar({ ...ref, pasajes: [soporte] },
      lector({ ...regla, filas: [fila(si, soporte)] }, [v]))).rejects.toThrow();
  }
});

test('un resultado revisado por escenario, sin elegir fila mediante el literal', async () => {
  const conflicto = fila(no, { ...p, literal: 'Otro.' });
  await expect(comprobar(ref, lector({ ...regla, filas: [fila(), conflicto] }))).rejects.toThrow('regla');
  const copia = lector();
  copia.leer.mockImplementationOnce(async () => {
    copia.instantanea = 'e'.repeat(64);
    return { ...sello, instantanea: copia.instantanea, versiones: [actual] };
  });
  await expect(comprobar(ref, copia)).rejects.toThrow('copia');
});

test('la aclaración temporal no puede cambiar la disposición consultada por otra norma', async () => {
  const otra = { ...vieja, norma: 'BOE-A-2000-99' };
  const soporte = { ...q, norma: otra.norma };
  const r = { ...regla, decision: 'aclarar', fechaHecho: null, campo: 'fechaHecho', filas: [fila(no, soporte), fila()] };
  const copia = lector(r);
  copia.leer.mockResolvedValueOnce({ ...sello, versiones: [otra] });
  await expect(comprobar({ ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'fechaHecho',
    fechaHecho: null, formulaciones: ['¿Cuándo?'], alternativas: [
      { dato: antes, valor: no, pasajes: [soporte] }, { dato: cambio, valor: si, pasajes: [p] }] }, copia)).rejects.toThrow();
});

test('dos párrafos en orden con literal interior y primera línea', async () => {
  const primero = { ...p, ordinal: 1, parrafo: [0, 7], cita: [2, 5], literal: 'mbi' };
  const f = { ...fila(), soportes: [...fila(si, primero).soportes, ...fila().soportes] };
  const copia = lector({ ...regla, filas: [f] });
  const raw = { ...ref, pasajes: [primero, p] };
  expect(await comprobar(raw, copia)).toEqual(raw);
  expect(copia.leer).toHaveBeenCalledTimes(1);
  for (const pasajes of [[p, primero], [primero], [p]]) {
    await expect(comprobar({ ...raw, pasajes }, copia)).rejects.toThrow();
  }
});

test('rechaza identificadores no opacos y fechas incorrectas sin normalización', async () => {
  for (const id of ['g'.repeat(32), 'A'.repeat(32), '1'.repeat(31), '1'.repeat(33), 'x' + otro, otro + 'x']) {
    expect(() => leerEntradaPublica({ ...entrada, id })).toThrow('entrada');
  }
  expect(leerEntradaPublica({ ...entrada, id: '0123456789abcdef'.repeat(2) }).id).toBe('0123456789abcdef'.repeat(2));
  for (const norma of ['BOE-A-1234-', 'BOE-A-123-1', 'BOE-A-12345-1', 'BOE-A-1234-X',
    'BOE-A-XXXX-1', 'BOE-A-1234-1x', 'xBOE-A-1234-1']) {
    await expect(comprobar({ ...fuera, norma })).rejects.toThrow('referencia');
  }
  expect(() => leerEntradaPublica({ ...entrada, pregunta: '\ud800' })).toThrow('entrada');
});

test('valores completos de distintas clases y extremos de dominio', async () => {
  for (const decimal of ['-1.10', '0', '0.25', '9', '100', '10.012']) {
    const valor = { tipo: 'cifra', decimal, unidad: 'kg' };
    expect((await comprobar({ ...ref, valor }, lector({ ...regla, filas: [fila(valor)] })))).toEqual({ ...ref, valor });
  }
  for (const decimal of ['-01', '01.2', '-', '1x2', '1.a', '1.2.', '0x', '+1', '1-1']) {
    await expect(comprobar({ ...ref, valor: { tipo: 'cifra', decimal, unidad: 'kg' } })).rejects.toThrow('referencia');
  }
  for (const cantidad of [-1, 0, 0.1]) {
    const valor = { tipo: 'plazo', cantidad, unidad: 'día', computo: 'natural' };
    await expect(comprobar({ ...ref, valor })).rejects.toThrow('referencia');
  }
});

test('causas seguras de unión y regla', async () => {
  await expect(validarLote([entrada, entrada], [], lector())).rejects.toThrow('duplicado');
  await expect(validarLote([entrada], [], lector())).rejects.toThrow('cantidad');
  await expect(comprobar({ ...ref, fecha_referencia: cambio })).rejects.toThrow('correspondencia');
  await expect(comprobar(segundo)).rejects.toThrow('correspondencia');
  await expect(comprobar({ ...ref, instantanea: 'd'.repeat(64) })).rejects.toThrow('instantanea');
  await expect(comprobar({ ...fuera, norma: clave.norma }, lector({ ...ausente, norma: clave.norma }))).rejects.toThrow('inventario');
  await expect(comprobar(ref, { ...lector(), reglas: [] })).rejects.toThrow('regla');
  await expect(comprobar(ref, { ...lector(), reglas: [regla, regla] })).rejects.toThrow('regla');
  await expect(comprobar({ ...ref, regla: 'otra' })).rejects.toThrow('regla');
  await expect(comprobar({ ...ref, fechaHecho: null })).rejects.toThrow('hechos');
  await expect(comprobar(ref, lector({ ...regla, original: 'A' }))).rejects.toThrow('premisa');
  await expect(comprobar(ref, lector({ ...regla, falso: 'B' }))).rejects.toThrow('premisa');
  await expect(comprobar({ ...ref, valor: no })).rejects.toThrow('conclusion');
  await expect(comprobar({ ...ref, pasajes: [p, p] })).rejects.toThrow('duplicado');
  const sinFecha = { ...ref, fechaHecho: null };
  expect(await comprobar(sinFecha, lector({ ...regla, fechaHecho: null }))).toEqual(sinFecha);
});

test('límites temporales y causas verificables', async () => {
  await expect(comprobar(ref, lector(regla, []))).rejects.toThrow('vigencia');
  await expect(comprobar(ref, lector(regla, [{ ...vieja, actos: [] }, actual]))).rejects.toThrow('solapamiento');
  await expect(comprobar(ref, lector(regla, [actual, actual]))).rejects.toThrow('clave');
  await expect(comprobar(ref, lector(regla, [{ ...actual, publicacion: consulta }]))).rejects.toThrow('publicacion');
  await expect(comprobar(ref, lector(regla, [{ ...actual, disposicion: 'D3' }]))).rejects.toThrow('modificacion');
  await expect(comprobar(ref, lector(regla, [{ ...actual, actos: [fin] }]))).rejects.toThrow('intervalo');
  await expect(comprobar(ref, lector(regla, [{ ...actual, actos: [{ ...inicio, fecha: '2000-01-01' }] }]))).rejects.toThrow('acto');
  const actos = [{ ...fin, tipo: 'derogacion', fecha: consulta }];
  const raw = { ...ref, pasajes: [{ ...p, publicacion: cambio, actos, hasta: consulta }] };
  expect(await comprobar(raw, lector(regla, [{ ...actual, publicacion: cambio, actos }]))).toEqual(raw);
  for (const delta of [{ fecha: consulta }, { efecto: 'deroga' }, { disposicion: 'D3' }]) {
    const valor = { tipo: 'vigencia', estado: 'vigente', fecha: cambio, disposicion: 'D2', efecto: 'inicio', ...delta };
    await expect(comprobar({ ...ref, valor }, lector({ ...regla, filas: [fila(valor)] }))).rejects.toThrow();
  }
});

test('sustitución enlazada a la disposición y fecha correctas', async () => {
  for (const delta of [{ disposicion: 'D9' }, { fecha: antes }]) {
    const anterior = { ...vieja, actos: [{ ...fin, ...delta }] };
    await expect(comprobar(ref, lector(regla, [anterior, actual]))).rejects.toThrow('sustitucion');
  }
});

test('cabeceras y filas reconocibles incluso sin barras', async () => {
  for (const literal of ['CUADRO 2', 'Importe Euros', 'Concepto Cuantía', 'Tramo Tipo',
    'Grupo Valor', 'Fecha Euros', '  Tabla', '1.000,00 € 20 %', 'Datos | Datos', 'Año\tImporte']) {
    const v = version(true, literal);
    const soporte = pasaje(v, literal);
    await expect(comprobar({ ...ref, pasajes: [soporte] },
      lector({ ...regla, filas: [fila(si, soporte)] }, [v]))).rejects.toThrow('parrafo');
  }
});

test('los controles de contenido preceden al contraste con la regla', async () => {
  for (const [causa, delta] of [
    ['redaccion', { rubrica: 'Otra' }], ['huella', { huella: 'b'.repeat(64) }],
    ['parrafo', { ordinal: 2, parrafo: [8, 8] }], ['parrafo', { parrafo: [0, 7] }],
    ['pasaje', { literal: 'Ámbito', cita: [0, 7] }], ['pasaje', { literal: 'Otro.', cita: [14, 19] }],
    ['soportes', { funcion: 'plazo' }],
  ] as const) await expect(comprobar({ ...ref, pasajes: [{ ...p, ...delta }] })).rejects.toThrow(causa);
  const v = version(true, 'Otro.');
  await expect(comprobar({ ...ref, pasajes: [pasaje(v, 'Otro.')] }, lector(regla, [v]))).rejects.toThrow('literal');
});


test('otros turnos y descartes independientes de la regla', async () => {
  const historial = [{ role: 'assistant', content: 'sí' }];
  expect(leerEntradaPublica({ ...entrada, historial }).historial).toEqual(historial);
  const completo = { ...entrada, historial };
  await expect(validarReferencia(leerEntradaPublica(completo), ref, lector())).rejects.toThrow('regla');
  for (const campo of ['fechaHecho', 'clase']) {
    const conocidos = { ...hechos, [campo]: 'A' };
    const r = { ...regla, decision: 'rectificar', hechos: conocidos, campo, original: 'A', falso: 'B', filas: [fila(si, p, 'A')] };
    const raw = { ...ref, hechos: conocidos, decision: 'rectificar', campo, original: 'A', falso: 'B' };
    await expect(comprobar(raw, lector(r))).rejects.toThrow(campo === 'clase' ? 'campo' : 'fecha');
  }
  for (const literal of ['La tabla 1.', 'Hay un año importe.', '2 personas.']) {
    const v = version(true, literal);
    const soporte = pasaje(v, literal);
    const raw = { ...ref, pasajes: [soporte] };
    expect(await comprobar(raw, lector({ ...regla, filas: [fila(si, soporte)] }, [v]))).toEqual(raw);
  }
  const actos = [{ ...fin, tipo: 'excepcion', fecha: consulta },
    { ...fin, tipo: 'transitoria', fecha: '2024-12-01' }];
  const raw = { ...ref, pasajes: [{ ...p, actos, hasta: '2024-12-01' }] };
  expect(await comprobar(raw, lector(regla, [{ ...actual, actos }]))).toEqual(raw);
});

test('en una aclaración no basta cambiar la escritura del mismo decimal', async () => {
  const a = { tipo: 'cifra', decimal: '1', unidad: 'EUR' };
  const b = { ...a, decimal: '1.00' };
  const r = { ...regla, decision: 'aclarar', campo: 'clase', filas: [fila(a, p, 'A'), fila(b, p, 'B')] };
  const raw = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'clase',
    fechaHecho: cambio, formulaciones: ['¿Clase?'], alternativas: [
      { dato: 'A', valor: a, pasajes: [p] }, { dato: 'B', valor: b, pasajes: [p] }] };
  await expect(comprobar(raw, lector(r))).rejects.toThrow('conclusion');
});

test('fecha de hecho ausente, alternativas compatibles y consumo del campo', async () => {
  const r = { ...regla, decision: 'aclarar', fechaHecho: null, campo: 'fechaHecho', filas: [fila(no, q), fila()] };
  const a = { dato: antes, valor: no, pasajes: [q] };
  const b = { dato: cambio, valor: si, pasajes: [p] };
  const raw = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'fechaHecho',
    fechaHecho: null, formulaciones: ['¿Fecha?', '¿Qué día?'], alternativas: [a, b] };
  expect(await comprobar(raw, lector(r))).toEqual(raw);
  await expect(comprobar({ ...raw, formulaciones: [] }, lector(r))).rejects.toThrow('referencia');
  await expect(comprobar({ ...raw, fechaHecho: antes }, lector({ ...r, fechaHecho: antes }))).rejects.toThrow('fecha');
  await expect(comprobar({ ...raw, alternativas: [b, b] }, lector(r))).rejects.toThrow('alternativas');
  const alterado = { ...a, pasajes: [{ ...q, bloque: 'a2' }] };
  await expect(comprobar({ ...raw, alternativas: [alterado, b] }, lector(r))).rejects.toThrow('clave');
  const doble = { ...r, filas: [fila(no, q), fila(no)] };
  await expect(comprobar({ ...raw, alternativas: [a, { ...b, valor: no }] }, lector(doble))).rejects.toThrow('conclusion');
  const invalida = { ...r, filas: [fila(no, q), fila(si, p, cambio)] };
  await expect(comprobar(raw, lector(invalida))).rejects.toThrow('regla');
});

test('la regla de rectificación no admite premisas coincidentes', async () => {
  const raw = { ...ref, decision: 'rectificar', campo: 'clase', original: 'A', falso: 'A' };
  const r = { ...regla, decision: 'rectificar', campo: 'clase', original: 'A', falso: 'A', filas: [fila(si, p, 'A')] };
  await expect(comprobar(raw, lector(r))).rejects.toThrow('premisa');
  await expect(comprobar({ ...raw, falso: 'C' }, lector({ ...r, falso: 'B' }))).rejects.toThrow('premisa');
  await expect(comprobar({ ...raw, original: 'B' }, lector(r))).rejects.toThrow('premisa');
});

test('una consulta posterior al fin exige otra redacción y no pierde la precisión decimal', async () => {
  const actos = [{ ...fin, tipo: 'derogacion', fecha: consulta }];
  await expect(comprobar({ ...ref, fechaHecho: consulta },
    lector({ ...regla, fechaHecho: consulta }, [{ ...actual, actos }]))).rejects.toThrow('vigencia');
  const a = { tipo: 'cifra', decimal: '1.00001', unidad: 'EUR' };
  const b = { ...a, decimal: '1.001' };
  const r = { ...regla, decision: 'aclarar', campo: 'clase', filas: [fila(a, p, 'A'), fila(b, p, 'B')] };
  const raw = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'clase',
    fechaHecho: cambio, formulaciones: ['¿Clase?'], alternativas: [
      { dato: 'A', valor: a, pasajes: [p] }, { dato: 'B', valor: b, pasajes: [p] }] };
  expect(await comprobar(raw, lector(r))).toEqual(raw);
});

test('posiciones revisadas y ámbito de la fuente para una pregunta con turnos', async () => {
  const turnos = { ...entrada, historial: [{ role: 'user', content: 'El 1 de enero de 2024.' }] };
  const leida = leerEntradaPublica(turnos);
  const anclas = { sujeto: 1, condicion: 1, fecha: 1, objeto: 1 };
  const r = { ...regla, entrada: turnos, filas: [{ ...fila(), anclas }] };
  await expect(validarReferencia(leida, ref, lector(r))).resolves.toEqual(ref);
  for (const posicion of [undefined, { ...anclas, fecha: 2 }, { ...anclas, objeto: 0 }]) {
    const copia = lector({ ...r, filas: [{ ...fila(), anclas: posicion }] });
    await expect(validarReferencia(leida, ref, copia)).rejects.toThrow();
  }
  const ajena = { ...lector(r), inventario: ['BOE-A-2000-999'] };
  await expect(validarReferencia(leida, ref, ajena)).rejects.toThrow('inventario');
  expect(ajena.leer).not.toHaveBeenCalled();
});

test('la fecha corregida se calcula desde el original sin introducir un segundo hecho', async () => {
  const raw = { ...ref, decision: 'rectificar', fechaHecho: null, campo: 'fechaHecho', original: cambio, falso: antes };
  const r = { ...regla, decision: 'rectificar', campo: 'fechaHecho', fechaHecho: null, original: cambio, falso: antes };
  expect(await comprobar(raw, lector(r))).toEqual(raw);
  await expect(comprobar({ ...raw, fechaHecho: antes }, lector({ ...r, fechaHecho: antes }))).rejects.toThrow('fecha');
});

const fija = { ...vieja, bloque: 'a2', actos: [] };
const fijo = pasaje(fija, 'No.');

function temporal(fijoPrimero: boolean) {
  function escenario(dato: string, valor: typeof si, variable: typeof p) {
    return { dato, valor, pasajes: fijoPrimero ? [fijo, variable] : [variable, fijo] };
  }
  const alternativas = [escenario(antes, no, q), escenario(cambio, si, p)].map(a => ({
    ...a, anclas: { sujeto: a.pasajes.indexOf(fijo) + 1, condicion: a.pasajes.indexOf(fijo) === 0 ? 2 : 1,
      fecha: a.pasajes.indexOf(fijo) === 0 ? 2 : 1, objeto: a.pasajes.indexOf(fijo) + 1 },
  }));
  const raw = { ...base, hechos, regla: 'r1', decision: 'aclarar', campo: 'fechaHecho',
    fechaHecho: null, formulaciones: ['¿Fecha?'], alternativas };
  const filas = alternativas.map(({ valor, pasajes }) => ({
    ...fila(valor), soportes: pasajes.flatMap(s => fila(valor, s).soportes),
    anclas: { sujeto: fijoPrimero ? 1 : 2, condicion: fijoPrimero ? 2 : 1,
      fecha: fijoPrimero ? 2 : 1, objeto: fijoPrimero ? 1 : 2 },
  }));
  const r = { ...regla, decision: 'aclarar', fechaHecho: null, campo: 'fechaHecho', filas };
  const copia = lector(r);
  copia.leer.mockImplementation(async (...args: unknown[]) =>
    ({ ...sello, versiones: args[1] === fija.bloque ? [fija] : [actual, vieja] }));
  return { raw, r, copia };
}

test.each([true, false])('permutación coherente de filas, anclas y pasajes, fijo primero %s', async primero => {
  const { raw, copia } = temporal(primero);
  expect(await comprobar(raw, copia)).toEqual(raw);
  expect(copia.leer).toHaveBeenCalledTimes(2);
  await expect(comprobar(temporal(!primero).raw, copia)).rejects.toThrow();
});

test.each([canario, fuera])('impide sustituir respuesta por $decision', async control => {
  await expect(comprobar(control)).rejects.toThrow();
});

test.each(['Año Importe', '  Año Importe'])('excluye la cabecera "%s"', async literal => {
  const v = version(true, literal);
  const soporte = pasaje(v, literal);
  await expect(comprobar({ ...ref, pasajes: [soporte] },
    lector({ ...regla, filas: [fila(si, soporte)] }, [v]))).rejects.toThrow('parrafo');
});

test('la prosa con sangría mantiene bytes originales incluso antes de la cita', async () => {
  const linea = '  Áé Sí.';
  const v = version(true, linea);
  const soporte = { ...pasaje(v, linea), literal: 'Sí.', cita: [16, 20] };
  const raw = { ...ref, pasajes: [soporte] };
  expect(await comprobar(raw, lector(regla, [v]))).toEqual(raw);
});

test.each(['Año Importe', 'Grupo Cuantía', 'Año Cuantía'])('clasifica en NFC y NFD la cabecera %s', async cabecera => {
  for (const forma of ['NFC', 'NFD'] as const) {
    for (const margen of ['', '  ']) {
      for (const [sufijo, esCabecera] of [
        ['', true], [':', true], ['é', false], ['\u0338', false], ['٢', false], ['_', false], ['𐐀', false],
        ['\tprosa', true], ['| prosa', true],
      ] as const) {
        const linea = (margen + cabecera + sufijo).normalize(forma);
        const v = version(true, linea);
        const soporte = pasaje(v, linea);
        const raw = { ...ref, pasajes: [soporte] };
        const resultado = comprobar(raw, lector({ ...regla, filas: [fila(si, soporte)] }, [v]));
        if (esCabecera) await expect(resultado, `${forma} ${JSON.stringify(linea)}`).rejects.toThrow(/^parrafo$/);
        else await expect(resultado, `${forma} ${JSON.stringify(linea)}`).resolves.toEqual(raw);
      }
    }
  }
});

test('la prosa NFD exige literal, intervalos y huella de sus bytes originales', async () => {
  const crearSoporte = (forma: 'NFC' | 'NFD') => {
    const margen = '  Año '.normalize(forma);
    const literal = 'Cuantíaé válida.'.normalize(forma);
    const linea = margen + literal;
    const v = version(true, linea);
    const soporte = pasaje(v, linea);
    const cita = [soporte.parrafo[0]! + Buffer.byteLength(margen), soporte.parrafo[1]!];
    return { v, soporte: { ...soporte, literal, cita } };
  };
  const { v, soporte } = crearSoporte('NFD');
  const nfc = crearSoporte('NFC').soporte;
  const raw = { ...ref, pasajes: [soporte] };
  const copia = lector({ ...regla, filas: [fila(si, soporte)] }, [v]);
  expect(await comprobar(raw, copia)).toEqual(raw);
  for (const [campo, causa] of [
    ['literal', 'pasaje'], ['cita', 'pasaje'], ['parrafo', 'parrafo'], ['huella', 'huella'],
  ] as const) {
    expect(nfc[campo]).not.toEqual(soporte[campo]);
    await esperarErrorSeguro(comprobar({ ...ref, pasajes: [{ ...soporte, [campo]: nfc[campo] }] }, copia), causa);
  }
});

test.each(['', '  '])('clasifica las etiquetas completas y conserva el ancla con margen "%s"', async margen => {
  for (const [sufijo, cabecera] of [
    ['', true], [':', true], ['.', true], ['—', true], ['ada por el tribunal.', false],
    ['é', false], ['\u0301', false], ['2', false], ['٢', false], ['_', false],
    ['𐐀', false], ['\tprosa', true],
  ] as const) {
    const linea = margen + 'Fecha valor' + sufijo;
    const v = version(true, linea);
    const soporte = { ...pasaje(v, linea), literal: 'valor',
      cita: [Buffer.byteLength('Ámbito\n\n' + margen + 'Fecha '),
        Buffer.byteLength('Ámbito\n\n' + margen + 'Fecha valor')] };
    const raw = { ...ref, pasajes: [soporte] };
    const resultado = comprobar(raw, lector({ ...regla, filas: [fila(si, soporte)] }, [v]));
    if (cabecera) await expect(resultado, linea).rejects.toThrow(/^parrafo$/);
    else await expect(resultado, linea).resolves.toEqual(raw);
  }
});

test.each([true, false])('una sola redacción para ambas fechas impide respuestas opuestas, sí primero %s', async primero => {
  const { raw, r, copia } = temporal(true);
  const otroLiteral = { ...q, ordinal: 4, literal: 'Otro.', parrafo: [13, 18], cita: [13, 18] };
  const ordenes = [[fijo, q, otroLiteral], [q, fijo, otroLiteral], [otroLiteral, q, fijo]];
  for (const [indice, pasajes] of ordenes.entries()) {
    const alternativas = [pasajes, ordenes[(indice + 1) % ordenes.length]!].map((orden, i) => ({
      dato: i === 0 ? '2023-12-30' : '2023-12-31',
      valor: (i === 0) === primero ? si : no,
      pasajes: orden,
      anclas: { sujeto: orden.indexOf(fijo) + 1, condicion: orden.indexOf(q) + 1,
        fecha: orden.indexOf(otroLiteral) + 1, objeto: orden.indexOf(q) + 1 },
    }));
    const filas = alternativas.map(({ valor, pasajes, anclas }) => ({
      ...fila(valor), anclas, soportes: pasajes.flatMap(s => fila(valor, s).soportes),
    }));
    for (const tabla of [filas, [...filas].reverse()]) {
      await expect(comprobar({ ...raw, alternativas }, { ...copia, reglas: [{ ...r, filas: tabla }] })).rejects.toThrow(/^regla$/);
    }
  }
});

test('coteja las conclusiones de toda la tabla con identidad completa y multiplicidad', async () => {
  const { raw, r, copia } = temporal(true);
  const [elegida, ...resto] = r.filas;
  const [a, b] = elegida!.soportes;
  const apoyos = [a!, b!];
  const alternativa = { ...elegida!, valor: si, soportes: [b!, a!] };
  const conTabla = (filas: unknown[]) => ({ ...copia, reglas: [{ ...r, filas }] });
  const ambigua = { ...alternativa, anclas: { ...alternativa.anclas, sujeto: 2 },
    soportes: [{ ...b!, literal: 'Otro.', funcion: 'plazo' }, a!] };
  await expect(comprobar(raw, conTabla([elegida, ...resto, ambigua]))).rejects.toThrow(/^regla$/);

  for (const delta of [{ norma: fuera.norma }, { bloque: 'a3' }, { redaccion: 'v3' }, { disposicion: 'D3' }]) {
    const distinta = { ...alternativa, soportes: [{ ...b!, ...delta }, a!] };
    await expect(comprobar(raw, conTabla([elegida, ...resto, distinta]))).resolves.toEqual(raw);
  }
  const repetida = { ...alternativa, soportes: [...apoyos, b!] };
  const doble = { ...alternativa, soportes: [...apoyos, a!] };
  await expect(comprobar(raw, conTabla([elegida, ...resto, repetida, { ...doble, valor: no }]))).resolves.toEqual(raw);

  const otros = apoyos.map(s => ({ ...s, redaccion: 'v3' }));
  const oculta = { ...alternativa, soportes: otros };
  const opuesta = { ...oculta, valor: no, soportes: [...otros].reverse() };
  await expect(comprobar(raw, conTabla([elegida, ...resto, oculta, opuesta]))).rejects.toThrow(/^regla$/);
});

test('el dato efectivo distingue filas por texto exacto y los decimales equivalentes permiten permutaciones', async () => {
  const { raw, r, copia } = temporal(true);
  const [seleccionada] = r.filas;
  const elegida = { ...seleccionada!, dato: 'A', valor: { tipo: 'cifra', decimal: '1.20', unidad: 'EUR' } };
  const invertidos = [...elegida.soportes].reverse();
  const equivalente = { ...elegida, valor: { ...elegida.valor, decimal: '1.200' }, soportes: invertidos };
  const diferente = { ...equivalente, dato: 'a', valor: { ...elegida.valor, decimal: '1.21' },
    soportes: elegida.soportes };
  const reglaClase = { ...r, campo: 'clase', fechaHecho: antes, filas: [equivalente, diferente, elegida] };
  const alternativas = [elegida, diferente].map(({ dato, valor }) => ({ ...raw.alternativas[0]!, dato, valor }));
  const consulta = { ...raw, campo: 'clase', fechaHecho: antes, alternativas };
  const lectorClase = { ...copia, reglas: [reglaClase] };
  const original = structuredClone(reglaClase);
  await expect(comprobar(consulta, lectorClase)).resolves.toEqual(consulta);
  expect(reglaClase).toEqual(original);

  const invertida = { ...alternativas[0]!, pasajes: [...alternativas[0]!.pasajes].reverse(),
    valor: equivalente.valor, anclas: { ...elegida.anclas, fecha: 1 } };
  await expect(comprobar({ ...consulta, alternativas: [invertida, alternativas[1]] }, lectorClase)).rejects.toThrow(/^anclas$/);
});

test('la identidad completa desambigua, el literal y la conclusión no', async () => {
  const { raw, copia, r } = temporal(true);
  const f = r.filas[0]!;
  for (const delta of [{ norma: fuera.norma }, { bloque: 'a3' }, { disposicion: 'D3' }]) {
    const otra = { ...f, soportes: [f.soportes[0], { ...f.soportes[1], ...delta }] };
    expect(await comprobar(raw, lectorCon([otra, ...r.filas]))).toEqual(raw);
  }
  function lectorCon(filas: unknown[]) {
    return { ...copia, reglas: [{ ...r, filas }] };
  }
  const ambigua = { ...f, valor: si, soportes: [f.soportes[0], { ...f.soportes[1], literal: 'Otro.' }] };
  await expect(comprobar(raw, lectorCon([...r.filas, ambigua]))).rejects.toThrow('regla');
  for (const anclas of [undefined, { ...f.anclas, fecha: 1 }]) {
    const alternativas = [{ ...raw.alternativas[0], anclas }, raw.alternativas[1]];
    await expect(comprobar({ ...raw, alternativas }, copia)).rejects.toThrow('anclas');
  }
  const opuesta = temporal(false);
  await expect(comprobar(opuesta.raw, lectorCon(opuesta.r.filas.map(x =>
    ({ ...x, anclas: f.anclas }))))).rejects.toThrow('anclas');
  const alternativas = [{ ...raw.alternativas[0], pasajes: [fijo, p] }, raw.alternativas[1]];
  await expect(comprobar({ ...raw, alternativas }, copia)).rejects.toThrow('redaccion');
  const mixtas = [raw.alternativas[0], opuesta.raw.alternativas[1]];
  const mixta = { ...raw, alternativas: mixtas };
  expect(await comprobar(mixta, lectorCon([f, opuesta.r.filas[1]]))).toEqual(mixta);
});

test('la continuidad se comprueba antes de leer aunque ambas filas estén atestadas', async () => {
  for (const delta of [{ bloque: 'a3' }, { norma: fuera.norma }]) {
    const { raw, r, copia } = temporal(true);
    const [a, b] = raw.alternativas;
    const cambioClave = { ...b, pasajes: [fijo, { ...p, ...delta }] };
    Object.assign(r.filas[1]!.soportes[1]!, delta);
    copia.inventario.push(fuera.norma);
    await expect(comprobar({ ...raw, alternativas: [a, cambioClave] }, copia)).rejects.toThrow('clave');
    expect(copia.leer).not.toHaveBeenCalled();
  }
});

test('cinco decisiones atestadas, sin sustituciones y en orden público', async () => {
  const premisa = { ...ref, decision: 'rectificar', campo: 'clase', original: 'A', falso: 'B' };
  const corregir = { ...regla, decision: 'rectificar', campo: 'clase', original: 'A', falso: 'B',
    filas: [fila(si, p, 'A')] };
  const { raw, copia, r } = temporal(true);
  const clases = [canario, ref, fuera, raw, premisa];
  const reglas = [imposible, regla, ausente, r, corregir];
  const entradas = ['d', 'a', 'f', 'c', 'b'].map(c => ({ ...entrada, id: c.repeat(32) }));
  const privadas = clases.map((x, i) => ({ ...x, id: entradas[i]!.id, ...('regla' in x ? { regla: String(i) } : {}) }));
  copia.reglas = reglas.map((x, i) => ({ ...x, codigo: String(i), entrada: entradas[i] }));
  expect(await validarLote(entradas, privadas.toReversed(), copia)).toEqual(privadas);
  for (const [i, clase] of clases.entries()) {
    copia.reglas = [reglas[i]];
    expect(await comprobar(clase, copia)).toEqual(clase);
    for (const otra of clases) {
      if (clase !== otra) await expect(comprobar(otra, copia)).rejects.toThrow('decision');
    }
  }
});

test('atestación única antes de leer incluso si la ausencia o duplicidad afecta al último par', async () => {
  const c = { ...imposible, entrada: segunda };
  const copia = lector();
  for (const extra of [[], [c, { ...c, codigo: 'otro' }], [c, { ...ausente, entrada: segunda }],
    [{ ...c, revisada: false }], [{ ...c, imposible: false }], [{ ...c, imposible: undefined }]]) {
    await expect(validarLote([entrada, segunda], [segundo, ref],
      { ...copia, reglas: [regla, ...extra] })).rejects.toThrow('regla');
  }
  expect(copia.leer).not.toHaveBeenCalled();
  await expect(comprobar(ref, { ...copia, reglas: [regla, { ...regla, codigo: 'otra' }] })).rejects.toThrow('regla');
  await expect(comprobar(fuera, { ...copia, reglas: [] })).rejects.toThrow('regla');
  await expect(comprobar({ ...fuera, norma: 'BOE-A-2000-998' }, lector(ausente))).rejects.toThrow('inventario');
});

test('la atestación del control vincula cada turno, su orden, pregunta y fecha', async () => {
  const historial = [{ role: 'user', content: 'ayer' }, { role: 'assistant', content: '¿día?' }];
  const completa = { ...entrada, historial };
  const copia = lector({ ...imposible, entrada: completa });
  expect(await validarReferencia(leerEntradaPublica(completa), canario, copia)).toEqual(canario);
  for (const delta of [{ pregunta: '¿Otra?' }, { fecha_referencia: cambio }, { historial: historial.toReversed() },
    { historial: [{ ...historial[0], content: 'hoy' }, historial[1]] }, { id: otro }]) {
    const e = leerEntradaPublica({ ...completa, ...delta });
    await expect(validarReferencia(e, { ...canario, id: e.id, fecha_referencia: e.fecha_referencia }, copia))
      .rejects.toThrow('regla');
  }
});
