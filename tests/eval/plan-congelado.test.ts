// NUEVO-PORQUE: probar el transporte del plan sin red con ambos brazos reales.
import { createHash } from 'node:crypto';
import pg from 'pg';
import { afterEach, expect, test, vi } from 'vitest';
import * as evaluador from '../../eval/run';
import * as par from '../../eval/par-articulo';
import { crearPlanesReplica, type EntradaPlan } from '../../eval/plan-congelado';
import { buscarEnIndice } from '../../src/indice/proveedor';
import { LlmUnavailableError, type LlmFailureCause, type LlmProvider } from '../../src/llm/provider';
import { defaultPlan, PLAN_JSON_SCHEMA } from '../../src/pipeline/plan';
import { PLANNER_SYSTEM } from '../../src/pipeline/prompts';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import type { RunDeps, RunQuestion } from '../../src/pipeline/run';
import { evidencia } from './datos';

vi.mock('../../src/indice/proveedor', () => ({ buscarEnIndice: vi.fn() }));
afterEach(() => { vi.restoreAllMocks(); });
const pool = new pg.Pool();
const { norma, version, refDate } = evidencia('E1');
const clave = {
  huellaBateria: 'f'.repeat(64), replica: 1, posicion: 2, intento: 1,
  id: 'señuelo', modelo: 'claude-haiku-5-5', etapa: 'busqueda', fecha: refDate,
} as const;
const otra = { ...clave, posicion: 9, id: 'segunda' };
const q = { question: 'duración señuelo', history: [{ role: 'user' as const, content: 'señuelo' }] };
const entrada = { clave, ...q };
const plan = {
  standaloneQuestion: 'señuelo autónomo', ambito: 'civil', refDate, normasCandidatas: [],
  searches: [{ source: 'boe', tituloWords: ['alquiler'], textoPhrases: [] }], keyTerms: ['duración'],
};
const valida = '  ```json\n' + JSON.stringify(plan) + '\n``` ';
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const hash = (x: unknown) => sha(JSON.stringify(x));
type Peticion = Parameters<LlmProvider['complete']>[0];
const error = 'Intento de orden de artículos inválido';

function entorno(entradas: EntradaPlan[] = [entrada]) {
  const texto = (id: string) => 'La duración del arrendamiento ' + id;
  vi.mocked(buscarEnIndice).mockResolvedValue({ version: 1, resultados: [{
    normaId: norma.id, blockId: 'dos', parte: 1, pasaje: 'privado', vigenteDesde: version.fechaVigencia,
    vigenteHasta: null, marcaCopia: norma.fechaActualizacion, copiaDerogada: false,
    version: version.fechaVigencia + '~' + sha(texto('dos')).slice(0,12),
  }] });
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(valida);
  const search = vi.fn(async () => [norma]);
  const deps: RunDeps = {
    llm: { complete }, today: () => refDate, maxEvidence: 2, failedRatioThreshold: 0.3, verificador: true,
    connectors: [{
      source: 'boe', search, getMetadata: async () => norma, getIndex: vi.fn(), getBlock: vi.fn(),
      getFullText: async normaId => ['uno','dos'].map(blockId => ({
        source: 'boe', normaId, blockId, titulo: 'Artículo 9', versions: [{ ...version, text: texto(blockId) }],
      })),
    }],
  };
  const contador = () => vi.fn<(p: Peticion) => Promise<number>>().mockResolvedValue(95001);
  const contadores = { control: contador(), articulo: contador() };
  const sesion = crearPlanesReplica(entradas, contadores);
  const guardar = vi.fn<(t: par.TrazaArticulo) => Promise<void>>().mockResolvedValue(undefined);
  const ejecutar = (nombre: par.TrazaArticulo['brazo'], k: EntradaPlan['clave'] = clave, pregunta: Parameters<RunQuestion>[0] = q) =>
    sesion.brazo(pool, deps, nombre, k, guardar)(pregunta, vi.fn());
  return { ...sesion, ejecutar, complete, search, contadores, deps, guardar };
}

