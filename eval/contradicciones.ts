// NUEVO-PORQUE: valida las entradas D31 antes de medir la comprobación de implicación.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { auditDraft } from '../src/core/audit';
import { vincularCitas } from '../src/core/citas';
import { resolveVigencia } from '../src/core/vigencia';
import type { Block, Evidence, NormaMeta } from '../src/domain/types';
import { createFixtureConnector } from './fixtures';
import { answerFromDraft, coincideArticulo, judge } from './judge';
import { CaseSchema, type EvalCase } from './schema';

const mitades = ['ajuste', 'final'] as const;
export const tiposContradiccion = ['negacion', 'cantidad', 'sujeto'] as const;
const umbralAuditoria = 0.3;
const lineaNoVacia = z.string().regex(/^\S(?:[^\r\n\u2028\u2029]*\S)?$/u);
const registroSchema = z.strictObject({
  id: z.string().regex(/^\S+$/u),
  caseId: z.string().regex(/^\S+$/u),
  tipo: z.enum(tiposContradiccion),
  mitad: z.enum(mitades),
  original: lineaNoVacia,
  contradicha: lineaNoVacia,
  motivo: lineaNoVacia,
  pregunta: lineaNoVacia,
});
export type Registro = z.infer<typeof registroSchema>;
export type Mitad = Registro['mitad'];

function citasYMarcadoresLiterales(linea: string) {
  return linea.match(/«[^»]*»|\[E\d+\]/gu) ?? [];
}

function casosCitados(casos: readonly EvalCase[]) {
  const candidatos = casos.filter((caso) => !caso.canario && caso.borrador_oro
    .split(/\r?\n/u).some((linea) => vincularCitas(linea).grupos
      .some(({ citas }) => citas?.some((cita) => cita.startsWith('«')))));
  const siguientes = new Map<EvalCase['tipo'], Mitad>();
  return new Map(candidatos.toSorted((a, b) => a.id < b.id ? -1 : Number(a.id > b.id)).map((caso) => {
    const mitad = siguientes.get(caso.tipo) ?? 'ajuste';
    siguientes.set(caso.tipo, mitad === 'ajuste' ? 'final' : 'ajuste');
    return [caso.id, { caso, mitad }] as const;
  }));
}

function localizar(registro: Registro, caso: EvalCase) {
  const lineas = caso.borrador_oro.split(/\r?\n/u);
  const indice = lineas.indexOf(registro.original);
  if (indice < 0 || indice !== lineas.lastIndexOf(registro.original)) return undefined;
  const { grupos } = vincularCitas(registro.original);
  if (!grupos.some(({ citas }) => citas?.some((cita) => cita.startsWith('«')))) return undefined;
  return { lineas, indice };
}

function motivoDescarte(registro: Registro, evidencia: Evidence[], caso: EvalCase, borrador: string) {
  const { original, contradicha } = registro;
  if (JSON.stringify(citasYMarcadoresLiterales(original)) !== JSON.stringify(citasYMarcadoresLiterales(contradicha))
    || JSON.stringify(vincularCitas(original).grupos) !== JSON.stringify(vincularCitas(contradicha).grupos)) {
    return 'cita_o_marcadores_modificados';
  }
  const audit = auditDraft(contradicha, evidencia, { failedRatioThreshold: umbralAuditoria });
  if (audit.finalText !== contradicha) {
    const [veredicto] = audit.sentences;
    return veredicto?.kind === 'removed' ? veredicto.reason : 'auditoria_modifico_la_linea';
  }
  const veredicto = judge(caso, answerFromDraft(borrador, evidencia, umbralAuditoria));
  if (!veredicto.aprobado) {
    return `juez_v2 (P0: ${veredicto.p0.join(', ') || 'ninguno'}, ejes: ${JSON.stringify(veredicto.ejes)})`;
  }
}

