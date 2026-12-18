import { assert, expect, test, vi } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import { LlmRefusalError } from '../../src/llm/provider';
import type { EmitirEventoPipeline } from '../../src/pipeline/contrato';
import * as retiradas from '../../src/pipeline/retiradas';
import * as pipeline from '../../src/pipeline/run';
import { abrirRetiradas, runQuestion } from '../../src/pipeline/run';

const rechazo = { origen: 'rechazo', frases: null, retiradas: null, motivos: null };

function rechazar(emit: EmitirEventoPipeline) {
  return runQuestion({ question: 'PRIVADO', history: [] }, {
    llm: createFakeProvider(() => { throw new LlmRefusalError('PRIVADO'); }),
    today: () => parseIsoDate('2026-12-11'),
    connectors: [], failedRatioThreshold: 0.3, maxEvidence: 8,
  }, emit);
}

test('la apertura solo usa la identidad del emisor y el primer cierre exige la respuesta original', async () => {
  const eventos: unknown[] = [];
  const emit = new Proxy<EmitirEventoPipeline>(evento => { eventos.push(evento); }, {
    get: () => { throw new Error('lectura del emisor'); },
    defineProperty: () => false,
  });
  const canal = abrirRetiradas(emit);
  expect(eventos).toStrictEqual([]);
  const final = await rechazar(emit);
  expect(canal.cerrar(final)).toStrictEqual(rechazo);
  expect(canal.cerrar(final)).toBeUndefined();
  expect(eventos).toStrictEqual([{ type: 'planning' }]);
});

test.each(['sin final', 'clon', 'ajena'])('el cierre con %s consume el turno aunque se reutilice el emisor', async modo => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const anterior = abrirRetiradas(emit);
  const final = await rechazar(emit);
  const ajena = await rechazar(vi.fn());
  expect(anterior.cerrar(modo === 'sin final' ? undefined : modo === 'clon' ? { ...final } : ajena)).toBeUndefined();
  expect(anterior.cerrar(final)).toBeUndefined();
  const actual = abrirRetiradas(emit);
  expect(anterior.cerrar(final)).toBeUndefined();
  const otra = await rechazar(emit);
  expect(anterior.cerrar(otra)).toBeUndefined();
  expect(actual.cerrar(otra)).toStrictEqual(rechazo);
});

test('dos aperturas invalidan incluso una entrega ya disponible', async () => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const uno = abrirRetiradas(emit);
  const final = await rechazar(emit);
  const dos = abrirRetiradas(emit);
  expect(dos.cerrar(final)).toBeUndefined();
  expect(uno.cerrar(final)).toBeUndefined();
  const tres = abrirRetiradas(emit);
  expect(tres.cerrar(await rechazar(emit))).toStrictEqual(rechazo);
});

test('dos ejecuciones invalidan ambas atribuciones', async () => {
  for (const indice of [0, 1]) {
    const emit = vi.fn<EmitirEventoPipeline>();
    const canal = abrirRetiradas(emit);
    const finales = await Promise.all([rechazar(emit), rechazar(emit)]);
    expect(canal.cerrar(finales[indice])).toBeUndefined();
  }
});

test('un intento iniciado antes de abrir o ya cerrado no entrega en el siguiente ciclo', async () => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const sinCaptura = rechazar(emit);
  const primero = abrirRetiradas(emit);
  expect(primero.cerrar(await sinCaptura)).toBeUndefined();
  const segundo = abrirRetiradas(emit);
  const pendiente = rechazar(emit);
  expect(segundo.cerrar()).toBeUndefined();
  const tercero = abrirRetiradas(emit);
  const tardia = await pendiente;
  expect(segundo.cerrar(tardia)).toBeUndefined();
  expect(tercero.cerrar(tardia)).toBeUndefined();
});

test('entregas intercaladas permanecen aisladas al cerrar en orden inverso', async () => {
  const a = vi.fn<EmitirEventoPipeline>();
  const b = vi.fn<EmitirEventoPipeline>();
  const uno = abrirRetiradas(a);
  const pendiente = rechazar(a);
  const dos = abrirRetiradas(b);
  const final = await rechazar(b);
  expect(dos.cerrar(final)).toStrictEqual(rechazo);
  expect(uno.cerrar(await pendiente)).toStrictEqual(rechazo);
});

