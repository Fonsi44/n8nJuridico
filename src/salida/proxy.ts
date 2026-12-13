// NUEVO-PORQUE: cotejar el cuerpo de cada petición y observarla antes de iniciar el transporte.
import { createHash } from 'node:crypto';
import type { MarcaPeticion } from './conciliacion';
import type { Destino } from './registro';

export interface RegistroObservaciones {
  observar(m: MarcaPeticion): Promise<void>;
  instantanea(): Promise<readonly MarcaPeticion[]>;
  resultado(id: string, r: 'confirmado' | 'incierto'): Promise<void>;
}

type Dependencias = {
  destinos: Readonly<Record<Destino, string>>;
  consumir: (id: string) => Promise<MarcaPeticion | null>;
  observaciones: RegistroObservaciones;
  vigentePorId: (id: string) => boolean;
  // El adaptador realiza un solo POST y no sigue redirecciones.
  transportar: (url: string, cuerpo: Uint8Array) => Promise<{ estado: number }>;
};

function ruta(destinos: Dependencias['destinos'], clave: Destino): string {
  if (!Object.hasOwn(destinos, clave)) throw new Error('Falta el destino');
  const u = destinos[clave];
  if (typeof u !== 'string' || !URL.canParse(u)) throw new Error('URL inválida');
  const url = new URL(u);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.href !== u) {
    throw new Error('URL no permitida');
  }
  return u;
}

function cotejar(permiso: MarcaPeticion | null, id: string, destino: Destino, bytesPrivados: Uint8Array): MarcaPeticion {
  if (!permiso) throw new Error('Sin autorización');
  const bytes = bytesPrivados.byteLength;
  const sha256 = createHash('sha256').update(bytesPrivados).digest('hex');
  if (permiso.id !== id || permiso.destino !== destino || permiso.bytes !== bytes || permiso.sha256 !== sha256) {
    throw new Error('Petición distinta');
  }
  return Object.freeze({ id, destino, bytes, sha256 });
}

export function crearProxy({ destinos, consumir, observaciones, vigentePorId: consultarVigencia, transportar }: Dependencias) {
  if (Reflect.ownKeys(destinos).length !== 2) throw new Error('Mapa de destinos inválido');
  const rutas = Object.freeze({ anthropic: ruta(destinos, 'anthropic'), openai: ruta(destinos, 'openai') });

  function vigentePorId(id: string) {
    try {
      return consultarVigencia(id);
    } catch {
      return false;
    }
  }

  async function intentar(id: string, url: string, bytesPrivados: Uint8Array) {
    if (vigentePorId(id) !== true) throw new Error('Autorización no vigente');
    try {
      const { estado } = await transportar(url, bytesPrivados);
      return Number.isInteger(estado) && 200 <= estado && estado <= 299;
    } catch {
      return false;
    }
  }

  return async (id: string, destino: string, cuerpo: Uint8Array): Promise<void> => {
    if ((destino !== 'anthropic' && destino !== 'openai') || !Object.hasOwn(rutas, destino)) {
      throw new Error('Destino inválido');
    }
    const url = rutas[destino];
    const bytesPrivados = Uint8Array.from(cuerpo);
    try {
      const permiso = await consumir(id);
      const marca = cotejar(permiso, id, destino, bytesPrivados);
      await observaciones.observar(marca);
    } catch {
      throw new Error('Petición no autorizada u observación fallida');
    }

    const confirmado = await intentar(id, url, bytesPrivados);
    try {
      await observaciones.resultado(id, confirmado ? 'confirmado' : 'incierto');
    } catch {
      throw new Error('No se pudo anotar el resultado');
    }
    if (!confirmado) throw new Error('Resultado incierto');
  };
}
