import type { Huellas } from '../expediente/dominio/huellas';

declare const marca: unique symbol;
export type ContenidoAprobado = Readonly<{
  [marca]: true;
  id: string;
  texto: string;
  huellas: Huellas;
}>;

const emitidos = new WeakSet<ContenidoAprobado>();

// Uso exclusivo de aprobacion.ts, comprobado por el test de arquitectura.
export function crearContenidoAprobado(id: string, texto: string, huellas: Huellas): ContenidoAprobado {
  const contenido = Object.freeze({ id, texto, huellas }) as ContenidoAprobado;
  emitidos.add(contenido);
  return contenido;
}

export function esEmitido(contenido: ContenidoAprobado): boolean {
  return emitidos.has(contenido);
}
