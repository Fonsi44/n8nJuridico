// NUEVO-PORQUE: reproduce la pérdida del veredicto D31 observada en la auditoría A01.
import { expect, test, vi } from 'vitest';
import type { LlmProvider } from '../../src/llm/provider';
import { createFakeProvider } from '../../src/llm/fake';
import { comprobarImplicacion, IMPLICACION_JSON_SCHEMA } from '../../src/pipeline/implicacion';

const pregunta = '¿Se prorroga el contrato?';
const frase = 'No se prorroga: «este se prorrogará obligatoriamente por plazos anuales» [E1]';
const rechazo = { indice: 0, deduce: false, motivo: 'Contradice la cita' };

test('A01 D31 distingue un rechazo válido de un JSON inválido', { timeout: 35_000 }, async () => {
  const valido = createFakeProvider(() => JSON.stringify({ frases: [rechazo] }));
  const invalido = createFakeProvider(() => 'json inválido');
  const [veredicto, error] = await Promise.all([
    comprobarImplicacion(valido, pregunta, [frase]),
    comprobarImplicacion(invalido, pregunta, [frase]),
  ]);
  expect([veredicto, error]).toEqual([
    { kind: 'veredicto', rechazadas: new Set([0]) },
    { kind: 'salida_invalida' },
  ]);
});

test('D31 un veredicto válido puede aprobar todas las frases', { timeout: 35_000 }, async () => {
  const llm = createFakeProvider(() => JSON.stringify({ frases: [{ ...rechazo, deduce: true }] }));
  expect(await comprobarImplicacion(llm, pregunta, [frase]))
    .toEqual({ kind: 'veredicto', rechazadas: new Set() });
});

test.each([{ frases: [] }, { frases: [{ ...rechazo, indice: 1 }] }])('D31 una decisión ausente o ajena invalida el resultado (%j)', { timeout: 35_000 }, async ({ frases }) => {
  const llm = createFakeProvider(() => JSON.stringify({ frases }));
  expect(await comprobarImplicacion(llm, pregunta, [frase])).toEqual({ kind: 'salida_invalida' });
});

test('envía solo los datos públicos del esquema de implicación', { timeout: 35_000 }, async () => {
  const esquema = IMPLICACION_JSON_SCHEMA;
  const descriptor = Object.getOwnPropertyDescriptor(esquema, '~standard');
  expect(descriptor).toMatchObject({ enumerable: false, value: { jsonSchema: { input: expect.any(Function) } } });
  const original = JSON.stringify(esquema);
  const complete = vi.fn<LlmProvider['complete']>().mockResolvedValue(JSON.stringify({ frases: [rechazo] }));
  await comprobarImplicacion({ complete }, 'x', ['Texto de prueba [E1]']);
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
