import { test, fc } from '@fast-check/vitest';
import { expect } from 'vitest';
import { auditDraft } from '../../src/core/audit';
import { normalizeArticleNumber, normalizeText, sinEtiquetas } from '../../src/core/normalize';
import { verifyQuote } from '../../src/core/quotes';
import { resolveVigencia } from '../../src/core/vigencia';
import { parseIsoDate, type Block, type BlockVersion, type Evidence, type NormaMeta } from '../../src/domain/types';

// fast-check incluye la semilla en el nombre que Stryker usa para seleccionar el test.
const casos = { seed: 20261211 };

const textoConEtiquetas = fc.array(fc.oneof(
  fc.string(),
  fc.constantFrom('«', '—', '\t', '\n', '\u00a0', 'a\u0301', '<p>', '</p>'),
  fc.stringMatching(/^[a-z]{0,8}$/).map((tag) => `<<${tag}>>`),
), { maxLength: 12 }).map((partes) => partes.join(''));

const textoConSignosSueltos = fc.array(
  fc.oneof(fc.stringMatching(/^[a-zA-Z0-9 ]{1,10}$/), fc.constantFrom('<', '>', ' ')),
).map((partes) => partes.join('')).filter((texto) => !/<[a-zA-Z]/u.test(texto));

test.prop([textoConSignosSueltos], casos)('sinEtiquetas conserva los signos sueltos', (texto) => {
  expect(sinEtiquetas(texto)).toBe(texto);
});

test.prop([textoConEtiquetas], casos)('normalizeText es idempotente', (texto) => {
  const normalizado = normalizeText(texto);
  expect(normalizeText(normalizado)).toBe(normalizado);
});

const textoSinEtiquetasAnidadas = fc.array(fc.oneof(
  fc.stringMatching(/^[^<>]{0,20}$/u),
  fc.constantFrom('<p>', '</p>', '<p class="parrafo">', 'a\u0301'),
)).map((partes) => partes.join(''));

test.prop([textoSinEtiquetasAnidadas], casos)('normalizeText es idempotente con etiquetas planas', (texto) => {
  const normalizado = normalizeText(texto);
  expect(normalizeText(normalizado)).toBe(normalizado);
});

test.prop([textoConEtiquetas], casos)('normalizeText colapsa y recorta los espacios', (texto) => {
  expect(normalizeText(texto)).not.toMatch(/ {2}|^ | $|[\n\t\u00a0]/u);
});

test.prop([fc.stringMatching(/^[a-záéíóúüñA-ZÁÉÍÓÚÜÑ0-9.,;: ]{0,80}$/)], casos)(
  'normalizeText conserva letras, cifras y puntuación en su orden original',
  (texto) => {
    expect(normalizeText(texto).replaceAll(' ', '')).toBe(texto.replaceAll(' ', ''));
  },
);

test.prop([fc.constantFrom('«', '»', '“', '”', '„', '"'), fc.constantFrom('–', '—', '‐', '‑')], casos)(
  'normalizeText convierte las comillas dobles y los guiones tipográficos',
  (comilla, guion) => {
    expect(normalizeText(`${comilla}a${guion}b`)).toBe('"a-b');
  },
);

const palabra = fc.stringMatching(/^[a-záéíóúüñ]{1,14}$/);
const palabrasFuente = fc.array(palabra, { minLength: 30, maxLength: 80 });
const citaCompleta = palabrasFuente.chain((palabras) => fc.record({
  inicio: fc.integer({ min: 0, max: palabras.length - 4 }),
  longitud: fc.integer({ min: 4, max: palabras.length }),
}).map(({ inicio, longitud }) => ({
  fuente: palabras.join(' '),
  cita: palabras.slice(inicio, inicio + longitud).join(' '),
})).filter(({ cita }) => cita.length >= 25));

test.prop([citaCompleta], casos)('verifyQuote acepta un tramo literal de palabras completas', ({ cita, fuente }) => {
  expect(verifyQuote(cita, fuente)).toEqual({ ok: true });
});

test.prop([citaCompleta.chain(({ cita, fuente }) => fc.integer({ min: 0, max: cita.length - 1 })
  .filter((posicion) => cita.charAt(posicion) !== ' ')
  .map((posicion) => ({ fuente, cita: `${cita.slice(0, posicion)}Ñ${cita.slice(posicion + 1)}` })))], casos)(
  'verifyQuote rechaza una cita con una letra ausente de la fuente',
  ({ cita, fuente }) => {
    expect(verifyQuote(cita, fuente)).toEqual({ ok: false, reason: 'not_found' });
  },
);

// Cuatro palabras de seis letras superan el mínimo. La longitud fija y la unicidad
// impiden que el fragmento reaparezca dentro de otras palabras.
const palabrasUnicas = fc.uniqueArray(fc.stringMatching(/^[a-záéíóúüñ]{6}$/), { minLength: 30, maxLength: 80 });
const fragmentos = palabrasUnicas.chain((palabras) => fc.integer({ min: 0, max: palabras.length - 8 })
  .chain((inicioA) => fc.integer({ min: inicioA + 4, max: palabras.length - 4 })
    .map((inicioB) => ({
      fuente: palabras.join(' '),
      a: palabras.slice(inicioA, inicioA + 4).join(' '),
      b: palabras.slice(inicioB, inicioB + 4).join(' '),
    }))));

