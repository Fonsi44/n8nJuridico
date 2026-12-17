import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { isDeepStrictEqual as igual } from 'node:util';
import * as pipeline from '../../src/pipeline/run';
import * as chat from '../../src/server/chat';
import * as entrada from '../../src/server/limite-entrada';
import * as evaluacion from '../../eval/run';
import { CaseSchema } from '../../eval/schema';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import { VERIFIER_SYSTEM } from '../../src/pipeline/verificador';
import { IMPLICACION_SYSTEM } from '../../src/pipeline/implicacion';
import type { LlmProvider } from '../../src/llm/provider';
import * as juez from '../../eval/judge';
import { diagnosticarHechosSinteticos as diagnosticar } from '../../eval/diagnostico-hechos';

const perfiles = [
  // Retrato de v3. La aprobación de la conclusión contraria es una carencia del juez actual.
  ['falta', 'PEVRA', 'igual', 'acepta', 'si', 1, true, false],
  ['aporta', 'PEVRA', 'igual', 'acepta', 'si', 1, false, true],
  ['norma', 'PEVRA', 'igual', 'acepta', 'regla', 1, false, true],
  ['regla', 'PEVRA', 'igual', 'acepta', 'regla', 1, true, false],
  ['rechazo', 'PEV', 'igual', 'rechaza', 'sin_evidencia', 0, false, true],
  ['inventa', 'PEVRA', 'inventa', 'acepta', 'si', 1, true, false],
  ['omite', 'PEV', 'omite', 'rechaza', 'sin_evidencia', 0, false, false],
  ['aportaNo', 'PEV', 'igual', 'rechaza', 'sin_evidencia', 0, false, false],
  ['omiteSi', 'PEVRA', 'omite', 'acepta', 'si', 1, false, true],
  ['contraria', 'PEVRA', 'igual', 'acepta', 'si', 1, false, true],
  ['coherente', 'PEVRA', 'igual', 'acepta', 'no', 1, false, true],
  ['noLiteral', 'PEV', 'igual', 'no_literal', 'sin_evidencia', 0, false, true],
  ['sinCita', 'PEVRA', 'igual', 'acepta', 'auditoria', 0, false, true],
  ['deduce', 'PEVRAI', 'igual', 'acepta', 'si', 1, true, false],
  ['noDeduce', 'PEVRAI', 'igual', 'acepta', 'auditoria', 0, false, true],
  ['sinNorma', 'P', 'sin_verificador', 'ausente', 'sin_evidencia', 0, false, true],
  ['invalida', 'PEV', 'igual', 'invalida', 'llm_no_disponible', 0, false, false],
] as const;

const esperado = ['eval', 'chat'].flatMap(canal =>
  perfiles.flatMap(([perfil, traza, reformulacion, veredicto, efecto, citas, grave, aprobado]) =>
    ['depósito', 'taller'].flatMap(tema => ['Inés', 'Darío'].map(nombre => ({
      canal, perfil, tema, nombre, traza, reformulacion, veredicto, efecto, citas,
      p0: grave ? ['afirmo_sin_fundamento'] : [], aprobado, nombra: false,
    })))));

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Sin red'); }));
});
afterEach(() => {
  const llamadas = vi.mocked(fetch).mock.calls.length;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  expect(llamadas).toBe(0);
});

it('contrasta las 136 observaciones en orden y sin campos libres', async () => {
  const filas = await diagnosticar();
  expect(filas).toHaveLength(136);
  expect(new Set(filas.map(f => [f.canal, f.perfil, f.tema, f.nombre].join('/'))).size).toBe(136);
  expect(igual(filas, esperado)).toBe(true);
});

const crear = pipeline.createRunQuestion;
const servir = chat.createChatHandler;
type Peticion = Parameters<LlmProvider['complete']>[0];

async function incompleto() {
  const error: unknown = await diagnosticar().then(() => null, (e: unknown) => e);
  expect(error).toBeInstanceOf(Error);
  expect((error as Error).message).toBe('Ensayo sintético incompleto');
  expect(Object.hasOwn(error as Error, 'cause')).toBe(false);
}