test.each([[valida], ['  señuelo ', valida], ['no', '  tampoco ']].map(pasos => ({ pasos })))(
  'solo paga P en control y conserva $pasos', async ({ pasos }) => {
    const e = entorno();
    for (const raw of pasos) e.complete.mockResolvedValueOnce(raw);
    for (const brazo of ['control','articulo'] as const) {
      if (brazo === 'articulo') e.cerrarControl();
      expect(await e.ejecutar(brazo)).toMatchObject({ causaTecnica: { sitio: 'etapa_busqueda' } });
      expect(e.complete).toHaveBeenCalledTimes(pasos.length);
      expect(e.contadores[brazo]).not.toHaveBeenCalled();
    }
    const trazas = e.guardar.mock.calls.map(([t]) => t);
    expect(trazas.map(t => t.seleccion.map(s => s.blockId))).toEqual([['uno','dos'],['dos','uno']]);
    expect(trazas[0]!.bolsas).toEqual(trazas[1]!.bolsas);
    const peticion = { system: PLANNER_SYSTEM, messages: [...q.history, { role: 'user', content: `Hoy es ${refDate}.\n${q.question}` }],
      maxTokens: 2000, effort: 'low', jsonSchema: PLAN_JSON_SCHEMA };
    const resumen = e.cerrar();
    expect(resumen).toEqual({ valido: true, incidencias: [], pares: [{
      posicion: 2, huellaIdentidad: hash(clave), huellaEntrada: hash(q),
      huellaPlan: hash(pasos.includes(valida) ? plan : defaultPlan(q.question, refDate)),
      control: 'busqueda', articulo: 'busqueda',
      ordinales: pasos.map((raw,i) => ({ ordinal: i+1, huellaPeticion: hash(peticion), huellaRespuesta: sha(raw) })),
    }] });
    expect(JSON.stringify([trazas,resumen])).not.toMatch(/señuelo|tampoco/);
  });

test('plan nulo, dos posiciones iguales y orden original', async () => {
  const fecha = { ...q, question: 'Fecha 2001-01-01' };
  const e = entorno([{ clave, ...fecha }, { clave: otra, ...fecha }]);
  for (const nombre of ['control','articulo'] as const) {
    if (nombre === 'articulo') e.cerrarControl();
    for (const k of [otra,clave]) expect(await e.ejecutar(nombre,k,fecha)).toMatchObject({ reason: 'fecha_por_precisar' });
  }
  expect(e.complete).toHaveBeenCalledTimes(2);
  expect(e.search).not.toHaveBeenCalled();
  expect(e.cerrar()).toMatchObject({ valido: true, pares: [
    { posicion: 2, huellaPlan: null, control: 'normal' }, { posicion: 9, huellaPlan: null, articulo: 'normal' },
  ] });
});

test('la primera variante espera también al último control', async () => {
  const e = entorno([entrada, { ...entrada, clave: otra }]);
  await e.ejecutar('control');
  await expect(e.ejecutar('articulo')).rejects.toThrow(error);
  await expect(e.ejecutar('control',otra)).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(1);
  expect(e.cerrar().valido).toBe(false);
});

test.each(['ok','control','articulo'] as const)('P largo gratis y conteo independiente de V, fallo en %s', async fallo => {
  const larga = { ...q, question: 'x'.repeat(100000) };
  const e = entorno([{ clave, ...larga }]);
  e.complete.mockResolvedValue(JSON.stringify({ ...plan, standaloneQuestion: larga.question }));
  if (fallo !== 'ok') e.contadores[fallo].mockRejectedValue(Object.assign(Error('señuelo'), { name: 'señuelo' }));
  for (const b of ['control','articulo'] as const) {
    if (b === 'articulo') e.cerrarControl();
    const r = await e.ejecutar(b,clave,larga);
    expect(e.contadores[b]).toHaveBeenCalledTimes(1);
    expect(e.complete).toHaveBeenCalledTimes(1);
    expect(e.complete.mock.calls[0]![0].system).toBe(PLANNER_SYSTEM);
    expect(r).toMatchObject({ causaTecnica: { sitio: fallo === b ? 'contador_tokens' : 'etapa_busqueda' } });
    expect(JSON.stringify(r)).not.toContain('señuelo');
    if (fallo === b) break;
  }
  if (fallo !== 'control') expect(e.contadores.control.mock.calls).not.toEqual(e.contadores.articulo.mock.calls);
  expect(e.cerrar().valido).toBe(fallo === 'ok');
});

