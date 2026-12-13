// NUEVO-PORQUE: cotejar por intento las dos instantáneas de un periodo cerrado.
import { z } from 'zod';
import type { Destino } from './registro';

export type MarcaPeticion = Readonly<{
  id: string;
  destino: Destino;
  sha256: string;
  bytes: number;
}>;
export type AutorizacionPeriodo = Readonly<{ marca: MarcaPeticion; consumida: boolean }>;
export type Dictamen = {
  conforme: boolean;
  faltantes: string[];
  sobrantes: string[];
  duplicadas: string[];
  distintas: string[];
};

const marca = z.strictObject({
  id: z.uuid().lowercase(),
  destino: z.enum(['anthropic', 'openai']),
  sha256: z.hash('sha256').lowercase(),
  bytes: z.int().nonnegative(),
});
const permisos = z.array(z.strictObject({ marca, consumida: z.boolean() }));
const vistas = z.array(marca);

function cotejarMarcas(
  id: string, autorizadas: readonly AutorizacionPeriodo[], observadas: readonly MarcaPeticion[], resultado: Dictamen,
) {
  if (autorizadas.length > 1 || observadas.length > 1) {
    resultado.duplicadas.push(id);
    return;
  }
  const a = autorizadas[0]?.marca;
  const b = observadas[0];
  if (a && b && (a.destino !== b.destino || a.bytes !== b.bytes || a.sha256 !== b.sha256)) {
    resultado.distintas.push(id);
  }
}

function comparar(autorizaciones: AutorizacionPeriodo[], observaciones: MarcaPeticion[]): Dictamen {
  const porPermiso = Map.groupBy(autorizaciones, a => a.marca.id);
  const porPeticion = Map.groupBy(observaciones, o => o.id);
  const ids = new Set([...porPermiso.keys(), ...porPeticion.keys()]);
  const resultado: Dictamen = {
    conforme: true, faltantes: [], sobrantes: [], duplicadas: [], distintas: [],
  };

  for (const id of [...ids].sort()) {
    const autorizadas = porPermiso.get(id) ?? [];
    const observadas = porPeticion.get(id) ?? [];
    cotejarMarcas(id, autorizadas, observadas, resultado);
    const consumida = autorizadas.some(a => a.consumida);
    if (!observadas.length) {
      resultado.faltantes.push(id);
      if (consumida) resultado.conforme = false;
    } else if (!consumida) {
      resultado.sobrantes.push(id);
    }
  }
  if (resultado.sobrantes.length || resultado.duplicadas.length || resultado.distintas.length) {
    resultado.conforme = false;
  }
  return resultado;
}

export function conciliar(
  autorizaciones: readonly AutorizacionPeriodo[],
  observaciones: readonly MarcaPeticion[],
): Dictamen {
  try {
    return comparar(permisos.parse(autorizaciones), vistas.parse(observaciones));
  } catch {
    throw new Error('No se pudo conciliar el periodo');
  }
}

export async function conciliarPeriodo(
  autorizaciones: () => Promise<readonly AutorizacionPeriodo[]>,
  observaciones: () => Promise<readonly MarcaPeticion[]>,
): Promise<Dictamen> {
  try {
    // Zod copia también cada marca antes de que la segunda fuente pueda modificarla.
    const copia = vistas.parse(await observaciones());
    return conciliar(await autorizaciones(), copia);
  } catch {
    throw new Error('No se pudo conciliar el periodo');
  }
}
