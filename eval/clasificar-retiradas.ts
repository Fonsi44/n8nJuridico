// NUEVO-PORQUE: atribuir cada retirada por cita_no_literal a su causa con el mismo cotejo que la auditoría, sin API.
// La orden está en eval/clasificar-retiradas-cli.ts; aquí solo hay lógica pura.
import { createHash } from 'node:crypto';
import { cotejarGrupo, vincularCitas } from '../src/core/citas';
import { normalizeText } from '../src/core/normalize';
import { verifyQuote } from '../src/core/quotes';
import type { Evidence } from '../src/domain/types';
import { MAX_EVIDENCIA } from './run';

export type Fuente = { ref: string; texto: string; otrasVersiones: readonly string[] };
type Clase =
  | 'a_otra_version' // la cita es literal en otra versión de un bloque suministrado, no en la entregada
  | 'b_marcador_sin_cita' // un marcador del grupo no tiene cita literal propia
  | 'c_marcador_equivocado' // la cita es literal en otra evidencia, no en la de su marcador
  | 'd_cita_suelta' // hay una cita después del último marcador
  | 'e_no_figura' // la cita no es literal en ningún texto suministrado ni en sus otras versiones
  | 'f_mayusculas' // la cita solo es literal sin distinguir mayúsculas, en la evidencia de su marcador
  | 'fc_marcador_y_mayusculas' // sin distinguir mayúsculas, solo casa en otra evidencia
  | 'g_encabezado' // la cita copia el encabezado de la evidencia, que no es texto citable
  | 'm_marcador' // sin numeración conocida: todas las citas son literales en algún pasaje; falla el marcador o una cita suelta
  | 'no_reproduce'; // el cotejo de la auditoría no da cita_no_literal con estos textos
type Clasificacion = { clase: Clase; cita?: string; refs?: string[]; en?: string[] };

function literal(cita: string, texto: string | undefined): boolean {
  return texto !== undefined && verifyQuote(cita, texto).ok;
}

/** Causa de una cita que no es literal en ningún pasaje. Con refs distingue si las mayúsculas casan en su marcador. */
function sinCoincidenciaExacta(cita: string, fuentes: readonly Fuente[], refs?: string[]): Clasificacion {
  const conRefs = refs ? { refs } : {};
  const otraVersion = fuentes.filter(f => f.otrasVersiones.some(t => literal(cita, t))).map(f => f.ref);
  if (otraVersion.length > 0) return { clase: 'a_otra_version', cita, ...conRefs, en: otraVersion };
  const sinMayusculas = fuentes.filter(f => literal(cita.toLowerCase(), f.texto.toLowerCase())).map(f => f.ref);
  const propias = refs ? sinMayusculas.filter(ref => refs.includes(ref)) : sinMayusculas;
  if (propias.length > 0) return { clase: 'f_mayusculas', cita, ...conRefs, en: propias };
  if (sinMayusculas.length > 0) return { clase: 'fc_marcador_y_mayusculas', cita, ...conRefs, en: sinMayusculas };
  // writerUserMessage antepone «…, versión vigente desde AAAA-MM-DD, URL» al texto de cada evidencia.
  if (/versión vigente desde \d{4}-\d{2}-\d{2}/u.test(cita)) return { clase: 'g_encabezado', cita, ...conRefs };
  return { clase: 'e_no_figura', cita, ...conRefs };
}

function clasificarGrupo(citas: string[], refs: string[], porRef: ReadonlyMap<string, Fuente>, fuentes: readonly Fuente[]): Clasificacion {
  for (const cita of citas) {
    if (refs.some(ref => literal(cita, porRef.get(ref)?.texto))) continue;
    const enOtras = fuentes.filter(f => !refs.includes(f.ref) && literal(cita, f.texto)).map(f => f.ref);
    if (enOtras.length > 0) return { clase: 'c_marcador_equivocado', cita, refs, en: enOtras };
    return sinCoincidenciaExacta(cita, fuentes, refs);
  }
  return { clase: 'b_marcador_sin_cita', refs };
}

/**
 * Con el verificador activo, E1…En numeran su selección, que el informe no guarda: se ignora el marcador.
 * La primera cita que no es literal en ningún pasaje decide; si todas lo son, la causa es del marcador (m).
 */
export function clasificarSinNumeracion(linea: string, fuentes: readonly Fuente[]): Clasificacion {
  for (const cita of vincularCitas(linea).grupos.flatMap(({ citas }) => citas ?? [])) {
    if (fuentes.some(f => literal(cita, f.texto))) continue;
    return sinCoincidenciaExacta(cita, fuentes);
  }
  return { clase: 'm_marcador' };
}

/** Repite el orden de la auditoría tras la vigencia: el primer grupo que falla decide y después la cita suelta. */
export function clasificarCitaNoLiteral(linea: string, fuentes: readonly Fuente[]): Clasificacion {
  const porRef = new Map(fuentes.map(f => [f.ref, f]));
  const { grupos, citaSuelta } = vincularCitas(linea);
  for (const { citas, refs } of grupos) {
    const evidencias = refs.map(ref => {
      const fuente = porRef.get(ref);
      return fuente && ({ version: { text: fuente.texto } } as Evidence);
    });
    const { fallo } = cotejarGrupo(citas, evidencias);
    if (fallo === undefined) continue;
    if (fallo !== 'cita_no_literal' || citas === null) return { clase: 'no_reproduce' };
    return clasificarGrupo(citas, refs, porRef, fuentes);
  }
  return { clase: citaSuelta ? 'd_cita_suelta' : 'no_reproduce' };
}

