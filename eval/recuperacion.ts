// NUEVO-PORQUE: puntuación pura por caso, sin acceso al índice ni al generador.
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as igual } from 'node:util';
import type { EntradaPublica, ReferenciaValidada } from './referencias';

type Clase = ReferenciaValidada['decision'];
type Respondible = Extract<ReferenciaValidada, { decision: 'responder' | 'rectificar' }>;
type Pasaje = Respondible['pasajes'][number];
type Etapa = 'busqueda' | 'respuesta';

/** Entrada de confianza congelada antes de ejecutar la réplica. */
export type Declaracion = Readonly<EntradaPublica & {
  ambito: 'desarrollo';
  instantanea: string;
  fechaHecho: string | null;
  replica: number;
  limites: Readonly<Record<string, number> & { evidencias: number }>;
  etapa: Etapa;
}>;

type Visita = Pick<Pasaje, 'norma' | 'bloque' | 'redaccion' | 'huella'>;

/** cuerpo es la copia íntegra observada, texto incluye el prefijo y el
 * fragmento realmente entregado a partir de inicio (bytes del cuerpo). */
export interface Evidencia extends Visita {
  cuerpo: string;
  texto: string;
  prefijo: string;
  inicio: number;
}

type Trozo = Evidencia & { parte: number; sha256: string };
type ParteObservada = Pick<Trozo, 'inicio' | 'prefijo' | 'sha256'> & { fin: number };
type Particion = Partial<Visita> & {
  /** Una posición por parte del índice en orden. Una entrada vacía indica
   * metadatos ausentes. Los intervalos son bytes del cuerpo [inicio, fin). */
  partes?: readonly (Partial<ParteObservada> | undefined)[];
};
type Observacion = readonly Evidencia[] | 'no_alcanzada';
export interface Traza {
  recorrido: Declaracion;
  estado: 'completa' | 'corte';
  candidatas: readonly string[];
  visitas: readonly Visita[];
  seleccion: readonly Evidencia[];
  trozos?: readonly (Partial<Trozo> | undefined)[];
  /** Observación independiente de la partición, incluidos los no aciertos.
   * La captura emite una sola fila por norma, bloque, redacción y huella del cuerpo,
   * aunque se repitan las visitas o los aciertos. */
  particiones?: readonly Particion[];
  verificador?: Observacion;
  redactor?: Observacion;
}

type Fallo = { recorrido: Declaracion; estado: 'fallo' };
type Identidad = Pick<Declaracion, 'id' | 'etapa'> & { clase: Clase };
type Motivo = 'referencia' | 'recorrido' | 'sin_traza' | 'tecnico';
type Puntuacion = number | 'no_observado' | 'no_alcanzada';
type Medido = {
  estado: 'valido';
  clase: Respondible['decision'];
  recuperacion: ReturnType<typeof recuperar>;
};
export type ResultadoRecuperacion = Identidad & (
  | { estado: 'invalido'; motivo: Motivo }
  | { estado: 'valido'; clase: Exclude<Clase, Respondible['decision']> }
  | (Medido & { etapa: 'busqueda' })
  | (Medido & { etapa: 'respuesta'; supervivencia: Record<'verificador' | 'redactor' | 'ambos', Puntuacion> })
);

function clave(v: Partial<Visita>) {
  return JSON.stringify([v.norma, v.bloque]);
}

function exacta(v: Visita, p: Partial<Visita>) {
  return clave(v) === clave(p) && v.redaccion === p.redaccion && v.huella === p.huella;
}

