// NUEVO-PORQUE: aislar el orden experimental del chat y cotejar la redacción a fecha.
import { createHash } from 'node:crypto';
import type { Pool } from 'pg';
import { z } from 'zod';
import { consultaIndice, respuestaIndice, type ArticuloIndice, type ConsultaIndice } from '../src/indice/contrato';
import { buscarEnIndice } from '../src/indice/proveedor';
import { ErrorOrdenArticulo, type RunDeps } from '../src/pipeline/run';

export const huella = z.string().regex(/^[a-f0-9]{64}$/);
export const id = z.string().regex(/\S/);
const fecha = z.iso.date();
const version = z.strictObject({
  idNorma: id, fechaPublicacion: fecha, fechaVigencia: fecha, hasta: fecha.nullable(), huellaPasaje: huella,
});
export const bolsaBase = z.strictObject({
  normaId: id, refDate: fecha, marcaFicha: id, copiaDerogada: z.boolean(),
  anulada: z.boolean(), fechaDerogacion: fecha.nullable(), huellaFicha: huella,
  bolsa: z.array(z.strictObject({ blockId: id, version: version.nullable(), huellaRubrica: huella, elegible: z.boolean() })),
});
export const entradaOrden = bolsaBase.extend({ keyTerms: z.array(z.string()) });
type Bolsa = z.infer<typeof bolsaBase>;
export const posicion = respuestaIndice.shape.resultados.element.omit({ pasaje: true }).extend({
  puesto: z.int().min(1).max(50), huellaParte: huella,
});
type Posicion = z.infer<typeof posicion>;

export function exigir(condicion: unknown): asserts condicion {
  if (!condicion) throw new ErrorOrdenArticulo();
}

export function huellaJson(valor: unknown) {
  return createHash('sha256').update(JSON.stringify(valor), 'utf8').digest('hex');
}

export function textoConsulta(terms: string[]) {
  return [...new Set(terms.map(t => t.trim().toLowerCase()).filter(Boolean))].join(' ');
}

export function comprobarBolsa(b: Bolsa) {
  const ids = new Set<string>();
  const impedida = b.anulada || (b.fechaDerogacion === null ? b.copiaDerogada : b.fechaDerogacion <= b.refDate);
  for (const { blockId, version: v, elegible } of b.bolsa) {
    if (elegible) exigir(v && !impedida);
    exigir(!ids.has(blockId));
    ids.add(blockId);
    if (v) exigir(v.fechaVigencia <= b.refDate && (v.hasta === null || b.refDate < v.hasta));
  }
  return ids;
}

// La clave corta solo localiza. No prueba igualdad de textos ni congelación de la copia.
export function comprobarPosicion(b: Bolsa, p: Posicion) {
  const v = b.bolsa.find(x => x.blockId === p.blockId)?.version;
  exigir(v && p.normaId === b.normaId && p.marcaCopia === b.marcaFicha && p.copiaDerogada === b.copiaDerogada);
  exigir(p.vigenteDesde === v.fechaVigencia && p.vigenteHasta === v.hasta);
  exigir(p.version === v.fechaVigencia + '~' + v.huellaPasaje.slice(0, 12));
}

function proyectar(f: ArticuloIndice, indice: number): Posicion {
  const { normaId, blockId, parte, version, vigenteDesde, vigenteHasta, copiaDerogada, marcaCopia } = f;
  exigir(/^\d{4}-\d{2}-\d{2}~[0-9a-f]{12}$/.test(version) && version.startsWith(vigenteDesde));
  return { normaId, blockId, parte, version, vigenteDesde, vigenteHasta, copiaDerogada, marcaCopia,
    puesto: indice + 1, huellaParte: createHash('sha256').update(f.pasaje, 'utf8').digest('hex') };
}

async function localizar(pool: Pool, consulta: ConsultaIndice) {
  const { resultados } = respuestaIndice.parse(await buscarEnIndice(pool, consulta));
  exigir(resultados.length <= consulta.limite);
  const pares = new Set(resultados.map(f => JSON.stringify([f.normaId, f.blockId])));
  exigir(pares.size === resultados.length);
  return resultados.map(proyectar);
}

type Registrar = (huella: string, total: number, usadas: Posicion[]) => void | Promise<void>;

// Una instancia por intento. plainto_tsquery exige todos los términos significativos.
// El máximo global de 50 puede dejar artículos sin posición. Conservan su orden base.
export function crearOrdenArticulo(pool: Pool, registrar?: Registrar): NonNullable<RunDeps['ordenArticulosEval']> {
  let clave: string | undefined;
  let pendientes: Promise<Posicion[]> | undefined;
  return async entrada => {
    try {
      const b = entradaOrden.parse(entrada);
      const ids = comprobarBolsa(b);
      const texto = textoConsulta(b.keyTerms);
      const consulta = { texto, fecha: b.refDate, limite: 50 };
      const actual = huellaJson(consulta);
      clave ??= actual;
      exigir(actual === clave);
      if (!texto || !ids.size) return [];
      pendientes ??= localizar(pool, consultaIndice.parse(consulta));
      const filas = await pendientes;
      const usadas = filas.filter(p => p.normaId === b.normaId && ids.has(p.blockId));
      for (const p of usadas) comprobarPosicion(b, p);
      await registrar?.(actual, filas.length, usadas);
      return usadas.map(p => p.blockId);
    } catch {
      throw new ErrorOrdenArticulo();
    }
  };
}
