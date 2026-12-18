// Búsqueda sin API, v2 (para evaluar_titulo_v2.py): por par (caso, réplica) monta runQuestion real con un proveedor falso
// que devuelve el plan de planEfectivo y el conector Postgres local, con maxEvidence = 8, y guarda:
// - ocho: candidatas, bloques de evidencia y consultas (términos de cada evento «searching», en orden);
// - control: si candidatas y bloques reproducen candidatasPipeline y bloquesPrevios del informe;
// - searches: las búsquedas del plan, para reconocer las consultas solo por título.
// Ejecutado en un árbol sin un cambio es la base; en el árbol con el cambio, la variante. Ningún modelo, ninguna red.
// Uso desde la raíz del árbol: pnpm exec tsx --env-file=<.env.local> <este> <carpeta> <lote> <salida.json>
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const m = async (r: string) => import(pathToFileURL(join(process.cwd(), r)).href);
const { runQuestion } = await m('src/pipeline/run.ts');
const { PLANNER_SYSTEM } = await m('src/pipeline/prompts.ts');
const { createFakeProvider } = await m('src/llm/fake.ts');
const { createLocalBoeConnector } = await m('src/sources/boe/local.ts');

const [carpeta, lote, salida] = process.argv.slice(2);
const casos = new Map((await readFile('eval/cases/v1.1.jsonl', 'utf8')).split('\n').filter(Boolean)
  .map(l => { const c = JSON.parse(l); return [c.id, c]; }));
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
const connector = createLocalBoeConnector(pool);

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
      const llm = createFakeProvider(({ system }: { system: string }) => system === PLANNER_SYSTEM ? JSON.stringify(plan) : '');
      const ocho = { candidatas: [] as string[], bloques: [] as string[], consultas: [] as string[] };
      const emit = (e: { type: string; normaId?: string; blockId?: string; terms?: string }) => {
        if (e.type === 'candidata') ocho.candidatas.push(e.normaId!);
        if (e.type === 'evidencia') ocho.bloques.push(`${e.normaId}#${e.blockId}`);
        if (e.type === 'searching') ocho.consultas.push(e.terms!);
      };
      await runQuestion({ question: caso.pregunta, history: caso.historial ?? [] },
        { llm, connectors: [connector], today: () => caso.fecha_referencia, failedRatioThreshold: 0.3, maxEvidence: 8 }, emit);
      filas.push({ caseId: r.caseId, replica, aprobado: aprobados.get(r.caseId) ?? null,
        candidatasPipeline: r.candidatasPipeline, bloquesPrevios: r.bloquesPrevios, searches: r.planEfectivo.searches,
        control: { candidatas: JSON.stringify(ocho.candidatas) === JSON.stringify(r.candidatasPipeline),
          bloques: JSON.stringify(ocho.bloques) === JSON.stringify(r.bloquesPrevios) },
        ocho });
    }
  }
  await writeFile(salida!, JSON.stringify({ lote, filas }));
  console.log(`filas ${filas.length}, control candidatas ${filas.filter(f => f.control.candidatas).length}, `
    + `control bloques ${filas.filter(f => f.control.bloques).length}`);
} finally { await pool.end(); }
