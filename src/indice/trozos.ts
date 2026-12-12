import { createHash } from 'node:crypto';
import { versionEnFecha } from '../core/vigencia';
import type { BlockVersion, IsoDate } from '../domain/types';

const MAX_BYTES = 8000;
const MAX_PREFIJO_BYTES = 1000;
const MAX_ENCABEZADO_BYTES = 300;
const MAX_ROTULO_BYTES = 200;
const SEPARADOR = ' › ';
const NIVELES = ['libro', 'parte', 'título', 'capítulo', 'sección', 'subsección'];
const DESIGNACIONES = new Set([
  'preliminar', 'único', 'única', 'general', 'especial',
  'primero', 'primera', 'segundo', 'segunda', 'tercero', 'tercera',
  'cuarto', 'cuarta', 'quinto', 'quinta', 'sexto', 'sexta', 'séptimo', 'séptima',
  'octavo', 'octava', 'noveno', 'novena', 'décimo', 'décima',
]);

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

function* partir(texto: string, limite: number): Generator<string> {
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

function recortarBytes(texto: string, limite: number): string {
  let bytes = 0;
  let recorte = '';
  for (const caracter of texto) {
    bytes += Buffer.byteLength(caracter);
    if (bytes > limite) break;
    recorte += caracter;
  }
  return recorte;
}

function prefijoPara(bloque: BloqueParaIndice, tituloBloque: string, jerarquia: string[]): string {
  const norma = bloque.tituloNorma.replace(/[\r\n]+/g, ' ');
  const bloqueEnUnaLinea = tituloBloque.replace(/[\r\n]+/g, ' ');
  const [anexo, ...encabezados] = jerarquia;
  const niveles = encabezados.filter(Boolean);
  const formar = () => [norma, ...[anexo, ...niveles].filter(Boolean), bloqueEnUnaLinea].join(SEPARADOR) + '\n';
  let prefijo = formar();
  while (niveles.length && Buffer.byteLength(prefijo) > MAX_PREFIJO_BYTES) {
    niveles.shift();
    prefijo = formar();
  }
  if (Buffer.byteLength(prefijo) <= MAX_PREFIJO_BYTES) return prefijo;

  const soloBloque = SEPARADOR + bloqueEnUnaLinea + '\n';
  const conAnexo = anexo ? SEPARADOR + anexo + soloBloque : soloBloque;
  const final = Buffer.byteLength(conAnexo) < MAX_PREFIJO_BYTES ? conAnexo : soloBloque;
  const espacioNorma = MAX_PREFIJO_BYTES - Buffer.byteLength(final);
  if (espacioNorma <= 0) {
    throw new Error(`El título de ${bloque.normaId}#${bloque.blockId} no deja espacio para un prefijo de ${MAX_PREFIJO_BYTES} bytes`);
  }
  return recortarBytes(norma, espacioNorma) + final;
}

function nivelDe(rotulo: string): number {
  const [tipo, designacion] = rotulo.toLowerCase().split(/[\s.ªº:–—-]+/u, 2);
  if (!designacion || !(DESIGNACIONES.has(designacion) || /^(?:\d+|[ivxlcdm]+)$/u.test(designacion))) return -1;
  return NIVELES.findIndex(nombre => nombre === tipo);
}

function tipoDeCorte(titulo: string, primera: string): string | undefined {
  const tipo = /^(anexos?|disposición|preámbulo|firmas?)(?![\p{L}\p{N}])/iu.exec(titulo || primera)?.[1];
  if (tipo) return tipo.toLowerCase();
  // La copia conserva estas fórmulas del BOE incluso en bloques sin título.
  if (!titulo && /^(?:Por tanto,|Felipe VI)$/iu.test(primera.trim())) return 'reinicio';
  return undefined;
}

function etiquetaDe(primera: string, segunda: string | undefined): string {
  const etiqueta = [primera, segunda].join(' ').trim().replace(/\s+/gu, ' ');
  return recortarBytes(etiqueta, MAX_ROTULO_BYTES);
}

export function crearTrozador(fecha: IsoDate): (bloque: BloqueParaIndice) => Trozo[] {
  let normaActual: string | undefined;
  let anexo = '';
  const jerarquia: string[] = [];

  return bloque => {
    if (bloque.normaId !== normaActual) {
      normaActual = bloque.normaId;
      jerarquia.length = 0;
      anexo = '';
    }

    const version = versionEnFecha(bloque.versions, fecha);
    if (!version) return [];
    const texto = version.text.trim();
    const lineas = texto.split(/\r?\n/u, 2);
    const primera = lineas[0]!;

    // El título del bloque distingue un encabezado del texto citado dentro de un artículo.
    const titulo = bloque.tituloBloque.trim();
    const rotulo = titulo || primera;
    const corte = tipoDeCorte(titulo, primera);
    if (corte) {
      jerarquia.length = 0;
      if (corte.startsWith('anexo')) {
        anexo = etiquetaDe(rotulo, undefined);
        return crearTrozos(bloque, version, rotulo, []);
      }
      return crearTrozos(bloque, version, rotulo, [anexo]);
    }
    if (!texto) return [];

    const nivel = nivelDe(rotulo);
    if (nivel < 0) return crearTrozos(bloque, version, bloque.tituloBloque, [anexo, ...jerarquia]);

    jerarquia.length = nivel;
    const padres = [anexo, ...jerarquia];
    const esEncabezado = Buffer.byteLength(version.text) <= MAX_ENCABEZADO_BYTES;
    jerarquia[nivel] = etiquetaDe(primera, esEncabezado ? lineas[1] : undefined);
    return esEncabezado ? [] : crearTrozos(bloque, version, rotulo, padres);
  };
}

function crearTrozos(bloque: BloqueParaIndice, version: BlockVersion, tituloBloque: string, jerarquia: string[]): Trozo[] {
  if (!version.text.trim()) return [];
  const { normaId, blockId, derogada } = bloque;
  const clave = `${normaId}#${blockId}`;
  const prefijo = prefijoPara(bloque, tituloBloque, jerarquia);
  const limite = MAX_BYTES - Buffer.byteLength(prefijo);

  const cuerpos = Array.from(partir(version.text, limite)).filter(cuerpo => cuerpo.trim());
  return cuerpos.map((cuerpo, indice) => {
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
