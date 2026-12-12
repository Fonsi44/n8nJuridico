import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { crearTrozos } from '../../src/indice/trozos';

const fecha = parseIsoDate('2026-12-12');
const anterior = parseIsoDate('2020-01-01');
const futura = parseIsoDate('2027-01-01');
const prefijo = 'Ley de prueba › Preámbulo\n';
const version = (text: string, fechaVigencia = anterior, fechaPublicacion = fechaVigencia) => ({
  text, fechaVigencia, fechaPublicacion, idNorma: 'BOE-A-2020-1',
});
const bloque = {
  normaId: 'BOE-A-2020-1',
  blockId: 'pr',
  tituloNorma: 'Ley de prueba',
  tituloBloque: 'Preámbulo',
  derogada: false,
  versions: [version('Texto breve')],
};

test('conserva los campos, la jerarquía y la huella exacta del texto', () => {
  const texto = prefijo + 'Texto breve';
  expect(crearTrozos(bloque, fecha)).toEqual([{
    id: 'BOE-A-2020-1#pr#1',
    normaId: 'BOE-A-2020-1',
    blockId: 'pr',
    parte: 1,
    fechaVigencia: anterior,
    derogada: false,
    texto,
    sha256: createHash('sha256').update(texto).digest('hex'),
  }]);
});

test('20.000 bytes en 40 párrafos de 500 se conservan completos en tres trozos', () => {
  const lineas = Array.from({ length: 40 }, (_, i) => String(i).padEnd(499, 'x') + '\n');
  const trozos = crearTrozos({ ...bloque, versions: [version(lineas.join(''))] }, fecha);
  expect(trozos).toHaveLength(3);
  expect(trozos.map(trozo => trozo.id)).toEqual([1, 2, 3].map(i => `BOE-A-2020-1#pr#${i}`));
  expect(trozos.map(trozo => trozo.parte)).toEqual([1, 2, 3]);
  const corte = Math.floor((8000 - Buffer.byteLength(prefijo)) / 500);
  expect(trozos.map(trozo => trozo.texto)).toEqual([0, corte, 2 * corte].map(i =>
    prefijo + lineas.slice(i, i + corte).join(''),
  ));
  expect(trozos.every(trozo => Buffer.byteLength(trozo.texto) <= 8000)).toBe(true);
});

test('parte un párrafo sobredimensionado entre caracteres UTF-8 y conserva los saltos', () => {
  const texto = 'Primero\r\n\n' + '🦉'.repeat(2400) + '\nÚltimo';
  const trozos = crearTrozos({ ...bloque, versions: [version(texto)] }, fecha);
  expect(trozos).toHaveLength(3);
  expect(trozos[0]?.texto).toBe(prefijo + 'Primero\r\n\n');
  expect(trozos[1]?.texto).toBe(prefijo + '🦉'.repeat(Math.floor((8000 - Buffer.byteLength(prefijo)) / 4)));
  expect(trozos.map(trozo => trozo.texto.slice(prefijo.length)).join('')).toBe(texto);
  for (const trozo of trozos) {
    expect(Buffer.byteLength(trozo.texto)).toBeLessThanOrEqual(8000);
    expect(trozo.texto).toBe(Buffer.from(trozo.texto).toString('utf8'));
  }
});

test('aplica el límite inclusivo al texto completo, con la jerarquía en una línea', () => {
  const texto = 'x'.repeat(8000 - Buffer.byteLength(prefijo));
  const trozos = crearTrozos({ ...bloque, tituloBloque: 'Preámbulo', versions: [version(texto)] }, fecha);
  expect(trozos.map(trozo => trozo.texto)).toEqual([prefijo + texto]);
  expect(crearTrozos({ ...bloque, tituloNorma: 'Ley\r\nde prueba', tituloBloque: 'Preámbulo\nI' }, fecha)[0]?.texto)
    .toBe('Ley de prueba › Preámbulo I\nTexto breve');
});

test('usa exactamente los bytes disponibles tanto entre líneas como dentro de una línea', () => {
  const tituloNorma = 'x'.repeat(7996 - Buffer.byteLength(' › Preámbulo\n'));
  const estrecho = { ...bloque, tituloNorma };
  const cabecera = tituloNorma + ' › Preámbulo\n';
  expect(crearTrozos({ ...estrecho, versions: [version('á\nx')] }, fecha).map(trozo => trozo.texto))
    .toEqual([cabecera + 'á\nx']);
  expect(crearTrozos({ ...estrecho, versions: [version('🦉🦉')] }, fecha).map(trozo => trozo.texto))
    .toEqual([cabecera + '🦉', cabecera + '🦉']);
});

test('conserva el título de las versiones vacías y rechaza una jerarquía imposible', () => {
  expect(crearTrozos({ ...bloque, versions: [version('')] }, fecha)[0]?.texto).toBe(prefijo);
  expect(() => crearTrozos({ ...bloque, tituloNorma: 'x'.repeat(8000), versions: [version('')] }, fecha)).toThrow('BOE-A-2020-1#pr');
  const tituloNorma = 'x'.repeat(7999 - Buffer.byteLength(' › Preámbulo\n'));
  const [trozo] = crearTrozos({ ...bloque, tituloNorma, versions: [version('x')] }, fecha);
  expect(Buffer.byteLength(trozo!.texto)).toBe(8000);
  const [vacio] = crearTrozos({ ...bloque, tituloNorma: tituloNorma + 'x', versions: [version('')] }, fecha);
  expect(Buffer.byteLength(vacio!.texto)).toBe(8000);
  expect(() => crearTrozos({ ...bloque, tituloNorma, versions: [version('á')] }, fecha)).toThrow('BOE-A-2020-1#pr');
});

test('excluye bloques sin versión aplicable y elige una sola redacción según la fecha', () => {
  const versions = [version('Futura', futura), version('Antigua'), version('Revisada', anterior, fecha)];
  expect(crearTrozos({ ...bloque, versions: [versions[0]!] }, fecha)).toEqual([]);
  expect(crearTrozos({ ...bloque, versions: [] }, fecha)).toEqual([]);
  const resultado = crearTrozos({ ...bloque, derogada: true, versions }, fecha);
  expect(resultado).toHaveLength(1);
  expect(resultado[0]).toMatchObject({ fechaVigencia: anterior, texto: prefijo + 'Revisada', derogada: true });
  const nuevo = crearTrozos({ ...bloque, versions }, futura);
  expect(nuevo).toHaveLength(1);
  expect(nuevo[0]).toMatchObject({ fechaVigencia: futura, texto: prefijo + 'Futura' });
});
