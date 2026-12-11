// NUEVO-PORQUE: el auditor y el juez deben vincular y cotejar las mismas citas por marcador.
import type { BlockVersion, Evidence, IsoDate } from '../domain/types';
import { sinEtiquetas } from './normalize';
import { verifyQuote } from './quotes';
import { resolveVigencia } from './vigencia';

const CIERRES = new Map([
  ['«', '»'], ['“', '”'], ['„', '”'], ['"', '"'], ['‘', '’'],
]);

function extraerCitas(texto: string): string[] | null {
  const citas: string[] = [];
  const cierres: string[] = [];
  let inicio = 0;
  for (let i = 0; i < texto.length; i++) {
    const signo = texto.charAt(i);
    if (signo === cierres.at(-1)) {
      cierres.pop();
      if (cierres.length === 0 && texto.slice(inicio + 1, i).trim() !== '') {
        citas.push(texto.slice(inicio, i + 1));
      }
    } else {
      const cierre = CIERRES.get(signo);
      if (cierre === undefined || (signo === '‘' && cierres.length === 0)) continue;
      if (cierres.length === 0) inicio = i;
      cierres.push(cierre);
    }
  }
  // Si el marcador corta una cita, no puede aprovechar otra que se cerró antes.
  return cierres.length === 0 ? citas : null;
}

export function vincularCitas(linea: string) {
  const texto = sinEtiquetas(linea);
  let desde = 0;
  const tramos = Array.from(texto.matchAll(/(?:\[E\d+\]\s*)+/gu), (marca) => {
    const [marcadores] = marca;
    const tramo = texto.slice(desde, marca.index);
    const citas = extraerCitas(tramo);
    desde = marca.index + marcadores.length;
    const refs = Array.from(marcadores.matchAll(/\[(E\d+)\]/gu), ([, ref]) => ref ?? '');
    return { texto: tramo, grupo: { citas, refs } };
  });
  const grupos = tramos.map(({ grupo }) => grupo);
  const resto = texto.slice(desde);
  const citasSueltas = extraerCitas(resto);
  const citaSuelta = citasSueltas === null || citasSueltas.length > 0;
  return { grupos, tramos, finalRespaldado: !citaSuelta && /^\p{P}*$/u.test(resto.trim()), citaSuelta };
}

type FalloCita = 'sin_cita' | 'cita_corta' | 'cita_no_literal';

export function cotejarGrupo(
  citas: string[] | null,
  fuentes: (Evidence | undefined)[],
): { literales: boolean[]; fallo: FalloCita | undefined } {
  const literales = fuentes.map(() => false);
  if (citas === null || citas.length === 0) return { literales, fallo: 'sin_cita' };

  for (const cita of citas) {
    const resultados = fuentes.map((fuente) => fuente && verifyQuote(cita, fuente.version.text));
    if (!resultados.some((resultado) => resultado?.ok)) {
      const fallo: FalloCita = resultados.some((r) => r?.ok === false && r.reason === 'too_short')
        ? 'cita_corta' : 'cita_no_literal';
      return { literales: literales.fill(false), fallo };
    }
    resultados.forEach((resultado, i) => { if (resultado?.ok) literales[i] = true; });
  }
  return { literales, fallo: literales.every(Boolean) ? undefined : 'cita_no_literal' };
}

export function evidenciasPorRef(evidence: Evidence[]): ReadonlyMap<string, Evidence | undefined> {
  const fuentes = new Map<string, Evidence | undefined>();
  for (const e of evidence) {
    const identificada = e.norma.id === e.block.normaId && e.norma.source === e.block.source && e.block.blockId !== '';
    fuentes.set(e.ref, identificada && !fuentes.has(e.ref) ? e : undefined);
  }
  return fuentes;
}

function mismaVersion(a: BlockVersion, b: BlockVersion): boolean {
  return a.fechaVigencia === b.fechaVigencia && a.fechaPublicacion === b.fechaPublicacion
    && a.idNorma === b.idNorma && a.text === b.text;
}

export function evidenciaVigente({ norma, block, version }: Evidence, fecha: IsoDate): boolean {
  const vigente = resolveVigencia(norma, block, fecha);
  return vigente.kind === 'vigente' && mismaVersion(vigente.version, version);
}