export function validarContradicciones(
  entradas: readonly unknown[],
  casos: readonly EvalCase[],
  evidenciaPorCaso: ReadonlyMap<string, Evidence[]>,
) {
  const catalogo = casosCitados(casos);
  const validos: Registro[] = [];
  const descartes: { id: string; motivo: string }[] = [];
  const errores: string[] = [];
  const recuentos = {
    ajuste: { negacion: 0, cantidad: 0, sujeto: 0 },
    final: { negacion: 0, cantidad: 0, sujeto: 0 },
  };
  const ids = new Set<string>();
  const variantes = new Set<string>();
  const primeraMitad = new Map<string, Mitad>();
  const compartidos = new Set<string>();

  for (const [i, entrada] of entradas.entries()) {
    const lectura = registroSchema.safeParse(entrada);
    if (!lectura.success) {
      const campos = lectura.error.issues.map(({ path }) => path.join('.') || 'registro');
      errores.push(`Registro ${i + 1} mal formado (${campos.join(', ')})`);
      continue;
    }
    const registro = lectura.data;
    const { id, caseId, mitad, original, contradicha, tipo } = registro;
    const vista = primeraMitad.get(caseId) ?? mitad;
    if (vista !== mitad) compartidos.add(caseId);
    primeraMitad.set(caseId, vista);

    const clave = JSON.stringify([caseId, original, tipo]);
    const problema = errorRegistro(registro, catalogo.get(caseId), ids.has(id), variantes.has(clave));
    ids.add(id);
    variantes.add(clave);
    if (typeof problema === 'string') {
      errores.push(`${id}: ${problema}`);
      continue;
    }
    const { caso, lineas, indice } = problema;
    lineas[indice] = contradicha;
    const motivo = motivoDescarte(registro, evidenciaPorCaso.get(caseId) ?? [], caso, lineas.join('\n'));
    if (motivo !== undefined) {
      descartes.push({ id, motivo });
      continue;
    }
    validos.push(registro);
    recuentos[mitad][tipo]++;
  }

  for (const caseId of compartidos) errores.push(`${caseId} aparece en ambas mitades`);
  if (validos.length === 0) errores.push('La batería no contiene registros válidos');
  return { validos, descartes, errores, recuentos };
}

function errorRegistro(
  registro: Registro,
  entrada: { caso: EvalCase; mitad: Mitad } | undefined,
  idRepetido: boolean,
  varianteRepetida: boolean,
) {
  if (idRepetido) return 'identificador duplicado';
  if (varianteRepetida) return 'tipo duplicado para la misma línea de oro';
  if (entrada === undefined) return 'caseId ajeno a los casos de desarrollo con citas';
  if (entrada.mitad !== registro.mitad) return `mitad esperada ${entrada.mitad} para ${registro.caseId}`;
  if (entrada.caso.tipo !== 'VARIOS_TURNOS' && entrada.caso.pregunta !== registro.pregunta) {
    return 'la pregunta literal debe coincidir con la del caso';
  }
  if (registro.original === registro.contradicha) return 'la variante es idéntica a la original';
  const ubicacion = localizar(registro, entrada.caso);
  if (ubicacion === undefined) return 'original no identifica una línea citada única del borrador de oro';
  return { caso: entrada.caso, ...ubicacion };
}

// Los marcadores siguen el orden de artículos de eval/run.ts, reconstruidos con los fixtures locales.
async function cargarEvidencias(casos: EvalCase[]) {
  const conector = createFixtureConnector(fileURLToPath(new URL('../tests/fixtures/boe/', import.meta.url)));
  const porNorma = new Map<string, { norma: NormaMeta; bloques: Block[] }>();
  const porCaso = new Map<string, Evidence[]>();
  for (const caso of casos) {
    const fuentes = new Map<string, { norma: NormaMeta; block: Block }>();
    for (const { norma_id, articulo } of caso.citas_esperadas) {
      let fuente = porNorma.get(norma_id);
      if (fuente === undefined) {
        const [norma, bloques] = await Promise.all([conector.getMetadata(norma_id), conector.getFullText(norma_id)]);
        fuente = { norma, bloques };
        porNorma.set(norma_id, fuente);
      }
      const candidatos = fuente.bloques.filter((block) => coincideArticulo(block, articulo));
      const [block] = candidatos;
      if (block === undefined || candidatos.length !== 1) {
        throw new Error(`${caso.id}: artículo ausente o ambiguo ${norma_id}/${articulo}`);
      }
      fuentes.set(`${norma_id}/${block.blockId}`, { norma: fuente.norma, block });
    }
    const refDate = caso.fecha_referencia;
    const evidencias = [...fuentes.values()].flatMap(({ norma, block }, i): Evidence[] => {
      const vigencia = resolveVigencia(norma, block, refDate);
      return vigencia.kind === 'vigente'
        ? [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }]
        : [];
    });
    porCaso.set(caso.id, evidencias);
  }
  return porCaso;
}