/** Las citas de la línea que la propia auditoría rechaza por cortas, medidas sin sus comillas exteriores. */
export function citasBreves(linea: string) {
  // Cotejada consigo misma, una cita solo puede fallar por corta.
  return vincularCitas(linea).grupos.flatMap(({ citas }) => citas ?? [])
    .filter(cita => !verifyQuote(cita, cita).ok)
    .map(cita => {
      const interior = normalizeText(cita).slice(1, -1);
      return { cita, caracteres: [...interior].length, palabras: interior.split(' ').length };
    });
}

export type Previa = { normaId: string; blockId: string; huellaPasaje: string };
const huella = (texto: string) => createHash('sha256').update(texto, 'utf8').digest('hex');
export const clave = ({ normaId, blockId }: Pick<Previa, 'normaId' | 'blockId'>) => `${normaId}|${blockId}`;

/** E1, E2… siguen el orden de versionesPrevias. Sin una versión con la huella exacta no hay reconstrucción. */
export function reconstruirFuentes(previas: readonly Previa[], versiones: ReadonlyMap<string, readonly string[]>): Fuente[] | undefined {
  if (previas.length > MAX_EVIDENCIA || new Set(previas.map(clave)).size !== previas.length) return undefined;
  const fuentes: Fuente[] = [];
  for (const [i, previa] of previas.entries()) {
    const textos = versiones.get(clave(previa));
    if (!textos) return undefined;
    const texto = textos.find(t => huella(t) === previa.huellaPasaje);
    if (texto === undefined) return undefined;
    fuentes.push({ ref: `E${i + 1}`, texto, otrasVersiones: textos.filter(t => t !== texto) });
  }
  return fuentes;
}

type Linea = { motivo: string; texto: string };
type Respuesta = {
  caseId: string; versionesPrevias?: Previa[];
  diagnosticoAuditoria?: { lineasRetiradas?: Linea[] };
};
export type Informe = { lote: string; replica: number; verificador?: boolean; respuestas: Respuesta[] };

type Fila = Linea & Partial<Clasificacion | { clase: 'no_reconstruible' }>
  & { lote: string; replica: number; caseId: string; breves?: ReturnType<typeof citasBreves> };

function filasDeRespuesta(informe: Informe, r: Respuesta, lineas: readonly Linea[], fuentes: Fuente[] | undefined): Fila[] {
  return lineas.map(({ motivo, texto }) => {
    const base = { lote: informe.lote, replica: informe.replica, caseId: r.caseId, motivo, texto };
    if (motivo === 'cita_corta') return { ...base, breves: citasBreves(texto) };
    if (motivo !== 'cita_no_literal') return base;
    if (!fuentes) return { ...base, clase: 'no_reconstruible' as const };
    const clasificar = informe.verificador === true ? clasificarSinNumeracion : clasificarCitaNoLiteral;
    return { ...base, ...clasificar(texto, fuentes) };
  });
}

function contar(filas: readonly Fila[]) {
  const recuento: Record<string, number> = {};
  for (const { motivo, clase } of filas) {
    const k = clase ? `${motivo}/${clase}` : motivo;
    recuento[k] = (recuento[k] ?? 0) + 1;
  }
  return recuento;
}

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

function replicaValida(x: unknown): x is { replica: number; casos: Record<string, { etapa: string }> } {
  return esObjeto(x) && Number.isInteger(x.replica) && esObjeto(x.casos)
    && Object.values(x.casos).every(c => esObjeto(c) && typeof c.etapa === 'string');
}

/** Réplica y caso de las abstenciones que retiradas-terna.py atribuye a la auditoría, como «réplica|caseId». */
export function atribuidas(salida: unknown): Set<string> {
  const replicas = esObjeto(salida) ? salida.replicas : undefined;
  if (!Array.isArray(replicas) || !replicas.every(replicaValida)) throw new Error('salida de retiradas-terna.py mal formada');
  return new Set(replicas.flatMap(({ replica, casos }) =>
    Object.entries(casos).flatMap(([caseId, { etapa }]) => (etapa === 'auditoria' ? [`${replica}|${caseId}`] : []))));
}

export type LeerVersiones = (previas: readonly Previa[]) => Promise<ReadonlyMap<string, readonly string[]>>;

/** Con filtro, solo las respuestas cuya «réplica|caseId» figura en él; sin filtro, todas las que traen textos. */
export async function clasificarInformes(informes: readonly Informe[], leer: LeerVersiones, filtro?: ReadonlySet<string>) {
  const filas: Fila[] = [];
  for (const informe of informes) {
    for (const r of informe.respuestas) {
      const lineas = r.diagnosticoAuditoria?.lineasRetiradas;
      if (!lineas || filtro?.has(`${informe.replica}|${r.caseId}`) === false) continue;
      const previas = r.versionesPrevias ?? [];
      filas.push(...filasDeRespuesta(informe, r, lineas, reconstruirFuentes(previas, await leer(previas))));
    }
  }
  return { recuento: contar(filas), filas };
}
