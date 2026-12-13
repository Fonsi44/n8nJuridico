// NUEVO-PORQUE: conservar las marcas del periodo y admitir un único consumo por petición.
import { z } from 'zod';
import type { AutorizacionPeriodo, MarcaPeticion } from './conciliacion';

export interface RegistroAutorizaciones {
  autorizar(marca: MarcaPeticion): Promise<void>;
  consumir(id: string): Promise<MarcaPeticion | null>;
  instantanea(): Promise<readonly AutorizacionPeriodo[]>;
}

const esquema = z.strictObject({
  id: z.uuid().lowercase(),
  destino: z.enum(['anthropic', 'openai']),
  sha256: z.hash('sha256').lowercase(),
  bytes: z.int().nonnegative(),
});

export class RegistroAutorizacionesEnMemoria implements RegistroAutorizaciones {
  readonly #historial = new Map<string, AutorizacionPeriodo>();
  readonly #pendientes = new Set<string>();

  constructor(private readonly vigentePorId: (id: string) => boolean) {}

  async autorizar(marca: MarcaPeticion): Promise<void> {
    const resultado = esquema.safeParse(marca);
    if (!resultado.success) throw new Error('Marca inválida');
    const copia = Object.freeze(resultado.data);
    if (this.vigentePorId(copia.id) !== true || this.#historial.has(copia.id)) {
      throw new Error('Autorización denegada');
    }
    this.#historial.set(copia.id, Object.freeze({ marca: copia, consumida: false }));
    this.#pendientes.add(copia.id);
  }

  async consumir(id: string): Promise<MarcaPeticion | null> {
    const entrada = this.#historial.get(id);
    // Retirar antes de consultar impide la reentrada y la reactivación tras una denegación.
    if (!entrada || !this.#pendientes.delete(id)) return null;
    try {
      if (this.vigentePorId(id) !== true) return null;
    } catch {
      return null;
    }
    const { marca } = entrada;
    this.#historial.set(id, Object.freeze({ marca, consumida: true }));
    return marca;
  }

  async instantanea(): Promise<readonly AutorizacionPeriodo[]> {
    return Object.freeze([...this.#historial.values()]);
  }
}