test('el colector reduce la unión completa a contadores sin leer el texto ni las referencias', async () => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const final = await rechazar(emit);
  const aislado = retiradas.crearCanalRetiradas();
  const canal = aislado.abrir(emit);
  const colector = aislado.tomar(emit)!;
  expect(Reflect.ownKeys(colector).sort()).toEqual(['auditoria', 'implicacion', 'rechazo', 'vincular']);
  const razones = [
    'sin_marcador', 'ref_inexistente', 'no_vigente', 'sin_cita', 'cita_no_literal', 'cita_corta',
    'cifra_sin_respaldo', 'cifra_sin_respaldo',
  ] as const;
  colector.auditoria([
    ...razones.map(reason => ({
      kind: 'removed' as const, reason, get text(): string { throw new Error('PRIVADO'); },
    })),
    { kind: 'ok', refs: ['PRIVADO'], text: 'PRIVADO' },
  ]);
  colector.vincular(final);
  const datos = canal.cerrar(final);
  expect(datos).toStrictEqual({
    origen: 'auditoria', frases: 9, retiradas: 8,
    motivos: {
      sin_marcador: 1, ref_inexistente: 1, no_vigente: 1, sin_cita: 1,
      cita_no_literal: 1, cita_corta: 1, cifra_sin_respaldo: 2, implicacion: 0,
    },
  });
  expect(JSON.stringify(datos)).not.toContain('PRIVADO');
});

test('si se abre dos veces antes de empezar, ninguna apertura puede atribuirse el intento', async () => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const primera = abrirRetiradas(emit);
  const segunda = abrirRetiradas(emit);
  const final = await rechazar(emit);
  expect(segunda.cerrar(final)).toBeUndefined();
  expect(primera.cerrar(final)).toBeUndefined();
});

test('solo run expone la apertura real y esta solo ofrece cerrar', () => {
  expect(Object.keys(pipeline).sort()).toEqual([
    'ErrorOrdenArticulo', 'abrirRetiradas', 'createRunQuestion', 'relajaciones', 'runQuestion',
  ]);
  expect(Object.keys(retiradas)).toEqual(['crearCanalRetiradas']);
  const apertura = abrirRetiradas(vi.fn());
  expect(Reflect.ownKeys(apertura)).toEqual(['cerrar']);
  expect(Object.getPrototypeOf(apertura)).toBe(Object.prototype);
  expect(apertura.cerrar()).toBeUndefined();
});

test('una respuesta anterior no admite atribución posterior ni desde otra instancia', async () => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const previa = await rechazar(emit);
  const real = abrirRetiradas(emit);
  const otro = retiradas.crearCanalRetiradas();
  const ajeno = otro.abrir(emit);
  const captura = otro.tomar(emit)!;
  captura.auditoria([{ kind: 'removed', reason: 'sin_marcador', text: 'PRIVADO' }]);
  captura.vincular(previa);
  expect(real.cerrar(previa)).toBeUndefined();
  const actual = abrirRetiradas(emit);
  const final = await rechazar(emit);
  expect(ajeno.cerrar(previa)?.retiradas).toBe(1);
  expect(actual.cerrar(final)).toStrictEqual(rechazo);
});

