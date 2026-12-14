// NUEVO-PORQUE: comparar los intentos de artículo fuera del informe ordinario.
import { isDeepStrictEqual } from 'node:util';
import type { Pool } from 'pg';
import { z } from 'zod';
import { ErrorOrdenArticulo, runQuestion, type FinalAnswer, type RunDeps, type RunQuestion } from '../src/pipeline/run';
import { parseIsoDate } from '../src/domain/types';
import { proyectarEvidencia } from '../src/pipeline/contrato';
import {
  bolsaBase, comprobarBolsa, comprobarPosicion, crearOrdenArticulo, entradaOrden, exigir, huella, huellaJson, id, posicion, textoConsulta,
} from './articulo';

const brazos = z.enum(['control', 'articulo']);
const etapas = z.enum(['busqueda', 'completa']);
const consulta = z.strictObject({
  huella, total: z.int().min(0).max(50), posiciones: z.array(posicion).max(50),
});
const comun = z.strictObject({
  etapa: etapas, huellaEntrada: huella, huellaPlan: z.union([huella, z.literal('pendiente'), z.null()]),
  maxEvidence: z.int().positive(), busquedas: z.array(huella), candidatas: z.array(id).max(5),
  bolsas: z.array(bolsaBase).max(5), conTerminos: z.boolean(),
});
const fecha = z.iso.date().transform(parseIsoDate);
const versionPrevia = z.strictObject({
  normaId: id, blockId: id, idNorma: id, fechaVigencia: fecha, fechaPublicacion: fecha,
  fechaReferencia: fecha, marcaFicha: id, huellaPasaje: huella,
});
const traza = comun.extend({
  brazo: brazos, fin: z.enum(['normal', 'busqueda', 'invalida']),
  desenlace: z.enum(['fecha', 'respuesta', 'abstencion', 'corte', 'fallo']),
  seleccion: z.array(versionPrevia), seleccionadas: z.int().nonnegative(),
  preferencias: z.array(z.strictObject({ normaId: id, ids: z.array(id) })).max(5),
  consulta: consulta.nullable(),
});

export type TrazaArticulo = z.infer<typeof traza>;
type Etapa = TrazaArticulo['etapa'];
type Brazo = TrazaArticulo['brazo'];
type Deps = Omit<RunDeps, 'ordenArticulosEval' | 'observarPlanEval' | 'observarFalloBusquedaEval'>;

function desenlace(r: FinalAnswer): TrazaArticulo['desenlace'] {
  if (r.kind === 'answer') return 'respuesta';
  if (r.reason === 'fecha_por_precisar') return 'fecha';
  if (r.reason === 'llm_no_disponible' && String(r.causaTecnica?.sitio) === 'etapa_busqueda') return 'corte';
  if (r.reason === 'sin_evidencia') return 'abstencion';
  if (r.reason === 'auditoria' && r.message !== 'El modelo rechazó redactar la respuesta.') return 'abstencion';
  return 'fallo';
}

function estado(t: TrazaArticulo): TrazaArticulo['fin'] {
  if (t.desenlace === 'fallo' || t.huellaPlan === 'pendiente') return 'invalida';
  if (t.candidatas.length !== t.bolsas.length) return 'invalida';
  if (t.desenlace === 'corte') return t.etapa === 'busqueda' && t.seleccionadas > 0 ? 'busqueda' : 'invalida';
  if (t.etapa === 'busqueda' && (t.desenlace === 'respuesta' || t.seleccionadas > 0)) return 'invalida';
  return 'normal';
}

function ordenDelIntento(pool: Pool, t: TrazaArticulo): NonNullable<RunDeps['ordenArticulosEval']> {
  const ordenar = t.brazo === 'articulo' ? crearOrdenArticulo(pool, (huella, total, usadas) => {
    t.consulta ??= { huella, total, posiciones: [] };
    t.consulta.posiciones.push(...usadas);
  }) : null;
  return async entrada => {
    // La copia estricta separa la traza de la entrada expuesta y descarta los términos.
    const { keyTerms, ...base } = entradaOrden.parse(entrada);
    comprobarBolsa(base);
    t.bolsas.push(base);
    t.conTerminos = Boolean(textoConsulta(keyTerms));
    if (!ordenar) return [];
    const ids = await ordenar(entrada);
    t.preferencias.push({ normaId: base.normaId, ids: [...ids] });
    return ids;
  };
}

