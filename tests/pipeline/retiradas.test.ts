import { expect, test, vi } from 'vitest';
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

test.each([
  ...orden.slice(0, 4).flatMap(punto => cortes.map(corte => ({ punto, corte }))),
  { punto: 'fin', corte: 'sin interrupción' },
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
  const frases = new Proxy([{
    get kind() { registrar('kind'); return 'removed' as const; },
    get reason() { registrar('reason'); return 'sin_cita' as const; },
    text: 'PRIVADO',
  }, {
    get kind() { registrar('kind'); return 'ok' as const; },
    refs: [], text: 'PRIVADO',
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
    captura.vincular(final);
    expect(apertura.cerrar(final)).toMatchObject({ frases: 2, retiradas: 1, motivos: { sin_cita: 1 } });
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
    expect(nueva.cerrar(final)).toMatchObject({ origen: 'implicacion', frases: 0, retiradas: 0 });
  }
  return { apertura, captura, comprobarDescarte };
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

test('la cantidad admite enteros seguros más allá del límite de length', () => {
  const { apertura, captura } = prepararCaptura();
  const final = {} as pipeline.FinalAnswer;
  captura.auditoria([]);
  captura.implicacion(2 ** 32);
  captura.vincular(final);
  expect(apertura.cerrar(final)).toMatchObject({ retiradas: 2 ** 32, motivos: { implicacion: 2 ** 32 } });
});