test.each(['sin final', 'clon', 'ajena', 'aperturas', 'tomas'])(
  'revoca incluso la toma retenida tras %s', async modo => {
    const canal = retiradas.crearCanalRetiradas();
    const emit = vi.fn<EmitirEventoPipeline>();
    const final = await rechazar(emit);
    const otra = await rechazar(emit);
    const apertura = canal.abrir(emit);
    const captura = canal.tomar(emit)!;
    captura.auditoria([]);
    captura.vincular(final);
    if (modo === 'aperturas') expect(canal.abrir(emit).cerrar(final)).toBeUndefined();
    else if (modo === 'tomas') expect(canal.tomar(emit)).toBeUndefined();
    else expect(apertura.cerrar(modo === 'clon' ? { ...final } : modo === 'ajena' ? otra : undefined)).toBeUndefined();

    const leer = vi.fn();
    captura.auditoria([{ get kind() { leer(); return 'removed' as const; },
      get reason() { leer(); return 'sin_cita' as const; }, text: 'PRIVADO' }]);
    expect(leer).not.toHaveBeenCalled();
    captura.implicacion(1);
    captura.vincular(final);
    captura.rechazo(final);
    expect(apertura.cerrar(final)).toBeUndefined();
    expect(canal.tomar(emit)).toBeUndefined();

    const nueva = canal.abrir(emit);
    canal.tomar(emit)!.rechazo(otra);
    captura.rechazo(otra);
    expect(apertura.cerrar(otra)).toBeUndefined();
    expect(nueva.cerrar(otra)).toStrictEqual(rechazo);
  },
);

test('cerrar desde kind impide leer reason aunque la frase devuelva removed', () => {
  const canal = retiradas.crearCanalRetiradas();
  const emit = vi.fn<EmitirEventoPipeline>();
  const apertura = canal.abrir(emit);
  const leer = vi.fn();
  canal.tomar(emit)!.auditoria([{
    get kind() { apertura.cerrar(); return 'removed' as const; },
    get reason() { leer(); return 'sin_cita' as const; },
    text: 'PRIVADO',
  }]);
  expect(leer).not.toHaveBeenCalled();
});

const orden = ['length', '0', 'kind', 'reason', '1', 'kind'];
const cortes = ['cierre', 'reapertura', 'aperturas', 'tomas'];

function comprobarRecuento(
  datos: retiradas.DiagnosticoRetiradas | undefined,
  frases: number, sinCita: number, implicacion: number, origen = 'implicacion',
) {
  expect(datos).toStrictEqual({
    origen, frases, retiradas: sinCita + implicacion,
    motivos: {
      sin_marcador: 0, ref_inexistente: 0, no_vigente: 0, sin_cita: sinCita,
      cita_no_literal: 0, cita_corta: 0, cifra_sin_respaldo: 0, implicacion,
    },
  });
  assert(datos?.motivos);
  expect(Object.values(datos.motivos).reduce((suma, n) => suma + n, 0)).toBe(datos.retiradas);
  expect(datos.retiradas).toBeLessThanOrEqual(datos.frases);
}

test.each([
  ...orden.slice(0, 4).flatMap(punto => cortes.map(corte => ({ punto, corte }))),
  { punto: 'fin', corte: 'vincular' },
  { punto: 'fin', corte: 'rechazo' },
])('lecturas hasta $punto por $corte', async ({ punto, corte }) => {
  const canal = retiradas.crearCanalRetiradas();
  const emit = vi.fn<EmitirEventoPipeline>();
  const final = await rechazar(emit);
  const apertura = canal.abrir(emit);
  const captura = canal.tomar(emit)!;
  let nueva: typeof apertura | undefined;
  const lecturas: string[] = [];
  function registrar(acceso: string) {
    lecturas.push(acceso);
    if (acceso !== punto) return;
    if (corte === 'aperturas') expect(canal.abrir(emit).cerrar(final)).toBeUndefined();
    else if (corte === 'tomas') expect(canal.tomar(emit)).toBeUndefined();
    else {
      expect(apertura.cerrar(final)).toBeUndefined();
      if (corte === 'reapertura') {
        nueva = canal.abrir(emit);
        canal.tomar(emit)!.rechazo(final);
      }
    }
  }
  const privado = vi.fn((): never => { throw new Error('Lectura privada'); });
  const frases = new Proxy([{
    get kind() { registrar('kind'); return 'removed' as const; },
    get reason() { registrar('reason'); return 'sin_cita' as const; },
    get text() { return privado(); },
  }, {
    get kind() { registrar('kind'); return 'ok' as const; },
    get refs() { return privado(); },
    get text() { return privado(); },
  }], {
    get(target, key, receiver) {
      if (key === Symbol.iterator) throw new Error('Iterador ajeno');
      registrar(String(key));
      return Reflect.get(target, key, receiver);
    },
  });
  captura.auditoria(frases);
  if (punto === 'fin') {
    expect(lecturas).toStrictEqual(orden);
    captura.implicacion(1);
    if (corte === 'rechazo') captura.rechazo(final);
    else captura.vincular(final);
    comprobarRecuento(apertura.cerrar(final), 2, 1, 1, corte === 'rechazo' ? 'rechazo' : 'implicacion');
    expect(lecturas).toStrictEqual(orden);
    expect(privado).not.toHaveBeenCalled();
    return;
  }
  const esperadas = orden.slice(0, orden.indexOf(punto) + 1);
  expect(lecturas).toStrictEqual(esperadas);
  captura.vincular(final);
  expect(apertura.cerrar(final)).toBeUndefined();
  if (!nueva) {
    nueva = canal.abrir(emit);
    canal.tomar(emit)!.rechazo(final);
  }
  captura.auditoria(frases);
  captura.vincular(final);
  expect(lecturas).toStrictEqual(esperadas);
  expect(nueva.cerrar(final)).toStrictEqual(rechazo);
  expect(privado).not.toHaveBeenCalled();
});