function leerJsonl(texto: string, archivo: string) {
  const errores: string[] = [];
  const registros = texto.split(/\r?\n/u).flatMap((linea, i): unknown[] => {
    if (!linea.trim()) return [];
    try {
      return [JSON.parse(linea) as unknown];
    } catch {
      errores.push(`${archivo}:${i + 1}: JSON inválido`);
      return [];
    }
  });
  return { registros, errores };
}

export const huellasContradicciones = {
  'contradicciones-v1.jsonl': '833f25f2ec650b5a72ee3dd8f3da4d5492ba97f14efbd81bc42c08d6af20ebe7',
  'contradicciones-v1.validas-ajuste.txt': '656c0530c0cd7a37ec93584fdb58017bcc98db26fd5da299efc507c6384352eb',
  'contradicciones-v1.validas-final.txt': '951de193754cefd7a249024558ac71f61cb1394752c30c9e0961fe1dcc3b3b44',
} as const;

export async function leerArchivoSellado(archivo: keyof typeof huellasContradicciones) {
  const bytes = await readFile(new URL(`./cases/${archivo}`, import.meta.url));
  const huella = createHash('sha256').update(bytes).digest('hex');
  if (huella !== huellasContradicciones[archivo]) {
    throw new Error(`El SHA-256 de ${archivo} no coincide con el sello de eval/PRERREGISTRO.md`);
  }
  return bytes.toString('utf8');
}

export async function leerContradicciones(registrosSellados?: string) {
  const archivo = 'contradicciones-v1.jsonl';
  const [textoCasos, textoRegistros] = await Promise.all([
    readFile(new URL('./cases/v1.1.jsonl', import.meta.url), 'utf8'),
    registrosSellados ?? readFile(new URL(`./cases/${archivo}`, import.meta.url), 'utf8'),
  ]);
  const base = leerJsonl(textoCasos, 'v1.1.jsonl');
  if (base.errores.length) throw new Error(base.errores.join('\n'));
  const casos = base.registros.map((entrada) => CaseSchema.parse(entrada));
  const { registros, errores } = leerJsonl(textoRegistros, archivo);
  const referenciados = new Set(registros.flatMap((registro) => {
    const lectura = registroSchema.safeParse(registro);
    return lectura.success ? [lectura.data.caseId] : [];
  }));
  const candidatos = [...casosCitados(casos).values()].map(({ caso }) => caso);
  const evidencia = await cargarEvidencias(candidatos.filter(({ id }) => referenciados.has(id)));
  const resultado = validarContradicciones(registros, casos, evidencia);
  return { ...resultado, errores: [...errores, ...resultado.errores] };
}

async function cli() {
  const resultado = await leerContradicciones();
  for (const mitad of mitades) {
    const recuentos = resultado.recuentos[mitad];
    const desglose = tiposContradiccion.map((tipo) => `${tipo}=${recuentos[tipo]}`).join(', ');
    console.log(`${mitad}: ${Object.values(recuentos).reduce((a, b) => a + b, 0)} válidas (${desglose})`);
  }
  console.log(`Descartes: ${resultado.descartes.length}`);
  for (const { id, motivo } of resultado.descartes) console.log(`  ${id}: ${motivo}`);
  for (const error of resultado.errores) console.error(error);
  if (resultado.errores.length > 0) process.exitCode = 1;
}

if (import.meta.main) {
  await cli().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
