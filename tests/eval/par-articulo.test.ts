// NUEVO-PORQUE: recorrer el evaluador y rechazar pares que no aíslan el orden de artículos.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import pg from 'pg';
import { beforeEach, expect, expectTypeOf, test, vi } from 'vitest';
import * as articulo from '../../eval/articulo';
import { comprobarParArticulo, crearBrazoArticulo, type TrazaArticulo } from '../../eval/par-articulo';
import { ejecutarEvaluacion, limitarModeloEval } from '../../eval/run';
import type { VersionPrevia } from '../../src/pipeline/contrato';
import { withCache } from '../../src/cache/cached-connector';
import { createMemoryCacheRepo } from '../../src/cache/repo';
import type { Block } from '../../src/domain/types';
import { buscarEnIndice } from '../../src/indice/proveedor';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type LlmProvider } from '../../src/llm/provider';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import { createRunQuestion, type RunDeps, type RunQuestion } from '../../src/pipeline/run';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import { SourceUnavailableError, type SourceConnector } from '../../src/sources/types';
import { casoMuestra, evidencia } from './datos';

vi.mock('../../src/indice/proveedor', () => ({ buscarEnIndice: vi.fn() }));
const buscar = vi.mocked(buscarEnIndice);
const pool = new pg.Pool();
const { norma, version, refDate } = evidencia('E1');
const q = { question: 'Pregunta privada', history: [{ role: 'user' as const, content: 'historial privado' }] };
const plan = {
  standaloneQuestion: 'pregunta autónoma', ambito: 'civil', refDate, normasCandidatas: [],
  searches: [{ source: 'boe', tituloWords: ['privado'], textoPhrases: [] }], keyTerms: ['duración'],
};
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const hash = (x: unknown) => sha(JSON.stringify(x));
const error = 'Intento de orden de artículos inválido';
const fragmento = 'La duración del arrendamiento será libremente pactada por las partes.';
const bloques = (normaId: string): Block[] => ['uno','dos'].map(blockId => ({
  source: 'boe', normaId, blockId, titulo: 'Artículo 9', versions: [{ ...version, text: fragmento + ' ' + blockId }],
}));
const fila = (blockId: string, normaId = norma.id) => ({
  blockId, normaId, parte: 3, pasaje: 'pasaje privado', vigenteDesde: version.fechaVigencia, vigenteHasta: null,
  marcaCopia: norma.fechaActualizacion, copiaDerogada: false, version: version.fechaVigencia + '~' + sha(fragmento + ' ' + blockId).slice(0,12),
});
const resultados = [fila('firma'), fila('dos'), fila('uno','otra'), fila('uno')];
beforeEach(() => {
  buscar.mockReset().mockResolvedValue({ version: 1, resultados });
});

type Etapa = 'busqueda' | 'completa';
type Brazo = 'control' | 'articulo';
function entorno(etapa: Etapa = 'completa', rechazar = false) {
  const connector: SourceConnector = {
    source: 'boe', search: vi.fn(async () => [norma]), getMetadata: async id => ({ ...norma, id }),
    getFullText: async id => bloques(id), getBlock: vi.fn(), getIndex: vi.fn(),
  };
  const complete = vi.fn<LlmProvider['complete']>(async ({ system }) => {
    if (system === PLANNER_SYSTEM) return JSON.stringify(plan);
    if (system === VERIFIER_SYSTEM) return JSON.stringify({
      responde: !rechazar, refs: rechazar ? [] : ['E1','E2'], fragmento: rechazar ? '' : fragmento, motivo: 'prueba',
    });
    if (system === WRITER_SYSTEM) return '«' + fragmento + '» [E2]';
    throw Error('Modelo inesperado');
  });
  const contador = vi.fn(async () => 10);
  const llm = limitarModeloEval({ complete }, 'claude-haiku-5-5', contador, etapa === 'completa' ? undefined : etapa);
  const deps: RunDeps = { connectors: [connector], llm, today: () => refDate, verificador: true, failedRatioThreshold: 0.3, maxEvidence: 2 };
  const trazas: TrazaArticulo[] = [];
  const guardar = vi.fn((t: TrazaArticulo) => { trazas.push(t); });
  const brazo = (nombre: Brazo, fase = etapa) => crearBrazoArticulo(pool, deps, nombre, guardar, fase);
  return { deps, connector, complete, contador, trazas, guardar, brazo };
}

