// NUEVO-PORQUE: centraliza la selección de la versión aplicable en una fecha de referencia.
import type { Block, BlockVersion, IsoDate, NormaMeta, Vigencia } from '../domain/types';
import { normalizeText } from './normalize';

const MARCADOR_DEROGACION = /^(Artículo|Disposición)[^()]{0,200}\((Derogad[oa]|Suprimid[oa]|Sin contenido)\)\s*$/;

/** La versión con la fechaVigencia mayor que no pasa de refDate; en empate, la de fechaPublicacion mayor. */
export function versionEnFecha(versions: BlockVersion[], refDate: IsoDate): BlockVersion | undefined {
  let elegida: BlockVersion | undefined;
  for (const candidata of versions) {
    if (candidata.fechaVigencia > refDate) continue;
    if (elegida === undefined || esPosterior(candidata, elegida)) elegida = candidata;
  }
  return elegida;
}

function esPosterior(a: BlockVersion, b: BlockVersion): boolean {
  if (a.fechaVigencia !== b.fechaVigencia) return a.fechaVigencia > b.fechaVigencia;
  if (a.fechaPublicacion !== b.fechaPublicacion) return a.fechaPublicacion > b.fechaPublicacion;
  // Empate exacto de fechas: un criterio fijo para que el orden de las versiones no cambie el resultado (fast-check, H02).
  if (a.idNorma !== b.idNorma) return a.idNorma > b.idNorma;
  return a.text > b.text;
}

type VigenciaResuelta = Vigencia | { kind: 'norma_derogada_sin_fecha' };

export function resolveVigencia(norma: NormaMeta & { derogada?: boolean }, block: Block, refDate: IsoDate): VigenciaResuelta {
  if (norma.anulada) {
    return { kind: 'norma_anulada' };
  }

  if (norma.fechaDerogacion !== null && refDate >= norma.fechaDerogacion) {
    return { kind: 'norma_derogada', desde: norma.fechaDerogacion };
  }

  if (norma.derogada && norma.fechaDerogacion === null) {
    return { kind: 'norma_derogada_sin_fecha' };
  }

  const version = versionEnFecha(block.versions, refDate);
  if (version === undefined) {
    return { kind: 'no_vigente_en_fecha' };
  }

  const texto = normalizeText(version.text);
  if (MARCADOR_DEROGACION.test(texto)) {
    return { kind: 'articulo_derogado', desde: version.fechaVigencia };
  }

  return { kind: 'vigente', version };
}
