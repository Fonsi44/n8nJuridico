// NUEVO-PORQUE: #0331, el chat confirmaba una premisa («Sí, la premisa es correcta») cuya cifra contradice su propia
// cita. Se quita solo el marcador de confirmación; la cita y el resto de la línea quedan igual (coordinadora, 18/12).
import type { AuditResult } from '../core/audit';
import { normalizeText } from '../core/normalize';

// Copia reducida del extractor de cifras de src/core/audit.ts, que no lo exporta y no se toca. Una prueba de tabla
// la compara con el auditor (tests/pipeline/premisa.test.ts) para que no derive.
const CARDINALES = new Map([
  ['uno', '1'], ['dos', '2'], ['tres', '3'], ['cuatro', '4'], ['cinco', '5'],
  ['seis', '6'], ['siete', '7'], ['ocho', '8'], ['nueve', '9'], ['diez', '10'],
  ['doce', '12'], ['quince', '15'], ['veinte', '20'], ['treinta', '30'],
]);
const DIGITOS = /[+\-−]?(?:\d+(?:(?:[.,]| (?=\d{3}(?!\d)))\d+)*|[.,]\d+)/u.source;
const PREFIJO_COMPUESTO = /(?<!(?:^|[^\p{L}\p{N}])(?:(?:veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y|ciento|(?:(?:dos|tres|cuatro|seis|sete|ocho|nove)cient|quinient)[oa]s|mil|(?:[mb]|tr|cuatr|quint|sext|sept|oct|non|dec)ill(?:ón|ones)) )/u.source;
const CIFRA = new RegExp(
  String.raw`(?<![\p{L}\p{N}]|\d[.,])(${DIGITOS}|${PREFIJO_COMPUESTO}(?:${[...CARDINALES.keys()].join('|')}))(?: *%| +(días|meses|años|euros|por ciento))(?![\p{L}\p{N}])`,
  'giu',
);

function normalizarNumero(numero: string): string {
  const sinEspacios = numero.replaceAll(' ', '').replace('−', '-')
    .replace(/^([+-]?)(?=[.,])/u, (_, signo: string) => `${signo}0`);
  const sinMiles = sinEspacios
    .replace(/^([+-]?[1-9]\d{0,2}(?:\.\d{3})+)(,\d+)?$/u, (_, entero: string, decimal: string = '') => entero.replaceAll('.', '') + decimal)
    .replace(/^([+-]?[1-9]\d{0,2}(?:,\d{3})+)(\.\d+)$/u, (_, entero: string, decimal: string) => entero.replaceAll(',', '') + decimal);
  const partes = /^([+-]?)(\d+)(?:[,.](\d+))?$/u.exec(sinMiles);
  if (partes === null) return numero;
  const [, signo, entero = '', decimal = ''] = partes;
  const magnitud = `${entero.replace(/^0+(?=\d)/u, '')}.${decimal.replace(/0+$/u, '')}`;
  return signo === '-' && magnitud !== '0.' ? `-${magnitud}` : magnitud;
}

/** Cifras con unidad, normalizadas como las compara el auditor: «4. años», «3000. euros», «10. %». */
export function cifras(texto: string): string[] {
  return Array.from(normalizeText(texto.replace(/[–—‐‑]/gu, ' ')).toLowerCase().matchAll(CIFRA), ([, numero = '', unidad = '%']) =>
    `${normalizarNumero(CARDINALES.get(numero) ?? numero)} ${unidad === 'por ciento' ? '%' : unidad}`);
}

const unidad = (cifra: string) => cifra.slice(cifra.indexOf(' ') + 1);

// Marcadores de confirmación al principio de la línea, con su signo. «Si,» sin tilde es un condicional.
const CONFIRMACION = /^(?:Sí, la premisa es (?:correcta|cierta|exacta)|La premisa es (?:correcta|cierta|exacta)|Es (?:correcto|cierto|exacto)|Correcto|Cierto|Exacto|Así es|Efectivamente|Sí)[:,.]\s*/u;

/**
 * Las citas contradicen la pregunta si, en alguna unidad, la pregunta trae cifras, las citas también y no comparten
 * ninguna. Con «Llevo 3 años… ¿son cinco años?» y una cita de cinco años, la cifra incidental no dispara.
 */
function contradice(pregunta: string, linea: string): boolean {
  const citadas = cifras(Array.from(linea.matchAll(/«([^»]*)»/gu), ([, cita]) => cita).join(' '));
  const preguntadas = cifras(pregunta);
  return preguntadas.some(cifra => citadas.some(citada => unidad(citada) === unidad(cifra))
    && !preguntadas.some(otra => unidad(otra) === unidad(cifra) && citadas.includes(otra)));
}

/**
 * Quita el marcador de confirmación, y los que le sigan («Sí, es correcto:»), si la pregunta trae una cifra con
 * unidad que las citas de la línea contradicen. Si no, devuelve la línea igual.
 */
export function quitarConfirmacionContradicha(pregunta: string, linea: string): string {
  if (!CONFIRMACION.test(linea) || !contradice(pregunta, linea)) return linea;
  let resto = linea;
  for (let marcador = CONFIRMACION.exec(resto); marcador; marcador = CONFIRMACION.exec(resto)) {
    const siguiente = resto.slice(marcador[0].length);
    resto = siguiente.charAt(0).toLocaleUpperCase('es') + siguiente.slice(1);
  }
  return resto;
}

/** Aplica la regla a cada frase aprobada y rehace el texto final con ellas, como lo compone el auditor. */
export function corregirConfirmaciones(pregunta: string, audit: AuditResult): AuditResult {
  const sentences = audit.sentences.map(frase => frase.kind === 'ok'
    ? { ...frase, text: quitarConfirmacionContradicha(pregunta, frase.text) } : frase);
  const finalText = audit.finalText.split('\n').map(linea => quitarConfirmacionContradicha(pregunta, linea)).join('\n');
  return { ...audit, sentences, finalText };
}
