// NUEVO-PORQUE: demostrar el corte del pipeline con proximidad real y copia local aislada.
import { createHash } from 'node:crypto';
import pg from 'pg';
import { afterAll, expect, vi } from 'vitest';
import { crearBrazoArticulo, comprobarParArticulo, type TrazaArticulo } from '../../eval/par-articulo';
import { proyectarEvidencia } from '../../src/pipeline/contrato';
import { createPgBoeCopyRepo } from '../../src/cache/repo';
import { parseIsoDate, type Block, type IsoDate } from '../../src/domain/types';
import { cargarIndiceVersiones } from '../../src/indice/cargar-versiones';
import { buscarEnIndice } from '../../src/indice/proveedor';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import { runQuestion, type RunDeps } from '../../src/pipeline/run';
import { selectBlocks } from '../../src/pipeline/select';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import { crearConectorBoe } from '../../src/server/deps';
import { cargar, lau, test } from '../indice/copia';

function servicioGitHub(base: string) {
  return process.env.GITHUB_ACTIONS === 'true' && process.env.CI === 'true' && base === 'chat';
}

function destino(valor: string) {
  const url = URL.parse(valor);
  if (!url || !['postgres:', 'postgresql:'].includes(url.protocol) || url.host !== '127.0.0.1:5433'
    || url.search || url.hash || process.env.N8N_VERIFICAR !== '1') throw Error('Destino de prueba no permitido');
  const base = url.pathname.slice(1);
  if (!servicioGitHub(base) && !/^verif_[1-9]\d{0,8}_\d{13}[a-f0-9]{16}$/.test(base)) throw Error('Base ajena al verificador');
  return base;
}

// La guarda corre al registrar, antes del CREATE SCHEMA del fixture.
const connectionString = process.env.DATABASE_URL;
const base = connectionString ? destino(connectionString) : undefined;
const conBase = test.skipIf(!base);
const esquemas: string[] = [];
afterAll(async () => {
  if (!esquemas.length) return;
  const pool = new pg.Pool({ connectionString });
  try {
    expect((await pool.query('SELECT nspname FROM pg_namespace WHERE nspname = ANY($1)', [esquemas])).rows).toEqual([]);
  } finally {
    await pool.end();
  }
});

const inicio = parseIsoDate('2010-03-01');
const cambio = parseIsoDate('2020-03-01');
const otra = 'BOE-A-2000-2';
const norma = { ...lau, id: 'BOE-A-2000-1', titulo: 'Ley de muestra sintética' };
const question = '¿Qué plazo hay para vivienda?';
const consulta = { fecha: cambio, texto: 'plazo vivienda', limite: 50 };
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const v = (text: string, fechaVigencia = inicio) => ({ text, fechaVigencia, fechaPublicacion: fechaVigencia, idNorma: norma.id });
const lejano = v('Plazo de formalización de la entrega de vivienda.');
const vigente = v('  ' + 'ejemplo '.repeat(1300) + '\nPlazo vivienda. Texto íntegro.\n ', cambio);
const anterior = v('Plazo vivienda en la versión anterior.');
const bloques: Block[] = [
  { source: 'boe', normaId: norma.id, blockId: 'primero', titulo: 'Artículo 1', versions: [lejano] },
  { source: 'boe', normaId: norma.id, blockId: 'a1-2', titulo: 'Artículo 15 ter',
    versions: [vigente, anterior, { ...v('Plazo vivienda descartado.', cambio), fechaPublicacion: inicio }] },
];

async function sembrar(pool: pg.Pool) {
  const { rows: [destino] } = await pool.query('SELECT current_database() AS bd, current_schema() AS esquema');
  expect(destino.bd).toBe(base);
  expect(destino.esquema).toMatch(/^t61_[a-f0-9]{32}$/);
  expect(new URL(process.env.DATABASE_URL!).searchParams.get('options')).toBe('-c search_path=' + destino.esquema);
  esquemas.push(destino.esquema);
  await pool.query('DELETE FROM source_blocks WHERE doc_id = $1', [lau.id]);
  const repo = createPgBoeCopyRepo(pool);
  await repo.guardar(norma, bloques);
  await repo.guardar({ ...norma, id: otra, titulo: 'Ley de contraste' }, [
    { ...bloques[1]!, normaId: otra, versions: [anterior] },
  ]);
  await cargar(pool);
  await cargarIndiceVersiones(pool);
}

const plan = {
  refDate: cambio, standaloneQuestion: question, keyTerms: ['plazo','vivienda'], ambito: 'España', normasCandidatas: [],
  searches: [{ source: 'boe' as const, tituloWords: ['sintética'], textoPhrases: [] }],
};

async function ejecutar(pool: pg.Pool, variante: boolean, refDate: IsoDate = cambio) {
  const http = vi.fn<typeof fetch>();
  const verificar = vi.fn<(s: string) => void>();
  const deps: RunDeps = {
    connectors: [crearConectorBoe(pool, http)], today: () => refDate, maxEvidence: 1, verificador: true, failedRatioThreshold: 0.3,
    llm: { async complete({ system, messages }) {
      if (system === PLANNER_SYSTEM) return JSON.stringify({ ...plan, refDate });
      if (system !== VERIFIER_SYSTEM) throw Error('Modelo inesperado');
      verificar(messages[0]!.content);
      return JSON.stringify({ responde: false, refs: [], motivo: 'prueba', fragmento: '' });
    } },

  };
  const emit = vi.fn<Parameters<typeof runQuestion>[2]>();
  try {
    const trazas: TrazaArticulo[] = [];
    const run = crearBrazoArticulo(pool, deps, variante ? 'articulo' : 'control', t => { trazas.push(t); }, 'completa');
    const final = await run({ question, history: [] }, emit);
    expect(final).toMatchObject({ reason: 'sin_evidencia' });
    expect(verificar).toHaveBeenCalledTimes(1);
    const eventos = emit.mock.calls.flat();
    expect(eventos.filter(e => e.type === 'candidata')).toEqual([{ type: 'candidata', normaId: norma.id }]);
    const previas = eventos.filter(e => e.type === 'evidencia');
    const traza = trazas[0]!;
    return { texto: verificar.mock.calls[0]![0], previas, traza };
  } finally {
    expect(http).not.toHaveBeenCalled();
  }
}

