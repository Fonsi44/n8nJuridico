import { expect, test } from 'vitest';
import { boeDateToIso, parseIsoDate } from '../../src/domain/types';

test('boeDateToIso convierte AAAAMMDD', () => expect(boeDateToIso('19950101')).toBe('1995-01-01'));
test('parseIsoDate rechaza 2024-02-30', () => expect(() => parseIsoDate('2024-02-30')).toThrow());
test('parseIsoDate acepta 2024-02-29', () => expect(parseIsoDate('2024-02-29')).toBe('2024-02-29'));
test('boeDateToIso rechaza 19951301', () => expect(() => boeDateToIso('19951301')).toThrow());
test('parseIsoDate exige el formato YYYY-MM-DD', () => expect(() => parseIsoDate('2024-2-1')).toThrow());
test('parseIsoDate rechaza 1900-02-29', () => expect(() => parseIsoDate('1900-02-29')).toThrow());