function articulos(pasajes: Pasaje[], visitas: Traza['visitas']) {
  const necesarios = new Set(pasajes.map(clave));
  const vistos = new Set<string>();
  let dcg = 0;
  let completos = 0;
  for (const v of visitas) {
    const id = clave(v);
    if (vistos.has(id)) continue;
    vistos.add(id);
    const grado = pasajes.some(p => exacta(v, p)) ? 2 : Number(necesarios.has(id));
    if (grado === 2) completos++;
    dcg += (2 ** grado - 1) / Math.log2(vistos.size + 1);
    if (vistos.size === 10) break;
  }
  let ideal = 0;
  for (let i = 1; i <= Math.min(10, necesarios.size); i++) ideal += 3 / Math.log2(i + 1);
  return { ndcg10: dcg / ideal, todos10: completos === necesarios.size };
}

function hash(texto: string) {
  return createHash('sha256').update(texto).digest('hex');
}

// El ordinal se cuenta sobre el original, incluidas las líneas vacías.
// Nunca se calcula sobre la cabecera del índice o sobre una cita recortada.
function concuerdaParrafo(cuerpo: string, p: Pasaje) {
  const lineas = cuerpo.split('\n');
  const linea = lineas[p.ordinal - 1];
  if (!linea?.trim() || linea.includes('\t')) return false;
  const base = Buffer.byteLength(lineas.slice(0, p.ordinal - 1).join('\n')) + Number(p.ordinal > 1);
  const fin = base + Buffer.byteLength(linea);
  const [a, b] = p.cita;
  return igual(p.parrafo, [base, fin]) && a >= base && b <= fin;
}

function cubre(e: Evidencia, p: Pasaje) {
  if (!exacta(e, p) || hash(e.cuerpo) !== p.huella || !concuerdaParrafo(e.cuerpo, p)) return false;
  const [a, b] = p.cita;
  if (!Number.isSafeInteger(e.inicio) || e.inicio < 0 || !e.texto.startsWith(e.prefijo)) return false;
  const fragmento = Buffer.from(e.texto.slice(e.prefijo.length));
  const hasta = e.inicio + fragmento.length;
  return e.inicio <= a && b <= hasta
    && Buffer.from(e.cuerpo).subarray(e.inicio, hasta).equals(fragmento)
    && fragmento.subarray(a - e.inicio, b - e.inicio).equals(Buffer.from(p.literal));
}

function proporcion(pasajes: Pasaje[], presentes: Pasaje[]) {
  return presentes.length / pasajes.length;
}

function presentes(pasajes: Pasaje[], lista: readonly Evidencia[]) {
  return pasajes.filter(p => lista.some(e => cubre(e, p)));
}

function trozoCompleto(e?: Partial<Trozo>): e is Trozo {
  if (!e) return false;
  return [e.norma, e.bloque, e.redaccion, e.huella, e.cuerpo, e.texto, e.prefijo,
    e.inicio, e.parte, e.sha256].every(valor => valor != null);
}

function parteCompleta(p?: Partial<ParteObservada>): p is ParteObservada {
  return !!p && [p.inicio, p.fin, p.prefijo, p.sha256].every(valor => valor != null);
}

function concuerdaParte(e: Trozo, parte: ParteObservada) {
  if (typeof e.texto !== 'string' || typeof e.prefijo !== 'string' || typeof e.cuerpo !== 'string') return false;
  const fin = e.inicio + Buffer.byteLength(e.texto.slice(e.prefijo.length));
  return parte.inicio === e.inicio && parte.fin === fin
    && parte.prefijo === e.prefijo && parte.sha256 === e.sha256
    && hash(e.texto) === e.sha256;
}

function posicionPresente(parte: number, longitud: number) {
  return Number.isSafeInteger(parte) && parte >= 1 && parte <= longitud;
}

function partesObservadas(e: Visita, particiones?: readonly Particion[]) {
  const propias = particiones?.filter(p => exacta(e, p));
  return propias?.length === 1 ? propias[0]?.partes : undefined;
}

