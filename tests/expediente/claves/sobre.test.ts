import { createDecipheriv, randomBytes } from 'node:crypto';
import { expect, test } from 'vitest';
import { cifrar, descifrar, envolver, desenvolver } from '../../../src/expediente/claves/sobre';

const contexto = { despacho: 'a', expediente: 'b:c', tipo: 'contenido' } as const;
const objeto = { ...contexto, objeto: 'doc' };
const clave = randomBytes(32);
const datos = Buffer.from('contenido');

test('v1 se puede leer con AES-256-GCM, IV de 12 bytes, etiqueta de 16 y AAD versionado', () => {
  const sobre = cifrar(clave, objeto, datos);
  expect(sobre[0]).toBe(1);
  expect(sobre.length).toBe(29 + datos.length);
  const lector = createDecipheriv('aes-256-gcm', clave, sobre.subarray(1, 13));
  lector.setAuthTag(sobre.subarray(13, 29));
  lector.setAAD(Buffer.from(JSON.stringify([1, 'a', 'b:c', 'contenido', 'objeto', 'doc'])));
  expect(Buffer.concat([lector.update(sobre.subarray(29)), lector.final()])).toEqual(datos);
  expect(sobre.subarray(1, 13).equals(cifrar(clave, objeto, datos).subarray(1, 13))).toBe(false);
  for (const texto of [datos, Buffer.alloc(0), randomBytes(123)]) {
    expect(descifrar(clave, objeto, cifrar(clave, objeto, texto))).toEqual(texto);
  }
});

test('rechaza otra clave, AAD distinto y colisiones por concatenación', () => {
  const sobre = cifrar(clave, objeto, datos);
  expect(() => descifrar(randomBytes(32), objeto, sobre)).toThrow();
  for (const cambio of [
    { despacho: 'x' }, { expediente: 'x' }, { tipo: 'equivalencias' as const },
    { objeto: 'x' }, { despacho: 'a:b', expediente: 'c' },
  ]) {
    expect(() => descifrar(clave, { ...objeto, ...cambio }, sobre)).toThrow();
  }
});

test('rechaza truncamiento, otra versión y cambios de IV, etiqueta o carga', () => {
  const sobre = cifrar(clave, objeto, datos);
  for (const i of [0, 1, 13, 29]) {
    const copia = Buffer.from(sobre);
    copia[i] = copia.readUInt8(i) ^ 1;
    expect(() => descifrar(clave, objeto, copia)).toThrow();
  }
  expect(() => descifrar(clave, objeto, sobre.subarray(0, 28))).toThrow('Sobre inválido');
});

test('autentica id de maestra y uso de la envoltura, incluso con el mismo material', () => {
  const maestra = { id: 'm1', clave: randomBytes(32) };
  const envuelta = envolver(maestra, contexto, clave);
  expect(envuelta.idMaestra).toBe('m1');
  expect(desenvolver(maestra, contexto, envuelta).equals(clave)).toBe(true);
  const otra = { ...maestra, id: 'm2' };
  expect(() => desenvolver(otra, contexto, envuelta)).toThrow('Maestra distinta');
  expect(() => desenvolver(maestra, contexto, { ...envuelta, idMaestra: otra.id })).toThrow('Maestra distinta');
  expect(() => desenvolver(otra, contexto, { ...envuelta, idMaestra: otra.id })).toThrow();
  expect(() => desenvolver(maestra, { ...contexto, tipo: 'equivalencias' }, envuelta)).toThrow();
  expect(() => descifrar(maestra.clave, { ...contexto, objeto: 'm1' }, envuelta.sobre)).toThrow();
  expect(() => envolver(maestra, contexto, randomBytes(31))).toThrow('Longitud de clave inválida');
  expect(() => cifrar(randomBytes(16), objeto, datos)).toThrow();
});