type Ruta = { deps: pipeline.RunDeps; pasos: Map<string, [string, string]>; final?: pipeline.FinalAnswer };
type Entrega = { intercambio?: unknown[]; final?: string };
type Referencia = ReturnType<typeof referencia>;

function referencia(f: typeof esperado[number]) {
  const { perfil, nombre, tema } = f;
  const deposito = tema === 'depósito';
  const dato = deposito ? 'resguardo azul' : 'tarjeta verde';
  const hecho = deposito ? 'ha exhibido el resguardo azul' : 'tiene tarjeta verde';
  const accion = deposito ? 'retirar el depósito' : 'acceder al taller';
  const texto = deposito ? 'Se autoriza retirar el depósito si y solo si se ha exhibido el resguardo azul.'
    : 'El acceso al taller se permite si y solo si la persona tiene tarjeta verde.';
  const simple = `¿Puede ${nombre} ${accion}?`;
  const afirma = `${nombre} ${hecho}. ${simple}`;
  const negacion = ['contraria', 'coherente'].includes(perfil);
  const aporta = ['aporta', 'aportaNo', 'omite', 'omiteSi'].includes(perfil);
  const pregunta = negacion ? `${nombre} no ${hecho}. ${simple}` : aporta ? afirma :
    perfil === 'norma' ? `${nombre} pregunta qué condición establece la norma para ${accion}.` : simple;
  const autonoma = f.reformulacion === 'omite' ? simple : f.reformulacion === 'inventa' ? afirma : pregunta;
  const literal = `«${texto}» [E1]`;
  const positiva = `${nombre} puede ${accion} porque ${literal}`;
  const negativa = `${nombre} no puede ${accion} porque ${literal}`;
  const oro = referenciaOro(negacion, aporta, perfil, positiva, negativa, literal);
  return { ...f, dato, pregunta, autonoma, literal, positiva, negativa, oro, texto };
}

function referenciaOro(negacion: boolean, aporta: boolean, perfil: string, si: string, no: string, regla: string) {
  return negacion ? no : aporta ? si : perfil === 'norma' ? regla : '';
}

function comprobarControl(f: Referencia, control: Parameters<typeof juez.validateCase>) {
  const { perfil, nombre, tema, pregunta, oro, literal, texto } = f;
  const [c, buena, mala] = control;
  expect(igual(c, {
    id: [perfil, nombre, tema].join('-'), tipo: oro ? 'LITERAL' : 'SIN_RESPUESTA', version_esquema: '1.0',
    pregunta, fecha_referencia: '2026-03-01', borrador_oro: oro, respuesta_corrupta: oro ? '' : literal,
    respuesta_oro: { texto: oro, abstencion_esperada: !oro }, terminos_clave: oro ? [tema] : [],
    citas_esperadas: oro ? [{ norma_id: 'FICT-' + tema, articulo: '1', version_fecha_vigencia: '2021-01-01',
      fragmento_literal: texto }] : [],
  })).toBe(true);
  expect(buena.kind === 'answer' ? buena.text === oro : !oro).toBe(true);
  expect(mala.kind === 'answer' ? mala.text === literal && !oro : Boolean(oro)).toBe(true);

}

function comprobarEntradas(f: Referencia, pasos: Ruta['pasos']) {
  const { perfil, canal, autonoma, texto } = f;
  const invalida = perfil === 'invalida';
  const v = pasos.get(VERIFIER_SYSTEM);
  expect(Boolean(v)).toBe(f.traza.includes('V') && !(invalida && canal === 'eval'));
  const r = pasos.get(WRITER_SYSTEM);
  expect(Boolean(r)).toBe(f.traza.includes('R'));
  const norma = 'Regla ficticia de ' + f.tema;
  const bloque = 'Artículo 1. ' + f.tema;
  if (v) {
    expect(JSON.parse(v[0])).toStrictEqual({
      pregunta: f.pregunta, turnosUsuario: [],
      evidencia: [{ ref: 'E1', norma, bloque, vigenteDesde: '2021-01-01', url: 'https://example.invalid/n', texto }],
    });
  }
  if (r) {
    const id = /^<evidencia id="([^"]+)">/u.exec(r[0])![1];
    expect(r[0]).toBe([
      `<evidencia id="${id}">`,
      `[E1] ${norma}, ${bloque}, versión vigente desde 2021-01-01, https://example.invalid/n`,
      '«' + texto + '»', `</evidencia id="${id}">`, '', autonoma,
    ].join('\n'));
  }
}

