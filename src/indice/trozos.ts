import { createHash } from 'node:crypto';
import { versionEnFecha } from '../core/vigencia';
import type { BlockVersion, IsoDate } from '../domain/types';

const MAX_BYTES = 8000;

export interface BloqueParaIndice {
  normaId: string;
  blockId: string;
  tituloNorma: string;
  tituloBloque: string;
  derogada: boolean;
  versions: BlockVersion[];
}

export interface Trozo {
  id: string;
  normaId: string;
  blockId: string;
  parte: number;
  fechaVigencia: IsoDate;
  derogada: boolean;
  texto: string;
  sha256: string;
}

function* partir(texto: string, limite: number, error: string): Generator<string> {
  let parte = '';
  let bytes = 0;
  // Conserva también los separadores para poder reconstruir íntegramente el cuerpo.
  for (const linea of texto.match(/[^\n]*\n|[^\n]+/g) ?? []) {
    const longitud = Buffer.byteLength(linea);
    if (bytes > 0 && bytes + longitud > limite) {
      yield parte;
      parte = '';
      bytes = 0;
    }
    if (longitud <= limite) {
      parte += linea;
      bytes += longitud;
      continue;
    }
    for (const caracter of linea) {
      const longitudCaracter = Buffer.byteLength(caracter);
      if (longitudCaracter > limite) throw new Error(error);
      if (bytes + longitudCaracter > limite) {
        yield parte;
        parte = '';
        bytes = 0;
      }
      parte += caracter;
      bytes += longitudCaracter;
    }
  }
  yield parte;
}

export function crearTrozos(bloque: BloqueParaIndice, fecha: IsoDate): Trozo[] {
  const { normaId, blockId, tituloNorma, tituloBloque, derogada, versions } = bloque;
  const version = versionEnFecha(versions, fecha);
  if (!version) return [];

  const clave = `${normaId}#${blockId}`;
  const prefijo = `${tituloNorma} › ${tituloBloque}`.replace(/[\r\n]+/g, ' ') + '\n';
  const limite = MAX_BYTES - Buffer.byteLength(prefijo);
  const error = `La jerarquía de ${clave} no deja espacio para un trozo de ${MAX_BYTES} bytes`;
  if (limite < 0) throw new Error(error);

  return Array.from(partir(version.text, limite, error), (cuerpo, indice) => {
    const parte = indice + 1;
    const texto = prefijo + cuerpo;
    return {
      id: `${clave}#${parte}`,
      normaId,
      blockId,
      parte,
      fechaVigencia: version.fechaVigencia,
      derogada,
      texto,
      sha256: createHash('sha256').update(texto).digest('hex'),
    };
  });
}
