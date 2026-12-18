// Reejecución sin API de la selección de evidencias, v2: añade A2d (porPalabras: 'desempate') a la v1 sellada.
// Uso, desde la raíz de un árbol cuyo selectBlocks admita PuntuacionSeleccion:
//   pnpm exec tsx --env-file=<.env.local> <este archivo> <carpeta de informes> <lote> <salida.json>
// Lee la copia Postgres local (createLocalBoeConnector, sin red). No llama a ningún modelo.
// Falla cerrado si una respuesta con candidatas no trae planEfectivo, o si el informe no es la v1.1 pública.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const SHA_V11 = '7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f';
const VARIANTES = {
  actual: {}, A: { porPalabras: true }, B: { descontarComunes: true }, AB: { porPalabras: true, descontarComunes: true },
  A2d: { porPalabras: 'desempate' },
} as const;

function exigir(condicion: unknown, causa: string): asserts condicion {
  if (!condicion) throw new Error(causa);
}

const raiz = process.cwd();
const modulo = async (ruta: string) => import(pathToFileURL(join(raiz, ruta)).href);
const { selectBlocks } = await modulo('src/pipeline/select.ts');
const { resolveVigencia } = await modulo('src/core/vigencia.ts');
const { getNormaConTexto } = await modulo('src/cache/cached-connector.ts');
const { createLocalBoeConnector } = await modulo('src/sources/boe/local.ts');
const { MAX_EVIDENCIA } = await modulo('eval/run.ts');
// Sonda: el árbol debe tener las variantes; sin ellas, A no casaría el plural y todas darían lo mismo.
const sonda = { source: 'boe', normaId: 'N', blockId: 'b', titulo: '', versions: [
  { idNorma: 'N', fechaVigencia: '2020-01-01', fechaPublicacion: '2020-01-01', text: 'derechos de acceso' }] };
const probar = (puntuacion: object) =>
  selectBlocks([sonda], { keyTerms: ['derecho de acceso'], standaloneQuestion: '' }, '', '2020-01-01', 1, puntuacion).length;
exigir(probar({ porPalabras: true }) === 1 && probar({}) === 0,
'este árbol no tiene las variantes de selectBlocks');
// Sonda de A2d: el empate literal se resuelve por palabras y no entra el bloque sin término literal.
const bloque = (blockId: string, text: string) => ({ ...sonda, blockId, versions: [{ ...sonda.versions[0], text }] });
const empate = [bloque('sin', 'derechos de acceso'), bloque('uno', 'plazo'), bloque('dos', 'plazo y derechos de acceso')];
exigir(selectBlocks(empate, { keyTerms: ['plazo', 'derecho de acceso'], standaloneQuestion: '' }, '', '2020-01-01', 3,
  { porPalabras: 'desempate' }).map((b: { blockId: string }) => b.blockId).join() === 'dos,uno', 'este árbol no tiene A2d');

const [carpeta, lote, salida] = process.argv.slice(2);
exigir(carpeta && lote && salida, 'Uso: <carpeta> <lote> <salida.json>');
exigir(/^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.\d{3}Z-[0-9a-f-]{36}$/u.test(lote), 'lote');

const bateria = await readFile(join(raiz, 'eval/cases/v1.1.jsonl'));
exigir(createHash('sha256').update(bateria).digest('hex') === SHA_V11, 'batería v1.1');
const casos = new Map(bateria.toString('utf8').split('\n').filter(Boolean).map(l => {
  const c = JSON.parse(l) as { id: string; pregunta: string; fecha_referencia: string };
  return [c.id, c];
}));

type Respuesta = {
  caseId: string; kind: string; reason?: string; candidatasPipeline: string[]; bloquesPrevios: string[];
  versionesPrevias: { fechaReferencia: string; huellaPasaje: string }[];
  planEfectivo?: { keyTerms: string[]; standaloneQuestion: string };
};

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
const connector = createLocalBoeConnector(pool);
const normas = new Map<string, Promise<{ norma: unknown; blocks: { blockId: string }[] } | null>>();
const leer = (id: string) => {
  if (!normas.has(id)) normas.set(id, getNormaConTexto(connector, id).catch(() => null));
  return normas.get(id)!;
};

async function reproducir(r: Respuesta, refDate: string, pregunta: string, puntuacion: object) {
  const plan = { ...r.planEfectivo!, refDate };
  const bloques: string[] = [];
  const huellas: string[] = [];
  let lecturaFallida = false;
  for (const id of r.candidatasPipeline) {
    if (bloques.length >= MAX_EVIDENCIA) break;
    const par = await leer(id);
    if (par === null) { lecturaFallida = true; continue; }
    for (const block of selectBlocks(par.blocks, plan, pregunta, refDate, par.blocks.length, puntuacion)) {
      const v = resolveVigencia(par.norma, block, refDate);
      if (v.kind === 'norma_derogada_sin_fecha') break;
      // Igual que aportaEvidencia de src/pipeline/run.ts.
      if (v.kind !== 'vigente' || v.version.text.trim().length === 0) continue;
      bloques.push(`${id}#${block.blockId}`);
      huellas.push(createHash('sha256').update(v.version.text, 'utf8').digest('hex'));
      if (bloques.length >= MAX_EVIDENCIA) break;
    }
  }
  return { bloques, huellas, lecturaFallida };
}

const filas = [];
try {
  for (const replica of [1, 2, 3]) {
    const ruta = join(carpeta, `${lote}-r${replica}.json`);
    if (!existsSync(ruta)) continue;
    const informe = JSON.parse(await readFile(ruta, 'utf8'));
    exigir(informe.bateria === 'v1.1' && informe.sha256Bateria === SHA_V11, `batería del informe r${replica}`);
    exigir(informe.replica === replica, `réplica ${replica}`);
    const aprobados = new Map<string, boolean>(informe.veredictos.map((v: { caseId: string; aprobado: boolean }) => [v.caseId, v.aprobado]));
    for (const r of informe.respuestas as Respuesta[]) {
      const caso = casos.get(r.caseId);
      exigir(caso, `caso ajeno ${r.caseId}`);
      if (r.candidatasPipeline.length > 0) exigir(r.planEfectivo, `falta planEfectivo en ${r.caseId} r${replica}`);
      if (!r.planEfectivo) { filas.push({ caseId: r.caseId, replica, sinPlan: true }); continue; }
      const refDate = r.versionesPrevias[0]?.fechaReferencia ?? caso.fecha_referencia;
      const variantes: Record<string, string[]> = {};
      let control = null;
      for (const [nombre, puntuacion] of Object.entries(VARIANTES)) {
        const { bloques, huellas, lecturaFallida } = await reproducir(r, refDate, caso.pregunta, puntuacion);
        variantes[nombre] = bloques;
        if (nombre === 'actual') {
          control = {
            reproduce: !lecturaFallida && JSON.stringify(bloques) === JSON.stringify(r.bloquesPrevios)
              && JSON.stringify(huellas) === JSON.stringify(r.versionesPrevias.map(v => v.huellaPasaje)),
            lecturaFallida, fechaDeVersiones: r.versionesPrevias.length > 0,
          };
        }
      }
      filas.push({ caseId: r.caseId, replica, aprobado: aprobados.get(r.caseId) ?? null,
        bloquesPrevios: r.bloquesPrevios, control, variantes });
    }
  }
  exigir(filas.length > 0, 'ningún informe del lote');
  await writeFile(salida, JSON.stringify({ lote, raizRevision: raiz, filas }, null, 1));
  console.log(`filas ${filas.length}, reproducidas ${filas.filter(f => f.control?.reproduce).length}`);
} finally {
  await pool.end();
}