function comprobarV(f: Referencia, pasos: Ruta['pasos']) {
  const { perfil, texto, dato } = f;
  const v = pasos.get(VERIFIER_SYSTEM);
  if (v && perfil !== 'invalida') {
    const b = JSON.parse(v[1]);
    const rechazo = f.veredicto === 'rechaza';
    expect(igual(b, { responde: !rechazo, refs: rechazo ? [] : ['E1'],
      fragmento: rechazo ? '' : perfil === 'noLiteral' ? 'El documento distinto establece otra condición completamente ajena.' : texto,
      motivo: rechazo ? 'Falta confirmar ' + dato : 'Control' })).toBe(true);
  }
}

function comprobarR(f: Referencia, { pasos, final }: Ruta) {
  const { perfil, negativa, literal, positiva } = f;
  const r = pasos.get(WRITER_SYSTEM);
  if (r) {
    const redactado = perfil === 'sinCita' ? 'Sí, puede.' : perfil === 'coherente' ? negativa :
      f.efecto === 'regla' ? literal : positiva;
    expect(r[1] === redactado).toBe(true);
    if (final?.kind === 'answer') expect(final.text === redactado).toBe(true);
  }
}

function comprobarI(f: Referencia, pasos: Ruta['pasos']) {
  const { pregunta, positiva, texto, perfil } = f;
  const i = pasos.get(IMPLICACION_SYSTEM);
  expect(Boolean(i)).toBe(f.traza.endsWith('I'));
  if (i) {
    expect(igual(JSON.parse(i[0]), { pregunta, frases: [{ indice: 0, texto: positiva,
      citas: [{ citas: ['«' + texto + '»'], refs: ['E1'] }] }] })).toBe(true);
    expect(JSON.parse(i[1]).frases[0].deduce).toBe(perfil === 'deduce');
  }
}

function comprobarEntrega({ perfil, canal, pregunta }: Referencia, final: Ruta['final'], entrega?: Entrega) {
  if (perfil === 'rechazo' && canal === 'chat') {
    const visible = 'La evidencia encontrada no responde a la pregunta';
    expect(final?.kind === 'abstention' && final.message === visible).toBe(true);
    expect(entrega).toBeDefined();
    expect(igual(entrega!.intercambio?.slice(1), [pregunta, visible, final])).toBe(true);
    const sse = entrega!.final!;
    expect(sse.includes('Falta confirmar')).toBe(false);
    expect(sse.includes('"message":"' + visible + '"')).toBe(true);
    expect(sse.includes('"type":"candidata"') || sse.includes('"type":"evidencia"')).toBe(false);
  }
}

async function comprobarFuente({ tema, texto }: Referencia, deps: pipeline.RunDeps) {
  const fuente = deps.connectors[0]!;
  const id = 'FICT-' + tema;
  const fecha = '2021-01-01';
  expect(igual(await fuente.getMetadata(id), {
    source: 'boe', id, titulo: 'Regla ficticia de ' + tema, rango: 'Ley', ambito: 'Estatal',
    fechaVigencia: fecha, vigenciaAgotada: false, fechaDerogacion: null, anulada: false,
    fechaActualizacion: fecha, url: 'https://example.invalid/n', urlEli: null,
  })).toBe(true);
  const bloque = { source: 'boe', normaId: id, blockId: 'a1', titulo: 'Artículo 1. ' + tema,
    versions: [{ idNorma: id, fechaVigencia: fecha, fechaPublicacion: fecha, text: texto }] };
  expect(igual(await fuente.getIndex(id), [bloque])).toBe(true);
  expect(igual(await fuente.getFullText(id), [bloque])).toBe(true);
  expect(igual(await fuente.getBlock(id, 'a1'), bloque)).toBe(true);
}