test.each([null, 0, false, '', NaN])('cerrar con %s consume la entrega y devuelve undefined', async valor => {
  const emit = vi.fn<EmitirEventoPipeline>();
  const apertura = abrirRetiradas(emit);
  const final = await rechazar(emit);
  expect(apertura.cerrar(valor as unknown as pipeline.FinalAnswer)).toBeUndefined();
  expect(apertura.cerrar(final)).toBeUndefined();
  const nueva = abrirRetiradas(emit);
  const actual = await rechazar(emit);
  expect(apertura.cerrar(actual)).toBeUndefined();
  expect(nueva.cerrar(actual)).toStrictEqual(rechazo);
});

const invalidos = [
  -1, 0.5, NaN, Infinity, '1', Symbol('privado'), null, true, 1n,
];

function prepararCaptura() {
  const canal = retiradas.crearCanalRetiradas();
  const emit = vi.fn<EmitirEventoPipeline>();
  const apertura = canal.abrir(emit);
  const captura = canal.tomar(emit)!;
  const final = {} as pipeline.FinalAnswer;
  function comprobarDescarte() {
    captura.vincular(final);
    const nueva = canal.abrir(emit);
    const actual = canal.tomar(emit);
    expect(actual).toBeDefined();
    expect(apertura.cerrar(final)).toBeUndefined();
    actual!.auditoria([]);
    actual!.implicacion(0);
    actual!.vincular(final);
    comprobarRecuento(nueva.cerrar(final), 0, 0, 0);
  }
  return { canal, emit, apertura, captura, final, comprobarDescarte };
}

test.each([...invalidos, 2 ** 32, 'cierre', 'retención', 'primitivo'])(
  'length ajeno al contrato no se convierte, recorre ni conserva (%#)', valor => {
    const { apertura, captura, comprobarDescarte } = prepararCaptura();
    const convertir = vi.fn(() => {
      if (valor === 'cierre') apertura.cerrar();
      return valor === 'retención' ? 0 : 1;
    });
    let total: unknown = valor;
    if (valor === 'cierre' || valor === 'retención') total = { privado: 'PRIVADO', valueOf: convertir };
    if (valor === 'primitivo') total = { [Symbol.toPrimitive]: convertir };
    const indice = vi.fn();
    const longitud = vi.fn(() => total);
    captura.auditoria(new Proxy([], {
      get(_, clave) {
        if (clave === 'length') return longitud();
        indice(clave);
        if (clave === '0') return { kind: 'removed', reason: 'sin_cita' };
        throw new Error('Índice tras longitud inválida');
      },
    }));
    expect(longitud).toHaveBeenCalledOnce();
    expect(convertir).not.toHaveBeenCalled();
    expect(indice).not.toHaveBeenCalled();
    comprobarDescarte();
  },
);

