import { randomBytes } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import * as sobre from '../../../src/expediente/claves/sobre';
import { ServicioClaves } from '../../../src/expediente/claves/almacen';
import { AlmacenMemoria, RegistroMemoria } from '../../../src/expediente/adaptadores/claves-memoria';

const ref = { despacho: 'a', expediente: 'b:c' };
const maestra = { id: 'm1', clave: randomBytes(32) };

test('limpia ambas claves temporales aunque falle la segunda envoltura y no inserta medio par', () => {
  const almacen = new AlmacenMemoria();
  const servicio = new ServicioClaves(almacen, new RegistroMemoria(), maestra);
  const temporales: Buffer[] = [];
  const envolver = sobre.envolver;
  const espia = vi.spyOn(sobre, 'envolver').mockImplementation((m, ctx, clave) => {
    temporales.push(clave);
    if (ctx.tipo === 'equivalencias') throw new Error('Fallo al envolver');
    return envolver(m, ctx, clave);
  });
  try {
    expect(() => servicio.crear(ref)).toThrow('Fallo al envolver');
    expect(almacen.leer(ref)).toBeUndefined();
    expect(temporales.length).toBe(2);
    expect(temporales.every(c => c.equals(Buffer.alloc(32)))).toBe(true);
  } finally {
    espia.mockRestore();
  }
});

test('dos claves aleatorias por expediente y despacho, sin sobrescribir ni compartir buffers', () => {
  const almacen = new AlmacenMemoria();
  const servicio = new ServicioClaves(almacen, new RegistroMemoria(), maestra);
  const vistas: Buffer[] = [];
  for (const id of [ref, { ...ref, expediente: 'b' }, { ...ref, despacho: 'd' },
    { despacho: 'a:b', expediente: 'c' }]) {
    expect(() => servicio.obtener(id, 'contenido')).toThrow('Sin claves');
    servicio.crear(id);
    for (const tipo of ['contenido', 'equivalencias'] as const) {
      const clave = servicio.obtener(id, tipo);
      expect(clave.length).toBe(32);
      expect(vistas.some(v => v.equals(clave))).toBe(false);
      vistas.push(clave);
      expect(almacen.leer(id)![tipo].sobre.includes(clave)).toBe(false);
    }
  }
  expect(() => servicio.crear(ref)).toThrow('Ya existen');
  const copia = almacen.leer(ref)!;
  copia.contenido.sobre.fill(0);
  servicio.obtener(ref, 'contenido').fill(0);
  expect(servicio.obtener(ref, 'contenido').equals(vistas[0]!)).toBe(true);
});

test('no abre con otra maestra ni al mover las dos envolturas a otro expediente', () => {
  const almacen = new AlmacenMemoria();
  const registro = new RegistroMemoria();
  const servicio = new ServicioClaves(almacen, registro, maestra);
  servicio.crear(ref);
  const otro = new ServicioClaves(almacen, registro, { ...maestra, clave: randomBytes(32) });
  expect(() => otro.obtener(ref, 'contenido')).toThrow();
  const destino = { ...ref, expediente: 'otro' };
  const par = almacen.leer(ref)!;
  almacen.insertar(destino, par);
  par.contenido.sobre.fill(0);
  expect(almacen.leer(destino)!.contenido.sobre.equals(par.contenido.sobre)).toBe(false);
  expect(() => servicio.obtener(destino, 'contenido')).toThrow();
});
