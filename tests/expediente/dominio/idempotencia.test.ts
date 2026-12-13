// NUEVO-PORQUE: fijar las tuplas y la invalidación por cambios en las entradas efectivas.
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { claveEtapa, huellaExtraccion, type EntradaEtapa } from '../../../src/expediente/dominio/idempotencia';

const sha = (texto: string) => createHash('sha256').update(texto).digest('hex');
const tupla = (...partes: unknown[]) => sha(JSON.stringify(partes));

const comun = {
  despachoId: 'despacho A', expedienteId: 'exp-1', etapa: 'extracción',
  versionEtapa: 'v1', versionPolitica: 'v2', versionDiccionario: 'v3',
};
const documento = Object.freeze({
  ...comun, tipo: 'documento', documentoSha256: sha('original'), huellaEntrada: sha('entrada'),
} as const satisfies EntradaEtapa);

const a = 'a'.repeat(64);
const b = 'b'.repeat(64);
const c = 'c'.repeat(64);
const d = 'd'.repeat(64);
const e = 'e'.repeat(64);
const f = 'f'.repeat(64);
const conjunto = Object.freeze({
  ...comun, etapa: 'dictamen', tipo: 'conjunto',
  documentos: Object.freeze([b, a]), pasajes: Object.freeze([c, b, b]),
  hechos: Object.freeze([d, c]), aprobaciones: Object.freeze([e, d]),
  fechasConfirmadas: Object.freeze([f, e]), versionesRecuperadas: Object.freeze([f, a]),
  marcaCopia: 'copia 1', huellaIndice: sha('índice'), configuracion: sha('modelo'),
} as const satisfies EntradaEtapa);
const listas = ['documentos', 'pasajes', 'hechos', 'aprobaciones', 'fechasConfirmadas', 'versionesRecuperadas'] as const;

test('las tuplas canónicas conservan el orden de campos, las categorías y las repeticiones', () => {
  expect(claveEtapa(documento)).toBe(tupla(
    'etapa/v1', 'documento', 'despacho A', 'exp-1', 'extracción', 'v1', 'v2', 'v3',
    sha('original'), sha('entrada'),
  ));
  expect(claveEtapa(conjunto)).toBe(tupla(
    'etapa/v1', 'conjunto', 'despacho A', 'exp-1', 'dictamen', 'v1', 'v2', 'v3',
    [a, b], [b, b, c], [c, d], [d, e], [e, f], [a, f], 'copia 1', sha('índice'), sha('modelo'),
  ));
  expect(huellaExtraccion(conjunto.pasajes, a)).toBe(tupla('extraccion/v1', [b, b, c], a));
});

test.each([documento, conjunto])('el orden de propiedades de $tipo no afecta a la clave', entrada => {
  const inversa = Object.fromEntries(Object.entries(entrada).reverse()) as EntradaEtapa;
  expect(claveEtapa(inversa)).toBe(claveEtapa(entrada));
});

test.each(listas)('permutar %s es estable, pero añadir o repetir un elemento invalida', campo => {
  const clave = claveEtapa(conjunto);
  const lista = conjunto[campo];
  const cambiar = (valores: readonly string[]) => claveEtapa({ ...conjunto, [campo]: valores });
  expect(cambiar([...lista].reverse())).toBe(clave);
  expect(cambiar([...lista, sha('nuevo')])).not.toBe(clave);
  expect(cambiar([...lista, lista[0]!])).not.toBe(clave);
  expect(cambiar([sha('reemplazo'), ...lista.slice(1)])).not.toBe(clave);
});

test('la misma secuencia repartida entre categorías distintas cambia la clave', () => {
  expect(claveEtapa({ ...conjunto, documentos: [a], pasajes: [b, b, b, c] }))
    .not.toBe(claveEtapa(conjunto));
  expect(claveEtapa({ ...documento, despachoId: 'ab', expedienteId: 'c' }))
    .not.toBe(claveEtapa({ ...documento, despachoId: 'a', expedienteId: 'bc' }));
});

test('cada identificador y cada huella escalar interviene por separado', () => {
  for (const entrada of [documento, conjunto]) {
    const clave = claveEtapa(entrada);
    for (const [campo, valor] of Object.entries(entrada)) {
      if (campo === 'tipo' || Array.isArray(valor)) continue;
      expect(claveEtapa({ ...entrada, [campo]: sha('cambio') }), campo).not.toBe(clave);
    }
  }
});