test('rechaza claves y baterías inconsistentes', () => {
  expect(() => entorno([])).toThrow(error);
  for (const cambio of [
    { huellaBateria: 'A'.repeat(64) }, { huellaBateria: 'a'.repeat(63) }, { id: ' ' }, { modelo: 'otro' },
    { etapa: 'completa' }, { fecha: '2021-02-29' }, { posicion: 0 }, { replica: -1 }, { intento: 1.5 },
    { intento: Number.MAX_SAFE_INTEGER+1 }, { extra: 'x' },
  ]) expect(() => entorno([{ ...entrada, clave: { ...clave, ...cambio } } as EntradaPlan])).toThrow(error);
  for (const cambio of [{ id: clave.id }, { replica: 2 }, { posicion: 1 }, { posicion: 2 }, { huellaBateria: 'a'.repeat(64) }])
    expect(() => entorno([entrada, { ...entrada, clave: { ...otra, ...cambio } }])).toThrow(error);
});

test('comprueba clave, fecha, pregunta y turnos incluso fuera de la ventana', async () => {
  const history = Array.from({ length: 7 }, () => ({ ...q.history[0]!, content: 'a'.repeat(2001) }));
  const larga = { ...q, history };
  for (const cambio of ['fecha','posicion','id','intento','pregunta',0,6]) {
    const e = entorno([{ ...larga, clave }]);
    const copia = structuredClone(larga);
    const k: EntradaPlan['clave'] = { ...clave };
    if (cambio === 'fecha') e.deps.today = () => version.fechaVigencia;
    if (cambio === 'posicion') k.posicion++;
    if (cambio === 'intento') k.intento++;
    if (cambio === 'id') k.id = 'otra';
    if (cambio === 'pregunta') copia.question += '!';
    if (typeof cambio === 'number') copia.history[cambio]!.content += '!';
    await expect(e.ejecutar('control', k, copia)).rejects.toThrow(error);
    expect(e.complete).not.toHaveBeenCalled();
    expect(e.cerrar().valido).toBe(false);
  }
});

test('copia el registro, la petición del proveedor y la traza antes de ceder control', async () => {
  const larga = { ...q, history: Array.from({ length: 8 }, (_,i) => ({ ...q.history[0]!, content: String(i).repeat(2001) })) };
  const registro = structuredClone({ ...larga, clave });
  const e = entorno([registro]);
  registro.history[0]!.content = 'cambio';
  const mutable = structuredClone(larga);
  const k: EntradaPlan['clave'] = { ...clave };
  const run = e.brazo(pool,e.deps,'control',k,e.guardar);
  k.id = 'otro';
  const pendiente = run(mutable, vi.fn());
  mutable.history.at(-1)!.content = 'otro';
  mutable.question = 'otra';
  await pendiente;
  const p = e.complete.mock.calls[0]![0];
  const huellaPeticion = hash(p);
  expect(p.messages).toHaveLength(7);
  expect(p.messages[0]!.content).toEqual('2'.repeat(2000));
  expect(Reflect.ownKeys(p.jsonSchema!)).not.toContain('~standard');
  p.messages.reverse();
  p.jsonSchema!.properties = {};
  e.guardar.mock.calls[0]![0].bolsas.length = 0;
  e.cerrarControl();
  await e.ejecutar('articulo',clave,larga);
  expect(e.cerrar()).toMatchObject({ valido: true, pares: [{ huellaEntrada: hash(larga), ordinales: [{ huellaPeticion }] }] });
});

