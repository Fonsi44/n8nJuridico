import { randomBytes } from 'node:crypto';
import { aplicarBorrados, borrarClaves, estaBorrado, type RegistroBorrados } from './borrado';
import { desenvolver, envolver, type Envuelta, type Expediente, type Maestra, type TipoClave } from './sobre';

export type ParEnvuelto = Readonly<Record<TipoClave, Envuelta>>;

export interface AlmacenClaves {
  leer(ref: Expediente): ParEnvuelto | undefined;
  insertar(ref: Expediente, par: ParEnvuelto): void; // atómico, sin reemplazo
  eliminar(ref: Expediente): void; // idempotente
}

export class ServicioClaves {
  readonly #almacen: AlmacenClaves;
  readonly #registro: RegistroBorrados;
  readonly #maestra: Maestra;

  constructor(almacen: AlmacenClaves, registro: RegistroBorrados, maestra: Maestra) {
    aplicarBorrados(almacen, registro);
    this.#almacen = almacen;
    this.#registro = registro;
    this.#maestra = maestra;
  }

  #exigirActivo(ref: Expediente): void {
    if (estaBorrado(this.#registro, ref)) throw new Error('Borrado');
  }

  crear(ref: Expediente): void {
    this.#exigirActivo(ref);
    const nueva = (tipo: TipoClave) => {
      const clave = randomBytes(32);
      try {
        return envolver(this.#maestra, { ...ref, tipo }, clave);
      } finally {
        clave.fill(0);
      }
    };
    this.#almacen.insertar(ref, { contenido: nueva('contenido'), equivalencias: nueva('equivalencias') });
  }

  obtener(ref: Expediente, tipo: TipoClave): Buffer {
    this.#exigirActivo(ref);
    const par = this.#almacen.leer(ref);
    if (!par) throw new Error('Sin claves');
    return desenvolver(this.#maestra, { ...ref, tipo }, par[tipo]);
  }

  borrar(ref: Expediente): void {
    borrarClaves(this.#almacen, this.#registro, ref);
  }
}