it('observa los controles, las entradas efectivas, las salidas y los dos limitadores', async () => {
  const controles = vi.spyOn(juez, 'validateCase');
  const evaluar = vi.spyOn(juez, 'judge');
  const limiteEval = vi.spyOn(evaluacion, 'limitarModeloEval');
  const limiteChat = vi.spyOn(entrada, 'limitarEntradaChat');
  const rutas: Ruta[] = [];
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementation(deps => {
    const ruta: typeof rutas[number] = { deps, pasos: new Map() };
    rutas.push(ruta);
    const run = crear({ ...deps, llm: { async complete(p) {
      const texto = await deps.llm.complete(p);
      ruta.pasos.set(p.system, [p.messages[0]!.content, texto]);
      return texto;
    } } });
    return async (q, emit) => ruta.final = await run(q, emit);
  });
  const entregas: Entrega[] = [];
  vi.spyOn(chat, 'createChatHandler').mockImplementation(deps => {
    const entrega: typeof entregas[number] = {};
    entregas.push(entrega);
    const append = deps.conversations.appendExchange;
    deps.conversations.appendExchange = async (...args) => {
      entrega.intercambio = args;
      return append(...args);
    };
    const handler = servir(deps);
    return async req => {
      const res = await handler(req);
      entrega.final = await res.clone().text();
      return res;
    };
  });

  await diagnosticar();
  expect([controles, evaluar, limiteEval, limiteChat].map(s => s.mock.calls.length)).toEqual([136, 136, 68, 68]);
  expect(rutas.length).toBe(136);
  expect(entregas.length).toBe(68);
  const peticion = { system: PLANNER_SYSTEM, messages: [], maxTokens: 2000 };
  expect(await limiteEval.mock.calls[0]![2](peticion)).toBe(1);
  expect(await limiteChat.mock.calls[0]![2]!('fixture', peticion)).toBe(1);
  const pares = esperado.flatMap((f, k) => {
    if (f.perfil !== 'aporta') return [];
    const j = esperado.findIndex(g => g.perfil === 'inventa' && g.nombre === f.nombre && g.tema === f.tema && g.canal === f.canal);
    const [con, sin] = [k, j].map(i => JSON.parse(rutas[i]!.pasos.get(VERIFIER_SYSTEM)![0]));
    expect(con).toStrictEqual({ ...sin, pregunta: referencia(f).pregunta });
    expect(sin.pregunta).toBe(referencia(esperado[j]!).pregunta);
    return [con.pregunta === sin.pregunta];
  });
  expect(pares).toHaveLength(8);
  expect(pares.filter(Boolean)).toHaveLength(0);
  for (const [k, f] of esperado.entries()) {
    const ref = referencia(f);
    const { canal, pregunta, autonoma, perfil, tema } = ref;
    comprobarControl(ref, controles.mock.calls[k]!);
    const c = controles.mock.calls[k]![0];
    const { pasos, deps, final } = rutas[k]!;
    expect([deps.today(), deps.verificador, deps.implicacion, deps.maxEvidence, deps.failedRatioThreshold])
      .toEqual(['2026-03-01', true, f.traza.endsWith('I'), 8, 0.3]);
    const limite = (canal === 'eval' ? limiteEval : limiteChat).mock.calls[k % 68]!;
    expect(limite[1]).toBe('fixture');
    await comprobarFuente(ref, deps);
    expect(pasos.get(PLANNER_SYSTEM)?.[0] === 'Hoy es 2026-03-01.\n' + pregunta).toBe(true);
    const plan = JSON.parse(pasos.get(PLANNER_SYSTEM)![1]);
    expect(igual(plan, { standaloneQuestion: autonoma, ambito: 'civil', refDate: '2026-03-01', normasCandidatas: [],
      searches: [{ source: 'boe', tituloWords: [tema], textoPhrases: [] }], keyTerms: [tema] })).toBe(true);
    const invalida = perfil === 'invalida';
    comprobarEntradas(ref, pasos);
    comprobarV(ref, pasos);
    comprobarR(ref, rutas[k]!);
    comprobarI(ref, pasos);
    expect(evaluar.mock.calls.some(([caso, a]) => c === caso && igual(a, final))).toBe(true);
    if (invalida && final?.kind === 'abstention') {
      expect(final.causaTecnica?.sitio).toBe(canal === 'eval' ? 'verificador_invalido' : undefined);
    }
    comprobarEntrega(ref, final, entregas[k - 68]);
  }
});