test('las fechas confirmadas van ligadas a sus cuestiones', () => {
  const dictamen = (x: string, y: string) => claveEtapa({
    ...conjunto, fechasConfirmadas: [tupla('cuestión A', x), tupla('cuestión B', y)],
  });
  expect(dictamen('2026-01-01', '2026-01-02')).not.toBe(dictamen('2026-01-02', '2026-01-01'));
});

test('el mismo original requiere otra extracción al corregir OCR, renovar aprobación o cambiar modelo', () => {
  const extraer = (texto: string, aprobacion: string, modelo = a) => claveEtapa({
    ...documento, huellaEntrada: huellaExtraccion([tupla(sha(texto), sha(aprobacion))], modelo),
  });
  const inicial = extraer('100 €', 'rev1');
  expect(extraer('1.000 €', 'rev1')).not.toBe(inicial);
  expect(extraer('1.000 €', 'rev2')).not.toBe(inicial);
  expect(extraer('100 €', 'rev2')).not.toBe(inicial);
  expect(extraer('100 €', 'rev1', b)).not.toBe(inicial);
  expect(huellaExtraccion([a, b], c)).toBe(huellaExtraccion([b, a], c));
  expect(huellaExtraccion([a, b], c)).not.toBe(huellaExtraccion([a, b, b], c));
});

const rechazar = (entrada: unknown) => expect(() => claveEtapa(entrada as EntradaEtapa)).toThrow();

test('exige todos los campos, el discriminante y solo propiedades de la variante', () => {
  for (const entrada of [documento, conjunto]) {
    for (const campo of Object.keys(entrada)) {
      const parcial: Record<string, unknown> = { ...entrada };
      delete parcial[campo];
      rechazar(parcial);
      for (const valor of [undefined, null, 1, false]) rechazar({ ...entrada, [campo]: valor });
    }
    rechazar({ ...entrada, tipo: 'otro' });
    rechazar({ ...entrada, citasFinales: [a] });
    rechazar({ ...entrada, textoCliente: 'texto sintético' });
  }
  rechazar({ ...documento, documentos: [] });
  rechazar({ ...conjunto, huellaEntrada: b });
  rechazar(null);
});

test('los identificadores opacos ocupan de 1 a 256 bytes UTF-8 sin recorte ni blancos extremos', () => {
  const limite = 'ñ'.repeat(128);
  for (const campo of [...Object.keys(comun), 'marcaCopia']) {
    for (const valor of ['x', limite]) {
      expect(claveEtapa({ ...conjunto, [campo]: valor })).not.toBe(claveEtapa(conjunto));
    }
    for (const valor of ['', ' ', '\tx', 'x\n', 'x ', limite + 'x', 'a'.repeat(257)]) {
      rechazar({ ...conjunto, [campo]: valor });
    }
  }
});

test('solo acepta SHA-256 hexadecimal minúsculo en cada posición de huella', () => {
  for (const valor of ['', 'texto', 'A'.repeat(64), 'g'.repeat(64), a.slice(1), a + 'a', [a], null, 1]) {
    for (const campo of ['documentoSha256', 'huellaEntrada']) rechazar({ ...documento, [campo]: valor });
    for (const campo of ['huellaIndice', 'configuracion']) rechazar({ ...conjunto, [campo]: valor });
    for (const campo of listas) rechazar({ ...conjunto, [campo]: [a, valor] });
    expect(() => huellaExtraccion([b, valor as string], a)).toThrow();
    expect(() => huellaExtraccion([a], valor as string)).toThrow();
  }
});

test('cada lista admite desde cero hasta 4096 huellas y exige un array', () => {
  const maximo = Array<string>(4096).fill(a);
  for (const valores of [[], maximo]) {
    for (const campo of listas) expect(() => claveEtapa({ ...conjunto, [campo]: valores })).not.toThrow();
    expect(huellaExtraccion(valores, b)).toBe(tupla('extraccion/v1', valores, b));
  }
  for (const valor of [[...maximo, a], a, null, undefined, {}]) {
    for (const campo of listas) rechazar({ ...conjunto, [campo]: valor });
    expect(() => huellaExtraccion(valor as string[], b)).toThrow();
  }
});
