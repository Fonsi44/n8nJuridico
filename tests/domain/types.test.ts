import { expect, test } from 'vitest';
import { boeDateToIso, parseIsoDate } from '../../src/domain/types';

test('boeDateToIso convierte AAAAMMDD', () => expect(boeDateToIso('19950101')).toBe('1995-01-01'));
test('parseIsoDate rechaza 2024-02-30', () => expect(() => parseIsoDate('2024-02-30')).toThrow());
test('parseIsoDate acepta 2024-02-29', () => expect(parseIsoDate('2024-02-29')).toBe('2024-02-29'));
test('boeDateToIso rechaza 19951301', () => expect(() => boeDateToIso('19951301')).toThrow());
test('parseIsoDate exige el formato YYYY-MM-DD', () => expect(() => parseIsoDate('2024-2-1')).toThrow());
test('parseIsoDate rechaza 1900-02-29', () => expect(() => parseIsoDate('1900-02-29')).toThrow());

test('boeDateToIso rechaza un formato que no sea AAAAMMDD', () => expect(() => boeDateToIso('1995-01-01')).toThrow());

// Los mensajes distinguen el formato del calendario: un fallo de formato no puede acabar como fecha imposible.
test('el formato incorrecto se informa como formato', () => {
  expect(() => parseIsoDate('2024-2-1')).toThrow(/^Formato de fecha no válido: 2024-2-1$/);
  expect(() => parseIsoDate(' 2024-02-01')).toThrow(/^Formato de fecha no válido/);
  expect(() => parseIsoDate('2024-02-01x')).toThrow(/^Formato de fecha no válido/);
});
test('la fecha imposible se informa como calendario', () => {
  expect(() => parseIsoDate('2024-02-30')).toThrow(/^Fecha de calendario no válida: 2024-02-30$/);
});
test('el formato del BOE se exige entero: 8 cifras, ni más ni menos', () => {
  for (const s of ['1995-01-01', 'x19950101', '199501011', '1995010']) {
    expect(() => boeDateToIso(s)).toThrow(/^Formato de fecha del BOE no válido/);
  }
});
