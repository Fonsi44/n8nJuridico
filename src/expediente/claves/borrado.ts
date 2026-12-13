import type { AlmacenClaves } from './almacen';
import type { Expediente } from './sobre';

// Independiente de la copia del almacén. Las lecturas deben ser completas o lanzar.
export interface RegistroBorrados {
  registrar(ref: Expediente): void;
  listar(): readonly Expediente[];
}

export function estaBorrado(registro: RegistroBorrados, ref: Expediente): boolean {
  return registro.listar().some(id => id.despacho === ref.despacho && id.expediente === ref.expediente);
}

function purgar(almacen: AlmacenClaves, ref: Expediente): void {
  almacen.eliminar(ref);
  if (almacen.leer(ref)) throw new Error('Persisten claves');
}

export function aplicarBorrados(almacen: AlmacenClaves, registro: RegistroBorrados): void {
  for (const ref of registro.listar()) purgar(almacen, ref);
}

export function borrarClaves(almacen: AlmacenClaves, registro: RegistroBorrados, ref: Expediente): void {
  // Si la purga falla, la marca ya impide el acceso y permite reintentar.
  registro.registrar({ despacho: ref.despacho, expediente: ref.expediente });
  if (!estaBorrado(registro, ref)) throw new Error('Borrado sin registrar');
  purgar(almacen, ref);
}
