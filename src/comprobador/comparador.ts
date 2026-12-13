// NUEVO-PORQUE: consultar y comparar redacciones completas en una sola revisión local del BOE.
import type { Pool } from 'pg';
import { z } from 'zod';
import { createPgCacheRepo } from '../cache/repo';
import { resolveVigencia, versionEnFecha } from '../core/vigencia';
import { parseIsoDate, type Block, type BlockVersion, type IsoDate, type NormaMeta } from '../domain/types';
import { marcarCambios, type Marca } from './marcas';

const normaId = z.string().max(200).regex(/^BOE-[A-Z]-\d{4}-\d+$/);
const blockId = z.string().min(1).max(200).regex(/^[^\s/?#]+$/);
const fecha = z.iso.date();
const noVacio = z.string().regex(/\S/);
const version = z.literal(1);

// marcaCopia identifica la revisión de la fuente, no el instante de sincronización.
export const consultaComparador = z.strictObject({
  normaId, blockId, fecha, compararCon: fecha.optional(), marcaCopia: noVacio.optional(),
});
export type ConsultaComparador = z.infer<typeof consultaComparador>;

const lado = z.discriminatedUnion('estado', [
  z.strictObject({
    fecha, estado: z.literal('vigente'), texto: noVacio, idNorma: noVacio, fechaPublicacion: fecha,
    vigenteDesde: fecha, vigenteHasta: fecha.nullable(), publicacion: z.string().nullable(),
    estaRedaccion: z.string().nullable(), ultimaDisponible: z.string().nullable(),
  }),
  z.strictObject({ fecha, estado: z.enum(['norma_derogada', 'articulo_derogado']), desde: fecha }),
  z.strictObject({ fecha, estado: z.enum(['norma_anulada', 'norma_derogada_sin_fecha', 'no_vigente_en_fecha', 'sin_texto']) }),
]);

const texto = z.string().min(1);
const marca: z.ZodType<Marca> = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('igual'), etiqueta: z.literal('Sin cambios'), texto }),
  z.strictObject({ tipo: z.literal('suprimido'), etiqueta: z.literal('Texto suprimido'), texto }),
  z.strictObject({ tipo: z.literal('añadido'), etiqueta: z.literal('Texto añadido'), texto }),
]);

export const respuestaComparador = z.discriminatedUnion('estado', [
  z.strictObject({ version, estado: z.literal('copia_no_disponible') }),
  z.strictObject({ version, estado: z.literal('bloque_no_localizado') }),
  z.strictObject({
    version, estado: z.literal('consulta'), normaId, blockId, marcaCopia: noVacio,
    original: lado, comparada: lado.nullable(), marcas: z.array(marca).min(1).nullable(),
  }).refine(r => (r.marcas !== null) === (r.original.estado === 'vigente' && r.comparada?.estado === 'vigente'))
    .refine(r => [r.original, r.comparada].every(l => enlacesValidos(l, r.normaId, r.blockId))),
]);
export type RespuestaComparador = z.infer<typeof respuestaComparador>;

/** Fin exclusivo: los empates de vigencia no acortan el intervalo. */
export function vigenteHasta(versiones: readonly BlockVersion[], desde: IsoDate,
  fechaDerogacion: IsoDate | null): IsoDate | null {
  let fin = fechaDerogacion;
  for (const { fechaVigencia } of versiones) {
    if (fechaVigencia > desde && (fin === null || fechaVigencia < fin)) fin = fechaVigencia;
  }
  return fin;
}

export function enlacePublicacion(idNorma: string): string | null {
  if (!/^BOE-[A-Z]-\d{4}-\d{1,6}$/.test(idNorma)) return null;
  return 'https://www.boe.es/diario_boe/txt.php?id=' + encodeURIComponent(idNorma);
}

function rutaBloque(normaId: string, blockId: string) {
  return '/normas/' + encodeURIComponent(normaId) + '?bloque=' + encodeURIComponent(blockId);
}

function rutaFijada(ruta: string, redaccion: string, fijada: string) {
  return ruta + '&' + new URLSearchParams({ redaccion, fijada }).toString() + '#articulo';
}