conBase('invierte un empate por proximidad, reduce partes y entrega la redacción íntegra al verificador', { timeout: 35_000 }, async ({ pool }) => {
  await sembrar(pool);
  const seleccionar = (bs: Block[]) => selectBlocks(bs, plan, question, cambio, bs.length);
  expect(seleccionar(bloques)).toEqual(bloques);
  expect(seleccionar([...bloques].reverse())).toEqual([...bloques].reverse());
  const { resultados } = await buscarEnIndice(pool, consulta);
  expect(resultados).toMatchObject([
    { normaId: norma.id, blockId: 'a1-2', parte: 2, version: cambio + '~' + sha(vigente.text).slice(0,12) },
    { normaId: otra, blockId: 'a1-2', parte: 1 }, { normaId: norma.id, blockId: 'primero' },
  ]);
  expect(resultados[0]!.pasaje).not.toContain(vigente.text);
  const ayer = parseIsoDate('2020-02-29');
  const previas = await buscarEnIndice(pool, { ...consulta, fecha: ayer });
  expect(previas.resultados[0]).toMatchObject({ normaId: norma.id, blockId: 'a1-2', vigenteDesde: inicio, vigenteHasta: cambio });
  const trazas: TrazaArticulo[] = [];
  for (const [variante, fecha, bloque, version] of [
    [false, cambio, 'primero', lejano], [true, cambio, 'a1-2', vigente], [true, ayer, 'a1-2', anterior],
  ] as const) {
    const paso = await ejecutar(pool, variante, fecha);
    trazas.push(paso.traza);
    const { evidencia } = JSON.parse(paso.texto);
    expect(evidencia).toHaveLength(1);
    expect(evidencia[0].texto).toBe(version.text);
    expect(paso.previas).toMatchObject([{ normaId: norma.id, blockId: bloque, huellaPasaje: sha(version.text),
      fechaReferencia: fecha, fechaVigencia: version.fechaVigencia, marcaFicha: norma.fechaActualizacion }]);
  }
  const [control, variante, historia] = trazas as [TrazaArticulo,TrazaArticulo,TrazaArticulo];
  comprobarParArticulo(control, variante);
  const controlHistorico = await ejecutar(pool, false, ayer);
  comprobarParArticulo(controlHistorico.traza, historia);
  await pool.query("UPDATE source_docs SET metadata = metadata || '{\"url\":\"otra\"}'::jsonb WHERE doc_id = $1", [norma.id]);
  const alterada = await ejecutar(pool, true);
  expect(() => comprobarParArticulo(control, alterada.traza)).toThrow('Intento de orden de artículos inválido');
  expect(controlHistorico.traza.seleccion).toEqual(controlHistorico.previas.map(e => proyectarEvidencia(e).version));
  for (const [i,t] of trazas.entries()) {
    const fecha = i === 2 ? ayer : cambio;
    const redaccion = [lejano, vigente, anterior][i]!;
    expect(t.seleccion).toStrictEqual([{
      normaId: norma.id, blockId: i ? 'a1-2' : 'primero', idNorma: redaccion.idNorma,
      fechaReferencia: fecha, fechaPublicacion: redaccion.fechaPublicacion, fechaVigencia: redaccion.fechaVigencia,
      marcaFicha: norma.fechaActualizacion, huellaPasaje: sha(redaccion.text),
    }]);
    expect(t.bolsas[0]!.huellaFicha).toBe(sha(JSON.stringify(['boe', norma.id, norma.titulo, norma.rango, norma.ambito,
      norma.fechaVigencia, norma.vigenciaAgotada, norma.fechaDerogacion, norma.anulada, norma.fechaActualizacion,
      norma.url, norma.urlEli, false])));
    expect(t.bolsas[0]!.bolsa.map(x => x.huellaRubrica))
      .toEqual(bloques.map(b => sha(JSON.stringify(['boe', norma.id, b.blockId, b.titulo]))));
  }
});

conBase('distingue la ficha divergente, el JOIN sin filas y el proveedor ausente', { timeout: 35_000 }, async ({ pool }) => {
  await sembrar(pool);
  const error = 'Intento de orden de artículos inválido';
  await pool.query("UPDATE source_docs SET metadata = metadata || '{\"fechaActualizacion\":\"discordante\"}'::jsonb WHERE doc_id = $1", [norma.id]);
  expect((await buscarEnIndice(pool, consulta)).resultados[0]).toMatchObject({ normaId: norma.id, marcaCopia: norma.fechaActualizacion });
  await expect(ejecutar(pool, true)).rejects.toThrow(error);
  await pool.query("UPDATE boe_trozos_versiones SET norma_copy_updated_at = 'atrasada'");
  expect((await buscarEnIndice(pool, consulta)).resultados).toEqual([]);
  expect((await ejecutar(pool, true)).previas).toMatchObject([{ blockId: 'primero' }]);
  await pool.query('DELETE FROM boe_trozos_versiones');
  await expect(ejecutar(pool, true)).rejects.toThrow(error);
  await pool.query('DROP TABLE boe_trozos_versiones');
  await expect(ejecutar(pool, true)).rejects.toThrow(error);
  expect((await ejecutar(pool, false)).previas).toMatchObject([{ blockId: 'primero' }]);
});
