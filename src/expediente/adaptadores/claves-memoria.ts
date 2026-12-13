import type { AlmacenClaves, ParEnvuelto } from '../claves/almacen';
import type { RegistroBorrados } from '../claves/borrado';
import type { Envuelta, Expediente } from '../claves/sobre';

function indice(ref: Expediente): string {
  return JSON.stringify([ref.despacho, ref.expediente]);
}

function copiar(par: ParEnvuelto): ParEnvuelto {
  const copia = (e: Envuelta) => ({ idMaestra: e.idMaestra, sobre: Buffer.from(e.sobre) });
  return { contenido: copia(par.contenido), equivalencias: copia(par.equivalencias) };
}

export class AlmacenMemoria implements AlmacenClaves {
  readonly #pares = new Map<string, ParEnvuelto>();

  leer(ref: Expediente): ParEnvuelto | undefined {
    const par = this.#pares.get(indice(ref));
    return par && copiar(par);
  }

  insertar(ref: Expediente, par: ParEnvuelto): void {
    const id = indice(ref);
    if (this.#pares.has(id)) throw new Error('Ya existen claves');
    this.#pares.set(id, copiar(par));
  }

  eliminar(ref: Expediente): void {
    this.#pares.delete(indice(ref));
  }

  instantanea(): AlmacenMemoria {
    const copia = new AlmacenMemoria();
    for (const [id, par] of this.#pares) copia.#pares.set(id, copiar(par));
    return copia;
  }
}

export class RegistroMemoria implements RegistroBorrados {
  readonly #borrados = new Map<string, Expediente>();

  registrar(ref: Expediente): void {
    this.#borrados.set(indice(ref), { despacho: ref.despacho, expediente: ref.expediente });
  }

  listar(): Expediente[] {
    return Array.from(this.#borrados.values(), id => ({ ...id }));
  }
}
