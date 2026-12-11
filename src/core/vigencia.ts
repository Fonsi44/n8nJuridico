// NUEVO-PORQUE: centraliza la selección de la versión aplicable en una fecha de referencia.
import type { Block, BlockVersion, IsoDate, NormaMeta, Vigencia } from '../domain/types';

const MARCADOR_DEROGACION = /^(Artículo|Disposición)[^()]{0,200}\((Derogad[oa]|Sin contenido)\)\s*$/;

export function resolveVigencia(norma: NormaMeta, block: Block, refDate: IsoDate): Vigencia {
  if (norma.anulada) {
    return { kind: 'norma_anulada' };
  }

  if (norma.fechaDerogacion !== null && refDate >= norma.fechaDerogacion) {
    return { kind: 'norma_derogada', desde: norma.fechaDerogacion };
  }

  let version: BlockVersion | undefined;
  for (const candidata of block.versions) {
    if (candidata.fechaVigencia > refDate) continue;

    if (
      version === undefined ||
      candidata.fechaVigencia > version.fechaVigencia ||
      (candidata.fechaVigencia === version.fechaVigencia &&
        candidata.fechaPublicacion > version.fechaPublicacion)
    ) {
      version = candidata;
    }
  }

  if (version === undefined) {
    return { kind: 'no_vigente_en_fecha' };
  }

  const texto = version.text.trim().replace(/\s+/g, ' ');
  if (MARCADOR_DEROGACION.test(texto)) {
    return { kind: 'articulo_derogado', desde: version.fechaVigencia };
  }

  return { kind: 'vigente', version };
}