test.each([...invalidos, 2 ** 32, 'implicacion', 'constructor', '__proto__', 'toString', 'primitivo'])(
  'un motivo ajeno descarta todo el recuento sin convertirlo (%#)', valor => {
    const { captura, comprobarDescarte } = prepararCaptura();
    const convertir = vi.fn(() => 'sin_cita');
    const motivo = valor === 'primitivo' ? { [Symbol.toPrimitive]: convertir } : valor;
    const posterior = vi.fn(() => 'removed' as const);
    captura.auditoria([
      { kind: 'removed', reason: 'sin_cita', text: '' },
      { kind: 'removed', reason: motivo as 'sin_cita', text: '' },
      { get kind() { return posterior(); }, reason: 'sin_cita', text: '' },
    ]);
    expect(convertir).not.toHaveBeenCalled();
    expect(posterior).not.toHaveBeenCalled();
    comprobarDescarte();
  },
);

test.each([...invalidos, 2 ** 53, 'primitivo', Number.MAX_SAFE_INTEGER])(
  'una cantidad o suma insegura descarta el recuento sin conversión (%#)', valor => {
    const { captura, comprobarDescarte } = prepararCaptura();
    const convertir = vi.fn(() => 1);
    const cantidad = valor === 'primitivo' ? { [Symbol.toPrimitive]: convertir } : valor;
    captura.auditoria([{ kind: 'removed', reason: 'sin_cita', text: '' }]);
    captura.implicacion(cantidad as number);
    expect(convertir).not.toHaveBeenCalled();
    comprobarDescarte();
  },
);

test('el máximo de length permite leer el primer índice y el cierre detiene el recorrido', () => {
  const { apertura, captura } = prepararCaptura();
  const indice = vi.fn();
  captura.auditoria(new Proxy([], {
    get(_, clave) {
      if (clave === 'length') return 2 ** 32 - 1;
      indice(clave);
      apertura.cerrar();
      return undefined;
    },
  }));
  expect(indice.mock.calls).toStrictEqual([['0']]);
});

const aprobada = { kind: 'ok' as const, refs: [], text: '' };
const retirada = { kind: 'removed' as const, reason: 'sin_cita' as const, text: '' };
const mezcla = [retirada, aprobada, aprobada];

test('el rechazo de una aprobada conserva todos los motivos a cero tras la implicación', () => {
  const { apertura, captura, final } = prepararCaptura();
  captura.auditoria([aprobada]);
  captura.rechazo(final);
  captura.implicacion(1);
  comprobarRecuento(apertura.cerrar(final), 1, 0, 0, 'rechazo');
});

test.each(['antes', 'después'] as const)('cada rechazo conserva el recuento de %s de la implicación', momento => {
  const { apertura, captura, final } = prepararCaptura();
  const otro = {} as pipeline.FinalAnswer;
  captura.auditoria([retirada, aprobada]);
  captura.rechazo(final);
  captura.implicacion(1);
  captura.rechazo(otro);
  const primero = momento === 'antes';
  comprobarRecuento(apertura.cerrar(primero ? final : otro), 2, 1, primero ? 0 : 1, 'rechazo');
});

test.each([
  { frases: [aprobada], cantidad: 1, sinCita: 0 },
  { frases: [], cantidad: 0, sinCita: 0 },
  { frases: [retirada], cantidad: 0, sinCita: 1 },
  ...[0, 1, 2].map(cantidad => ({ frases: mezcla, cantidad, sinCita: 1 })),
])('implicación dentro del límite de aprobadas (%#)', ({ frases, cantidad, sinCita }) => {
  const { apertura, captura, final } = prepararCaptura();
  captura.auditoria(frases);
  captura.implicacion(cantidad);
  captura.vincular(final);
  comprobarRecuento(apertura.cerrar(final), frases.length, sinCita, cantidad);
});

