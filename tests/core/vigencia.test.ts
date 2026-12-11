import { expect, test } from 'vitest';
import { resolveVigencia } from '../../src/core/vigencia';
import { parseIsoDate, type Block, type BlockVersion, type NormaMeta } from '../../src/domain/types';

const lau: NormaMeta = {
  source: 'boe',
  id: 'BOE-A-1994-26003',
  titulo: 'Ley 29/1994, de 24 de noviembre, de Arrendamientos Urbanos.',
  rango: 'Ley',
  ambito: 'Estatal',
  fechaVigencia: parseIsoDate('1995-01-01'),
  vigenciaAgotada: false,
  fechaDerogacion: null,
  anulada: false,
  fechaActualizacion: '2019-03-06',
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003',
  urlEli: null,
};

const ley30: NormaMeta = {
  ...lau,
  id: 'BOE-A-1992-26318',
  titulo: 'Ley 30/1992, de 26 de noviembre, de Régimen Jurídico de las Administraciones Públicas y del Procedimiento Administrativo Común.',
  fechaVigencia: null,
  vigenciaAgotada: true,
  fechaDerogacion: parseIsoDate('2021-04-02'),
  fechaActualizacion: '2021-04-02',
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1992-26318',
};

// Las fechas de publicación y vigencia de las versiones son de ejemplo.
function crearVersion(
  idNorma: string,
  vigencia: string,
  text: string,
  publicacion = vigencia,
): BlockVersion {
  return {
    idNorma,
    fechaVigencia: parseIsoDate(vigencia),
    fechaPublicacion: parseIsoDate(publicacion),
    text,
  };
}

const version1995 = crearVersion(lau.id, '1995-01-01', 'Artículo 9. Primera redacción de prueba.');
const version2013 = crearVersion(lau.id, '2013-06-06', 'Artículo 9. Segunda redacción de prueba.');
const version2019 = crearVersion(lau.id, '2019-03-06', 'Artículo 9. Tercera redacción de prueba.');
const bloque: Block = {
  source: 'boe',
  normaId: lau.id,
  blockId: 'a9',
  titulo: 'Artículo 9.',
  versions: [version1995, version2013, version2019],
};

test.each([
  ['2024-03-01', version2019],
  ['2015-01-01', version2013],
  ['2019-03-06', version2019],
] as const)('elige la versión aplicable el %s', (fecha, version) => {
  expect(resolveVigencia(lau, bloque, parseIsoDate(fecha))).toEqual({ kind: 'vigente', version });
});

test('devuelve no vigente antes de la primera versión', () => {
  expect(resolveVigencia(lau, bloque, parseIsoDate('1994-12-31'))).toEqual({ kind: 'no_vigente_en_fecha' });
});

const versionLey30 = crearVersion(ley30.id, '1995-01-01', 'Artículo 1. Redacción de prueba.');
const bloqueLey30: Block = {
  source: 'boe',
  normaId: ley30.id,
  blockId: 'a1',
  titulo: 'Artículo 1.',
  versions: [versionLey30],
};

test('aplica la derogación de la Ley 30/1992 el mismo día', () => {
  const fecha = parseIsoDate('2021-04-02');
  expect(resolveVigencia(ley30, bloqueLey30, fecha)).toEqual({ kind: 'norma_derogada', desde: fecha });
});

test('elige la versión de la Ley 30/1992 anterior a la derogación', () => {
  expect(resolveVigencia(ley30, bloqueLey30, parseIsoDate('2015-01-01'))).toEqual({
    kind: 'vigente',
    version: versionLey30,
  });
});

const competencia = crearVersion(lau.id, '1995-01-01', 'Artículo 38. Competencia. Redacción de prueba.');

test.each([
  ['literal', 'Artículo 38. Competencia. (Derogado)'],
  ['con espacios y un salto de línea', '  Artículo  38.  Competencia.\n  (Derogado)  '],
])('resuelve la derogación del artículo 38 de la LAU con el marcador %s', (_, text) => {
  const derogada = crearVersion(lau.id, '2019-03-06', text);
  const a38: Block = {
    ...bloque,
    blockId: 'a38',
    titulo: 'Artículo 38. Competencia.',
    versions: [competencia, derogada],
  };
  expect(resolveVigencia(lau, a38, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'articulo_derogado',
    desde: derogada.fechaVigencia,
  });
  expect(resolveVigencia(lau, a38, parseIsoDate('2015-01-01'))).toEqual({
    kind: 'vigente',
    version: competencia,
  });
});

test('reconoce una disposición sin contenido', () => {
  const version = crearVersion(lau.id, '2019-03-06', 'Disposición adicional tercera. (Sin contenido)');
  const disposicion = { ...bloque, blockId: 'da3', titulo: 'Disposición adicional tercera.', versions: [version] };
  expect(resolveVigencia(lau, disposicion, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'articulo_derogado',
    desde: version.fechaVigencia,
  });
});

