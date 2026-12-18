// NUEVO-PORQUE: la regla de la terna de A2d y HECHOPREGUNTA necesita saber qué graba el evaluador en
// `veredictoVerificador` cuando HECHOPREGUNTA se abstiene con el verificador en true (laboratorio, 18/12).
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { ejecutarEvaluacion } from '../../eval/run';
import type { IsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import type { LlmProvider } from '../../src/llm/provider';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import { createRunQuestion, type RunDeps } from '../../src/pipeline/run';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import type { SourceConnector } from '../../src/sources/types';
import { casoMuestra } from './datos';

const SALIDA_ENV = process.env.HECHO_VEREDICTO_SALIDA;

async function ejecutarConDobles(pregunta: string, autonoma: string, responde: boolean) {
  const base = casoMuestra(0);
  const caso = { ...base, pregunta };
  const plan = {
    standaloneQuestion: autonoma, ambito: 'civil', refDate: caso.fecha_referencia,
    normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
    keyTerms: ['duración', 'arrendamiento'],
  };
  const verificacion = {
    responde, refs: responde ? ['E1'] : [], motivo: 'Doble del verificador',
    fragmento: responde ? 'La duración del arrendamiento será libremente pactada por las partes.' : '',
  };
  // Sin redactor: si el pipeline llegara a redactar, la tercera llamada falla y el informe lo delata.
  const complete = vi.fn<LlmProvider['complete']>()
    .mockResolvedValueOnce(JSON.stringify(plan))
    .mockResolvedValueOnce(JSON.stringify(verificacion))
    .mockRejectedValue(new Error('el redactor no debía llamarse'));
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'hecho-'));
  const contenido = JSON.stringify(caso);
  await writeFile(join(dir, 'casos.jsonl'), contenido);
  await writeFile(join(dir, 'PRERREGISTRO.md'), `# Sello\n\nsha256: ${createHash('sha256').update(contenido).digest('hex')}\n`);
  try {
    const informe = await ejecutarEvaluacion({
      casosPath: join(dir, 'casos.jsonl'), prerregistroPath: join(dir, 'PRERREGISTRO.md'), umbral: 0.3, salidaDir: dir,
      revisionGit: 'a'.repeat(40), ahora: () => new Date('2024-06-07T08:09:10Z'),
      crearRunQuestion: (hoy, connector) => createRunQuestion({
        llm: { complete }, connectors: [connector], today: () => hoy,
        failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true,
      }),
    });
    const guardado = JSON.parse(await readFile(join(dir, informe.archivo), 'utf8'));
    return { informe: guardado, llamadas: complete.mock.calls.length };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const HECHO = '¿Firmaron los arrendadores el contrato de arrendamiento?';
const DEBER = '¿Deben firmar los arrendadores el contrato de arrendamiento?';

const DEBERES = new Map([
  ['sin-lsc-firma', '¿Deben firmar todos los administradores las cuentas efectivamente depositadas?'],
  ['sin-et-acta', '¿Debe firmar la trabajadora el mutuo acuerdo de extinción?'],
]);

/** El planificador convierte en deber la pregunta de hecho de los dos casos objetivo; el verificador siempre responde. */
function responder(casos: { id: string; pregunta: string; fecha_referencia: string }[]) {
  return ({ system, messages }: { system: string; messages: { content: string }[] }) => {
    const ultimo = messages.at(-1)?.content ?? '';
    if (system === PLANNER_SYSTEM) {
      const caso = casos.find(c => ultimo.includes(c.pregunta))!;
      return JSON.stringify({
        standaloneQuestion: DEBERES.get(caso.id) ?? caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia,
        normasCandidatas: [], searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }],
        keyTerms: ['duración', 'arrendamiento'],
      });
    }
    if (system === VERIFIER_SYSTEM) {
      const texto = /\[E1\][^\n]*\n«([^»]*)/u.exec(ultimo)?.[1] ?? '';
      return JSON.stringify({ responde: true, refs: ['E1'], motivo: 'Doble', fragmento: texto.slice(0, 80).replace(/\s+\S*$/u, '') });
    }
    return 'Línea sin cita [E1]';
  };
}

test('batería v1.1 con dobles: HECHOPREGUNTA con el verificador en true graba null y publica la selección', { timeout: 120_000 }, async () => {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'hecho-v11-'));
  try {
    const casos = (await readFile('eval/cases/v1.1.jsonl', 'utf8')).split('\n').filter(Boolean)
      .map(l => JSON.parse(l) as { id: string; pregunta: string; fecha_referencia: string });
    const crear = (hoy: IsoDate, connector: SourceConnector, plan?: RunDeps['observarPlanEfectivoEval'], seleccion?: RunDeps['observarSeleccionEval']) =>
      createRunQuestion({
        llm: createFakeProvider(responder(casos)), connectors: [connector], today: () => hoy,
        failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true,
        ...(plan && { observarPlanEfectivoEval: plan }), ...(seleccion && { observarSeleccionEval: seleccion }),
      });
    const informe = await ejecutarEvaluacion({
      casosPath: 'eval/cases/v1.1.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md', salidaDir: dir, umbral: 0.3,
      revisionGit: 'a'.repeat(40), ahora: () => new Date('2024-06-07T08:09:10Z'), concurrencia: 4, crearRunQuestion: crear,
      verificador: true,
    });
    const guardado = JSON.parse(await readFile(join(dir, informe.archivo), 'utf8')) as {
      respuestas: Record<string, unknown>[]; resumen: { erroresTecnicos: number };
    };
    for (const id of DEBERES.keys()) {
      const x = guardado.respuestas.find(r => r.caseId === id);
      expect(x).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia', veredictoVerificador: null });
      // El verificador vio evidencia y aprobó: su selección y el plan se publican. El informe no guarda el mensaje.
      expect(x).toHaveProperty('seleccionVerificador');
      expect(x).toHaveProperty('planEfectivo');
      expect(x).not.toHaveProperty('message');
      expect((x as { bloquesPrevios: string[] }).bloquesPrevios.length).toBeGreaterThan(0);
    }
    // Ninguna otra respuesta lleva esa firma (sin_evidencia + null + selección): solo HECHOPREGUNTA la produce.
    const conFirma = guardado.respuestas.filter(r => r.reason === 'sin_evidencia' && r.veredictoVerificador === null
      && 'seleccionVerificador' in r).map(r => r.caseId);
    expect(conFirma.sort()).toStrictEqual([...DEBERES.keys()].sort());
    expect(guardado.resumen.erroresTecnicos).toBe(0);
    if (SALIDA_ENV) await writeFile(SALIDA_ENV, JSON.stringify(guardado));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('contraste: con el verificador en false se abstiene él primero y graba false', { timeout: 35_000 }, async () => {
  const { informe, llamadas } = await ejecutarConDobles(HECHO, DEBER, false);
  expect(llamadas).toBe(2);
  expect(informe.respuestas[0]).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia', veredictoVerificador: false });
});
