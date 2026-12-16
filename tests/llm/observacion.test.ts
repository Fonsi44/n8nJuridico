// NUEVO-PORQUE: comprueba la identidad, el aislamiento y el cierre sin depender del proveedor.
import { expect, test, vi } from 'vitest';
import { abrirObservacion, depositarObservacion } from '../../src/llm/observacion';

const peticion = {};
const trampa = vi.fn(() => { throw new Error('privado'); });
const ajeno = { [Symbol.toPrimitive]: trampa, toString: trampa };

test.each(['max_tokens', 'end_turn', 'stop_sequence', 'tool_use', 'pause_turn', 'model_context_window_exceeded', null])(
  'solo devuelve escalares de una entrega con parada %s', parada => {
    const celda = abrirObservacion(peticion);
    const promesa = Promise.resolve('privado');
    expect(celda.ejecutar(() => {
      depositarObservacion(peticion, parada, 0);
      return promesa;
    })).toBe(promesa);
    expect(celda.cerrar()).toStrictEqual({ stop_reason: parada, output_tokens: 0 });
    expect(celda.cerrar()).toBeUndefined();
  },
);

test.each([undefined, 'refusal', 'otro', '', false, ajeno, ['end_turn']])('descarta parada ajena %#', parada => {
  const celda = abrirObservacion(peticion);
  celda.ejecutar(() => depositarObservacion(peticion, parada, 1));
  expect(celda.cerrar()).toBeUndefined();
  expect(trampa).not.toHaveBeenCalled();
});

test.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1', null, ajeno])('descarta tokens ajenos %#', tokens => {
  const celda = abrirObservacion(peticion);
  celda.ejecutar(() => depositarObservacion(peticion, null, tokens));
  expect(celda.cerrar()).toBeUndefined();
  expect(trampa).not.toHaveBeenCalled();
});

test('sin contexto, con clon o con más de una entrega no atribuye la pareja', () => {
  const celda = abrirObservacion(peticion);
  depositarObservacion(peticion, null, 2);
  expect(celda.cerrar()).toBeUndefined();
  const clon = abrirObservacion(peticion);
  clon.ejecutar(() => depositarObservacion({ ...peticion }, null, 2));
  expect(clon.cerrar()).toBeUndefined();
  for (const paradas of [['end_turn', 'end_turn'], ['otro', null], [null, 'otro', 'max_tokens']]) {
    const doble = abrirObservacion(peticion);
    doble.ejecutar(() => {
      for (const parada of paradas) depositarObservacion(peticion, parada, 2);
    });
    expect(doble.cerrar()).toBeUndefined();
  }
});

test('dos llamadas con la misma identidad terminan en orden inverso y una escritura tardía queda fuera', async () => {
  const primera = abrirObservacion(peticion);
  const segunda = abrirObservacion(peticion);
  const turno = Promise.withResolvers<void>();
  const pendiente = primera.ejecutar(async () => {
    await turno.promise;
    depositarObservacion(peticion, 'max_tokens', Number.MAX_SAFE_INTEGER);
  });
  const tardia = segunda.ejecutar(async () => {
    await Promise.resolve();
    depositarObservacion(peticion, null, 2);
    await turno.promise;
    depositarObservacion(peticion, 'tool_use', 9);
  });
  await Promise.resolve();
  const datos = segunda.cerrar();
  turno.resolve();
  await Promise.all([pendiente, tardia]);
  expect(datos).toStrictEqual({ stop_reason: null, output_tokens: 2 });
  expect(segunda.cerrar()).toBeUndefined();
  expect(primera.cerrar()).toStrictEqual({ stop_reason: 'max_tokens', output_tokens: Number.MAX_SAFE_INTEGER });
});
