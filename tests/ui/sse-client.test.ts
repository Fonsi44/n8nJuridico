// NUEVO-PORQUE: fija la separación de tramas SSE ante cortes arbitrarios.
import { expect, test } from 'vitest';
import { parseSse } from '../../app/lib/sse-client';

const planning = 'event: progress\r\ndata: {"type":"planning"}\r\n\r\n';
const error = 'event: error\ndata: {"message":"fallo"}\n\n';

test('conserva una trama incompleta hasta recibir el segundo trozo', () => {
  const first = parseSse(planning.slice(0, -1));
  expect(first.events).toEqual([]);
  expect(parseSse(first.rest + planning.slice(-1))).toEqual({
    events: [{ event: 'progress', data: { type: 'planning' } }], rest: '',
  });
});

test('separa dos eventos en un trozo', () => {
  expect(parseSse(planning + error)).toEqual({
    events: [
      { event: 'progress', data: { type: 'planning' } },
      { event: 'error', data: { message: 'fallo' } },
    ],
    rest: '',
  });
});