export function enlaceRedaccion(normaId: string, blockId: string, version: BlockVersion,
  versiones: readonly BlockVersion[]): string | null {
  const { fechaVigencia: redaccion, idNorma: fijada } = version;
  const candidatas = versiones.filter(v => v.fechaVigencia === redaccion && v.idNorma === fijada);
  if (candidatas.length !== 1) return null;
  return rutaFijada(rutaBloque(normaId, blockId), redaccion, fijada);
}

type Lado = z.infer<typeof lado>;

function enlacesValidos(lado: Lado | null, normaId: string, blockId: string) {
  if (lado?.estado !== 'vigente') return true;
  const ruta = rutaBloque(normaId, blockId);
  return lado.publicacion === enlacePublicacion(lado.idNorma)
    && (lado.estaRedaccion === null || lado.estaRedaccion === rutaFijada(ruta, lado.vigenteDesde, lado.idNorma))
    && (lado.ultimaDisponible === null || lado.ultimaDisponible === ruta + '#articulo');
}

function consultar(norma: NormaMeta, bloque: Block, fecha: IsoDate, ultima: BlockVersion | undefined): Lado {
  const resultado = resolveVigencia(norma, bloque, fecha);
  if (resultado.kind !== 'vigente') {
    if ('desde' in resultado) return { fecha, estado: resultado.kind, desde: resultado.desde };
    return { fecha, estado: resultado.kind };
  }
  const v = resultado.version;
  if (!v.text.trim()) return { fecha, estado: 'sin_texto' };
  return {
    fecha, estado: 'vigente', texto: v.text, idNorma: v.idNorma,
    fechaPublicacion: v.fechaPublicacion, vigenteDesde: v.fechaVigencia,
    vigenteHasta: vigenteHasta(bloque.versions, v.fechaVigencia, norma.fechaDerogacion),
    publicacion: enlacePublicacion(v.idNorma),
    estaRedaccion: enlaceRedaccion(norma.id, bloque.blockId, v, bloque.versions),
    ultimaDisponible: v === ultima ? rutaBloque(norma.id, bloque.blockId) + '#articulo' : null,
  };
}

function comparar(norma: NormaMeta, bloque: Block, consulta: ConsultaComparador): RespuestaComparador {
  const { versions } = bloque;
  const maxima = versions.reduce<IsoDate | undefined>((max, v) =>
    !max || v.fechaVigencia > max ? v.fechaVigencia : max, undefined);
  const ultima = maxima && versionEnFecha(versions, maxima);
  const original = consultar(norma, bloque, parseIsoDate(consulta.fecha), ultima);
  const comparada = consulta.compararCon ? consultar(norma, bloque, parseIsoDate(consulta.compararCon), ultima) : null;
  const marcas = original.estado === 'vigente' && comparada?.estado === 'vigente'
    ? marcarCambios(original.texto, comparada.texto) : null;
  return {
    version: 1, estado: 'consulta', normaId: norma.id, blockId: bloque.blockId,
    marcaCopia: norma.fechaActualizacion, original, comparada, marcas,
  };
}

function bloqueUnico(blocks: Block[], normaId: string, blockId: string) {
  const [bloque, repetido] = blocks.filter(b => b.blockId === blockId);
  if (repetido || (bloque && (bloque.source !== 'boe' || bloque.normaId !== normaId))) throw new Error();
  return bloque;
}

async function leer(pool: Pool, consulta: ConsultaComparador): Promise<RespuestaComparador> {
  const { normaId, blockId, marcaCopia } = consulta;
  const copia = await createPgCacheRepo(pool).getCopiaNorma!('boe', normaId, new Date(0));
  const sinCopia = { version: 1, estado: 'copia_no_disponible' } as const;
  if (!copia) return sinCopia;
  const { norma, blocks } = copia;
  if (norma.source !== 'boe' || norma.id !== normaId || !norma.fechaActualizacion.trim()) throw new Error();
  if (marcaCopia !== undefined && marcaCopia !== norma.fechaActualizacion) return sinCopia;
  const bloque = bloqueUnico(blocks, normaId, blockId);
  if (!bloque) return { version: 1, estado: 'bloque_no_localizado' };
  return comparar(norma, bloque, consulta);
}

export async function compararRedacciones(pool: Pool, entrada: unknown): Promise<RespuestaComparador> {
  const consulta = consultaComparador.parse(entrada);
  try {
    return respuestaComparador.parse(await leer(pool, consulta));
  } catch {
    throw new Error('No se pudo consultar la copia del BOE');
  }
}