test('reconoce una disposición derogada en femenino', () => {
  const version = crearVersion(lau.id, '2019-03-06', 'Disposición transitoria primera. (Derogada)');
  const disposicion = { ...bloque, blockId: 'dt1', titulo: 'Disposición transitoria primera.', versions: [version] };
  expect(resolveVigencia(lau, disposicion, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'articulo_derogado',
    desde: version.fechaVigencia,
  });
});

test('conserva una versión que menciona el marcador dentro de su contenido', () => {
  const version = crearVersion(lau.id, '2019-03-06', 'Artículo 9. El régimen anterior (Derogado) se cita como antecedente.');
  expect(resolveVigencia(lau, { ...bloque, versions: [version] }, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'vigente',
    version,
  });
});

test('da prioridad a la anulación sobre la derogación de la norma', () => {
  expect(resolveVigencia({ ...ley30, anulada: true }, bloqueLey30, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'norma_anulada',
  });
});

test('desempata por la publicación más reciente a igual fecha de vigencia', () => {
  const correccion = crearVersion(lau.id, '2019-03-06', 'Artículo 9. Redacción corregida de prueba.', '2019-03-07');
  for (const versions of [[version2019, correccion], [correccion, version2019]]) {
    expect(resolveVigencia(lau, { ...bloque, versions }, parseIsoDate('2024-03-01'))).toEqual({
      kind: 'vigente',
      version: correccion,
    });
  }
});

test('mantiene la versión vigente cuando solo consta vigencia agotada', () => {
  expect(resolveVigencia({ ...lau, vigenciaAgotada: true }, bloque, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'vigente',
    version: version2019,
  });
});

test('elige la misma versión con el bloque en orden inverso y sin modificarlo', () => {
  const versions = [version2019, version2013, version1995];
  Object.freeze(versions);
  expect(resolveVigencia(lau, { ...bloque, versions }, parseIsoDate('2015-01-01'))).toEqual({
    kind: 'vigente',
    version: version2013,
  });
});

// Casos añadidos por la auditoría con Stryker (D27).
test('una versión retroactiva (publicada después, con vigencia anterior) no gana a la de vigencia mayor', () => {
  const posterior = crearVersion(lau.id, '2019-03-06', 'Artículo 9. Texto de 2019.', '2019-03-05');
  const retroactiva = crearVersion(lau.id, '2013-06-06', 'Artículo 9. Corrección retroactiva.', '2020-01-10');
  expect(resolveVigencia(lau, { ...bloque, versions: [retroactiva, posterior] }, parseIsoDate('2024-03-01'))).toEqual({
    kind: 'vigente',
    version: posterior,
  });
});

test('el marcador solo cuenta al principio: una nota antes de «Artículo» no deroga', () => {
  const version = crearVersion(lau.id, '2019-03-06', 'Nota. Artículo 38. Competencia. (Derogado)');
  expect(resolveVigencia(lau, { ...bloque, versions: [version] }, parseIsoDate('2024-03-01'))).toEqual({ kind: 'vigente', version });
});

test('el marcador solo cuenta al final: contenido después de «(Derogado)» no deroga', () => {
  const version = crearVersion(lau.id, '2019-03-06', 'Artículo 38. Competencia. (Derogado) Véase el artículo 39.');
  expect(resolveVigencia(lau, { ...bloque, versions: [version] }, parseIsoDate('2024-03-01'))).toEqual({ kind: 'vigente', version });
});


// Empate exacto de fechas (H02, fast-check): el resultado no depende del orden de las versiones.
test('a igual vigencia y publicación, gana la norma modificadora de id mayor, en cualquier orden', () => {
  const a = crearVersion('BOE-A-2026-20266', '2026-10-01', 'Artículo 9. Redacción A.', '2026-09-30');
  const b = crearVersion('BOE-A-2026-20823', '2026-10-01', 'Artículo 9. Redacción B.', '2026-09-30');
  for (const versions of [[a, b], [b, a]]) {
    expect(resolveVigencia(lau, { ...bloque, versions }, parseIsoDate('2026-12-11'))).toEqual({ kind: 'vigente', version: b });
  }
});

test('con la misma norma y las mismas fechas, decide el texto, en cualquier orden', () => {
  const a = crearVersion(lau.id, '2026-10-01', 'Artículo 9. Redacción A.');
  const b = crearVersion(lau.id, '2026-10-01', 'Artículo 9. Redacción B.');
  for (const versions of [[a, b], [b, a]]) {
    expect(resolveVigencia(lau, { ...bloque, versions }, parseIsoDate('2026-12-11'))).toEqual({ kind: 'vigente', version: b });
  }
});

// Encontrado al construir la batería (T12-BATERIA): el BOE también marca así un artículo que deja de regir.
test('«(Suprimido)» y «(Suprimida)» cuentan como derogado', () => {
  for (const texto of ['Artículo 4 bis. Página web corporativa. (Suprimido)', 'Disposición adicional cuarta. (Suprimida)']) {
    const version = crearVersion(lau.id, '2022-10-19', texto);
    expect(resolveVigencia(lau, { ...bloque, versions: [version] }, parseIsoDate('2024-03-01'))).toEqual({
      kind: 'articulo_derogado',
      desde: version.fechaVigencia,
    });
  }
});
