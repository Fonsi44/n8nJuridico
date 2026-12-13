import { copiarHuellas, type Huellas } from '../expediente/dominio/huellas';

export type Destino = 'anthropic' | 'openai';
export type Salida = Readonly<{ destino: Destino; huellas: Huellas; bytes: number; coste: number }>;

export interface Registro {
  registrar(salida: Salida): void | Promise<void>;
}

export class RegistroEnMemoria implements Registro {
  #entradas: Salida[] = [];

  registrar(salida: Salida): void {
    const { destino, huellas, bytes, coste } = salida;
    this.#entradas.push(Object.freeze({ destino, huellas: copiarHuellas(huellas), bytes, coste }));
  }

  get entradas(): readonly Salida[] {
    return Object.freeze([...this.#entradas]);
  }
}
