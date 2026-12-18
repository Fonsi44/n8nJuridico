// Medición sin API de la causa «norma»: ¿entra la norma del oro si la búsqueda sigue tras llenar el cupo de 8?
// Monta runQuestion real (src/pipeline/run.ts, sin tocarlo) con un proveedor falso que devuelve el plan de planEfectivo
// y el conector Postgres local. Ningún modelo, ninguna red.
// - Control: con maxEvidence = 8, los eventos «candidata» y «evidencia» reproducen candidatasPipeline y bloquesPrevios.
//   Se guardan en «ocho»: en un árbol con un cambio de búsqueda son la variante que se compara con el informe.
// - Ampliada: con maxEvidence muy alto la búsqueda solo para en MAX_NORMS (5) o al agotar las búsquedas; el orden de
//   visita es el mismo, así que N = 3 y 4 son sus prefijos.
// - Por cada candidata ampliada, la lista completa de bloques que aportan evidencia con la selección actual y con A2d.
// Uso desde la raíz de main: pnpm exec tsx --env-file=<.env.local> <este> <carpeta> <lote> <salida.json>
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const m = async (r: string) => import(pathToFileURL(join(process.cwd(), r)).href);
const { runQuestion } = await m('src/pipeline/run.ts');
const { PLANNER_SYSTEM } = await m('src/pipeline/prompts.ts');
const { createFakeProvider } = await m('src/llm/fake.ts');
const { selectBlocks } = await m('src/pipeline/select.ts');
const { resolveVigencia } = await m('src/core/vigencia.ts');
const { getNormaConTexto } = await m('src/cache/cached-connector.ts');
const { createLocalBoeConnector } = await m('src/sources/boe/local.ts');

const [carpeta, lote, salida] = process.argv.slice(2);
const casos = new Map((await readFile('eval/cases/v1.1.jsonl', 'utf8')).split('\n').filter(Boolean)
  .map(l => { const c = JSON.parse(l); return [c.id, c]; }));
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
const connector = createLocalBoeConnector(pool);

async function ejecutar(caso: { pregunta: string; historial?: unknown[] }, plan: object, hoy: string, maxEvidence: number) {
  const llm = createFakeProvider(({ system }: { system: string }) => system === PLANNER_SYSTEM ? JSON.stringify(plan) : '');
  const candidatas: string[] = [];
  const bloques: string[] = [];
  const emit = (e: { type: string; normaId?: string; blockId?: string }) => {
    if (e.type === 'candidata') candidatas.push(e.normaId!);
    if (e.type === 'evidencia') bloques.push(`${e.normaId}#${e.blockId}`);
  };
  await runQuestion({ question: caso.pregunta, history: caso.historial ?? [] },
    { llm, connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence }, emit);
  return { candidatas, bloques };
}

async function lista(id: string, plan: { keyTerms: string[]; standaloneQuestion: string }, pregunta: string, ref: string, puntuacion: object) {
  const par = await getNormaConTexto(connector, id).catch(() => null);
  if (par === null) return null;
  const out: string[] = [];
  for (const block of selectBlocks(par.blocks, plan, pregunta, ref, par.blocks.length, puntuacion)) {
    const v = resolveVigencia(par.norma, block, ref);
    if (v.kind === 'norma_derogada_sin_fecha') break;
    if (v.kind !== 'vigente' || v.version.text.trim().length === 0) continue;
    out.push(`${id}#${block.blockId}`);
  }
  return out;
}

const filas = [];
try {
  for (const replica of [1, 2, 3]) {
    const informe = JSON.parse(await readFile(join(carpeta!, `${lote}-r${replica}.json`), 'utf8'));
    const aprobados = new Map(informe.veredictos.map((v: { caseId: string; aprobado: boolean }) => [v.caseId, v.aprobado]));
    for (const r of informe.respuestas) {
      if (!r.planEfectivo) continue;
      const caso = casos.get(r.caseId);
      const ref = r.versionesPrevias[0]?.fechaReferencia ?? caso.fecha_referencia;
      const plan = { ...r.planEfectivo, ambito: 'general', normasCandidatas: [], refDate: ref };
      const control = await ejecutar(caso, plan, caso.fecha_referencia, 8);
      const ampliada = await ejecutar(caso, plan, caso.fecha_referencia, 1_000_000);
      const listas: Record<string, Record<string, string[] | null>> = { actual: {}, A2d: {} };
      for (const id of ampliada.candidatas) {
        listas.actual![id] = await lista(id, plan, caso.pregunta, ref, {});
        listas.A2d![id] = await lista(id, plan, caso.pregunta, ref, { porPalabras: 'desempate' });
      }
      filas.push({ caseId: r.caseId, replica, aprobado: aprobados.get(r.caseId) ?? null,
        candidatasPipeline: r.candidatasPipeline, bloquesPrevios: r.bloquesPrevios,
        control: { candidatas: JSON.stringify(control.candidatas) === JSON.stringify(r.candidatasPipeline),
          bloques: JSON.stringify(control.bloques) === JSON.stringify(r.bloquesPrevios) },
        ocho: control, ampliada: { candidatas: ampliada.candidatas, bloques: ampliada.bloques }, listas });
    }
  }
  await writeFile(salida!, JSON.stringify({ lote, filas }));
  console.log(`filas ${filas.length}, control candidatas ${filas.filter(f => f.control.candidatas).length}, `
    + `control bloques ${filas.filter(f => f.control.bloques).length}`);
} finally { await pool.end(); }
