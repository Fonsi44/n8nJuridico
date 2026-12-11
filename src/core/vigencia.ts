// NUEVO-PORQUE: centraliza la selección de la versión aplicable en una fecha de referencia.
import type { Block, BlockVersion, IsoDate, NormaMeta, Vigencia } from '../domain/types';
import { normalizeText } from './normalize';

const MARCADOR_DEROGACION = /^(Artículo|Disposición)[^()]{0,200}\((Derogad[oa]|Sin contenido)\)\s*$/;

/** La versión con la fechaVigencia mayor que no pasa de refDate; en empate, la de fechaPublicacion mayor. */
function versionEnFecha(versions: BlockVersion[], refDate: IsoDate): BlockVersion | undefined {
  let elegida: BlockVersion | undefined;
  for (const candidata of versions) {
    if (candidata.fechaVigencia > refDate) continue;
    if (elegida === undefined || esPosterior(candidata, elegida)) elegida = candidata;
  }
  return elegida;
}

function esPosterior(a: BlockVersion, b: BlockVersion): boolean {
  if (a.fechaVigencia !== b.fechaVigencia) return a.fechaVigencia > b.fechaVigencia;
  return a.fechaPublicacion > b.fechaPublicacion;
}

export function resolveVigencia(norma: NormaMeta, block: Block, refDate: IsoDate): Vigencia {
  if (norma.anulada) {
    return { kind: 'norma_anulada' };
  }

  if (norma.fechaDerogacion !== null && refDate >= norma.fechaDerogacion) {
    return { kind: 'norma_derogada', desde: norma.fechaDerogacion };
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