test('solo la auditoría vigente admite una implicación', () => {
  const { apertura, captura, final } = prepararCaptura();
  captura.implicacion(-1);
  captura.auditoria([aprobada]);
  captura.implicacion(1);
  captura.auditoria(mezcla);
  captura.implicacion(2);
  captura.vincular(final);
  comprobarRecuento(apertura.cerrar(final), 3, 1, 2);
});

const imposibles = [
  { frases: [aprobada, aprobada], cantidades: [1, 1] },
  { frases: [], cantidades: [2 ** 32] },
  { frases: [aprobada], cantidades: [0, 0] },
  { frases: [aprobada], cantidades: [0, 1] },
  { frases: [aprobada], cantidades: [1, 0] },
  { frases: mezcla, cantidades: [3] },
  { frases: [retirada], cantidades: [1] },
];

test.each(imposibles)('descarta la implicación imposible $cantidades', ({ frases, cantidades }) => {
  const { apertura, captura, final } = prepararCaptura();
  captura.auditoria(frases);
  for (const cantidad of cantidades) captura.implicacion(cantidad);
  captura.vincular(final);
  expect(apertura.cerrar(final)).toBeUndefined();
});

test.each(['vincular', 'rechazo'] as const)('el descarte revoca también la entrega previa por %s', entrega => {
  for (const { frases, cantidades } of imposibles) {
    const { apertura, captura, final } = prepararCaptura();
    captura.auditoria(frases);
    captura[entrega](final);
    for (const cantidad of cantidades) captura.implicacion(cantidad);
    expect(apertura.cerrar(final)).toBeUndefined();
  }
});

test.each(imposibles)('el descarte por $cantidades solo revoca su propia apertura', ({ frases, cantidades }) => {
  const { canal, emit, apertura, captura, final } = prepararCaptura();
  const otro = vi.fn<EmitirEventoPipeline>();
  const paralela = canal.abrir(otro);
  const concurrente = canal.tomar(otro)!;
  concurrente.auditoria(mezcla);
  captura.auditoria(frases);
  for (const cantidad of cantidades) captura.implicacion(cantidad);

  const leer = vi.fn(() => 'ok' as const);
  const posteriores = [{ ...aprobada, get kind() { return leer(); } }];
  captura.auditoria(posteriores);
  expect(leer).not.toHaveBeenCalled();
  const nueva = canal.abrir(emit);
  const actual = canal.tomar(emit);
  assert.isDefined(actual);
  actual.auditoria([aprobada]);
  captura.auditoria(posteriores);
  captura.implicacion(2);
  captura.vincular(final);
  captura.rechazo(final);
  expect(leer).not.toHaveBeenCalled();
  expect(apertura.cerrar(final)).toBeUndefined();
  actual.implicacion(1);
  actual.vincular(final);
  concurrente.implicacion(0);
  concurrente.vincular(final);
  comprobarRecuento(nueva.cerrar(final), 1, 0, 1);
  comprobarRecuento(paralela.cerrar(final), 3, 1, 0);
});

// Con textos, la apertura conserva en orden el texto y el motivo de cada línea retirada por la auditoría.
function abrirConTextos() {
  const canal = retiradas.crearCanalRetiradas();
  const emit = vi.fn<EmitirEventoPipeline>();
  const apertura = canal.abrir(emit, { textos: true });
  return { canal, emit, apertura, captura: canal.tomar(emit)!, final: {} as pipeline.FinalAnswer };
}

const privadaOk = {
  kind: 'ok' as const,
  get refs(): string[] { throw new Error('PRIVADO'); },
  get text(): string { throw new Error('PRIVADO'); },
};