async function evaluar(run: RunQuestion, etapa: Etapa, reintento?: SourceConnector) {
  await mkdir('tmp_codex/salidas', { recursive: true });
  const dir = await mkdtemp('tmp_codex/salidas/par-');
  try {
    const contenido = JSON.stringify({ ...casoMuestra(0), pregunta: q.question, historial: q.history });
    const casosPath = join(dir, 'casos.jsonl');
    const prerregistroPath = join(dir, 'PRERREGISTRO.md');
    await writeFile(casosPath, contenido);
    await writeFile(prerregistroPath, '# Sello\n\nsha256: ' + sha(contenido) + '\n');
    return await ejecutarEvaluacion({
      casosPath, prerregistroPath, salidaDir: dir, umbral: 0.3, revisionGit: 'a'.repeat(40),
      ahora: () => new Date('2024-06-07T08:09:10Z'), crearRunQuestion: () => run,
      etapa: etapa === 'completa' ? undefined : etapa, esperar: async () => {},
      boe: reintento && { connector: reintento, consultas: [], bloqueo: () => undefined },
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test.each([['busqueda', false], ['completa', false], ['completa', true]] as const)(
  'el informe conserva ambas previas en %s con rechazo %s y solo cita E2 si responde', { timeout: 35_000 }, async (etapa, rechazo) => {
    const e = entorno(etapa, rechazo);
    const sin = await evaluar(createRunQuestion(e.deps), etapa);
    const control = await evaluar(e.brazo('control'), etapa);
    expect(buscar).not.toHaveBeenCalled();
    const variante = await evaluar(e.brazo('articulo'), etapa);
    expect(buscar).toHaveBeenCalledExactlyOnceWith(pool, { texto: 'duración', fecha: refDate, limite: 50 });
    expect(e.contador).not.toHaveBeenCalled();
    expect(control.respuestas[0]).toStrictEqual({ ...sin.respuestas[0], duracionMs: control.respuestas[0]!.duracionMs });
    const [a,b] = e.trazas as [TrazaArticulo,TrazaArticulo];
    comprobarParArticulo(a,b);
    expect(a).toMatchObject({ brazo: 'control', consulta: null, preferencias: [], huellaPlan: hash(plan), huellaEntrada: hash(q),
      busquedas: [hash({ source: 'boe', terms: 'privado' })], maxEvidence: 2, etapa, fin: etapa === 'completa' ? 'normal' : 'busqueda' });
    expect(b).toMatchObject({ preferencias: [{ normaId: norma.id, ids: ['dos','uno'] }],
      consulta: { total: 4, huella: hash({ texto: 'duración', fecha: refDate, limite: 50 }),
        posiciones: [{ puesto: 2, parte: 3, blockId: 'dos', huellaParte: sha('pasaje privado') }, { puesto: 4, blockId: 'uno' }] } });
    for (const [informe,t,ids] of [[control,a,['uno','dos']], [variante,b,['dos','uno']]] as const) {
      expect(informe.erroresPipeline).toEqual([]);
      expect(JSON.stringify(informe)).not.toMatch(/huellaEntrada|preferencias|huellaPlan|bolsas|huellaFicha|huellaRubrica|elegible|"seleccion"/);
      expect(JSON.stringify(t)).not.toMatch(/privad|duración|autónoma|pasaje|keyTerms|arrendamiento/);
      const detalle = informe.respuestas[0]!;
      expect(t.seleccion).toStrictEqual(detalle.versionesPrevias);
      expect(detalle.candidatasPipeline).toEqual(t.candidatas);
      expect(detalle.bloquesPrevios).toEqual(ids.map(id => norma.id + '#' + id));
      expect(detalle.versionesPrevias).toEqual(ids.map(blockId => ({
        normaId: norma.id, blockId, idNorma: version.idNorma, fechaVigencia: version.fechaVigencia,
        fechaPublicacion: version.fechaPublicacion, fechaReferencia: refDate, marcaFicha: norma.fechaActualizacion,
        huellaPasaje: t.bolsas[0]!.bolsa.find(x => x.blockId === blockId)!.version!.huellaPasaje,
      })));
      if (etapa === 'busqueda') expect(detalle).toMatchObject({ causaTecnica: { sitio: 'etapa_busqueda' } });
      else if (rechazo) expect(detalle).toMatchObject({ veredictoVerificador: false, reason: 'sin_evidencia' });
      else expect(detalle).toMatchObject({ kind: 'answer', evidencias: [{ ref: 'E2', blockId: ids[1] }] });
    }
    const llamadas = e.complete.mock.calls.map(([p]) => p);
    const porCaso = etapa === 'busqueda' ? 1 : rechazo ? 2 : 3;
    expect(llamadas.length).toBe(3 * porCaso);
    const parametros = llamadas.map(({ messages, ...resto }) => ({ ...resto, plan: resto.system === PLANNER_SYSTEM ? messages : null }));
    expect(parametros.slice(porCaso)).toEqual([...parametros.slice(0,porCaso), ...parametros.slice(0,porCaso)]);
  });

async function par(e = entorno(), pregunta = q) {
  await e.brazo('control')(pregunta, vi.fn());
  await e.brazo('articulo')(pregunta, vi.fn());
  return e.trazas as [TrazaArticulo,TrazaArticulo];
}

test('reenvía cada evento intacto y no comparte copias ni objetos de respuesta', async () => {
  const e = entorno();
  const antes = vi.fn();
  const despues = vi.fn();
  const normal = await createRunQuestion(e.deps)(q, antes);
  const final = await e.brazo('control')(q, despues);
  expect(final).toEqual(normal);
  expect(despues.mock.calls).toEqual(antes.mock.calls);
  e.trazas[0]!.bolsas[0]!.bolsa[0]!.version!.idNorma = 'modificado';
  expect(final).toEqual(normal);
  await e.brazo('control')(q, vi.fn());
  expect(e.trazas[1]!.bolsas[0]!.bolsa[0]!.version!.idNorma).toBe(version.idNorma);
});

test('plan nulo comunicado y sin selección frente a plan pendiente', async () => {
  const [a,b] = await par(entorno(), { ...q, question: 'Fecha 2001-01-01' });
  comprobarParArticulo(a,b);
  expect(b).toMatchObject({ huellaPlan: null, fin: 'normal', candidatas: [], busquedas: [], bolsas: [], consulta: null });
  expect(buscar).not.toHaveBeenCalled();
  for (const cambio of [{ huellaPlan: 'pendiente' }, { huellaPlan: undefined }, { busquedas: [hash(1)] }, { huellaPlan: hash(2) }]) {
    expect(() => comprobarParArticulo(Object.assign({},a,cambio), Object.assign({},b,cambio))).toThrow(error);
  }
});

test.each(['busqueda','completa'] as const)('sin resultados o sin términos en %s, distingue las dos etapas', async etapa => {
  const e = entorno(etapa);
  e.connector.search = async () => [];
  const [a,b] = await par(e);
  expect(b.fin).toBe('normal');
  comprobarParArticulo(a,b);
  expect(() => comprobarParArticulo(a,{ ...b, etapa: etapa === 'completa' ? 'busqueda' : 'completa' })).toThrow(error);
  const vacio = entorno(etapa);
  vacio.connector.getFullText = async () => [];
  const sin = await par(vacio);
  comprobarParArticulo(...sin);
  expect(sin[1].bolsas[0]!.bolsa).toEqual([]);
  expect(buscar).not.toHaveBeenCalled();
  buscar.mockResolvedValue({ version: 1, resultados: [] });
  const cero = await par(entorno(etapa));
  comprobarParArticulo(...cero);
  expect(cero[1].consulta).toMatchObject({ total: 0, posiciones: [] });
  expect(() => comprobarParArticulo(cero[0], { ...cero[1], consulta: null })).toThrow(error);
});

test('sin términos mantiene la bolsa numérica y no consulta', async () => {
  const e = entorno();
  e.complete.mockResolvedValueOnce(JSON.stringify({ ...plan, keyTerms: [] }));
  await e.brazo('articulo')({ ...q, question: 'Artículo 9' }, vi.fn());
  expect(e.trazas[0]).toMatchObject({ consulta: null, preferencias: [{ normaId: norma.id, ids: [] }] });
  expect(buscar).not.toHaveBeenCalled();
});

test('rechaza brazos, trazas truncadas, ilegibles y diferencias independientes del par', async () => {
  const e = entorno();
  e.deps.maxEvidence = 4;
  e.connector.search = async () => [norma, { ...norma, id: 'otra' }];
  const [a,b] = await par(e);
  comprobarParArticulo(a,b);
  expect(b.consulta!.posiciones.map(p => p.puesto)).toEqual([2,3,4]);
  expect(() => comprobarParArticulo(b,a)).toThrow(error);
  expect(() => comprobarParArticulo(a,a)).toThrow(error);
  expect(() => comprobarParArticulo(b,b)).toThrow(error);
  expect(() => comprobarParArticulo({ ...a, preferencias: b.preferencias },b)).toThrow(error);
  expect(() => comprobarParArticulo({ ...a, consulta: b.consulta },b)).toThrow(error);
  for (const cambio of [
    { huellaEntrada: hash('otra') }, { huellaPlan: hash('otro') }, { huellaPlan: null }, { etapa: 'busqueda' },
    { busquedas: [hash('otra')] }, { maxEvidence: 5 }, { fin: 'invalida' }, { fin: 'busqueda' },
    { candidatas: ['otra',norma.id] }, { candidatas: [] }, { bolsas: [] }, { preferencias: [] }, { consulta: null },
    { extra: 'dato' }, { huellaEntrada: 'a' }, { busquedas: [] }, { brazo: 'otro' },
  ]) expect(() => comprobarParArticulo(a,Object.assign({},b,cambio))).toThrow(error);
  const alterar = (c: TrazaArticulo) => c.bolsas[0]!;
  const cambios: ((c: TrazaArticulo) => void)[] = [
    c => { c.bolsas.reverse(); c.candidatas.reverse(); c.preferencias.reverse(); },
    c => { alterar(c).bolsa.reverse(); }, c => { alterar(c).bolsa.pop(); },
    c => { alterar(c).marcaFicha = 'otra'; }, c => { alterar(c).copiaDerogada = true; },
    c => { alterar(c).refDate = '2024-01-01'; },
    c => { alterar(c).bolsa[0]!.version!.idNorma = 'otra'; },
    c => { alterar(c).bolsa[0]!.version!.fechaPublicacion = '1999-01-01'; },
    c => { alterar(c).bolsa[0]!.version!.huellaPasaje = hash('otra'); },
    c => { c.preferencias[0]!.ids.reverse(); }, c => { c.preferencias[0]!.ids.push('uno'); },
    c => { c.preferencias[0]!.normaId = 'otra'; }, c => { c.preferencias.reverse(); },
    c => { c.consulta!.posiciones.reverse(); }, c => { c.consulta!.posiciones.pop(); },
    c => { c.consulta!.posiciones[0]!.puesto = 3; }, c => { c.consulta!.total = 3; },
    c => { c.consulta!.posiciones[0]!.normaId = 'otra'; }, c => { c.consulta!.posiciones[0]!.marcaCopia = 'otra'; },
    c => { c.consulta!.posiciones[0]!.blockId = 'uno'; c.preferencias[0]!.ids[0] = 'uno'; },
    c => { c.consulta!.posiciones[0]!.version = 'otra'; }, c => { c.consulta!.posiciones[0]!.parte = 0; },
    c => { c.consulta!.total = 51; }, c => { c.consulta!.huella = ''; },
    c => { Object.assign(c.consulta!.posiciones[0]!, { pasaje: 'texto' }); },
    c => { Object.assign(alterar(c).bolsa[0]!.version!, { text: 'texto' }); },
  ];
  for (const cambiar of cambios) {
    const copia = structuredClone(b);
    cambiar(copia);
    expect(() => comprobarParArticulo(a,copia), String(cambiar)).toThrow(error);
  }
  for (const t of [a,b]) {
    t.candidatas[1] = norma.id;
    t.bolsas[1] = t.bolsas[0]!;
  }
  expect(() => comprobarParArticulo(a,b)).toThrow(error);
});

test.each(['search','lectura'])('no oculta un fallo parcial de %s con éxito posterior', async origen => {
  const e = entorno();
  const fallo = new SourceUnavailableError('boe',503);
  if (origen === 'search') {
    e.complete.mockResolvedValueOnce(JSON.stringify({ ...plan, searches: [...plan.searches, ...plan.searches] }));
    vi.mocked(e.connector.search).mockRejectedValueOnce(fallo);
  } else {
    e.connector.search = async () => [{ ...norma, id: 'fallida' }, norma];
    e.connector.getMetadata = async id => { if (id !== norma.id) throw fallo; return norma; };
  }
  const resultado = await e.brazo('articulo')(q, vi.fn());
  expect(resultado.kind).toBe('answer');
  expect(e.trazas[0]).toMatchObject({ fin: 'invalida', candidatas: origen === 'search' ? [norma.id] : ['fallida',norma.id] });
  expect(e.trazas[0]!.bolsas).toHaveLength(1);
  expect(() => comprobarParArticulo({ ...e.trazas[0]!, brazo: 'control', preferencias: [], consulta: null }, e.trazas[0]!)).toThrow(error);
});

test('un fallo del índice o de guardar se convierte en incidencia sin repetir llamadas ni filtrar datos', async () => {
  for (const origen of ['índice','síncrono','promesa']) {
    const e = entorno();
    buscar.mockClear();
    const fallo = () => { throw Error('texto privado'); };
    if (origen === 'índice') buscar.mockRejectedValueOnce(Error('texto privado'));
    else e.guardar.mockImplementationOnce(origen === 'promesa' ? async () => fallo() : fallo);
    const informe = await evaluar(e.brazo('articulo'), 'completa');
    expect(informe.erroresPipeline).toMatchObject([{ motivo: error }]);
    expect(informe.respuestas).toEqual([]);
    expect(informe.reintentos).toBe(0);
    expect(e.complete).toHaveBeenCalledTimes(origen === 'índice' ? 1 : 3);
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(e.guardar).toHaveBeenCalledTimes(origen === 'índice' ? 0 : 1);
  }
});

test('conserva la causa técnica y el plan pendiente, rechaza ambas fases cruzadas', async () => {
  for (const fallo of [new BudgetExceededError(), new LlmUnavailableError('privado',{ sitio: 'conexion', clase: 'HTTP', estadoHttp: 429 }),
    new LlmRefusalError()]) {
    const e = entorno();
    e.complete.mockRejectedValueOnce(fallo);
    const salida = await e.brazo('control')(q, vi.fn());
    expect(salida).toMatchObject({ reason: fallo instanceof BudgetExceededError ? 'presupuesto'
      : fallo instanceof LlmRefusalError ? 'auditoria' : 'llm_no_disponible' });
    expect(e.trazas[0]).toMatchObject({ huellaPlan: 'pendiente', fin: 'invalida' });
  }
  for (const etapa of ['busqueda','completa'] as const) {
    const e = entorno(etapa);
    await e.brazo('control', etapa === 'busqueda' ? 'completa' : 'busqueda')(q, vi.fn());
    expect(e.trazas[0]!.fin).toBe('invalida');
  }
  const e = entorno();
  e.connector.getFullText = async id => bloques(id).map(b => ({ ...b, versions: [{ ...version, text: fragmento.repeat(3000) }] }));
  e.contador.mockResolvedValue(999999);
  expect(await e.brazo('control')(q, vi.fn())).toMatchObject({ causaTecnica: { sitio: 'cota_entrada' } });
  expect(e.trazas[0]!.fin).toBe('invalida');
});

test('el reintento real parte de cero y el control no usa el índice', async () => {
  const e = entorno('busqueda');
  vi.mocked(e.connector.search).mockRejectedValueOnce(new SourceUnavailableError('boe',503));
  const informe = await evaluar(e.brazo('articulo'), 'busqueda', e.connector);
  expect(informe.reintentos).toBe(1);
  expect(e.trazas.map(t => t.fin)).toEqual(['invalida','busqueda']);
  expect(e.trazas[0]!.bolsas).toEqual([]);
  expect(informe.respuestas[0]!.candidatasPipeline).toEqual(e.trazas[1]!.candidatas);
  expect(buscar).toHaveBeenCalledTimes(1);
});

test('la misma función no comparte consultas ni trazas entre llamadas concurrentes o sucesivas', async () => {
  const e = entorno();
  const run = e.brazo('articulo');
  const espera = Promise.withResolvers<void>();
  buscar.mockImplementationOnce(async () => { await espera.promise; return { version: 1, resultados: [] }; });
  const primero = run(q, vi.fn());
  await vi.waitFor(() => expect(buscar).toHaveBeenCalledTimes(1));
  const otra = { ...q, question: 'Otra' };
  e.complete.mockResolvedValueOnce(JSON.stringify({ ...plan, keyTerms: ['pactada'] }));
  await run(otra, vi.fn());
  espera.resolve();
  await primero;
  await run(q, vi.fn());
  expect(buscar.mock.calls.map(([,c]) => c.texto)).toEqual(['duración','pactada','duración']);
  expect(e.trazas.map(t => t.huellaEntrada)).toEqual([hash(otra),hash(q),hash(q)]);
  expect(e.trazas.map(t => t.consulta!.total)).toEqual([4,0,4]);
  expect(e.trazas[1]!.huellaPlan).toEqual(e.trazas[2]!.huellaPlan);
  expect(e.trazas[0]!.huellaPlan).not.toEqual(e.trazas[2]!.huellaPlan);
});

test('si guardar rechaza queda inválida incluso la copia retenida y no se repite el intento', async () => {
  const e = entorno();
  const guardar = vi.fn(async (t: TrazaArticulo) => {
    e.trazas.push(t);
    await Promise.resolve();
    throw Error('contenido privado');
  });
  const run = crearBrazoArticulo(pool, e.deps, 'articulo', guardar, 'completa');
  await expect(run(q, vi.fn())).rejects.toThrow(error);
  expect(e.trazas.map(t => t.fin)).toEqual(['invalida']);
  expect(guardar).toHaveBeenCalledTimes(1);
  expect(buscar).toHaveBeenCalledTimes(1);
});

test('descarta inconsistencias internas aunque se repitan en los dos brazos', async () => {
  const [a,b] = await par();
  const cambios: ((t: TrazaArticulo) => void)[] = [
    t => { t.bolsas[0]!.bolsa.push(t.bolsas[0]!.bolsa[0]!); },
    t => { t.bolsas[0]!.normaId = 'cambiada'; }, t => { t.busquedas = []; },
    t => { t.seleccionadas = 3; }, t => { t.seleccionadas = 0; },
    t => { t.candidatas = []; }, t => { t.huellaPlan = null; },
    t => { t.desenlace = 'fecha'; }, t => { t.desenlace = 'fallo'; },
    t => { t.huellaPlan = 'pendiente'; }, t => { t.maxEvidence = 0; },
    t => { t.etapa = 'busqueda'; }, t => { t.desenlace = 'corte'; t.fin = 'busqueda'; },
  ];
  for (const cambiar of cambios) {
    const copia = structuredClone([a,b] as const);
    copia.forEach(cambiar);
    expect(() => comprobarParArticulo(...copia), String(cambiar)).toThrow(error);
  }
  const sin = await par(entorno(), { ...q, question: 'Fecha 2001-01-01' });
  sin.forEach(t => { t.conTerminos = true; });
  expect(() => comprobarParArticulo(...sin)).toThrow(error);
});

test('no convierte el rechazo del modelo tras planificar en abstención ordinaria', async () => {
  const e = entorno();
  e.complete.mockResolvedValueOnce(JSON.stringify(plan)).mockRejectedValueOnce(new LlmRefusalError());
  expect(await e.brazo('control')(q, vi.fn())).toMatchObject({ reason: 'auditoria' });
  expect(e.trazas[0]).toMatchObject({ fin: 'invalida', huellaPlan: hash(plan) });
});

test('exige brazo y etapa válidos antes de planificar', async () => {
  const e = entorno();
  for (const [brazo,etapa] of [['control',undefined],['otro','completa']]) {
    const run = crearBrazoArticulo(pool,e.deps,brazo as Brazo,e.guardar,etapa as Etapa);
    await expect(run(q,vi.fn())).rejects.toThrow(error);
  }
  expect(e.complete).not.toHaveBeenCalled();
});

// El contraste comprueba cada brazo aunque su pareja sea estructuralmente válida.
test('no acepta renombrar un brazo, truncar la selección o certificar un corte sin evidencia', async () => {
  const [a,b] = await par();
  for (const [primero,segundo] of [
    [{ ...a, brazo: 'articulo' }, b], [a,{ ...b, brazo: 'control' }],
    [{ ...a, fin: 'invalida' },b], [{ ...a, seleccionadas: 0 },b],
    [{ ...a, maxEvidence: 1 }, { ...b, maxEvidence: 1 }],
    [{ ...a, maxEvidence: 3, seleccionadas: 3 }, { ...b, maxEvidence: 3 }],
  ] as const) {
    expect(() => comprobarParArticulo(primero,segundo)).toThrow(error);
  }
  const [c,d] = await par(entorno('busqueda'));
  expect(() => comprobarParArticulo(c,{ ...d, seleccionadas: 0 })).toThrow(error);
  expect(() => comprobarParArticulo(c,{ ...d, desenlace: 'abstencion', fin: 'normal' })).toThrow(error);
});

test('exige fecha única, identidad distinta y bolsa para la candidata sin bloques', async () => {
  const e = entorno();
  e.connector.search = async () => [{ ...norma, id: 'sin' }, norma];
  e.connector.getFullText = async id => id === 'sin' ? [] : bloques(id);
  const [a,b] = await par(e);
  comprobarParArticulo(a,b);
  expect(b.preferencias[0]).toEqual({ normaId: 'sin', ids: [] });
  expect(b.consulta!.posiciones).toHaveLength(2);
  const distinta = structuredClone(b);
  distinta.bolsas[0]!.huellaFicha = hash('otra');
  expect(() => comprobarParArticulo(a,distinta)).toThrow(error);
  for (const t of [a,b]) t.bolsas[0]!.refDate = '2000-01-01';
  expect(() => comprobarParArticulo(a,b)).toThrow(error);
  for (const t of [a,b]) {
    t.bolsas[0]!.refDate = refDate;
    t.bolsas[0]!.normaId = norma.id;
    t.candidatas[0] = norma.id;
  }
  b.preferencias[0]!.normaId = norma.id;
  expect(() => comprobarParArticulo(a,b)).toThrow(error);
});

test('auditoría ordinaria, corte y error técnico conservan desenlaces distintos', async () => {
  const e = entorno();
  e.complete.mockResolvedValueOnce(JSON.stringify(plan))
    .mockResolvedValueOnce(JSON.stringify({ responde: true, refs: ['E1'], fragmento, motivo: 'sí' }))
    .mockResolvedValueOnce('Una respuesta sin referencias.');
  expect(await e.brazo('control')(q,vi.fn())).toMatchObject({ reason: 'auditoria' });
  expect(e.trazas[0]).toMatchObject({ fin: 'normal', desenlace: 'abstencion' });
  const f = entorno('busqueda');
  f.complete.mockRejectedValueOnce(new LlmUnavailableError('privado'));
  await f.brazo('control')(q, vi.fn());
  expect(f.trazas[0]).toMatchObject({ fin: 'invalida', desenlace: 'fallo' });
});

test('la selección es la versión del contrato previo', () => {
  expectTypeOf<TrazaArticulo['seleccion']>().toEqualTypeOf<VersionPrevia[]>();
});

const etapas = ['busqueda','completa'] as const;
function sinPreferencias(etapa: Etapa) {
  buscar.mockResolvedValue({ version: 1, resultados: [] });
  return entorno(etapa, true);
}

test.each(etapas)('#0090 rechaza el cambio de vigencia y el reparto con el mismo total en %s', async etapa => {
  for (const dos of [false,true]) {
    const e = sinPreferencias(etapa);
    if (dos) {
      e.connector.search = async () => [norma, { ...norma, id: 'otra' }];
      e.connector.getFullText = async id => bloques(id).slice(0, id === norma.id ? 1 : 2);
    }
    await e.brazo('control')(q, vi.fn());
    const a = e.trazas[0]!;
    expect(a.seleccionadas).toBe(2);
    for (const cambio of [{ anulada: true }, { fechaDerogacion: refDate }]) {
      e.connector.getMetadata = async id => id === norma.id ? { ...norma, ...cambio } : { ...norma, id };
      await e.brazo('articulo')(q, vi.fn());
      const b = e.trazas.at(-1)!;
      expect(b.seleccionadas).toBe(dos ? 2 : 0);
      expect(() => comprobarParArticulo(a,b)).toThrow(error);
      if (dos) {
        expect(a.seleccion.map(x => x.normaId)).toEqual([norma.id,'otra']);
        expect(b.seleccion.map(x => x.normaId)).toEqual(['otra','otra']);
      }
    }
  }
});

test.each(etapas)('#0091 contrasta la ficha leída y todas las rúbricas en %s', async etapa => {
  const e = sinPreferencias(etapa);
  e.deps.maxEvidence = 1;
  e.deps.verificador = false;
  const redacciones = () => e.complete.mock.calls.filter(([p]) => p.system === WRITER_SYSTEM)
    .map(([p]) => p.messages[0]!.content.replace(/id="[a-f0-9]{8}"/g, 'id'));
  await e.brazo('control')(q, vi.fn());
  const a = e.trazas[0]!;
  for (const campo of ['orden','titulo','url','rubrica','posterior','rango','ambito','urlEli','vigenciaAgotada','fechaVigencia']) {
    const ficha = { ...norma };
    if (['titulo','url','rango','ambito','urlEli'].includes(campo)) Object.assign(ficha, { [campo]: 'privado # á ' });
    if (campo === 'vigenciaAgotada') ficha.vigenciaAgotada = !ficha.vigenciaAgotada;
    if (campo === 'fechaVigencia') ficha.fechaVigencia = refDate;
    e.connector.getMetadata = async () => Object.fromEntries(Object.entries(ficha).reverse()) as typeof ficha;
    const bs = bloques(norma.id);
    if (campo === 'rubrica') bs[0]!.titulo += ' privado';
    if (campo === 'posterior') bs[1]!.titulo += ' privado';
    e.connector.getFullText = async () => bs;
    await e.brazo('articulo')(q, vi.fn());
    const b = e.trazas.at(-1)!;
    expect(JSON.stringify(b)).not.toMatch(/privado|Artículo 9|arrendamiento|https?:|duración/);
    if (etapa === 'completa') expect(redacciones().at(-1) === redacciones()[0]).toBe(!['titulo','url','rubrica'].includes(campo));
    if (campo === 'orden') comprobarParArticulo(a,b);
    else expect(() => comprobarParArticulo(a,b), campo).toThrow(new Error(error));
  }
});

test.each(etapas)('verifica el prefijo admisible aunque las dos trazas sufran el mismo cambio en %s', async etapa => {
  const e = sinPreferencias(etapa);
  e.deps.maxEvidence = 1;
  e.connector.getFullText = async normaId => [' \t','Artículo 2 (Derogado)','Tercero','Cuarto'].map((text,i) => ({
    source: 'boe', normaId, blockId: 'b' + i, titulo: 'Artículo ' + (i + 1), versions: [{ ...version, text }],
  }));
  const pregunta = { ...q, question: '¿Qué dicen los artículos 1, 2, 3 y 4?' };
  const originales = await par(e, pregunta);
  comprobarParArticulo(...originales);
  for (const t of originales) expect(t.bolsas[0]!.bolsa.map(x => x.blockId)).toEqual(['b0','b1','b2','b3']);
  const cambios: ((t: TrazaArticulo) => void)[] = [
    t => t.bolsas[0]!.bolsa.reverse(),
    t => { t.bolsas[0]!.bolsa[2]!.version!.huellaPasaje = '0'.repeat(64); },
    t => { t.seleccionadas = 0; },
  ];
  for (const cambiar of cambios) {
    const copia = structuredClone(originales);
    copia.forEach(cambiar);
    expect(() => comprobarParArticulo(...copia)).toThrow(error);
  }
  for (const t of originales) expect(t.seleccion.map(x => x.blockId)).toEqual(['b2']);
  buscar.mockResolvedValue({ version: 1, resultados: [
    { ...fila('b1'), version: version.fechaVigencia + '~' + sha('Artículo 2 (Derogado)').slice(0,12) },
    { ...fila('b3'), version: version.fechaVigencia + '~' + sha('Cuarto').slice(0,12) },
  ] });
  await e.brazo('articulo')(pregunta, vi.fn());
  const variante = e.trazas.at(-1)!;
  comprobarParArticulo(originales[0], variante);
  expect(variante.seleccion.map(x => x.blockId)).toEqual(['b3']);
});

test.each(etapas)('reconstruye cada selección y su saldo acumulado con tres bolsas en %s', async etapa => {
  const e = entorno(etapa, true);
  e.connector.search = async () => [{ ...norma, id: 'vacía' }, norma, { ...norma, id: 'otra' }];
  e.connector.getFullText = async id => bloques(id).slice(0, ['vacía',norma.id,'otra'].indexOf(id));
  buscar.mockResolvedValue({ version: 1, resultados: [fila('dos','otra')] });
  const parReal = await par(e);
  comprobarParArticulo(...parReal);
  expect(buscar).toHaveBeenCalledTimes(1);
  expect(parReal.map(t => t.seleccion.map(x => x.blockId))).toEqual([['uno','uno'],['uno','dos']]);
  const cambios: ((t: TrazaArticulo) => void)[] = [
    t => { t.seleccion.pop(); t.seleccionadas--; },
    t => { t.seleccionadas--; },
    t => { t.seleccion[0] = { ...t.seleccion[1]!, blockId: 'uno' }; t.seleccion[1]!.blockId = 'dos'; },
    t => { t.seleccion.shift(); t.seleccionadas--; },
    t => { t.seleccion[0] = t.seleccion[1]!; },
    t => { t.seleccion.reverse(); },
    t => { t.seleccion[0]!.normaId = 'otra'; },
    t => { t.seleccion[0]!.blockId = 'dos'; },
    t => { t.seleccion[0]!.idNorma = 'otra'; },
    t => { t.seleccion[0]!.marcaFicha = 'otra'; },
    t => { t.seleccion[0]!.huellaPasaje = hash('otra'); },
    ...['fechaReferencia','fechaPublicacion','fechaVigencia'].map(campo => (t: TrazaArticulo) =>
      Object.assign(t.seleccion[0]!, { [campo]: '2012-01-01' })),
    t => Object.assign(t.seleccion[1]!, { extra: 'privado' }),
    t => { t.maxEvidence = 3; }, t => { t.maxEvidence = 1; t.seleccion.pop(); t.seleccionadas--; },
  ];
  for (const cambiar of cambios) {
    for (const indices of [[0],[1],[0,1]]) {
      const copia = structuredClone(parReal);
      for (const i of indices) cambiar(copia[i]!);
      expect(() => comprobarParArticulo(...copia), String(cambiar)).toThrow(error);
    }
  }
});

test('solo el corte con evidencia certifica la búsqueda interrumpida', async () => {
  const e = entorno('busqueda');
  e.connector.getFullText = async () => [];
  const sin = await par(e);
  comprobarParArticulo(...sin);
  for (const cambio of [{ fin: 'busqueda' }, { desenlace: 'corte' }, { fin: 'busqueda', desenlace: 'corte' }]) {
    const copia = structuredClone(sin);
    copia.forEach(t => Object.assign(t,cambio));
    expect(() => comprobarParArticulo(...copia)).toThrow(error);
  }
  const con = await par(entorno('busqueda'));
  for (const desenlace of ['fecha','fallo','abstencion','respuesta'] as const) {
    expect(() => comprobarParArticulo({ ...con[0], fin: 'normal', desenlace },con[1])).toThrow(error);
  }
});

test('una respuesta y un rechazo ordinarios pueden compartir el par completo', async () => {
  const e = entorno();
  const f = entorno('completa',true);
  await e.brazo('control')(q, evento => {
    if (evento.type === 'evidencia') evento.huellaPasaje = hash('mutada');
  });
  await f.brazo('articulo')(q, vi.fn());
  const a = e.trazas[0]!, b = f.trazas[0]!;
  expect([a.desenlace,b.desenlace]).toEqual(['respuesta','abstencion']);
  comprobarParArticulo(a,b);
  expect(a.seleccion[0]!.huellaPasaje).toBe(sha(fragmento + ' uno'));
});

class ConectorPrivado implements SourceConnector {
  source = 'boe' as const;
  #ficha = norma;
  getBlock = vi.fn();
  getIndex = vi.fn();
  async search() { return [this.#ficha]; }
  async getMetadata() { return this.#ficha; }
  async getFullText() { return bloques(this.#ficha.id); }
}

test.each(etapas)('#0092 conserva el receptor, la caché y las lecturas en %s', async etapa => {
  const e = sinPreferencias(etapa);
  const repo = createMemoryCacheRepo();
  repo.getCopiaNorma = vi.fn(async () => ({ norma, blocks: bloques(norma.id) }));
  const directa = vi.fn(async () => []);
  const cache = withCache({ ...e.connector, getFullText: directa }, repo, { normaCheckTtlMs: 99, searchTtlMs: 99 });
  for (const conector of [e.connector, new ConectorPrivado(), cache]) {
    e.deps.connectors = [Object.freeze(conector)];
    const original = conector.search;
    for (const run of [createRunQuestion(e.deps), e.brazo('control'), e.brazo('articulo')]) {
      const eventos = vi.fn<Parameters<RunQuestion>[1]>();
      await run(q,eventos);
      expect(eventos.mock.calls.flat().filter(x => x.type === 'evidencia').map(x => x.blockId)).toEqual(['uno','dos']);
      expect(conector.search).toBe(original);
    }
    comprobarParArticulo(e.trazas.at(-2)!, e.trazas.at(-1)!);
  }
  expect(repo.getCopiaNorma).toHaveBeenCalledTimes(3);
  expect(directa).not.toHaveBeenCalled();
});

test('aísla una búsqueda fallida seguida de éxito en dos intentos solapados y un reintento', async () => {
  const e = entorno();
  const inicio = Promise.withResolvers<void>(), continuar = Promise.withResolvers<void>();
  const buscarNorma = vi.mocked(e.connector.search);
  buscarNorma.mockImplementationOnce(async () => {
    inicio.resolve();
    await continuar.promise;
    throw new SourceUnavailableError('boe',503);
  });
  e.complete.mockResolvedValueOnce(JSON.stringify({ ...plan, searches: [...plan.searches,...plan.searches] }));
  const run = e.brazo('articulo');
  const pendiente = run(q,vi.fn());
  await inicio.promise;
  expect(e.connector.search).toBe(buscarNorma);
  await run({ ...q, question: 'otra' },vi.fn());
  continuar.resolve();
  expect((await pendiente).kind).toBe('answer');
  await run(q,vi.fn());
  expect(e.trazas.map(t => [t.fin,t.seleccionadas])).toEqual([['normal',2],['invalida',2],['normal',2]]);
  expect(buscarNorma).toHaveBeenCalledTimes(4);
  expect(buscar).toHaveBeenCalledTimes(3);
});

test('mutar la entrada tras ordenar no altera las huellas ya registradas ni los eventos', async () => {
  const e = entorno('busqueda');
  const real = articulo.crearOrdenArticulo;
  const espia = vi.spyOn(articulo, 'crearOrdenArticulo').mockImplementationOnce((pool, registrar) => {
    const ordenar = real(pool, registrar);
    return async entrada => {
      const ids = await ordenar(entrada);
      entrada.huellaFicha = hash('otra ficha');
      entrada.normaId = 'otra norma';
      entrada.bolsa[0]!.huellaRubrica = hash('otra rúbrica');
      entrada.bolsa[0]!.version!.huellaPasaje = hash('otro pasaje');
      entrada.bolsa.length = 0;
      return ids;
    };
  });
  try {
    const [a,b] = await par(e);
    expect(espia).toHaveBeenCalledTimes(1);
    comprobarParArticulo(a,b);
    expect(b.bolsas).toStrictEqual(a.bolsas);
    expect(b.seleccion).toStrictEqual([...a.seleccion].reverse());
  } finally {
    espia.mockRestore();
  }
});

test('ni siquiera una bolsa vacía puede seguir al corte global', async () => {
  const e = sinPreferencias('completa');
  e.deps.maxEvidence = 3;
  e.connector.search = async () => [norma, { ...norma, id: 'sin' }];
  e.connector.getFullText = async id => id === 'sin' ? [] : bloques(id);
  const original = await par(e);
  comprobarParArticulo(...original);
  expect(original[0].bolsas).toHaveLength(2);
  const [a,b] = original;
  expect(() => comprobarParArticulo({ ...a, preferencias: b.preferencias },b)).toThrow(error);
  for (const t of original) t.maxEvidence = 2;
  expect(() => comprobarParArticulo(...original)).toThrow(error);
});

test('descarta respuestas sin selección, candidatas vacías repetidas y fallos idénticos', async () => {
  const e = entorno();
  e.connector.getFullText = async () => [];
  const original = await par(e);
  comprobarParArticulo(...original);
  const cambios: ((t: TrazaArticulo) => void)[] = [
    t => { t.desenlace = 'respuesta'; },
    t => { t.fin = 'invalida'; t.desenlace = 'fallo'; },
    t => {
      t.candidatas.push(norma.id);
      t.bolsas.push(t.bolsas[0]!);
      if (t.brazo === 'articulo') t.preferencias.push(t.preferencias[0]!);
    },
  ];
  for (const cambiar of cambios) {
    const copia = structuredClone(original);
    copia.forEach(cambiar);
    expect(() => comprobarParArticulo(...copia)).toThrow(error);
  }
  const sinCorte = entorno('completa', true);
  await sinCorte.brazo('control','busqueda')(q,vi.fn());
  expect(sinCorte.trazas[0]).toMatchObject({ fin: 'invalida', desenlace: 'abstencion', seleccionadas: 2 });
});
