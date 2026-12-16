import { randomUUID } from 'node:crypto';
import { expect, vi } from 'vitest';
import { createPgBoeCopyRepo } from '../../src/cache/repo';
import { parseIsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import { createRunQuestion } from '../../src/pipeline/run';
import { crearConectorBoe } from '../../src/server/deps';
import { rankNormas } from '../../src/sources/boe/parse';
import { SourceUnavailableError } from '../../src/sources/types';
import { blocks, cargar, fixture, lau, test } from '../indice/copia';

const tituloWords = ['arrendamientos', 'urbanos'];
const frase = 'arrendatario podra desistir del contrato';
const consulta = { tituloWords, textoPhrases: [] };
const espia = () => vi.fn(async () => new Response(fixture('busqueda-sin-resultados.json')));
test.skipIf(!process.env.DATABASE_URL)('ordena Ley Orgánica en la clase de Ley antes de aplicar el límite', { timeout: 35_000 }, async ({ pool }) => {
  const repo = createPgBoeCopyRepo(pool);
  for (const [id, rango] of [['Z', 'Ley Orgánica'], ['C', 'Real Decreto'], ['B', 'Ley'], ['A', 'Orden']] as const) {
    await repo.guardar({
      ...lau, id, rango, titulo: 'Prueba de navegación fluvial', ambito: 'Estatal', vigenciaAgotada: false,
    }, []);
  }
  await cargar(pool);
  const fetch = espia();
  const boe = crearConectorBoe(pool, fetch);
  const consultaFluvial = { tituloWords: ['navegación', 'fluvial'], textoPhrases: [] };
  expect((await boe.search(consultaFluvial, 4)).map(norma => norma.id)).toEqual(['B', 'Z', 'C', 'A']);
  expect((await boe.search(consultaFluvial, 2)).map(norma => norma.id)).toEqual(['B', 'Z']);
  expect(fetch).not.toHaveBeenCalled();
});
test.skipIf(!process.env.DATABASE_URL)('pregunta completa sin peticiones ni caché de búsquedas', async ({ pool }) => {
  const fetch = espia();
  const boe = crearConectorBoe(pool, fetch);
  await cargar(pool);
  await boe.search({ tituloWords: [randomUUID()], textoPhrases: [] }, 3);
  expect(fetch).not.toHaveBeenCalled();
  const question = '¿Cuál es el plazo mínimo de un alquiler de vivienda?';
  const today = parseIsoDate('2026-12-11');
  const plan = {
    standaloneQuestion: question, ambito: 'civil', refDate: today, normasCandidatas: [],
    searches: [{ source: 'boe', ...consulta }], keyTerms: ['plazo mínimo', 'arrendamiento', 'vivienda'],
  };
  const draft = 'Según el art. 9 de la LAU, «por las partes. Si esta fuera inferior a cinco años» [E1]';
  const llm = createFakeProvider(({ system }) => system === PLANNER_SYSTEM ? JSON.stringify(plan) : draft);
  const run = createRunQuestion({ llm, connectors: [boe], today: () => today, failedRatioThreshold: 0.3, maxEvidence: 8 });
  expect(await run({ question, history: [] }, vi.fn())).toMatchObject({ kind: 'answer', text: draft });
  await pool.query('DELETE FROM boe_trozos_marca');
  await expect(boe.search(consulta, 3)).rejects.toBeInstanceOf(SourceUnavailableError);
  expect(await run({ question, history: [] }, vi.fn())).toMatchObject({ kind: 'abstention', reason: 'fuente_no_disponible' });
  expect(fetch).not.toHaveBeenCalled();
  expect((await pool.query('SELECT * FROM search_cache')).rows).toEqual([]);
});

test.skipIf(!process.env.DATABASE_URL)('exige el título y cada frase en su orden y en un solo trozo', async ({ pool }) => {
  const boe = crearConectorBoe(pool, espia());
  await cargar(pool);
  const search = (words: string[], ...textoPhrases: string[]) => boe.search({ tituloWords: words, textoPhrases }, 3);
  expect(await search(tituloWords)).toEqual([lau]);
  expect(await search(['ARRENDAMIENTOS', 'úrbanos'], frase)).toEqual([lau]);
  expect(await search([], frase, 'inferior a cinco años')).toEqual([lau]);
  expect(await search(['¿arrenda!mientos?', 'urbanos'], ' ¡! ', frase)).toEqual([lau]);
  expect(await search([...tituloWords, 'inexistente'], frase)).toEqual([]);
  expect(await search(tituloWords, frase, 'contrato desistir')).toEqual([]);
  expect(await search([], 'desistir arrendatario')).toEqual([]);
  expect(await search([])).toEqual([]);
  await pool.query(`UPDATE boe_trozos SET texto = CASE block_id
    WHEN 'a11' THEN 'término anterior' WHEN 'a12' THEN 'posterior inmediato' ELSE texto END`);
  expect(await search([], 'término anterior', 'posterior inmediato')).toEqual([lau]);
  expect(await search([], 'anterior posterior')).toEqual([]);
  expect(await boe.getFullText(lau.id)).toEqual(blocks);
  expect(await boe.getIndex(lau.id)).toEqual(blocks.map(({ blockId, titulo }) => ({ blockId, titulo })));
  expect(await boe.getBlock(lau.id, 'a11')).toEqual(blocks.find(b => b.blockId === 'a11'));
  expect(await boe.getMetadata(lau.id)).toEqual(lau);
  await expect(boe.getBlock(lau.id, 'ausente')).rejects.toMatchObject({ status: 503, source: 'boe' });
});

test.skipIf(!process.env.DATABASE_URL)('desempata por título exacto y después por identificador dentro de la clase', async ({ pool }) => {
  const repo = createPgBoeCopyRepo(pool);
  const raiz = { ...lau, id: 'A', titulo: 'Estatuto del trabajo' };
  const exacta = { ...lau, id: 'B', titulo: 'Estatuto de los trabajadores' };
  const empate = { ...exacta, id: 'C' };
  const inferior = { ...exacta, id: 'D', ambito: 'Autonómico' };
  for (const meta of [empate, inferior, raiz, exacta]) await repo.guardar(meta, []);
  await cargar(pool);
  const boe = crearConectorBoe(pool, espia());
  const pregunta = { tituloWords: ['Estatuto', 'Trabajadores'], textoPhrases: [] };
  expect(await boe.search(pregunta, 4)).toEqual([exacta, empate, raiz, inferior]);
  expect(await boe.search(pregunta, 3)).toEqual([exacta, empate, raiz]);
});

test.skipIf(!process.env.DATABASE_URL)('solo frases conserva el orden por identificador aunque la frase figure en otro título', async ({ pool }) => {
  const otra = { ...lau, id: 'Z', titulo: frase };
  await createPgBoeCopyRepo(pool).guardar(otra, blocks.map(b => ({ ...b, normaId: otra.id })));
  await cargar(pool);
  const boe = crearConectorBoe(pool, espia());
  expect(await boe.search({ tituloWords: [], textoPhrases: [frase] }, 2)).toEqual([lau, otra]);
});

test.skipIf(!process.env.DATABASE_URL)('ordena antes de limitar y descarta las copias incompletas', async ({ pool }) => {
  const repo = createPgBoeCopyRepo(pool);
  const otras = [
    { ...lau, id: 'A', ambito: 'Autonómico' }, { ...lau, id: 'B', vigenciaAgotada: true },
    { ...lau, id: 'C', rango: 'Orden' }, { ...lau, id: 'D', rango: 'Real Decreto' },
  ];
  for (const meta of otras) await repo.guardar(meta, []);
  const boe = crearConectorBoe(pool, espia());
  await cargar(pool);
  const orden = rankNormas([...otras, lau]);
  expect(await boe.search(consulta, 5)).toEqual(orden);
  expect(await boe.search(consulta, 2)).toEqual(orden.slice(0, 2));
  await pool.query("UPDATE source_docs SET copy_updated_at = 'vieja' WHERE doc_id = $1", [lau.id]);
  expect(await boe.search(consulta, 5)).toEqual(orden.slice(1));
  await expect(boe.getMetadata(lau.id)).rejects.toEqual(new SourceUnavailableError('boe', 503));
  await expect(boe.getFullText('ausente')).rejects.toBeInstanceOf(SourceUnavailableError);
});

test.skipIf(!process.env.DATABASE_URL)('sin carga la búsqueda da 503 pero se puede leer la copia', async ({ pool }) => {
  const boe = crearConectorBoe(pool, espia());
  await expect(boe.search(consulta, 1)).rejects.toEqual(new SourceUnavailableError('boe', 503));
  expect(await boe.getMetadata(lau.id)).toEqual(lau);
});

test.skipIf(!process.env.DATABASE_URL)('sincronizar sin cambios conserva los resultados', async ({ pool }) => {
  const boe = crearConectorBoe(pool, espia());
  await cargar(pool);
  const buscar = () => boe.search({ tituloWords, textoPhrases: [frase] }, 3);
  const antes = await buscar();
  expect(antes).toEqual([lau]);
  await pool.query("UPDATE boe_copy_checkpoint SET started_at = started_at + interval '1 second'");
  expect(await buscar()).toEqual(antes);
});

test.skipIf(!process.env.DATABASE_URL)('una reforma solo suspende las frases de esa norma hasta recargar', async ({ pool }) => {
  const repo = createPgBoeCopyRepo(pool);
  const otra = { ...lau, id: 'A' };
  await repo.guardar(otra, blocks);
  await cargar(pool);
  const boe = crearConectorBoe(pool, espia());
  const buscar = () => boe.search({ tituloWords: [], textoPhrases: [frase] }, 3);
  expect(await buscar()).toHaveLength(2);
  const nueva = { ...lau, fechaActualizacion: '20300101T000000Z' };
  await repo.guardar(nueva, blocks);
  expect(await buscar()).toEqual([otra]);
  expect(await boe.search(consulta, 3)).toContainEqual(nueva);
  await pool.query("UPDATE boe_copy_checkpoint SET started_at = started_at + interval '1 second'");
  expect(await boe.getFullText(lau.id)).toEqual(blocks);
  expect(await boe.getIndex(lau.id)).toEqual(blocks.map(({ blockId, titulo }) => ({ blockId, titulo })));
  expect(await boe.getBlock(lau.id, 'a9')).toEqual(blocks.find(b => b.blockId === 'a9'));
  expect(await boe.getMetadata(lau.id)).toEqual(nueva);
  await cargar(pool);
  expect(await buscar()).toContainEqual(nueva);
});

test.skipIf(!process.env.DATABASE_URL)('calcula los trozos una vez por frase en un InitPlan', async ({ pool }) => {
  await cargar(pool);
  const query = vi.spyOn(pool, 'query');
  await crearConectorBoe(pool, espia()).search({ tituloWords, textoPhrases: [frase] }, 3);
  const [sql, valores] = query.mock.calls[0] as unknown as [string, string[]];
  query.mockRestore();
  const { rows } = await pool.query(`EXPLAIN (ANALYZE, FORMAT JSON) ${sql}`, valores);
  type Nodo = {
    'Parent Relationship'?: string;
    'Actual Loops': number;
    'Relation Name'?: string;
    Plans?: Nodo[];
  };
  function comprobar(nodo: Nodo, dentroDeFrase = false): number {
    const init = nodo['Parent Relationship'] === 'InitPlan';
    if (init) expect(nodo['Actual Loops']).toBe(1);
    if (nodo['Relation Name'] === 'boe_trozos') {
      expect(dentroDeFrase).toBe(true);
      expect(nodo['Actual Loops']).toBe(1);
      return 1;
    }
    return (nodo.Plans ?? []).reduce((n, hijo) => n + comprobar(hijo, dentroDeFrase || init), 0);
  }
  // Excluir el InitPlan exterior que reúne las normas incluso con el filtro antiguo.
  const normas: Nodo = rows[0]['QUERY PLAN'][0].Plan.Plans[0];
  expect(normas.Plans?.map(hijo => comprobar(hijo))).toContain(1);
});
