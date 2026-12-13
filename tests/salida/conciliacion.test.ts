import { createHash } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import {
  conciliar, conciliarPeriodo, type AutorizacionPeriodo, type Dictamen, type MarcaPeticion,
} from '../../src/salida/conciliacion';

function marca(n: number, bytes = Uint8Array.of(0xff, 0x80)): MarcaPeticion {
  return {
    id: `abcdef01-0000-4000-8000-${String(n).padStart(12, '0')}`,
    destino: 'openai',
    sha256: createHash('sha256').update(bytes).digest('hex'),
    bytes: bytes.byteLength,
  };
}

function autorizar(marca: MarcaPeticion, consumida = true): AutorizacionPeriodo {
  return { marca, consumida };
}

const limpio: Dictamen = {
  conforme: true, faltantes: [], sobrantes: [], duplicadas: [], distintas: [],
};
const fallo = { ...limpio, conforme: false };
const a = marca(1);
const b = marca(2);
const c = marca(3);

test('un periodo vacío es conforme también cuando se lee de las dos fuentes', async () => {
  expect(conciliar([], [])).toStrictEqual(limpio);
  await expect(conciliarPeriodo(async () => [], async () => [])).resolves.toStrictEqual(limpio);
});

test('dos intentos con los mismos bytes requieren autorizaciones independientes', () => {
  const permisos = [autorizar(a), autorizar(b)];
  expect(conciliar(permisos, [b, a])).toStrictEqual(limpio);
  expect(conciliar(permisos, [b, c, a])).toStrictEqual({ ...fallo, sobrantes: [c.id] });
  expect(conciliar([autorizar(a, false)], [b])).toStrictEqual({
    ...fallo, faltantes: [a.id], sobrantes: [b.id],
  });
});

test('una autorización faltante solo invalida el periodo si se consumió', () => {
  const sinUsar = autorizar(b, false);
  expect(conciliar([sinUsar], [])).toStrictEqual({ ...limpio, faltantes: [b.id] });
  expect(conciliar([autorizar(a), sinUsar], [])).toStrictEqual({
    ...fallo, faltantes: [a.id, b.id],
  });
});

test('una observación sin consumo sobra, incluso cuando coincide toda la marca', () => {
  expect(conciliar([autorizar(a, false)], [a])).toStrictEqual({ ...fallo, sobrantes: [a.id] });
  expect(conciliar([autorizar(a, false)], [{ ...a, bytes: 0 }])).toStrictEqual({
    ...fallo, sobrantes: [a.id], distintas: [a.id],
  });
});

test.each([
  ['destino', { ...a, destino: 'anthropic' } as const],
  ['longitud', { ...a, bytes: Number.MAX_SAFE_INTEGER }],
  ['huella de otros bytes tampoco decodificables', marca(1, Uint8Array.of(0xff, 0x81))],
] as const)('detecta el cambio de %s por separado', (_, observada) => {
  expect(conciliar([autorizar(a)], [observada])).toStrictEqual({ ...fallo, distintas: [a.id] });
});

test('admite los dos destinos y una petición vacía', () => {
  const vacia = { ...marca(4, Uint8Array.of()), destino: 'anthropic' } as const;
  expect(conciliar([autorizar(vacia)], [vacia])).toStrictEqual(limpio);
});

test('los duplicados de cualquier lado invalidan sin elegir una marca para comparar', () => {
  const otra = { ...a, bytes: 7 };
  const permiso = autorizar(otra);
  const repetida = { ...fallo, duplicadas: [a.id] };
  expect(conciliar([permiso, permiso], [a])).toStrictEqual(repetida);
  expect(conciliar([permiso], [a, a])).toStrictEqual(repetida);
  expect(conciliar([permiso, permiso], [a, a, a])).toStrictEqual(repetida);
  expect(conciliar([autorizar(a, false)], [a, a])).toStrictEqual({ ...repetida, sobrantes: [a.id] });
  expect(conciliar([autorizar(a, false), autorizar(a, false)], [a])).toStrictEqual({
    ...repetida, sobrantes: [a.id],
  });
  expect(conciliar([autorizar(a, false), permiso], [a])).toStrictEqual(repetida);
});

