// NUEVO-PORQUE: filtra las líneas del borrador según su respaldo y calcula cuándo abstenerse.
import type { Evidence } from '../domain/types';
import { cotejarGrupo, evidenciasPorRef, evidenciaVigente, vincularCitas } from './citas';
import { normalizeText } from './normalize';
import { verifyQuote } from './quotes';

export type SentenceVerdict =
  | { kind: 'ok'; text: string; refs: string[] }
  | { kind: 'removed'; text: string; reason: 'sin_marcador' | 'ref_inexistente' | 'no_vigente' | 'sin_cita' | 'cita_no_literal' | 'cita_corta' | 'cifra_sin_respaldo' };

export interface AuditResult {
  sentences: SentenceVerdict[];
  failedRatio: number;
  abstain: boolean;
  finalText: string;
}

// Repertorio histórico de cardinales escritos con letras que comprueba el auditor.
const CARDINALES = new Map([
  ['uno', '1'], ['dos', '2'], ['tres', '3'], ['cuatro', '4'], ['cinco', '5'],
  ['seis', '6'], ['siete', '7'], ['ocho', '8'], ['nueve', '9'], ['diez', '10'],
  ['doce', '12'], ['quince', '15'], ['veinte', '20'], ['treinta', '30'],
]);
const DIGITOS = /[+\-−]?(?:\d+(?:(?:[.,]| (?=\d{3}(?!\d)))\d+)*|[.,]\d+)/u.source;
// Los cardinales compuestos quedan fuera del repertorio, incluido su último componente.
const PREFIJO_COMPUESTO = /(?<!(?:^|[^\p{L}\p{N}])(?:(?:veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y|ciento|(?:(?:dos|tres|cuatro|seis|sete|ocho|nove)cient|quinient)[oa]s|mil|(?:[mb]|tr|cuatr|quint|sext|sept|oct|non|dec)ill(?:ón|ones)) )/u.source;
const CIFRA = new RegExp(
  String.raw`(?<![\p{L}\p{N}]|\d[.,])(${DIGITOS}|${PREFIJO_COMPUESTO}(?:${[...CARDINALES.keys()].join('|')}))(?: *%| +(días|meses|años|euros|por ciento))(?![\p{L}\p{N}])`,
  'giu',
);

function normalizarNumero(numero: string): string {
  const sinEspacios = numero.replaceAll(' ', '').replace('−', '-')
    .replace(/^([+-]?)(?=[.,])/u, (_, signo: string) => `${signo}0`);
  // El punto agrupa miles en español. La coma agrupa miles en la variante con punto decimal explícito.
  const sinMiles = sinEspacios
    .replace(/^([+-]?[1-9]\d{0,2}(?:\.\d{3})+)(,\d+)?$/u, (_, entero: string, decimal: string = '') => entero.replaceAll('.', '') + decimal)
    .replace(/^([+-]?[1-9]\d{0,2}(?:,\d{3})+)(\.\d+)$/u, (_, entero: string, decimal: string) => entero.replaceAll(',', '') + decimal);
  const partes = /^([+-]?)(\d+)(?:[,.](\d+))?$/u.exec(sinMiles);
  if (partes === null) return numero;
  const [, signo, entero = '', decimal = ''] = partes;
  const magnitud = `${entero.replace(/^0+(?=\d)/u, '')}.${decimal.replace(/0+$/u, '')}`;
  return signo === '-' && magnitud !== '0.' ? `-${magnitud}` : magnitud;
}

function textoParaCifras(texto: string): string {
  // Las rayas que separan incisos no son signos aritméticos.
  return normalizeText(texto.replace(/[–—‐‑]/gu, ' '));
}

function cifras(texto: string): string[] {
  return Array.from(textoParaCifras(texto).toLowerCase().matchAll(CIFRA), ([, numero = '', unidad = '%']) =>
    `${normalizarNumero(CARDINALES.get(numero) ?? numero)} ${unidad === 'por ciento' ? '%' : unidad}`);
}

function delimitarCifras(texto: string): string {
  return textoParaCifras(texto).replaceAll('\0', '').replace(CIFRA, '\0$&\0');
}

function cifrasRespaldadas(texto: string, citas: string[] | null, fuentes: (Evidence | undefined)[]): boolean {
  const cantidades = cifras(texto);
  if (cantidades.length === 0) return true;

  // El cotejo literal permite recortar fragmentos. Los delimitadores exigen que la cifra citada
  // conserve sus dos bordes en el original, incluso cuando abre o cierra un fragmento.
  const originales = fuentes.flatMap((fuente) => fuente ? [delimitarCifras(fuente.version.text)] : []);
  const completas = (citas ?? []).filter((cita) => {
    const delimitada = delimitarCifras(cita);
    return originales.some((original) => verifyQuote(delimitada, original).ok);
  });
  const respaldo = new Set(completas.flatMap(cifras));
  return cantidades.every((cifra) => respaldo.has(cifra));
}

function auditarLinea(text: string, evidencias: ReturnType<typeof evidenciasPorRef>): SentenceVerdict {
  const { grupos, tramos, finalRespaldado, citaSuelta } = vincularCitas(text);
  const refs = [...new Set(grupos.flatMap((grupo) => grupo.refs))];
  if (refs.length === 0) return { kind: 'removed', text, reason: 'sin_marcador' };

  const citadas: Evidence[] = [];
  for (const ref of refs) {
    const evidencia = evidencias.get(ref);
    if (evidencia === undefined) return { kind: 'removed', text, reason: 'ref_inexistente' };
    citadas.push(evidencia);
  }
  if (!citadas.every((e) => evidenciaVigente(e, e.refDate))) return { kind: 'removed', text, reason: 'no_vigente' };

  for (const { citas, refs } of grupos) {
    const { fallo } = cotejarGrupo(citas, refs.map((ref) => evidencias.get(ref)));
    if (fallo !== undefined) return { kind: 'removed', text, reason: fallo };
  }
  if (citaSuelta) return { kind: 'removed', text, reason: 'cita_no_literal' };
  if (!finalRespaldado) return { kind: 'removed', text, reason: 'sin_marcador' };

  if (!tramos.every(({ texto, grupo }) => cifrasRespaldadas(texto, grupo.citas, grupo.refs.map((ref) => evidencias.get(ref))))) {
    return { kind: 'removed', text, reason: 'cifra_sin_respaldo' };
  }

  return { kind: 'ok', text, refs };
}

export function auditDraft(draft: string, evidence: Evidence[], opts: { failedRatioThreshold: number }): AuditResult {
  const evidencias = evidenciasPorRef(evidence);
  const lineas = draft.split('\n').map((linea) => linea.trim()).filter(Boolean);
  const sentences = lineas.map((linea) => auditarLinea(linea, evidencias));
  const aprobadas = sentences.filter((veredicto) => veredicto.kind === 'ok');
  const failedRatio = sentences.length === 0 ? 0 : (sentences.length - aprobadas.length) / sentences.length;
  const abstain = aprobadas.length === 0 || failedRatio > opts.failedRatioThreshold;
  const finalText = abstain ? '' : aprobadas.map(({ text }) => text).join('\n');
  return { sentences, failedRatio, abstain, finalText };
}