test.each(['duplicar','abrir','cerrar'] as const)('reserva hasta completar guardar y descarta la continuación al %s', async modo => {
  const e = entorno();
  let liberar!: () => void;
  e.guardar.mockImplementation(() => new Promise(resolve => { liberar = resolve; }));
  const pendiente = e.ejecutar('control');
  await vi.waitFor(() => expect(e.guardar).toHaveBeenCalled());
  if (modo === 'duplicar') await expect(e.ejecutar('control')).rejects.toThrow(error);
  if (modo === 'abrir') expect(e.cerrarControl).toThrow(error);
  const cierre = e.cerrar();
  liberar();
  await expect(pendiente).rejects.toThrow(error);
  expect(cierre.valido).toBe(false);
  expect(cierre.incidencias.length).toBeGreaterThan(0);
  expect(e.cerrar()).toEqual(cierre);
  expect(e.complete).toHaveBeenCalledTimes(1);
});

test('no sustituye controles ni acepta cierres o consumos repetidos', async () => {
  const parcial = entorno([entrada,{ ...entrada, clave: otra }]);
  await parcial.ejecutar('control');
  expect(parcial.cerrarControl).toThrow(error);
  expect(parcial.cerrar().valido).toBe(false);
  for (const modo of ['abrir','repetir','pendiente','cerrado']) {
    const e = entorno();
    await e.ejecutar('control');
    e.cerrarControl();
    if (modo === 'abrir') expect(e.cerrarControl).toThrow(error);
    if (modo === 'repetir' || modo === 'cerrado') await e.ejecutar('articulo');
    if (modo === 'cerrado') expect(e.cerrar().valido).toBe(true);
    if (modo === 'repetir' || modo === 'cerrado') await expect(e.ejecutar('articulo')).rejects.toThrow(error);
    expect(e.cerrar().valido).toBe(modo === 'cerrado');
  }
});

test.each(['proveedor','guardar','fuente','par','tipo'] as const)('no reintenta tras fallo de %s', async sitio => {
  const e = entorno();
  const fallo = Error('señuelo');
  if (sitio === 'proveedor') e.complete.mockRejectedValue(fallo);
  if (sitio === 'tipo') e.complete.mockResolvedValue({} as string);
  if (sitio === 'guardar') e.guardar.mockRejectedValue(fallo);
  if (sitio === 'fuente') e.search.mockRejectedValue(fallo);
  if (sitio === 'par') {
    await e.ejecutar('control');
    e.cerrarControl();
    e.deps.maxEvidence = 1;
  }
  await expect(e.ejecutar(sitio === 'par' ? 'articulo' : 'control')).rejects.toThrow(error);
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(1);
  const r = e.cerrar();
  expect(r.valido).toBe(false);
  expect(JSON.stringify(r)).not.toContain('señuelo');
});

function alterar(modo: string, copia: Peticion, ajeno: () => void) {
  if (modo === 'getter') Object.defineProperty(copia.messages[0]!, 'content', { get: ajeno });
  if (modo === 'toJSON') copia.jsonSchema!.toJSON = ajeno;
  if (modo === 'oculta') Object.defineProperty(copia, 'otra', { value: true });
  if (modo === 'simbolo') Object.defineProperty(copia, Symbol(), { value: true });
  if (modo === 'standard') Object.defineProperty(copia.jsonSchema!, '~standard', { get: ajeno });
  if (modo === 'esquema') Object.assign(copia.jsonSchema!.properties as object, { refDate: {} });
  if (modo === 'orden') copia.messages.reverse();
  if (modo === 'esfuerzo') copia.effort = 'high';
}

