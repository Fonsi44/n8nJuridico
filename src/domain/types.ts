// Fecha de referencia: fecha de calendario validada en formato AAAA-MM-DD.
export type IsoDate = string & { readonly __brand: 'IsoDate' };

export function parseIsoDate(s: string): IsoDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    throw new Error(`Formato de fecha no válido: ${s}`);
  }

  const date = new Date(`${s}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== s) {
    throw new Error(`Fecha de calendario no válida: ${s}`);
  }

  return s as IsoDate;
}

export function boeDateToIso(yyyymmdd: string): IsoDate {
  if (!/^\d{8}$/.test(yyyymmdd)) {
    throw new Error(`Formato de fecha del BOE no válido: ${yyyymmdd}`);
  }

  return parseIsoDate(`${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6)}`);
}

// Evidencia: identificador de la fuente oficial.
export type SourceId = 'boe';

// Versión: redacción de un bloque con sus fechas de publicación y de vigencia.
export interface BlockVersion {
  idNorma: string;
  fechaPublicacion: IsoDate;
  fechaVigencia: IsoDate;
  text: string;
}

// Norma: metadatos de la disposición jurídica y de su estado.
export interface NormaMeta {
  source: SourceId;
  id: string;
  titulo: string;
  rango: string;
  ambito: string;
  fechaVigencia: IsoDate | null;
  vigenciaAgotada: boolean;
  fechaDerogacion: IsoDate | null;
  anulada: boolean;
  fechaActualizacion: string;
  url: string;
  urlEli: string | null;
}

// Bloque: unidad del texto consolidado de una norma, con sus versiones.
export interface Block {
  source: SourceId;
  normaId: string;
  blockId: string;
  titulo: string;
  versions: BlockVersion[];
}

// Vigencia: estado de una norma o de un bloque en la fecha consultada.
export type Vigencia =
  | { kind: 'vigente'; version: BlockVersion }
  | { kind: 'no_vigente_en_fecha' }
  | { kind: 'norma_derogada'; desde: IsoDate }
  | { kind: 'norma_anulada' }
  | { kind: 'articulo_derogado'; desde: IsoDate };

// Evidencia: versión de un bloque oficial seleccionada para la fecha de referencia.
export interface Evidence {
  ref: `E${number}`;
  norma: NormaMeta;
  block: Block;
  version: BlockVersion;
  refDate: IsoDate;
}