test.prop([fragmentos], casos)('verifyQuote exige el orden de los fragmentos separados por […]', ({ fuente, a, b }) => {
  expect(verifyQuote(`${a} […] ${b}`, fuente)).toEqual({ ok: true });
  expect(verifyQuote(`${b} […] ${a}`, fuente)).toEqual({ ok: false, reason: 'not_found' });
});

test.prop([palabrasFuente, fc.integer({ min: 0, max: 3 })], casos)(
  'verifyQuote exige cuatro palabras tanto si aparecen en la fuente como si falta la fuente',
  (palabras, cantidad) => {
    const cita = palabras.slice(0, cantidad).join(' ');
    const esperado = { ok: false, reason: 'too_short' };
    expect(verifyQuote(cita, palabras.join(' '))).toEqual(esperado);
    expect(verifyQuote(cita, '')).toEqual(esperado);
  },
);

test.prop([citaCompleta], casos)('verifyQuote admite comillas exteriores españolas, curvas y rectas', ({ cita, fuente }) => {
  const sinComillas = verifyQuote(cita, fuente);
  expect(verifyQuote(`«${cita}»`, fuente)).toEqual(sinComillas);
  expect(verifyQuote(`“${cita}”`, fuente)).toEqual(sinComillas);
  expect(verifyQuote(`"${cita}"`, fuente)).toEqual(sinComillas);
});

const sufijoArticulo = fc.constantFrom('', 'bis', 'ter', 'quater', 'quinquies', 'sexies', 'septies', 'octies', 'novies', 'decies');

test.prop([fc.integer({ min: 1, max: 9999 }), sufijoArticulo, fc.integer({ min: 1, max: 6 })], casos)(
  'normalizeArticleNumber conserva el entero y canoniza el sufijo con o sin ceros iniciales',
  (numero, sufijo, ceros) => {
    const esperado = sufijo === '' ? String(numero) : `${numero}-${sufijo}`;
    for (const prefijo of ['', 'Artículo ', 'art. ', 'art ']) {
      expect(normalizeArticleNumber(`${prefijo}${numero}${sufijo}`)).toBe(esperado);
      expect(normalizeArticleNumber(`${prefijo}${'0'.repeat(ceros)}${numero} ${sufijo.toUpperCase()}`)).toBe(esperado);
    }
  },
);

test.prop([fc.string().filter((texto) => !/\p{Nd}/u.test(texto))], casos)(
  'normalizeArticleNumber devuelve null para cualquier cadena sin dígitos',
  (texto) => {
    expect(normalizeArticleNumber(texto)).toBeNull();
  },
);
// Evidencia E1 del artículo 9 de la LAU, tomada de audit.test.ts.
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
  fechaActualizacion: '2026-10-07',
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9',
  urlEli: null,
};

const version: BlockVersion = {
  idNorma: lau.id,
  fechaPublicacion: parseIsoDate('2026-10-07'),
  fechaVigencia: parseIsoDate('2026-10-08'),
  text: 'Artículo 9. Plazo mínimo. 1. La duración del arrendamiento será libremente pactada por las partes. Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica, llegado el día del vencimiento del contrato, este se prorrogará obligatoriamente por plazos anuales hasta que el arrendamiento alcance una duración mínima de cinco años, o de siete años si el arrendador fuese persona jurídica, salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo a la fecha de terminación del contrato o de cualquiera de las prórrogas, su voluntad de no renovarlo.',
};

const e1: Evidence = {
  ref: 'E1',
  norma: lau,
  block: { source: 'boe', normaId: lau.id, blockId: 'a9', titulo: 'Artículo 9. Plazo mínimo.', versions: [version] },
  version,
  refDate: parseIsoDate('2026-12-11'),
};

const fecha = fc.tuple(fc.integer({ min: 1950, max: 2030 }), fc.integer({ min: 1, max: 12 }))
  .chain(([anio, mes]) => {
    const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
    return fc.integer({ min: 1, max: ultimoDia }).map((dia) =>
      parseIsoDate([anio, mes, dia].map((parte) => String(parte).padStart(2, '0')).join('-')),
    );
  });

const versionGenerada: fc.Arbitrary<BlockVersion> = fc.record({
  idNorma: fc.constant(lau.id),
  fechaPublicacion: fecha,
  fechaVigencia: fecha,
  text: fc.constantFrom('Redacción original.', 'Redacción modificada.', 'Artículo 9. (Derogado)'),
});
const versionesGeneradas = fc.array(versionGenerada, { maxLength: 12 });

// También genera empates exactos entre versiones con textos distintos y fecha ya aplicable.
const versionesEmpatadas = versionGenerada.map((primera) => ({
  versions: [{ ...primera, text: 'a' }, { ...primera, text: 'b' }],
  refDate: primera.fechaVigencia,
}));
const vigenciaGenerada = fc.record({ versions: versionesGeneradas, refDate: fecha });