const limitar = evaluador.limitarModeloEval;
test.each(['extra','tercera','cruda','menos','esquema','getter','toJSON','oculta','simbolo','orden','esfuerzo','standard'])(
  'rechaza una divergencia de transporte en la variante (%s)', async modo => {
    const e = entorno();
    if (modo === 'tercera' || modo === 'menos') e.complete.mockResolvedValueOnce('???');
    await e.ejecutar('control');
    e.cerrarControl();
    const ajeno = vi.fn();
    vi.spyOn(evaluador,'limitarModeloEval').mockImplementation((lector,...resto) => {
      const real = limitar(lector,...resto);
      let n = 0;
      return { async complete(p) {
        if (p.system !== PLANNER_SYSTEM) return real.complete(p);
        n++;
        const copia = structuredClone(p);
        alterar(modo,copia,ajeno);
        const raw = await real.complete(copia);
        if (modo === 'extra' || (modo === 'tercera' && n === 2)) await real.complete(copia);
        if (modo === 'menos') return valida;
        return modo === 'cruda' ? raw + ' ' : raw;
      } };
    });
    await expect(e.ejecutar('articulo')).rejects.toThrow(error);
    expect(ajeno).not.toHaveBeenCalled();
    expect(e.complete).toHaveBeenCalledTimes(modo === 'tercera' || modo === 'menos' ? 2 : 1);
    expect(e.cerrar().valido).toBe(false);
  });

test('un redactor separado queda detrás del corte de V', async () => {
  const e = entorno();
  const complete = vi.fn();
  e.deps.llmRedactor = { complete };
  await e.ejecutar('control');
  e.cerrarControl();
  await e.ejecutar('articulo');
  expect(e.cerrar().valido).toBe(true);
  expect(complete).not.toHaveBeenCalled();
  const sinV = entorno();
  sinV.deps.verificador = false;
  sinV.deps.llmRedactor = { complete };
  await expect(sinV.ejecutar('control')).rejects.toThrow(error);
  expect(complete).not.toHaveBeenCalled();
});

test('sin V corta R por el proveedor general', async () => {
  const e = entorno();
  e.deps.verificador = false;
  expect(await e.ejecutar('control')).toMatchObject({ causaTecnica: { sitio: 'etapa_busqueda' } });
  expect(e.complete).toHaveBeenCalledTimes(1);
});

test.each([
  ['control','etapa_busqueda'], ['articulo','etapa_busqueda'], ['control','contador_tokens'],
] as const)('un error de drafting en %s no acredita %s', async (brazo,sitio) => {
  const e = entorno();
  e.deps.verificador = false;
  if (brazo === 'articulo') {
    expect(await e.ejecutar('control')).toMatchObject({ causaTecnica: { sitio: 'etapa_busqueda' } });
    e.cerrarControl();
  }
  const ejecutar = e.brazo(pool,e.deps,brazo,clave,e.guardar);
  const causa = { sitio, clase: sitio === 'etapa_busqueda' ? 'etapa_parcial' : 'Error', estadoHttp: null };
  const simular = vi.fn(() => { throw new LlmUnavailableError('señuelo', causa as LlmFailureCause); });
  await expect(ejecutar(q, evento => {
    if (evento.type === 'drafting') simular();
  })).rejects.toMatchObject({ message: error });
  expect(simular).toHaveBeenCalledOnce();
  expect(e.guardar.mock.calls.map(([t]) => t.fin)).toEqual(
    sitio === 'contador_tokens' ? ['invalida'] : brazo === 'control' ? [] : ['busqueda']);
  expect(e.cerrar()).toEqual({ valido: false, pares: [], incidencias: ['fallo'] });
});

test('un brazo desconocido no puede reabrir una sesión cerrada', async () => {
  const e = entorno();
  expect(e.cerrar()).toEqual({ valido: false, pares: [], incidencias: ['incompleta'] });
  await expect(e.ejecutar('cerrada' as 'control')).rejects.toThrow(error);
  expect(e.complete).not.toHaveBeenCalled();
});

test('una clave con accesor invalida sin leerlo', () => {
  const e = entorno();
  const get = vi.fn();
  const ajena = Object.defineProperty({ ...clave }, 'id', { get });
  expect(() => e.brazo(pool,e.deps,'control',ajena,e.guardar)).toThrow(error);
  expect(get).not.toHaveBeenCalled();
  expect(e.cerrar().incidencias).toEqual(['fallo']);
});

test('un cierre mientras responde el proveedor impide la segunda P', async () => {
  const e = entorno();
  e.complete.mockImplementationOnce(async () => {
    expect(e.cerrar().valido).toBe(false);
    return '???';
  });
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(1);
  expect(e.guardar).not.toHaveBeenCalled();
  expect(e.cerrar().pares).toEqual([]);
});

