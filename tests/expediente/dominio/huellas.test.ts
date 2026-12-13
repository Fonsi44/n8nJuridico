import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { compuesta, huella } from '../../../src/expediente/dominio/huellas';

test('mismo formato SHA-256 que web/contratos/motor.ts, sin coerción', () => {
  expect(huella('0123456789abcdef'.repeat(4))).toBe('0123456789abcdef'.repeat(4));
  for (const valor of ['a'.repeat(63), 'a'.repeat(65), 'A'.repeat(64), 'g'.repeat(64),
    '0'.repeat(64) + '\n', ' '.repeat(64), ['a'.repeat(64)]]) {
    expect(() => huella(valor)).toThrow('Huella inválida');
  }
});

test('serializa la tupla en orden fijo independientemente del orden de las claves', () => {
  const partes = ['a', 'b', 'c', 'd', 'e'].map(c => c.repeat(64));
  const h = { ocr: partes[4]!, politica: partes[2]!, pasaje: partes[0]!,
    detectores: partes[3]!, diccionario: partes[1]! };
  expect(compuesta(h)).toBe(createHash('sha256').update(JSON.stringify(partes)).digest('hex'));
  for (const clave of Object.keys(h)) {
    expect(() => compuesta({ ...h, [clave]: '' })).toThrow('Huella inválida');
  }
});
