// NUEVO-PORQUE: comprueba el contrato estructurado y la selección del verificador sin llamar a la API.
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { expect, test, vi } from 'vitest';
import { parseIsoDate, type Evidence } from '../../src/domain/types';
import type { LlmProvider } from '../../src/llm/provider';
import { createFakeProvider } from '../../src/llm/fake';
import { parseVerificacion, VERIFICACION_JSON_SCHEMA, VERIFIER_SYSTEM, verificarEvidencia } from '../../src/pipeline/verificador';
import { parseMetadata } from '../../src/sources/boe/parse';

const norma = parseMetadata(JSON.parse(readFileSync(new URL('../fixtures/boe/lau-metadatos.json', import.meta.url), 'utf8')));
const refDate = parseIsoDate('2026-12-11');
const pregunta = '¿Cuál es el plazo?';
const fragmento = 'El plazo de solicitud es de treinta días.';
const correccion = 'La inscripción en el registro es voluntaria.';
const textos = [correccion, `Se aplicará el siguiente plazo. ${fragmento}`, 'Queda inmediatamente desestimada.'];
const evidencia: Evidence[] = textos.map((text, i) => {
  const numero = i + 1;
  const version = { idNorma: norma.id, fechaPublicacion: refDate, fechaVigencia: refDate, text };
  const block = { source: norma.source, normaId: norma.id, blockId: `a${numero}`, titulo: `Artículo ${numero}`, versions: [version] };
  return { ref: `E${numero}`, norma, block, version, refDate };
});
const veredicto = { responde: true, refs: ['E3', 'E2', 'E3', 'E99'], motivo: 'El artículo 2 indica el plazo.', fragmento };

function comprobarEsquema(node: unknown): void {
  if (node === null || typeof node !== 'object') return;
  if ('type' in node && node.type === 'object') expect(node).toHaveProperty('additionalProperties', false);
  for (const [clave, dato] of Object.entries(node)) {
    expect(['minItems', 'maxItems', 'minLength', 'maxLength', 'minimum', 'maximum', 'pattern']).not.toContain(clave);
    comprobarEsquema(dato);
  }
}

test('el esquema de la API queda cerrado y exige los cuatro campos', () => {
  comprobarEsquema(VERIFICACION_JSON_SCHEMA);
  expect(VERIFICACION_JSON_SCHEMA.required).toHaveLength(4);
  expect(VERIFICACION_JSON_SCHEMA.required).toEqual(expect.arrayContaining(Object.keys(veredicto)));
  expect(VERIFICACION_JSON_SCHEMA).toHaveProperty('properties.refs.items.type', 'string');
  expect(VERIFICACION_JSON_SCHEMA).toHaveProperty('properties.fragmento.type', 'string');
});

test('parsea una verificación completa', () => {
  expect(parseVerificacion(JSON.stringify(veredicto))).toEqual(veredicto);
});

test('admite respuesta parcial, corrección de premisa falsa y repregunta', () => {
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*responde a (?:una )?parte de la pregunta/i);
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*corregir una premisa falsa/i);
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*última pregunta de la conversación/i);
});

test('exige el hecho determinante para decidir un caso concreto', () => {
  expect(VERIFIER_SYSTEM).toContain(
    'Marca responde como true si la evidencia permite corregir una premisa falsa.\n' +
      'Marca responde como false si la pregunta pide decidir un caso concreto y la respuesta depende de un hecho del caso que ni la pregunta ni la evidencia aportan: exponer la regla general no contesta esa pregunta. Esta condición prevalece sobre la respuesta parcial.\n',
  );
});

test('exige un fragmento literal de refs y se abstiene si falta', () => {
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*obligatorio[^.]*fragmento literal[^.]*refs/i);
  expect(VERIFIER_SYSTEM).toMatch(/25 caracteres y 4 palabras/i);
  expect(VERIFIER_SYSTEM).toMatch(/si no puedes copiar[^.]*responde como false/i);
  expect(VERIFIER_SYSTEM).toMatch(/fragmento[^.]*cadena vacía/i);
});

test.each([
  '{', 'null', '{}', JSON.stringify({ ...veredicto, refs: [2] }), JSON.stringify({ ...veredicto, extra: true }),
  JSON.stringify({ ...veredicto, fragmento: undefined }), JSON.stringify({ ...veredicto, fragmento: 42 }),
])(
  'devuelve null con una salida inválida %j', raw => expect(parseVerificacion(raw)).toBeNull(),
);

