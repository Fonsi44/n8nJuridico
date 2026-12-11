// NUEVO-PORQUE: reproduce la pérdida del veredicto D31 observada en la auditoría A01.
import { expect, test } from 'vitest';
import { createFakeProvider } from '../../src/llm/fake';
import { comprobarImplicacion } from '../../src/pipeline/implicacion';

const pregunta = '¿Se prorroga el contrato?';
const frase = 'No se prorroga: «este se prorrogará obligatoriamente por plazos anuales» [E1]';
const rechazo = { indice: 0, deduce: false, motivo: 'Contradice la cita' };

test('A01 D31 distingue un rechazo válido de un JSON inválido', async () => {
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

test('D31 un veredicto válido puede aprobar todas las frases', async () => {
  const llm = createFakeProvider(() => JSON.stringify({ frases: [{ ...rechazo, deduce: true }] }));
  expect(await comprobarImplicacion(llm, pregunta, [frase]))
    .toEqual({ kind: 'veredicto', rechazadas: new Set() });
});

test.each([{ frases: [] }, { frases: [{ ...rechazo, indice: 1 }] }])('D31 una decisión ausente o ajena invalida el resultado (%j)', async ({ frases }) => {
  const llm = createFakeProvider(() => JSON.stringify({ frases }));
  expect(await comprobarImplicacion(llm, pregunta, [frase])).toEqual({ kind: 'salida_invalida' });
});