function medirTrozos(pasajes: Pasaje[], t: Traza): Puntuacion {
  if (!t.trozos) return 'no_observado';
  const cotejados: Trozo[] = [];
  for (const e of t.trozos) {
    if (!trozoCompleto(e)) return 'no_observado';
    const partes = partesObservadas(e, t.particiones);
    if (!partes) return 'no_observado';
    if (!posicionPresente(e.parte, partes.length)) continue;
    const parte = partes[e.parte - 1];
    if (!parteCompleta(parte)) return 'no_observado';
    if (concuerdaParte(e, parte)) cotejados.push(e);
  }
  return proporcion(pasajes, presentes(pasajes, cotejados));
}

function recuperar(pasajes: Pasaje[], t: Traza, seleccion: readonly Evidencia[], cubiertos: Pasaje[]) {
  const primeras = [...new Set(t.candidatas)].slice(0, 5);
  const requeridas = [...new Set(pasajes.map(p => p.norma))];
  const normas5 = requeridas.filter(n => primeras.includes(n)).length / requeridas.length;
  return {
    normas5, todas5: normas5 === 1, ...articulos(pasajes, t.visitas),
    evidenceRecall5: proporcion(pasajes, presentes(pasajes, seleccion.slice(0, 5))),
    seleccion: proporcion(pasajes, cubiertos), completa: cubiertos.length === pasajes.length,
    trozos: medirTrozos(pasajes, t),
  };
}

function supervivencia(pasajes: Pasaje[], seleccionados: Pasaje[], t: Traza) {
  function observar(lista?: Observacion): Pasaje[] | Exclude<Puntuacion, number> {
    if (lista === undefined) return 'no_observado';
    if (lista === 'no_alcanzada') return lista;
    return presentes(seleccionados, lista);
  }
  const v = observar(t.verificador);
  const r = observar(t.redactor);
  return {
    verificador: typeof v === 'string' ? v : proporcion(pasajes, v),
    redactor: typeof r === 'string' ? r : proporcion(pasajes, r),
    ambos: typeof v === 'string' ? v : typeof r === 'string' ? r : proporcion(pasajes, v.filter(p => r.includes(p))),
  };
}

function corresponde(d: Declaracion, r: ReferenciaValidada) {
  return d.id === r.id && d.ambito === r.ambito && d.instantanea === r.instantanea
    && d.version_esquema === r.version_esquema && d.fecha_referencia === r.fecha_referencia
    && d.fechaHecho === ('fechaHecho' in r ? r.fechaHecho : null);
}

function util(t: Traza | Fallo): t is Traza {
  return (t.estado === 'completa' || t.estado === 'corte')
    && Array.isArray(t.candidatas) && Array.isArray(t.visitas) && Array.isArray(t.seleccion);
}

export function calcularRecuperacion(d: Declaracion, r: ReferenciaValidada, t?: Traza | Fallo): ResultadoRecuperacion {
  const identidad = { id: d.id, clase: r.decision, etapa: d.etapa };
  const invalidar = (motivo: Motivo) => ({ ...identidad, estado: 'invalido', motivo } as const);
  try {
    if (!corresponde(d, r)) return invalidar('referencia');
    if (!t) return invalidar('sin_traza');
    if (!igual(d, t.recorrido)) return invalidar('recorrido');
    if (!util(t)) return invalidar('tecnico');
    if (r.decision !== 'responder' && r.decision !== 'rectificar') {
      return { ...identidad, clase: r.decision, estado: 'valido' };
    }
    const seleccion = t.seleccion.slice(0, d.limites.evidencias);
    const cubiertos = presentes(r.pasajes, seleccion);
    const recuperacion = recuperar(r.pasajes, t, seleccion, cubiertos);
    const resultado: Medido = { estado: 'valido', clase: r.decision, recuperacion };
    if (d.etapa === 'busqueda') return { id: d.id, etapa: d.etapa, ...resultado };
    return { id: d.id, etapa: d.etapa, ...resultado, supervivencia: supervivencia(r.pasajes, cubiertos, t) };
  } catch {
    return invalidar('tecnico');
  }
}
