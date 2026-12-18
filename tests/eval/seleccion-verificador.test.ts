// NUEVO-PORQUE: la selección del verificador solo se observa y se publica con la batería pública v1.1 exacta.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { ejecutarEvaluacion } from '../../eval/run';
import type { IsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import type { VersionPrevia } from '../../src/pipeline/contrato';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import { createRunQuestion, type RunDeps } from '../../src/pipeline/run';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import type { SourceConnector } from '../../src/sources/types';

type Caso = { id: string; pregunta: string; fecha_referencia: string };

/** El verificador elige solo E1 y cita su primer fragmento: la selección debe ser el primer pasaje recogido. */
function responder(casos: Caso[]) {
  return ({ system, messages }: { system: string; messages: { content: string }[] }) => {
    const ultimo = messages.at(-1)?.content ?? '';
    if (system === PLANNER_SYSTEM) {
      const caso = casos.find(c => ultimo.includes(c.pregunta))!;
      return JSON.stringify({
        standaloneQuestion: caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia, normasCandidatas: [],
        searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }], keyTerms: ['duración', 'arrendamiento'],
      });
    }
    if (system === VERIFIER_SYSTEM) {
      const texto = /\[E1\][^\n]*\n«([^»]*)/u.exec(ultimo)?.[1] ?? '';
      const fragmento = texto.slice(0, 80).replace(/\s+\S*$/u, '');
      return JSON.stringify({ responde: true, refs: ['E1'], motivo: 'Prueba', fragmento });
    }
    return 'Línea sin cita [E1]';
  };
}

async function evaluar(casosPath: string, prerregistroPath: string, dir: string) {
  const casos = (await readFile(casosPath, 'utf8')).split('\n').filter(Boolean).map(l => JSON.parse(l) as Caso);
  const crear = vi.fn((hoy: IsoDate, connector: SourceConnector, _plan?: unknown, seleccion?: RunDeps['observarSeleccionEval']) =>
    createRunQuestion({
      llm: createFakeProvider(responder(casos)), connectors: [connector], today: () => hoy,
      failedRatioThreshold: 0.3, maxEvidence: 8, verificador: true, ...(seleccion && { observarSeleccionEval: seleccion }),
    }));
  const informe = await ejecutarEvaluacion({
    casosPath, prerregistroPath, salidaDir: dir, umbral: 0.3, revisionGit: 'a'.repeat(40),
    ahora: () => new Date('2024-06-07T08:09:10Z'), concurrencia: 4, crearRunQuestion: crear,
  });
  const publicado = JSON.parse(await readFile(join(dir, informe.archivo), 'utf8')) as {
    respuestas: { versionesPrevias?: VersionPrevia[]; seleccionVerificador?: unknown }[];
  };
  return { crear, respuestas: publicado.respuestas };
}

async function directorio() {
  await mkdir(join('tmp_codex', 'salidas'), { recursive: true });
  return mkdtemp(join('tmp_codex', 'salidas', 'seleccion-'));
}

test('la batería pública v1.1 publica la selección del verificador en el orden E1…En', { timeout: 120_000 }, async () => {
  const dir = await directorio();
  try {
    const { crear, respuestas } = await evaluar('eval/cases/v1.1.jsonl', 'eval/PRERREGISTRO.md', dir);
    expect(crear.mock.calls.every(llamada => typeof llamada[3] === 'function')).toBe(true);
    const conSeleccion = respuestas.filter(r => 'seleccionVerificador' in r);
    expect(conSeleccion.length).toBeGreaterThan(0);
    for (const r of conSeleccion) {
      const [primera] = r.versionesPrevias ?? [];
      expect(r.seleccionVerificador).toStrictEqual([
        { normaId: primera?.normaId, blockId: primera?.blockId, huellaPasaje: primera?.huellaPasaje },
      ]);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('con una batería privada llamada v1.1 no se pasa el observador ni sale el campo', { timeout: 120_000 }, async () => {
  const dir = await directorio();
  try {
    const publica = await readFile('eval/cases/v1.1.jsonl', 'utf8');
    const privada = publica.replaceAll('"pregunta":"', '"pregunta":"Privada. ');
    expect(privada).not.toBe(publica);
    const casosPath = join(dir, 'v1.1.jsonl');
    const prerregistroPath = join(dir, 'PRERREGISTRO.md');
    await writeFile(casosPath, privada);
    await writeFile(prerregistroPath, `# Sello\n\n## v1.1\n\nsha256: ${createHash('sha256').update(privada).digest('hex')}\n`);
    const { crear, respuestas } = await evaluar(casosPath, prerregistroPath, dir);
    expect(crear).toHaveBeenCalled();
    expect(crear.mock.calls.every(llamada => llamada.length === 2)).toBe(true);
    expect(respuestas.some(r => 'seleccionVerificador' in r)).toBe(false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