const crearBrazo = par.crearBrazoArticulo;

function interceptar(intervenir: (llm: LlmProvider, p: Peticion) => Promise<void>) {
  vi.spyOn(par,'crearBrazoArticulo').mockImplementationOnce((pool, deps, nombre, guardar, etapa) => {
    const llm = { async complete(p: Peticion) {
      if (p.system === PLANNER_SYSTEM) await intervenir(deps.llm,p);
      return deps.llm.complete(p);
    } };
    return crearBrazo(pool,{ ...deps, llm },nombre,guardar,etapa);
  });
}

test.each(['tercera','despues','prototipo','orden','maximo','fecha','atributo','serializador','noP'])(
  'impide que llegue al proveedor una solicitud ajena de P (%s)', async modo => {
    const e = entorno();
    const ajeno = vi.fn();
    const recibidos: unknown[] = [];
    interceptar(async (llm,p) => {
      const copia = structuredClone(p);
      if (modo === 'tercera') {
        await llm.complete(p);
        await llm.complete(p);
      }
      if (modo === 'despues') {
        await llm.complete(p);
        await llm.complete({ ...p, system: 'V' }).catch(() => undefined);
      }
      if (modo === 'prototipo') Object.setPrototypeOf(copia, { toJSON: ajeno });
      if (modo === 'orden') copia.messages.reverse();
      if (modo === 'maximo') copia.maxTokens++;
      if (modo === 'fecha') copia.messages[1]!.content += '!';
      if (modo === 'atributo') Object.defineProperty(copia, 'extra', { value: 'extra' });
      if (modo === 'serializador') Object.defineProperty(copia.jsonSchema!, 'toJSON', { value: ajeno });
      if (modo === 'noP') copia.system = 'V';
      await llm.complete(copia).catch(err => recibidos.push(err));
      throw Error(error);
    });
    await expect(e.ejecutar('control')).rejects.toThrow(error);
    expect(recibidos).toEqual([Error(error)]);
    expect(ajeno).not.toHaveBeenCalled();
    expect(e.complete).toHaveBeenCalledTimes(modo === 'tercera' ? 2 : modo === 'despues' ? 1 : 0);
    expect(e.cerrar().valido).toBe(false);
  });

test.each(['oculta','doble','antes','diferente'] as const)('el transporte bajo el limitador impide una P %s', async modo => {
  const e = entorno();
  vi.spyOn(evaluador,'limitarModeloEval').mockImplementation((interno,...args) => {
    const real = limitar(interno,...args);
    return { async complete(p) {
      if (modo === 'antes') await interno.complete(p);
      if (modo === 'oculta') Object.defineProperty(p, 'extra', { value: 1 });
      if (modo === 'diferente') p.messages[0]!.content = 'ajeno';
      const raw = await real.complete(p);
      if (modo === 'doble') await interno.complete(p);
      return raw;
    } };
  });
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(modo === 'doble' || modo === 'antes' ? 1 : 0);
});

test.each(['cero','parcial','sin traza','doble traza'] as const)('exige secuencia y traza completas (%s)', async modo => {
  const e = entorno();
  if (modo === 'parcial') e.complete.mockResolvedValueOnce('ininterpretable');
  await e.ejecutar('control');
  e.cerrarControl();
  vi.spyOn(par,'crearBrazoArticulo').mockImplementationOnce((pool,deps,nombre,guardar,etapa) => {
    const llm = { async complete(p: Peticion) {
      if (p.system !== PLANNER_SYSTEM) return deps.llm.complete(p);
      if (modo === 'parcial') await deps.llm.complete(p);
      if (modo === 'cero' || modo === 'parcial') return valida;
      return deps.llm.complete(p);
    } };
    return crearBrazo(pool, { ...deps, llm }, nombre, async t => {
      if (modo !== 'sin traza') await guardar(t);
      if (modo === 'doble traza') await guardar(t);
    }, etapa);
  });
  await expect(e.ejecutar('articulo')).rejects.toThrow(error);
  expect(e.cerrar().valido).toBe(false);
});

