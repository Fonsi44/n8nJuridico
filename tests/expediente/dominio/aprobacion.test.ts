import fc from 'fast-check';
import { expect, test } from 'vitest';
import { Aprobaciones } from '../../../src/expediente/dominio/aprobacion';
import { compuesta, sha256, type Huellas } from '../../../src/expediente/dominio/huellas';

const h = { pasaje: sha256('uno'), diccionario: sha256('dic'), politica: sha256('pol'),
  detectores: sha256('v1'), ocr: sha256('ocr') };
const otro = { ...h, pasaje: sha256('dos') };
function preparar() {
  const a = new Aprobaciones(['a', 'b'], new Map([['1', h], ['2', otro]]));
  a.aprobar('1', 'uno', compuesta(h));
  a.aprobar('2', 'dos', compuesta(otro));
  return a;
}

test.each(Object.keys(h) as (keyof Huellas)[])('cambiar un byte de %s revoca solo el pasaje afectado', clave => {
  fc.assert(fc.property(fc.integer({ min: 0, max: 31 }), fc.integer({ min: 1, max: 255 }), (i, xor) => {
    const a = preparar();
    const anterior = a.emitir('1');
    const intacto = a.emitir('2');
    const bytes = Buffer.from(h[clave], 'hex');
    bytes[i] = bytes[i]! ^ xor;
    const cambio = { ...h, [clave]: bytes.toString('hex') };
    expect(a.actualizar(['b', 'a'], new Map([['1', cambio], ['2', otro]]))).toEqual(['1']);
    expect(a.vigente(anterior)).toBe(false);
    expect(() => a.emitir('1')).toThrow('Sin aprobación vigente');
    expect(a.vigente(intacto)).toBe(true);
    expect(a.emitir('2')).toBe(intacto);
  }));
});

test('añadir documentos obliga a revisar todos, incluso si se restaura el estado anterior', () => {
  fc.assert(fc.property(fc.uuid(), nuevo => {
    const a = preparar();
    const viejo = a.emitir('1');
    const pasajes = new Map([['1', h], ['2', otro]]);
    expect(a.actualizar(['a', 'b', nuevo], pasajes)).toEqual(['1', '2']);
    expect(() => a.emitir('2')).toThrow('Sin aprobación vigente');
    a.actualizar(['a', 'b'], pasajes);
    a.aprobar('1', 'uno', compuesta(h));
    expect(a.vigente(viejo)).toBe(false);
    expect(a.vigente(a.emitir('1'))).toBe(true);
  }));
});

test('reemplazar o quitar un documento, o retirar un pasaje', () => {
  for (const docs of [['a'], ['c', 'b']]) {
    expect(preparar().actualizar(docs, new Map([['1', h], ['2', otro]]))).toEqual(['1', '2']);
  }
  expect(preparar().actualizar(['a', 'b'], new Map([['2', otro]]))).toEqual(['1']);
});

test('solo aprueba texto y huellas revisadas vigentes, con copias inmutables', () => {
  const dato = { ...h };
  const pasajes = new Map([['1', dato]]);
  const docs = ['a'];
  const a = new Aprobaciones(docs, pasajes);
  dato.ocr = sha256('otro');
  pasajes.clear();
  docs.push('b');
  expect(() => a.aprobar('2', 'uno', compuesta(h))).toThrow('Revisión inválida');
  expect(() => a.aprobar('1', 'dos', compuesta(h))).toThrow('Revisión inválida');
  expect(() => a.aprobar('1', 'uno', compuesta(dato))).toThrow('Revisión inválida');
  expect(() => a.emitir('1')).toThrow('Sin aprobación vigente');
  a.aprobar('1', 'uno', compuesta(h));
  const c = a.emitir('1');
  expect(c.huellas).toEqual(h);
  expect(Object.isFrozen(c)).toBe(true);
  expect(Object.isFrozen(c.huellas)).toBe(true);
  expect(preparar().vigente(c)).toBe(false);
  expect(a.actualizar(docs, new Map([['1', h]]))).toEqual(['1']);
});

test('una actualización inválida no deja autorizaciones antiguas disponibles', () => {
  const a = preparar();
  const c = a.emitir('1');
  expect(() => a.actualizar(['a', 'b'], new Map([['1', { ...h, ocr: '?' }]]))).toThrow('Huella inválida');
  expect(a.vigente(c)).toBe(false);
  expect(() => a.aprobar('1', 'uno', compuesta(h))).toThrow('Revisión inválida');
});

test('un búfer mutable no puede sustituir el texto revisado mediante un cast', () => {
  const a = preparar();
  expect(() => a.aprobar('1', Buffer.from('uno') as unknown as string, compuesta(h)))
    .toThrow('Revisión inválida');
});
