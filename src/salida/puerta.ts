import { esEmitido, type ContenidoAprobado } from './contenido-aprobado';
import type { Destino, Registro } from './registro';

// El puerto devuelve el coste de la llamada completada.
type Enviar = (destino: Destino, texto: string) => Promise<number>;

export function crearPuerta(enviar: Enviar, registro: Registro, vigente: (c: ContenidoAprobado) => boolean) {
  return async (contenido: ContenidoAprobado, destino: Destino): Promise<void> => {
    if (destino !== 'anthropic' && destino !== 'openai') throw new Error('Destino inválido');
    if (!esEmitido(contenido) || vigente(contenido) !== true) throw new Error('Contenido no aprobado');
    const coste = await enviar(destino, contenido.texto);
    if (!Number.isFinite(coste) || coste < 0) throw new Error('Coste inválido');
    await registro.registrar({
      destino, huellas: contenido.huellas, bytes: Buffer.byteLength(contenido.texto), coste,
    });
  };
}
