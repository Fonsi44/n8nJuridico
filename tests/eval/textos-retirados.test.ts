// NUEVO-PORQUE: los textos de las líneas retiradas solo se piden y se publican con la batería pública v1.1 exacta.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { ejecutarEvaluacion } from '../../eval/run';
import type { IsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import type { SourceConnector } from '../../src/sources/types';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import * as pipeline from '../../src/pipeline/run';

const aperturas = vi.hoisted(() => [] as unknown[]);
vi.mock(import('../../src/pipeline/run'), async importar => {
  const real = await importar();
  return {
    ...real,
    abrirRetiradas: (...args: Parameters<typeof real.abrirRetiradas>) => {
      aperturas.push(args[1]);
      return real.abrirRetiradas(...args);
    },
  };
});

const borrador = 'Línea CANARIO-retirada sin cita [E1]';

type Caso = { id: string; pregunta: string; fecha_referencia: string };

function crearRunQuestion(casos: Caso[]) {
  return (hoy: IsoDate, connector: SourceConnector) => pipeline.createRunQuestion({
    llm: createFakeProvider(({ system, messages }) => {
      if (system !== PLANNER_SYSTEM) return borrador;
      const ultimo = messages.at(-1)?.content ?? '';
      const caso = casos.find(c => ultimo.includes(c.pregunta))!;
      return JSON.stringify({
        standaloneQuestion: caso.pregunta, ambito: 'civil', refDate: caso.fecha_referencia, normasCandidatas: [],
        searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: [] }], keyTerms: ['duración', 'arrendamiento'],
      });
    }),
    connectors: [connector], today: () => hoy, failedRatioThreshold: 0.3, maxEvidence: 8, verificador: false,
  });
}

async function evaluar(casosPath: string, prerregistroPath: string, dir: string) {
  const contenido = await readFile(casosPath, 'utf8');
  const casos = contenido.split('\n').filter(Boolean).map(linea => JSON.parse(linea) as Caso);
  aperturas.length = 0;
  const informe = await ejecutarEvaluacion({
    casosPath, prerregistroPath, salidaDir: dir, umbral: 0.3, revisionGit: 'a'.repeat(40),
    ahora: () => new Date('2024-06-07T08:09:10Z'), concurrencia: 4, crearRunQuestion: crearRunQuestion(casos),
  });
  const publicado = await readFile(join(dir, informe.archivo), 'utf8');
  const auditadas = (JSON.parse(publicado) as { respuestas: { diagnosticoAuditoria?: Record<string, unknown> }[] })
    .respuestas.flatMap(r => (r.diagnosticoAuditoria?.motivos ? [r.diagnosticoAuditoria] : []));
  return { publicado, auditadas };
}

async function directorio() {
  await mkdir(join('tmp_codex', 'salidas'), { recursive: true });
  return mkdtemp(join('tmp_codex', 'salidas', 'textos-'));
}

test('la batería pública v1.1 publica el texto y el motivo de cada línea retirada junto a motivos', { timeout: 120_000 }, async () => {
  const dir = await directorio();
  try {
    const { auditadas } = await evaluar('eval/cases/v1.1.jsonl', 'eval/PRERREGISTRO.md', dir);
    expect(aperturas.length).toBeGreaterThan(0);
    expect(aperturas.every(opciones => (opciones as { textos?: boolean }).textos === true)).toBe(true);
    expect(auditadas.length).toBeGreaterThan(0);
    for (const diagnostico of auditadas) {
      const motivos = diagnostico.motivos as Record<string, number>;
      const lineas = diagnostico.lineasRetiradas as { motivo: string; texto: string }[];
      expect(Object.keys(motivos)).not.toContain('lineasRetiradas');
      expect(lineas).toHaveLength(diagnostico.retiradas as number);
      for (const { motivo, texto } of lineas) {
        expect(texto).toBe(borrador);
        expect(motivos[motivo]).toBeGreaterThan(0);
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('con una batería privada llamada v1.1 la apertura no pide el texto y el informe no lo publica', { timeout: 120_000 }, async () => {
  const dir = await directorio();
  try {
    const publica = await readFile('eval/cases/v1.1.jsonl', 'utf8');
    const privada = publica.replaceAll('"pregunta":"', '"pregunta":"Privada. ');
    expect(privada).not.toBe(publica);
    const casosPath = join(dir, 'v1.1.jsonl');
    const prerregistroPath = join(dir, 'PRERREGISTRO.md');
    await writeFile(casosPath, privada);
    const sha = createHash('sha256').update(privada).digest('hex');
    await writeFile(prerregistroPath, `# Sello\n\n## v1.1\n\nsha256: ${sha}\n`);
    const { publicado, auditadas } = await evaluar(casosPath, prerregistroPath, dir);
    expect(aperturas.length).toBeGreaterThan(0);
    expect(aperturas.every(opciones => (opciones as { textos?: boolean }).textos === false)).toBe(true);
    expect(auditadas.length).toBeGreaterThan(0);
    expect(auditadas.some(diagnostico => 'lineasRetiradas' in diagnostico)).toBe(false);
    expect(publicado).not.toContain('CANARIO');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