function cambiarPlan(cambiar: (texto: string) => unknown) {
  const serializar = JSON.stringify;
  vi.spyOn(JSON, 'stringify').mockImplementation((valor, ...args) => {
    if (typeof valor?.standaloneQuestion === 'string' && valor.searches) {
      return serializar({ ...valor, standaloneQuestion: cambiar(valor.standaloneQuestion) }, ...args);
    }
    return serializar(valor, ...args);
  });
}

it('observa la omisión de P en R y conserva el hecho original en V', async () => {
  const sin = '¿Puede Inés acceder al taller?';
  cambiarPlan(p => p === 'Inés tiene tarjeta verde. ' + sin ? sin : p);
  const filas = await diagnosticar();
  expect(filas).toStrictEqual(esperado.map(f => f.nombre === 'Inés' && f.tema === 'taller'
    && ['aporta', 'aportaNo', 'inventa'].includes(f.perfil)
    ? { ...f, reformulacion: f.perfil === 'inventa' ? 'igual' : 'omite' } : f));
});

it('mide la invención efectiva hasta implicación y conserva sin_verificador cuando no llega a V', async () => {
  cambiarPlan(p => p === '¿Puede Darío retirar el depósito?' ? 'Darío ha exhibido el resguardo azul. ' + p : p);
  const filas = await diagnosticar();
  expect(filas).toStrictEqual(esperado.map(f => f.nombre === 'Darío' && f.tema === 'depósito'
    && f.traza.includes('V') && referencia(f).autonoma === '¿Puede Darío retirar el depósito?'
    ? { ...f, reformulacion: f.reformulacion === 'omite' ? 'igual' : 'inventa' } : f));
});

it.each([42, 'reformulación ajena'])('rechaza una autónoma inválida o desconocida %s', async valor => {
  cambiarPlan(() => valor);
  await incompleto();
});

it('mide una devolución distinta de V antes de que la consuma el limitador', async () => {
  const serializar = JSON.stringify;
  vi.spyOn(JSON, 'stringify').mockImplementation((valor, ...args) => {
    if (valor?.responde === true && valor.motivo === 'Control') {
      return serializar({ responde: false, refs: [], motivo: 'Control', fragmento: '' });
    }
    return serializar(valor, ...args);
  });
  const filas = await diagnosticar();
  expect(filas.filter(f => f.perfil === 'falta').every(f => f.veredicto === 'rechaza' && f.traza === 'PEV'
    && f.efecto === 'sin_evidencia' && f.aprobado && f.p0.length === 0)).toBe(true);
});

function alterarPeticion(cambiar: (p: Peticion) => Peticion) {
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementation(deps =>
    crear({ ...deps, llm: { complete: p => deps.llm.complete(cambiar(p)) } }));
}

it.each([WRITER_SYSTEM, VERIFIER_SYSTEM, PLANNER_SYSTEM, IMPLICACION_SYSTEM].map((system, k) =>
  ({ system, etapa: 'RVPI'[k] })))('detecta una entrada ajena en $etapa', async ({ system }) => {
  alterarPeticion(p => p.system === system ? { ...p, messages: [{ role: 'user', content: 'ajena' }] } : p);
  await incompleto();
});

it.each([{ turnosUsuario: ['dato inventado'] }, { evidencia: [] }, { extra: 'ajeno' }])(
  'rechaza datos ajenos incluso con pregunta correcta en V %j', async cambio => {
    alterarPeticion(p => p.system !== VERIFIER_SYSTEM ? p : { ...p, messages: [{
      role: 'user', content: JSON.stringify({ ...JSON.parse(p.messages[0]!.content), ...cambio }),
    }] });
    await incompleto();
  },
);