export function crearBrazoArticulo(
  pool: Pool, deps: Deps, brazo: Brazo, guardar: (traza: TrazaArticulo) => void | Promise<void>, etapa: Etapa,
): RunQuestion {
  return async ({ question, history }, emitir) => {
    try {
      const t: TrazaArticulo = {
        brazo: brazos.parse(brazo), etapa: etapas.parse(etapa), maxEvidence: comun.shape.maxEvidence.parse(deps.maxEvidence),
        huellaEntrada: huellaJson({ question, history: history.map(({ role, content }) => ({ role, content })) }),
        huellaPlan: 'pendiente', busquedas: [], candidatas: [], bolsas: [], conTerminos: false,
        preferencias: [], consulta: null, fin: 'invalida', desenlace: 'fallo', seleccion: [], seleccionadas: 0,
      };
      let falloBusqueda = false;
      const respuesta = await runQuestion({ question, history }, {
        ...deps,
        observarFalloBusquedaEval: () => { falloBusqueda = true; },
        observarPlanEval: valor => { t.huellaPlan = valor; },
        ordenArticulosEval: ordenDelIntento(pool, t),
      }, evento => {
        if (evento.type === 'searching') t.busquedas.push(huellaJson({ source: evento.source, terms: evento.terms }));
        if (evento.type === 'candidata') t.candidatas.push(evento.normaId);
        if (evento.type === 'evidencia') {
          t.seleccion.push(proyectarEvidencia(evento).version);
          t.seleccionadas++;
        }
        emitir(evento);
      });
      t.desenlace = falloBusqueda ? 'fallo' : desenlace(respuesta);
      t.fin = estado(t);
      t.consulta?.posiciones.sort((a,b) => a.puesto - b.puesto);
      const copia = traza.parse(t);
      try {
        await guardar(copia);
      } catch {
        copia.fin = 'invalida';
        throw new ErrorOrdenArticulo();
      }
      return respuesta;
    } catch {
      throw new ErrorOrdenArticulo();
    }
  };
}

function validarBase(t: TrazaArticulo) {
  exigir(t.fin !== 'invalida' && t.fin === estado(t));
  exigir((t.desenlace === 'fecha') === (t.huellaPlan === null));
  if (t.huellaPlan === null) exigir(!t.busquedas.length && !t.candidatas.length);
  else exigir(t.busquedas.length > 0);
  if (!t.bolsas.length) exigir(!t.conTerminos);
  exigir(new Set(t.candidatas).size === t.candidatas.length);
  exigir(isDeepStrictEqual(t.candidatas, t.bolsas.map(b => b.normaId)));
  exigir(new Set(t.bolsas.map(b => b.refDate)).size <= 1);
  for (const b of t.bolsas) comprobarBolsa(b);
  exigir(t.seleccionadas === t.seleccion.length);
  if (t.desenlace === 'respuesta') exigir(t.seleccionadas > 0);
}

function validarVariante(t: TrazaArticulo) {
  const necesaria = t.conTerminos && t.bolsas.some(b => b.bolsa.length > 0);
  exigir(necesaria === (t.consulta !== null));
  const esperadas = t.bolsas.map(({ normaId }) => ({ normaId, ids: [] as string[] }));
  let anterior = 0;
  if (t.consulta) {
    for (const p of t.consulta.posiciones) {
      exigir(p.puesto > anterior && p.puesto <= t.consulta.total);
      anterior = p.puesto;
      const i = t.candidatas.indexOf(p.normaId);
      exigir(i >= 0);
      comprobarPosicion(t.bolsas[i]!, p);
      const { ids } = esperadas[i]!;
      exigir(!ids.includes(p.blockId));
      ids.push(p.blockId);
    }
  }
  exigir(isDeepStrictEqual(t.preferencias, esperadas));
}

// Solo usa datos validados. El saldo es común a todas las candidatas del intento.
function comprobarSeleccion(t: TrazaArticulo) {
  const prevista = [];
  const cantidades = [];
  for (const [i, b] of t.bolsas.entries()) {
    const inicio = prevista.length;
    exigir(inicio < t.maxEvidence);
    const ids = t.preferencias[i]?.ids ?? [];
    const restantes = new Map(b.bolsa.map(x => [x.blockId, x]));
    const primeros = ids.map(id => restantes.get(id)!);
    for (const id of ids) restantes.delete(id);
    for (const miembro of [...primeros, ...restantes.values()]) {
      if (!miembro.elegible) continue;
      const { idNorma, fechaVigencia, fechaPublicacion, huellaPasaje } = miembro.version!;
      prevista.push({
        normaId: b.normaId, blockId: miembro.blockId, idNorma, fechaVigencia, fechaPublicacion,
        fechaReferencia: b.refDate, marcaFicha: b.marcaFicha, huellaPasaje,
      });
      if (prevista.length === t.maxEvidence) break;
    }
    cantidades.push(prevista.length - inicio);
  }
  exigir(isDeepStrictEqual(prevista, t.seleccion));
  return cantidades;
}

export function comprobarParArticulo(control: TrazaArticulo, variante: TrazaArticulo): void {
  try {
    const a = traza.parse(control);
    const b = traza.parse(variante);
    exigir(a.brazo === 'control' && b.brazo === 'articulo');
    exigir(a.consulta === null && a.preferencias.length === 0);
    validarBase(a);
    validarBase(b);
    validarVariante(b);
    const repartoControl = comprobarSeleccion(a);
    const repartoVariante = comprobarSeleccion(b);
    exigir(a.seleccionadas === b.seleccionadas && isDeepStrictEqual(repartoControl, repartoVariante));
    const base = comun.strip();
    exigir(isDeepStrictEqual(base.parse(a), base.parse(b)));
    if (a.etapa === 'busqueda') exigir(a.fin === b.fin);
  } catch {
    throw new ErrorOrdenArticulo();
  }
}