test('pide una verificación estructurada y renumera en el orden de la evidencia', { timeout: 35_000 }, async () => {
  const llm = createFakeProvider(() => JSON.stringify(veredicto));
  const complete = vi.spyOn(llm, 'complete');
  const resultado = await verificarEvidencia(llm, pregunta, evidencia);

  expect(resultado).toEqual({ responde: true, evidencia: evidencia.slice(1).map((entrada, i) => ({ ...entrada, ref: `E${i + 1}` })) });
  expect(evidencia.map(({ ref }) => ref)).toEqual(['E1', 'E2', 'E3']);
  expect(complete).toHaveBeenCalledExactlyOnceWith({
    system: VERIFIER_SYSTEM,
    messages: [{ role: 'user', content: expect.stringMatching(/<evidencia id="[^"]+">\n\[E1\][\s\S]+\[E3\][\s\S]+¿Cuál es el plazo\?$/) }],
    effort: 'low', maxTokens: 1000, jsonSchema: VERIFICACION_JSON_SCHEMA,
  });
  expect(VERIFIER_SYSTEM).toContain('datos');
});

test.each([{ refs: [] }, { refs: ['E99'] }])('se abstiene con refs=$refs', { timeout: 35_000 }, async ({ refs }) => {
  const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, refs }));
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: false, evidencia: [] });
});

test.each([
  ['ausente', 'El plazo de solicitud es de sesenta días.'],
  ['con menos de 25 caracteres', 'El plazo de solicitud'],
  ['con menos de cuatro palabras', 'Queda inmediatamente desestimada.'],
  ['presente solo en otra evidencia', correccion],
  ['vacío', ''],
])('se abstiene si el fragmento es %s', { timeout: 35_000 }, async (_caso, fragmento) => {
  const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, fragmento }));
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: false, evidencia: [] });
});

test('sigue si el fragmento citado corrige una premisa falsa', { timeout: 35_000 }, async () => {
  const llm = createFakeProvider(() => JSON.stringify({
    responde: true, refs: ['E1'], motivo: 'La inscripción es voluntaria.', fragmento: correccion,
  }));
  expect(await verificarEvidencia(llm, '¿Dónde debo inscribirme obligatoriamente?', evidencia))
    .toEqual({ responde: true, evidencia: evidencia.slice(0, 1) });
});

test('nunca sigue con un fragmento arbitrario ausente de la evidencia', { timeout: 35_000 }, async () => {
  await fc.assert(fc.asyncProperty(fc.string(), async texto => {
    const fragmento = `Cláusula ficticia de prueba ausente ${texto}`;
    const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, fragmento }));
    expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: false, evidencia: [] });
  }), { seed: 20261211 });
});

test('descarta la evidencia al recibir un veredicto negativo aunque incluya referencias', { timeout: 35_000 }, async () => {
  const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, responde: false, fragmento: '' }));
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: false, evidencia: [] });
});

test('distingue el JSON inválido de la falta de evidencia', { timeout: 35_000 }, async () => {
  const llm = createFakeProvider(() => '{');
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ kind: 'salida_invalida' });
});

test('envía solo los datos públicos del esquema del verificador', { timeout: 35_000 }, async () => {
  const esquema = VERIFICACION_JSON_SCHEMA;
  const descriptor = Object.getOwnPropertyDescriptor(esquema, '~standard');
  expect(descriptor).toMatchObject({ enumerable: false, value: { jsonSchema: { input: expect.any(Function) } } });
  const original = JSON.stringify(esquema);
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(JSON.stringify({ responde: false, refs: [], motivo: 'sin evidencia', fragmento: '' }));
  await verificarEvidencia({ complete }, 'x', []);
  const p = complete.mock.calls[0]![0];
  expect(Object.getOwnPropertyDescriptor(esquema, '~standard')).toStrictEqual(descriptor);
  expect(Object.getOwnPropertyDescriptor(p.jsonSchema!, '~standard')).toBeUndefined();
  expect(p.jsonSchema).not.toBe(esquema);
  expect(JSON.stringify(p.jsonSchema)).toBe(original);
  expect(Buffer.byteLength(JSON.stringify(p.jsonSchema))).toBe(Buffer.byteLength(original));
  const conExportado = JSON.stringify({ ...p, jsonSchema: esquema });
  expect(JSON.stringify(p)).toBe(conExportado);
  expect(Buffer.byteLength(JSON.stringify(p))).toBe(Buffer.byteLength(conExportado));
});
