// NUEVO-PORQUE: comprueba el contrato estructurado y la selección del verificador sin llamar a la API.
import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { parseIsoDate, type Evidence } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import { parseVerificacion, VERIFICACION_JSON_SCHEMA, VERIFIER_SYSTEM, verificarEvidencia } from '../../src/pipeline/verificador';
import { parseMetadata } from '../../src/sources/boe/parse';

const norma = parseMetadata(JSON.parse(readFileSync(new URL('../fixtures/boe/lau-metadatos.json', import.meta.url), 'utf8')));
const refDate = parseIsoDate('2026-12-11');
const pregunta = '¿Cuál es el plazo?';
const evidencia: Evidence[] = [1, 2, 3].map(numero => {
  const version = { idNorma: norma.id, fechaPublicacion: refDate, fechaVigencia: refDate, text: `Texto de prueba ${numero}` };
  const block = { source: norma.source, normaId: norma.id, blockId: `a${numero}`, titulo: `Artículo ${numero}`, versions: [version] };
  return { ref: `E${numero}`, norma, block, version, refDate };
});
const veredicto = { responde: true, refs: ['E3', 'E2', 'E3', 'E99'], motivo: 'Los dos últimos artículos contestan.' };

function comprobarEsquema(node: unknown): void {
  if (node === null || typeof node !== 'object') return;
  if ('type' in node && node.type === 'object') expect(node).toHaveProperty('additionalProperties', false);
  for (const [clave, dato] of Object.entries(node)) {
    expect(['minItems', 'maxItems', 'minLength', 'maxLength', 'minimum', 'maximum', 'pattern']).not.toContain(clave);
    comprobarEsquema(dato);
  }
}

test('el esquema de la API queda cerrado y exige los tres campos', () => {
  comprobarEsquema(VERIFICACION_JSON_SCHEMA);
  expect(VERIFICACION_JSON_SCHEMA.required).toHaveLength(3);
  expect(VERIFICACION_JSON_SCHEMA.required).toEqual(expect.arrayContaining(Object.keys(veredicto)));
  expect(VERIFICACION_JSON_SCHEMA).toHaveProperty('properties.refs.items.type', 'string');
});

test('parsea una verificación completa', () => {
  expect(parseVerificacion(JSON.stringify(veredicto))).toEqual(veredicto);
});

test('admite respuesta parcial, corrección de premisa falsa y repregunta', () => {
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*responde a (?:una )?parte de la pregunta/i);
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*corregir una premisa falsa/i);
  expect(VERIFIER_SYSTEM).toMatch(/true[^.]*última pregunta de la conversación/i);
  expect(VERIFIER_SYSTEM).toMatch(/false solo (?:si|cuando) ninguna evidencia trata lo preguntado/i);
});

test.each(['{', 'null', '{}', '{"responde":true,"refs":[2],"motivo":"x"}', JSON.stringify({ ...veredicto, extra: true })])(
  'devuelve null con una salida inválida %j', raw => expect(parseVerificacion(raw)).toBeNull(),
);

test('pide una verificación estructurada y renumera en el orden de la evidencia', async () => {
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

test.each([{ refs: [] }, { refs: ['E99'] }])('conserva toda la evidencia con refs=$refs', async ({ refs }) => {
  const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, refs }));
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: true, evidencia });
});

test('descarta la evidencia al recibir un veredicto negativo aunque incluya referencias', async () => {
  const llm = createFakeProvider(() => JSON.stringify({ ...veredicto, responde: false }));
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: false, evidencia: [] });
});

test('conserva toda la evidencia ante JSON inválido', async () => {
  const llm = createFakeProvider(() => '{');
  expect(await verificarEvidencia(llm, pregunta, evidencia)).toEqual({ responde: true, evidencia });
});
