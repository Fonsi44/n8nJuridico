// NUEVO-PORQUE: comprueba la línea que recibe stderr, incluidos valores ajenos al contrato.
import { fc, test } from '@fast-check/vitest';
import { expect, vi } from 'vitest';
import { campoDeError, registrar } from '../../src/core/registro';

function comprobar(campos: object, esperado: Record<string, unknown>) {
  const salida = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  try {
    registrar('error_inesperado', campos);
    expect(salida).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ evento: 'error_inesperado', ...esperado }) + '\n');
  } finally {
    salida.mockRestore();
  }
}

const casos = { seed: 20261213 };
test.prop([fc.string(), fc.string()], casos)('descarta campos desconocidos y texto libre', (clave, texto) => {
  comprobar({ ['extra' + clave]: 'privado', evento: 'otro', sitio: texto + ' ', codigo: '/' + texto },
    { sitio: '[omitido]', codigo: '[omitido]' });
});

test.prop([fc.double({ noNaN: true, noDefaultInfinity: true }), fc.stringMatching(/^[a-zA-Z0-9_.:-]{1,64}$/)], casos)(
  'conserva números finitos e identificadores', (duracionMs, modelo) => {
    comprobar({ duracionMs, modelo }, { duracionMs, modelo });
  },
);

test('admite los nueve campos y los límites del identificador', () => {
  const campos = {
    sitio: 'Z', clase: 'a0_.:-', estadoHttp: 503, codigo: '0', intento: 1, duracionMs: 0,
    modelo: 'M'.repeat(64), version: 'v1', nombreError: 'Error',
  };
  comprobar(campos, campos);
});

test.each(['', 'x'.repeat(65), 'a b', 'a\n', 'ñ', NaN, Infinity, -Infinity, null, undefined, true, {}, ['a']])(
  'omite el valor inválido %j', valor => comprobar({ clase: valor }, { clase: '[omitido]' }),
);

test('solo extrae el nombre saneado, aunque mensaje y traza parezcan identificadores', () => {
  const error = Object.assign(new TypeError('privado'), { stack: 'secreto' });
  comprobar({ nombreError: campoDeError(error), ...error }, { nombreError: 'TypeError' });
  for (const name of ['texto libre', 123, null]) {
    expect(campoDeError(Object.assign(error, { name }))).toBe('[omitido]');
  }
  expect(campoDeError({ name: 'privado' })).toBe('[omitido]');
});

test('descarta eventos desconocidos incluso en ejecución', () => {
  const salida = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
  try {
    registrar('otro' as never, {});
    expect(salida).not.toHaveBeenCalled();
  } finally {
    salida.mockRestore();
  }
});

test('no lee campos descartados ni el mensaje o la traza de un error', () => {
  const error = new Error();
  const privado = { enumerable: true, get() { throw new Error('lectura indebida'); } };
  Object.defineProperties(error, { message: privado, stack: privado });
  comprobar(error, {});
  expect(campoDeError(error)).toBe('Error');
});
