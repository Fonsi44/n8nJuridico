import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomUUID } from 'node:crypto';
import type { RegistroAutorizaciones } from './autorizaciones';
import { esEmitido, type ContenidoAprobado } from './contenido-aprobado';
import type { Destino, Registro } from './registro';

// El puerto devuelve el coste de la llamada completada.
type Enviar = (destino: Destino, texto: string) => Promise<number>;

type Peticion = {
  contenido: ContenidoAprobado;
  destino?: Destino;
  id?: string;
  vigenteContenido: () => boolean;
};

const peticiones = new AsyncLocalStorage<Peticion>();

export function vigentePorId(id: string): boolean {
  const actual = peticiones.getStore();
  return !!actual?.id && actual.id === id && esEmitido(actual.contenido) && actual.vigenteContenido() === true;
}

export function crearPuerta(enviar: Enviar, registro: Registro, vigente: (c: ContenidoAprobado) => boolean) {
  return async (contenido: ContenidoAprobado, destino: Destino): Promise<void> => {
    if (destino !== 'anthropic' && destino !== 'openai') throw new Error('Destino inválido');
    if (!esEmitido(contenido) || vigente(contenido) !== true) throw new Error('Contenido no aprobado');
    const actual: Peticion = { contenido, destino, vigenteContenido: () => vigente(contenido) === true };
    let coste: number;
    try {
      coste = await peticiones.run(actual, enviar, destino, contenido.texto);
    } finally {
      // Las tareas hijas pueden conservar el contexto después de que termine el puerto.
      delete actual.destino;
      delete actual.id;
    }
    if (!Number.isFinite(coste) || coste < 0) throw new Error('Coste inválido');
    await registro.registrar({
      destino, huellas: contenido.huellas, bytes: Buffer.byteLength(contenido.texto), coste,
    });
  };
}

export function crearEnvioPorProxy(deps: {
  serializar: (d: Destino, t: string) => Uint8Array;
  autorizaciones: RegistroAutorizaciones;
  proxy: (id: string, d: string, c: Uint8Array) => Promise<void>;
  coste: (d: Destino, c: Uint8Array) => Promise<number>;
}): Enviar {
  return async (destino, texto) => {
    const actual = peticiones.getStore();
    if (!actual?.destino || actual.destino !== destino || !esEmitido(actual.contenido) ||
        actual.contenido.texto !== texto) throw new Error('Petición no aprobada');

    // Reservar el único envío antes de ceder el control al serializador.
    delete actual.destino;
    try {
      const bytes = Uint8Array.from(deps.serializar(destino, texto));
      const id = randomUUID();
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      actual.id = id;
      await deps.autorizaciones.autorizar({ id, destino, sha256, bytes: bytes.byteLength });
      await deps.proxy(id, destino, bytes);
      return await deps.coste(destino, bytes);
    } catch {
      throw new Error('No se pudo completar el envío');
    } finally {
      delete actual.id;
    }
  };
}
