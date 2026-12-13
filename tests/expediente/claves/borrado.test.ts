import { randomBytes } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import { ServicioClaves } from '../../../src/expediente/claves/almacen';
import { AlmacenMemoria, RegistroMemoria } from '../../../src/expediente/adaptadores/claves-memoria';
import { cifrar, descifrar } from '../../../src/expediente/claves/sobre';

const ref = { despacho: 'd', expediente: 'e' };
const objeto = { ...ref, tipo: 'contenido', objeto: 'o' } as const;
const maestra = { id: 'm', clave: randomBytes(32) };

function preparar() {
  const almacen = new AlmacenMemoria();
  const registro = new RegistroMemoria();
  const servicio = new ServicioClaves(almacen, registro, maestra);
  servicio.crear(ref);
  return { almacen, registro, servicio };
}

test('al restaurar purga antes de servir y protege otros expedientes y despachos', () => {
  const { almacen, registro, servicio } = preparar();
  const vecinos = [{ ...ref, despacho: 'otro' }, { ...ref, expediente: 'otro' }];
  for (const id of vecinos) servicio.crear(id);
  const datos = Buffer.from('documento');
  const sobre = cifrar(servicio.obtener(ref, objeto.tipo), objeto, datos);
  const abrir = (s: ServicioClaves) => descifrar(s.obtener(ref, objeto.tipo), objeto, sobre);
  expect(abrir(servicio)).toEqual(datos);
  const copia = almacen.instantanea();
  servicio.borrar(objeto);
  servicio.borrar(ref);
  expect(registro.listar()).toEqual([ref]);
  expect(almacen.leer(ref)).toBeUndefined();
  expect(() => abrir(servicio)).toThrow('Borrado');
  expect(copia.leer(ref)).toBeDefined();
  const restaurado = new ServicioClaves(copia, registro, maestra);
  expect(copia.leer(ref)).toBeUndefined();
  expect(() => abrir(restaurado)).toThrow('Borrado');
  expect(() => restaurado.obtener(ref, 'equivalencias')).toThrow('Borrado');
  expect(() => restaurado.crear(ref)).toThrow('Borrado');
  for (const id of vecinos) {
    expect(restaurado.obtener(id, 'contenido').equals(servicio.obtener(id, 'contenido'))).toBe(true);
  }
});

test('la indisponibilidad bloquea el arranque y el acceso incluso después de iniciar', () => {
  const { almacen, registro, servicio } = preparar();
  vi.spyOn(registro, 'listar').mockImplementation(() => { throw new Error('Sin registro'); });
  const lectura = vi.spyOn(almacen, 'leer');
  expect(() => new ServicioClaves(almacen, registro, maestra)).toThrow('Sin registro');
  expect(() => servicio.obtener(ref, 'contenido')).toThrow('Sin registro');
  expect(() => servicio.crear({ ...ref, expediente: 'nuevo' })).toThrow('Sin registro');
  expect(lectura).not.toHaveBeenCalled();
});

test('no elimina sin registro confirmado y detecta si el almacén conserva las claves', () => {
  const { almacen, registro, servicio } = preparar();
  vi.spyOn(registro, 'registrar').mockImplementationOnce(() => {});
  expect(() => servicio.borrar(ref)).toThrow('Borrado sin registrar');
  expect(almacen.leer(ref)).toBeDefined();
  vi.spyOn(almacen, 'eliminar').mockImplementation(() => {});
  expect(() => servicio.borrar(ref)).toThrow('Persisten claves');
  expect(() => servicio.obtener(ref, 'contenido')).toThrow('Borrado');
  expect(() => new ServicioClaves(almacen, registro, maestra)).toThrow('Persisten claves');
});

test('un servicio ya abierto observa los borrados externos y el registro aísla sus datos', () => {
  const { registro, servicio } = preparar();
  const mutable = { ...ref };
  registro.registrar(mutable);
  mutable.despacho = 'otro';
  Object.assign(registro.listar()[0]!, { expediente: 'otro' });
  expect(() => servicio.obtener(ref, 'contenido')).toThrow('Borrado');
});