test('ordena y deduplica cada categoría sin modificar entradas ni ocultar ausencias', () => {
  const d = marca(4);
  const e = marca(5);
  const f = marca(6);
  const permisos = [f, e, c, b, b].map(m => Object.freeze(autorizar(Object.freeze(m))));
  const vistas = [d, d, { ...f, bytes: 9 }, a, { ...c, bytes: 0 }, a].map(m => Object.freeze(m));
  expect(conciliar(Object.freeze(permisos), Object.freeze(vistas))).toStrictEqual({
    conforme: false, faltantes: [b.id, e.id], sobrantes: [a.id, d.id],
    duplicadas: [a.id, b.id, d.id], distintas: [c.id, f.id],
  });
});

const error = new Error('No se pudo conciliar el periodo');
const privado = 'CUERPO-SINTETICO-RESERVADO';
const invalidas = [
  { id: a.id.toUpperCase() }, { id: a.id.slice(1) }, { id: a.id.replace('-8000', '-0000') },
  { destino: privado }, { sha256: a.sha256.toUpperCase() }, { sha256: a.sha256.slice(1) },
  { sha256: a.sha256 + '0' }, { sha256: 'g'.repeat(64) }, { sha256: '0'.repeat(64) + '\n' },
  { bytes: -1 }, { bytes: 1.5 }, { bytes: Number.MAX_SAFE_INTEGER + 1 },
  { bytes: '2' }, { bytes: NaN }, { bytes: Infinity }, { bytes: undefined }, { [privado]: true },
].map(cambio => ({ ...a, ...cambio } as MarcaPeticion));

test.each(invalidas)('valida también la última marca en ambos lados (%#)', mala => {
  expect(() => conciliar([autorizar(a), autorizar(mala)], [a])).toThrow(error);
  expect(() => conciliar([autorizar(a)], [a, mala])).toThrow(error);
});

test('rechaza registros incompletos, consumos no booleanos y campos extra', () => {
  for (const valor of [{}, { marca: a }, { consumida: true }, { marca: a, consumida: 1 },
    { marca: a, consumida: 'false' }, { ...autorizar(a), [privado]: true }]) {
    expect(() => conciliar([valor as AutorizacionPeriodo], [])).toThrow(error);
  }
  expect(() => conciliar([], [{ id: a.id } as MarcaPeticion])).toThrow(error);
});

test('rechaza listas inválidas y huecos sin interpretarlos como ausencia', () => {
  for (const lista of [null, undefined, {}, privado, [null], Array(1)]) {
    expect(() => conciliar(lista as AutorizacionPeriodo[], [])).toThrow(error);
    expect(() => conciliar([], lista as MarcaPeticion[])).toThrow(error);
  }
});

test('espera al proxy y copia su lista y marcas antes de pedir el estado de consumo', async () => {
  const proxy = Promise.withResolvers<MarcaPeticion[]>();
  const puerta = Promise.withResolvers<AutorizacionPeriodo[]>();
  const inicio = Promise.withResolvers<void>();
  const original = { ...a };
  const vistas = [original];
  const leer = vi.fn(() => {
    original.bytes++;
    vistas.push(b);
    inicio.resolve();
    return puerta.promise;
  });
  const dictamen = conciliarPeriodo(leer, () => proxy.promise);
  await Promise.resolve();
  expect(leer).not.toHaveBeenCalled();
  proxy.resolve(vistas);
  await inicio.promise;
  puerta.resolve([autorizar(a), autorizar(c, false)]);
  await expect(dictamen).resolves.toStrictEqual({ ...limpio, faltantes: [c.id] });
  expect(leer).toHaveBeenCalledTimes(1);
});

function falla(): never {
  throw new Error(privado);
}

test.each([
  falla, async () => falla(), async () => [{ ...a, [privado]: true }],
])('si falla el proxy no lee autorizaciones ni revela la causa (%#)', async fuente => {
  const leer = vi.fn(async () => []);
  const proxy = vi.fn(fuente);
  await expect(conciliarPeriodo(leer, proxy)).rejects.toStrictEqual(error);
  expect(leer).not.toHaveBeenCalled();
  expect(proxy).toHaveBeenCalledTimes(1);
});

test.each([
  falla, async () => falla(), async () => [{ ...autorizar(a), [privado]: true }],
])('si falla la puerta no reintenta ni revela la causa (%#)', async fuente => {
  const leer = vi.fn(fuente);
  const proxy = vi.fn(async () => [a]);
  await expect(conciliarPeriodo(leer, proxy)).rejects.toStrictEqual(error);
  expect(leer).toHaveBeenCalledTimes(1);
  expect(proxy).toHaveBeenCalledTimes(1);
});
