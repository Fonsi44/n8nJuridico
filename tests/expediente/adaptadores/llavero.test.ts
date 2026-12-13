import proceso, { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { llavero } from '../../../src/expediente/adaptadores/llavero';

const ruta = '/tmp/prueba.keychain-db';
const servicio = 'n8njuridico-maestra';
const id = 'm-1';
const clave = Buffer.alloc(32, 255);
const texto = clave.toString('base64');
const filtro = ['-s', servicio, '-a', id];
const bin = '/usr/bin/security';

function simular(status: number | null = 0, stdout = '') {
  return vi.spyOn(proceso, 'spawnSync').mockReturnValue({
    status, stdout, stderr: 'privado', signal: null, pid: 1, output: [],
  });
}

afterEach(() => vi.restoreAllMocks());

it('rechaza rutas ausentes, relativas o inseguras antes de ejecutar', () => {
  const ejecutar = simular();
  for (const valor of [undefined, null, ['/a'], '', ' ', 'a', 'a/b', '/', '/a b', '/a\n', '/a"', '/a\\', '/a'.padEnd(202, 'a')]) {
    expect(() => llavero(valor as string)).toThrow('Ruta');
  }
  expect(ejecutar).not.toHaveBeenCalled();
});

it('rechaza cuentas ambiguas y longitudes incorrectas', () => {
  const ejecutar = simular();
  const almacen = llavero(ruta);
  for (const cuenta of ['', 'a b', 'a\n', 'a@', 'a/', '.a', 'x'.repeat(65), '-a', 'a"', undefined]) {
    expect(() => almacen.leer(cuenta as string)).toThrow('Cuenta');
  }
  expect(() => almacen.guardar({ id, clave: Buffer.alloc(31) })).toThrow('Longitud');
  expect(ejecutar).not.toHaveBeenCalled();
});

it('admite los límites de ruta y cuenta', () => {
  const ejecutar = simular(44);
  for (const destino of ['/a', '/A0_./-'.padEnd(200, 'a')]) {
    const almacen = llavero(destino);
    for (const cuenta of ['a', 'Z', '0', '_', '_aZ0.-'.padEnd(64, 'x')]) {
      expect(almacen.leer(cuenta)).toBeNull();
    }
  }
  expect(ejecutar).toHaveBeenCalledTimes(10);
});

it('crea por stdin sin actualizar, lee y borra con servicio, cuenta y ruta explícitos', () => {
  const ejecutar = simular(0, texto + '\n');
  const almacen = llavero(ruta);
  almacen.guardar({ id, clave });
  expect(almacen.leer(id)).toEqual({ id, clave });
  almacen.borrar(id);
  expect(ejecutar.mock.calls).toStrictEqual([
    [bin, ['-i'], { encoding: 'utf8', input: `add-generic-password -s ${servicio} -a ${id} -w ${texto} ${ruta}\n` }],
    [bin, ['find-generic-password', '-w', ...filtro, ruta], { encoding: 'utf8' }],
    [bin, ['delete-generic-password', ...filtro, ruta], { encoding: 'utf8' }],
  ]);
});

it('solo interpreta el código 44 de búsqueda como ausencia', () => {
  simular(44);
  const almacen = llavero(ruta);
  expect(almacen.leer(id)).toBeNull();
  expect(() => almacen.guardar({ id, clave })).toThrow(/^Error del Llavero$/);
  expect(() => almacen.borrar(id)).toThrow(/^Error del Llavero$/);
});

it.each([1, null])('oculta los diagnósticos al fallar con %s', (estado) => {
  simular(estado, 'privado');
  expect(() => llavero(ruta).leer(id)).toThrow(/^Error del Llavero$/);
});

it.each(['YQ==', texto + '!', texto.slice(0, -2) + '9='])('rechaza base64 no canónico o truncado %#', (dato) => {
  simular(0, dato);
  expect(() => llavero(ruta).leer(id)).toThrow('Clave inválida');
});

it('aísla el ciclo real en un llavero temporal de macOS', (t) => {
  if (process.platform !== 'darwin') return t.skip('Requiere macOS');
  if (Reflect.has(globalThis, '__stryker__')) return t.skip('Sin mutantes contra security real');
  const ejecutar = (...args: string[]) => spawnSync(bin, args, { encoding: 'utf8' });
  const personal = ejecutar('default-keychain').stdout?.trim().match(/^"(\/[^"]+)"$/)?.[1];
  if (!personal) return t.skip('security no permite consultar la ruta predeterminada');
  const comprobar = () => expect(ejecutar('find-generic-password', '-s', servicio, personal).status).toBe(44);
  comprobar();
  mkdirSync(join(process.cwd(), 'tmp_codex'), { recursive: true });
  const dir = mkdtempSync(join(process.cwd(), 'tmp_codex', 'llavero-'));
  const temporal = join(dir, 'test.keychain-db');
  const ejecutarPrivado = (accion: string, password: string) =>
    spawnSync(bin, ['-i'], { input: `${accion} -p ${password} ${temporal}\n` }).status;
  let creado = false;
  try {
    const almacen = llavero(temporal);
    const password = randomBytes(32).toString('hex');
    const rc = ejecutarPrivado('create-keychain', password);
    if (rc !== 0) return t.skip(`security create-keychain no disponible (rc ${rc})`);
    creado = true;
    expect(ejecutarPrivado('unlock-keychain', password)).toBe(0);
    const original = randomBytes(32);
    almacen.guardar({ id, clave: original });
    expect(almacen.leer(id)?.clave.equals(original)).toBe(true);
    almacen.borrar(id);
    expect(almacen.leer(id)).toBeNull();
  } finally {
    try {
      if (creado) expect(ejecutar('delete-keychain', temporal).status).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      comprobar();
    }
  }
});