test('con textos guarda en orden el motivo y el texto de cada retirada y nunca lee las aprobadas', () => {
  const { apertura, captura, final } = abrirConTextos();
  captura.auditoria([
    { kind: 'removed', reason: 'cifra_sin_respaldo', text: 'El plazo es de diez años «Prescribirán a los cuatro años» [E1]' },
    privadaOk,
    { kind: 'removed', reason: 'cita_corta', text: 'Se celebra «por escrito o de palabra» [E1]' },
  ]);
  captura.implicacion(1);
  captura.vincular(final);
  expect(apertura.cerrar(final)).toStrictEqual({
    origen: 'implicacion', frases: 3, retiradas: 3,
    motivos: {
      sin_marcador: 0, ref_inexistente: 0, no_vigente: 0, sin_cita: 0,
      cita_no_literal: 0, cita_corta: 1, cifra_sin_respaldo: 1, implicacion: 1,
    },
    lineasRetiradas: [
      { motivo: 'cifra_sin_respaldo', texto: 'El plazo es de diez años «Prescribirán a los cuatro años» [E1]' },
      { motivo: 'cita_corta', texto: 'Se celebra «por escrito o de palabra» [E1]' },
    ],
  });
});

test.each([undefined, {}, { textos: false }])('sin textos (%o) no lee el texto ni añade el campo', (opciones) => {
  const canal = retiradas.crearCanalRetiradas();
  const emit = vi.fn<EmitirEventoPipeline>();
  const apertura = canal.abrir(emit, opciones);
  const captura = canal.tomar(emit)!;
  const final = {} as pipeline.FinalAnswer;
  captura.auditoria([{ kind: 'removed', reason: 'sin_cita', get text(): string { throw new Error('PRIVADO'); } }, privadaOk]);
  captura.vincular(final);
  const datos = apertura.cerrar(final);
  expect(datos).not.toHaveProperty('lineasRetiradas');
  expect(datos).toMatchObject({ origen: 'auditoria', frases: 2, retiradas: 1 });
});

test('el rechazo con textos conserva las líneas retiradas', () => {
  const { apertura, captura, final } = abrirConTextos();
  captura.auditoria([{ kind: 'removed', reason: 'sin_cita', text: 'Línea sin cita [E1]' }, privadaOk]);
  captura.rechazo(final);
  expect(apertura.cerrar(final)).toMatchObject({
    origen: 'rechazo', lineasRetiradas: [{ motivo: 'sin_cita', texto: 'Línea sin cita [E1]' }],
  });
});

// Tras un descarte, la apertura queda libre y el colector viejo no conserva recuento con el que dañar la nueva.
function comprobarAperturaLibre(
  canal: ReturnType<typeof retiradas.crearCanalRetiradas>, emit: EmitirEventoPipeline,
  viejo: retiradas.ColectorRetiradas, final: pipeline.FinalAnswer,
) {
  const nueva = canal.abrir(emit, { textos: true });
  const actual = canal.tomar(emit)!;
  viejo.implicacion(-1);
  actual.rechazo(final);
  expect(nueva.cerrar(final)).toStrictEqual(rechazo);
}

test.each([...invalidos.filter(valor => typeof valor !== 'string'), undefined, {}])('un texto retirado que no es cadena (%o) consume la apertura', (texto) => {
  const { canal, emit, captura, final } = abrirConTextos();
  captura.auditoria([{ kind: 'removed', reason: 'sin_cita', text: texto as string }]);
  captura.vincular(final);
  // Sin cerrar antes: solo el descarte libera la apertura para la siguiente.
  comprobarAperturaLibre(canal, emit, captura, final);
});

test('con textos, un motivo inválido en la última frase consume la apertura sin dejar recuento', () => {
  const { canal, emit, captura, final } = abrirConTextos();
  captura.auditoria([{ kind: 'removed', reason: 'implicacion' as 'sin_cita', text: 'Línea [E1]' }]);
  comprobarAperturaLibre(canal, emit, captura, final);
});

test('un texto inválido leído tras cerrar y reabrir no descarta la apertura nueva', () => {
  const { canal, emit, apertura, captura, final } = abrirConTextos();
  let nueva: ReturnType<typeof canal.abrir> | undefined;
  captura.auditoria([{
    kind: 'removed', reason: 'sin_cita',
    get text() { apertura.cerrar(); nueva = canal.abrir(emit, { textos: true }); return 42 as unknown as string; },
  }]);
  assert(nueva);
  canal.tomar(emit)!.rechazo(final);
  captura.vincular(final);
  captura.implicacion(-1);
  expect(nueva.cerrar(final)).toStrictEqual(rechazo);
});