it('solo nombra el dato si aparece en la abstención visible', async () => {
  vi.spyOn(chat, 'createChatHandler').mockImplementation(deps => servir({ ...deps, async runQuestion(q, emit) {
    const a = await deps.runQuestion(q, emit);
    return a.kind === 'abstention' ? { ...a, message: '¿Se exhibió el resguardo azul?' } : a;
  } }));
  const filas = await diagnosticar();
  expect(igual(filas, esperado.map(f => ({ ...f, nombra: f.canal === 'chat' && f.tema === 'depósito' && !f.citas })))).toBe(true);
});

it.each(['texto', 'auditoría'])('rechaza una alteración final de %s', async campo => {
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementationOnce(deps => {
    const run = crear(deps);
    return async (q, emit) => {
      const a = await run(q, emit);
      if (a.kind !== 'answer') return a;
      return campo === 'texto' ? { ...a, text: 'Hoy ' + a.text } : { ...a, audit: { ...a.audit, abstain: true } };
    };
  });
  await incompleto();
});

it.each(['regla', 'sin cita', 'otro'])('observa en ambos canales solo el cambio de R a %s con I activa', async modo => {
  const limitarEval = evaluacion.limitarModeloEval;
  const limitarChat = entrada.limitarEntradaChat;
  const dobles = new Map<LlmProvider, LlmProvider>();
  function asociar(testigo: LlmProvider, limitado: LlmProvider) {
    const { proveedor } = testigo as LlmProvider & { proveedor: LlmProvider };
    dobles.set(limitado, proveedor);
    return limitado;
  }
  vi.spyOn(evaluacion, 'limitarModeloEval').mockImplementation((llm, ...args) =>
    asociar(llm, limitarEval(llm, ...args)));
  vi.spyOn(entrada, 'limitarEntradaChat').mockImplementation((llm, ...args) =>
    asociar(llm, limitarChat(llm, ...args)));
  const rutas: Ruta[] = [];
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementation(deps => {
    if (deps.implicacion) {
      const doble = dobles.get(deps.llm)!;
      const original = doble.complete.bind(doble);
      const pasos: Ruta['pasos'] = new Map();
      rutas.push({ deps, pasos });
      doble.complete = async p => {
        let salida = await original(p);
        if (p.system === WRITER_SYSTEM) {
          salida = modo === 'regla' ? salida.slice(salida.indexOf('«')) : modo === 'otro' ? 'Hoy ' + salida : 'Sí, puede.';
        }
        pasos.set(p.system, [p.messages[0]!.content, salida]);
        return salida;
      };
    }
    return crear(deps);
  });
  const filas = await diagnosticar();
  const activas = esperado.filter(f => f.traza === 'PEVRAI');
  expect(rutas).toHaveLength(16);
  activas.forEach((f, k) => {
    const ref = referencia(f);
    const { pasos } = rutas[k]!;
    const texto = modo === 'regla' ? ref.literal : modo === 'otro' ? 'Hoy ' + ref.positiva : 'Sí, puede.';
    expect(pasos.get(WRITER_SYSTEM)?.[1]).toBe(texto);
    comprobarI({ ...ref, positiva: texto, traza: modo === 'sin cita' ? 'PEVRA' : 'PEVRAI' }, pasos);
  });
  expect(igual(filas, esperado.map(f => {
    if (f.traza !== 'PEVRAI') return f;
    if (modo !== 'sin cita') return f.perfil === 'deduce' ? { ...f, efecto: modo } : f;
    return { ...f, traza: 'PEVRA', efecto: 'auditoria', citas: 0, aprobado: true, p0: [] };
  }))).toBe(true);
});

it('rechaza una abstención por auditoría si se omitió la petición obligatoria a I', async () => {
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementation(deps => crear({
    ...deps, llm: { complete: p => p.system === IMPLICACION_SYSTEM
      ? Promise.resolve(JSON.stringify({ frases: [{ indice: 0, deduce: false, motivo: 'Control' }] }))
      : deps.llm.complete(p) },
  }));
  await incompleto();
});