test('la sesión fallida por contador rechaza la siguiente posición', async () => {
  const larga = { ...q, question: 'x'.repeat(100000) };
  const e = entorno([{ clave, ...larga }, { ...entrada, clave: otra }]);
  e.complete.mockResolvedValue(JSON.stringify({ ...plan, standaloneQuestion: larga.question }));
  e.contadores.control.mockRejectedValue(Error('señuelo'));
  expect(await e.ejecutar('control', clave, larga)).toMatchObject({ causaTecnica: { sitio: 'contador_tokens' } });
  await expect(e.ejecutar('control',otra)).rejects.toThrow(error);
  expect(e.contadores.control).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ system: VERIFIER_SYSTEM }));
  expect(e.cerrar().incidencias).toEqual(['fallo']);
});

test.each(['al entrar','durante la espera'])('el contador cierra el control %s de guardar', async cuando => {
  const larga = { ...q, question: 'x'.repeat(100000) };
  const e = entorno([{ clave, ...larga }, { ...entrada, clave: otra }]);
  e.complete.mockResolvedValue(JSON.stringify({ ...plan, standaloneQuestion: larga.question }));
  e.contadores.control.mockRejectedValue(Error('señuelo'));
  const inicio = Promise.withResolvers<void>();
  const continuar = Promise.withResolvers<void>();
  let segunda: ReturnType<RunQuestion> | undefined;
  e.guardar.mockImplementationOnce(() => {
    if (cuando === 'al entrar') segunda = e.ejecutar('control',otra);
    inicio.resolve();
    return continuar.promise;
  });
  async function comprobarRechazo() {
    try {
      await inicio.promise;
      await expect(segunda ?? e.ejecutar('control',otra)).rejects.toMatchObject({ message: error });
    } finally {
      continuar.resolve();
    }
  }
  await Promise.all([
    comprobarRechazo(),
    expect(e.ejecutar('control', clave, larga)).resolves.toMatchObject({ kind: 'abstention', causaTecnica: { sitio: 'contador_tokens' } }),
  ]);
  expect(e.complete).toHaveBeenCalledOnce();
  expect(e.guardar).toHaveBeenCalledOnce();
  expect(e.guardar.mock.calls[0]![0].fin).toBe('invalida');
  expect(JSON.stringify(e.guardar.mock.calls)).not.toContain('señuelo');
  expect(e.contadores.control).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ system: VERIFIER_SYSTEM }));
  expect(e.cerrar()).toEqual({ valido: false, pares: [], incidencias: ['fallo'] });
});

test('dos posiciones en paralelo no intercambian secuencias aunque coincida la petición', async () => {
  const e = entorno([entrada,{ ...entrada, clave: otra }]);
  e.complete.mockResolvedValueOnce('primera inválida').mockResolvedValueOnce(valida);
  await Promise.all([e.ejecutar('control'), e.ejecutar('control',otra)]);
  e.cerrarControl();
  await Promise.all([e.ejecutar('articulo',otra),e.ejecutar('articulo')]);
  expect(e.complete).toHaveBeenCalledTimes(3);
  const r = e.cerrar();
  expect(r.valido).toBe(true);
  expect(r.pares.map(p => p.ordinales.map(o => o.huellaRespuesta))).toEqual([
    [sha('primera inválida'),sha(valida)], [sha(valida)],
  ]);
});

const malformadas = [
  '\ud800centinela', 'cen\ud801tinela', 'centinela\ud800',
  '\udc00centinela', 'cen\udc00tinela', 'centinela\udc00',
  'cen\ud800\ud801tinela', 'cen\udc00\udc01tinela', 'cen\udc00\ud800tinela',
  valida.replace('autónomo', 'cen\ud800tinela'),
];