function conPermutacion(casos: typeof vigenciaGenerada) {
  return casos.chain(({ versions, refDate }) => fc.shuffledSubarray(versions, {
    minLength: versions.length,
    maxLength: versions.length,
  }).map((permutadas) => ({ versions, permutadas, refDate })));
}

function bloqueCon(versions: BlockVersion[]): Block {
  return { ...e1.block, versions };
}

// Con ambas fechas iguales, permanece la primera versión del array.
test.prop([conPermutacion(fc.oneof(vigenciaGenerada, versionesEmpatadas))], casos)(
  'resolveVigencia es independiente del orden incluso con empates de ambas fechas',
  ({ versions, permutadas, refDate }) => {
    expect(resolveVigencia(lau, bloqueCon(permutadas), refDate))
      .toEqual(resolveVigencia(lau, bloqueCon(versions), refDate));
  },
);

test.prop([conPermutacion(vigenciaGenerada.filter(({ versions }) =>
  new Set(versions.map(({ fechaVigencia, fechaPublicacion }) => `${fechaVigencia}/${fechaPublicacion}`)).size
    === versions.length,
))], casos)(
  'resolveVigencia es independiente del orden con pares de fechas distintos',
  ({ versions, permutadas, refDate }) => {
    expect(resolveVigencia(lau, bloqueCon(permutadas), refDate))
      .toEqual(resolveVigencia(lau, bloqueCon(versions), refDate));
  },
);

const refAnterior = fc.tuple(fecha, fc.array(versionGenerada, { minLength: 1, maxLength: 12 }))
  .filter(([refDate, versions]) => versions.every(({ fechaVigencia }) => refDate < fechaVigencia));

test.prop([refAnterior], casos)('resolveVigencia devuelve no_vigente_en_fecha antes de todas las versiones', ([refDate, versions]) => {
  expect(resolveVigencia(lau, bloqueCon(versions), refDate)).toEqual({ kind: 'no_vigente_en_fecha' });
});

test.prop([versionesGeneradas, fecha, fecha, fc.boolean()], casos)(
  'resolveVigencia da prioridad a la derogación desde su fecha inclusive',
  (versions, primeraFecha, segundaFecha, mismoDia) => {
    const [fechaDerogacion, posterior] = primeraFecha <= segundaFecha
      ? [primeraFecha, segundaFecha]
      : [segundaFecha, primeraFecha];
    const norma = { ...lau, fechaDerogacion };
    expect(resolveVigencia(norma, bloqueCon(versions), mismoDia ? fechaDerogacion : posterior))
      .toEqual({ kind: 'norma_derogada', desde: fechaDerogacion });
  },
);

test.prop([vigenciaGenerada], casos)('resolveVigencia nunca presenta una versión futura', ({ versions, refDate }) => {
  const resultado = resolveVigencia(lau, bloqueCon(versions), refDate);
  if (resultado.kind === 'vigente') expect(resultado.version.fechaVigencia <= refDate).toBe(true);
  if (resultado.kind === 'articulo_derogado') expect(resultado.desde <= refDate).toBe(true);
});

const linea = fc.constantFrom<string>(
  '«La duración del arrendamiento será libremente pactada por las partes.» [E1]',
  'El plazo previsto es de cinco años [E1]',
  'El preaviso es de treinta días [E1]',
  'El arrendador puede ser persona jurídica',
  'El plazo previsto es de cinco años',
  'El plazo previsto es de diez años [E1]',
  'El preaviso es de treinta días [E2]',
);
const lineas = fc.array(linea, { maxLength: 16 });
const opciones = { failedRatioThreshold: 0.3 };

test.prop([lineas], casos)('auditDraft no incluye en finalText líneas sin marcador', (borrador) => {
  const { finalText } = auditDraft(borrador.join('\n'), [e1], opciones);
  for (const aprobada of finalText.split('\n').filter(Boolean)) {
    expect(aprobada).toMatch(/\[E\d+\]/u);
  }
});

test.prop([lineas], casos)('auditDraft conserva el texto y el orden de las líneas que devuelve', (borrador) => {
  const { finalText } = auditDraft(borrador.join('\n'), [e1], opciones);
  let siguiente = 0;
  for (const aprobada of finalText.split('\n').filter(Boolean)) {
    const posicion = borrador.indexOf(aprobada, siguiente);
    expect(posicion).toBeGreaterThanOrEqual(siguiente);
    siguiente = posicion + 1;
  }
});

test.prop([lineas], casos)('auditDraft acota el ratio y se abstiene si ninguna línea es válida', (borrador) => {
  const resultado = auditDraft(borrador.join('\n'), [e1], opciones);
  expect(resultado.failedRatio).toBeGreaterThanOrEqual(0);
  expect(resultado.failedRatio).toBeLessThanOrEqual(1);
  if (!resultado.sentences.some(({ kind }) => kind === 'ok')) expect(resultado.abstain).toBe(true);
});