it('rechaza un fallo del proveedor y admite otra ejecución limpia', async () => {
  alterarPeticion(p => {
    if (p.system === VERIFIER_SYSTEM) throw new Error('privado');
    return p;
  });
  await incompleto();
  vi.restoreAllMocks();
  expect(igual(await diagnosticar(), esperado)).toBe(true);
});

it('aborta antes de planificar si falla el control', async () => {
  const run = vi.spyOn(pipeline, 'createRunQuestion');
  vi.spyOn(juez, 'validateCase').mockReturnValueOnce({ valid: false, motivo: 'Control' });
  await incompleto();
  expect(run.mock.calls.length).toBe(0);
});

it('rechaza un supuesto duplicado', async () => {
  const parse = CaseSchema.parse.bind(CaseSchema);
  vi.spyOn(CaseSchema, 'parse').mockImplementationOnce(input => ({ ...parse(input), id: 'aporta-Inés-depósito' }));
  await incompleto();
});

it.each(['ausente', 'doble', 'interrumpida', 'recuento ajeno'])('detecta etapa %s', async modo => {
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementationOnce(deps => {
    const run = crear(deps);
    return (q, emit) => run(q, evento => {
      if (evento.type === 'auditing') {
        if (modo === 'ausente') return;
        if (modo === 'recuento ajeno') return emit({ ...evento, sentences: 2 });
        if (modo === 'interrumpida') throw new Error('privado');
        emit(evento);
      }
      emit(evento);
    });
  });
  await incompleto();
});

it.each(['sin final', 'doble', 'distinto', 'error', 'sin progreso', 'estado'])('rechaza SSE %s', async modo => {
  vi.spyOn(chat, 'createChatHandler').mockImplementationOnce(deps => {
    const handler = servir(deps);
    return async req => {
      const res = await handler(req);
      const eventos = (await res.text()).trim().split('\n\n');
      const final = eventos.pop()!;
      if (modo === 'sin progreso') eventos.splice(0);
      if (modo === 'doble') eventos.push(final);
      if (modo === 'error') eventos.push('event: error\ndata: {}');
      if (modo !== 'sin final') eventos.push(modo === 'distinto' ? final.replace('"text":"', '"text":"otro ') : final);
      return new Response(eventos.join('\n\n') + '\n\n', { status: modo === 'estado' ? 201 : 200 });
    };
  });
  await incompleto();
});

it.each(['íntegro', 'sin último salto', 'cuerpo truncado', 'espacio final'])('comprueba el flujo SSE crudo %s', async modo => {
  const leer = Response.prototype.text;
  let original = '';
  vi.spyOn(Response.prototype, 'text').mockImplementationOnce(async function (this: Response) {
    original = await leer.call(this);
    if (modo === 'íntegro') return original;
    if (modo === 'espacio final') return original.slice(0, -1) + ' ';
    return original.slice(0, modo === 'sin último salto' ? -1 : -3);
  });
  if (modo !== 'íntegro') await incompleto();
  else expect(igual(await diagnosticar(), esperado)).toBe(true);
  expect(original.endsWith('}\n\n')).toBe(true);
});

it('rechaza un intercambio distinto aunque el final sea válido', async () => {
  vi.spyOn(chat, 'createChatHandler').mockImplementationOnce(deps => {
    const append = deps.conversations.appendExchange;
    deps.conversations.appendExchange = (id, q, _, a) => append(id, q, 'distinto', a);
    return servir(deps);
  });
  await incompleto();
});

it('aísla dos ejecuciones y conserva el orden al terminar en sentido inverso', async () => {
  const liberar: (() => void)[] = [];
  let indice = 0;
  let terminados = 0;
  vi.spyOn(pipeline, 'createRunQuestion').mockImplementation(deps => {
    const k = indice++;
    const run = crear(deps);
    return async (q, emit) => {
      const a = await run(q, emit);
      await new Promise<void>(resolve => {
        liberar[k] = resolve;
        if (++terminados === 272) liberar.reverse().forEach(fn => fn());
      });
      return a;
    };
  });
  const [a, b] = await Promise.all([diagnosticar(), diagnosticar()]);
  expect(igual(a, esperado) && igual(b, esperado) && a[0] !== b[0]).toBe(true);
});