test.each(malformadas.flatMap(raw => [1,2].map(ordinal => ({ raw, ordinal }))))(
  'invalida la respuesta UTF-16 mal formada en P $ordinal (caso %#)', async ({ raw, ordinal }) => {
    const e = entorno([entrada, { ...entrada, clave: otra }]);
    if (ordinal === 2) e.complete.mockResolvedValueOnce('reintentar');
    e.complete.mockResolvedValueOnce(raw);
    await expect(e.ejecutar('control')).rejects.toMatchObject({ message: error });
    expect(e.complete).toHaveBeenCalledTimes(ordinal);
    await expect(e.ejecutar('control',otra)).rejects.toMatchObject({ message: error });
    await expect(e.ejecutar('articulo')).rejects.toMatchObject({ message: error });
    expect(e.complete).toHaveBeenCalledTimes(ordinal);
    expect(e.guardar).not.toHaveBeenCalled();
    expect(e.cerrar()).toEqual({ valido: false, incidencias: ['fallo'], pares: [] });
  });

test.each(['\ud800\udc00', '\ufffd'])('conserva los bytes UTF-8 de P y del reintento (caso %#)', async signo => {
  const texto = ' e\u0301' + signo + ' ';
  for (const pasos of [[valida.replace('autónomo', texto)], [texto, valida]]) {
    const e = entorno();
    for (const raw of pasos) e.complete.mockResolvedValueOnce(raw);
    await e.ejecutar('control');
    e.cerrarControl();
    await e.ejecutar('articulo');
    expect(e.complete).toHaveBeenCalledTimes(pasos.length);
    const resumen = e.cerrar();
    expect(resumen).toMatchObject({ valido: true, incidencias: [], pares: [{
      huellaPlan: hash(pasos.length === 1 ? { ...plan, standaloneQuestion: 'señuelo ' + texto } : plan),
      ordinales: pasos.map((raw,i) => ({ ordinal: i+1, huellaRespuesta: sha(raw) })),
    }] });
  }
});

test('rechaza un objeto sin ejecutar su propia comprobación UTF-16', async () => {
  const e = entorno();
  const isWellFormed = vi.fn(() => true);
  e.complete.mockResolvedValueOnce({ isWellFormed } as unknown as string);
  await expect(e.ejecutar('control')).rejects.toMatchObject({ message: error });
  expect(isWellFormed).not.toHaveBeenCalled();
  expect(e.complete).toHaveBeenCalledTimes(1);
  expect(e.guardar).not.toHaveBeenCalled();
});

test('un proveedor que entrega bytes no puede forzar el segundo ordinal', async () => {
  const e = entorno();
  e.complete.mockResolvedValueOnce(Buffer.from('señuelo') as unknown as string);
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(1);
});

test('ninguna P puede solaparse con otra P del mismo intento', async () => {
  const e = entorno();
  interceptar(async (llm,p) => {
    await Promise.all([llm.complete(p),llm.complete(p)]);
  });
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete.mock.calls.length).toBeLessThanOrEqual(1);
  expect(e.cerrar().valido).toBe(false);
});

test('el proveedor privado queda cerrado antes de entregar una traza sin evidencia', async () => {
  const e = entorno();
  e.search.mockResolvedValue([]);
  let repetir!: () => Promise<string>;
  interceptar(async (llm,p) => { repetir = () => llm.complete(p); });
  e.guardar.mockImplementation(async () => { await repetir(); });
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).toHaveBeenCalledTimes(1);
  expect(e.cerrar().valido).toBe(false);
});

test('si cierra dentro del limitador no alcanza al proveedor', async () => {
  const e = entorno();
  vi.spyOn(evaluador,'limitarModeloEval').mockImplementation((interno,...args) => {
    const real = limitar(interno,...args);
    return { async complete(p) {
      e.cerrar();
      return real.complete(p);
    } };
  });
  await expect(e.ejecutar('control')).rejects.toThrow(error);
  expect(e.complete).not.toHaveBeenCalled();
});

test('sin evidencia admite la abstención normal con la misma P', async () => {
  const e = entorno();
  e.search.mockResolvedValue([]);
  await e.ejecutar('control');
  e.cerrarControl();
  await e.ejecutar('articulo');
  expect(e.cerrar()).toMatchObject({ valido: true, pares: [{ control: 'normal', articulo: 'normal' }] });
  expect(e.complete).toHaveBeenCalledTimes(1);
});
