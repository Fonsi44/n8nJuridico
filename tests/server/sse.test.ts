// NUEVO-PORQUE: fija el formato SSE y el escape de saltos dentro de cadenas JSON.
import { expect, test } from 'vitest';
import { toSse } from '../../src/server/sse';

test('codifica un evento de progreso', () => {
  expect(toSse('progress', { type: 'planning' })).toBe('event: progress\ndata: {"type":"planning"}\n\n');
});

test('conserva los saltos de línea de una respuesta en su JSON', () => {
  expect(toSse('final', { text: 'Primera\nSegunda' })).toBe('event: final\ndata: {"text":"Primera\\nSegunda"}\n\n');
});

test('codifica un dato indefinido como JSON nulo', () => {
  expect(toSse('final', undefined)).toBe('event: final\ndata: null\n\n');
});
