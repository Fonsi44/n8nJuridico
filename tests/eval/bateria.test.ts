// NUEVO-PORQUE: comprueba la composición y los controles del banco v1 contra el BOE guardado.
import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { createFixtureConnector, leerBloquesDeControl } from '../../eval/fixtures';
import { answerFromDraft, coincideArticulo, validateCase } from '../../eval/judge';
import { CaseSchema, type EvalCase } from '../../eval/schema';
import { resolveVigencia } from '../../src/core/vigencia';
import type { Evidence } from '../../src/domain/types';
import { dirFixtures } from './datos';

const ruta = 'eval/cases/v1.0.jsonl';
const reparto = {
  LITERAL: 40, SIN_RESPUESTA: 15, PREMISA_FALSA: 10, VARIOS_TURNOS: 10, DEROGADO: 10, TEMPORAL: 15,
};

async function leerCasos(): Promise<EvalCase[]> {
  const cuerpo = await readFile(ruta, 'utf8');
  return cuerpo.trimEnd().split(/\r?\n/u).map((linea) => CaseSchema.parse(JSON.parse(linea)));
}

test('la batería contiene el reparto prerregistrado y cinco canarios adicionales', async () => {
  const casos = await leerCasos();
  const ordinarios = casos.filter((c) => !c.canario);
  expect(ordinarios).toHaveLength(100);
  expect(casos.filter((c) => c.canario)).toHaveLength(5);
  expect(new Set(casos.map((c) => c.id)).size).toBe(casos.length);
  expect(new Set(casos.map((c) => c.pregunta)).size).toBe(casos.length);
  for (const [tipo, total] of Object.entries(reparto)) {
    expect(ordinarios.filter((c) => c.tipo === tipo), tipo).toHaveLength(total);
  }
});

test('valida el oro y la corrupta de cada caso contra sus versiones del BOE', async () => {
  const casos = await leerCasos();
  const conector = createFixtureConnector(dirFixtures);
  const control = await leerBloquesDeControl(dirFixtures);
  const normas = new Map<string, Awaited<ReturnType<typeof conector.getMetadata>>>();
  const bloques = new Map<string, Awaited<ReturnType<typeof conector.getFullText>>>();
  for (const id of new Set(casos.flatMap((c) => c.citas_esperadas.map((cita) => cita.norma_id)))) {
    normas.set(id, await conector.getMetadata(id));
    bloques.set(id, await conector.getFullText(id));
  }

  for (const caso of casos) {
    const fuentes = new Map<string, (typeof control)[number]>();
    for (const { norma_id, articulo } of caso.citas_esperadas) {
      const norma = normas.get(norma_id);
      const candidatos = bloques.get(norma_id)?.filter((block) => coincideArticulo(block, articulo));
      expect(candidatos, caso.id).toHaveLength(1);
      const block = candidatos?.[0];
      if (!norma || !block) throw new Error(`${caso.id}: falta ${norma_id}/${articulo}`);
      fuentes.set(`${norma_id}/${block.blockId}`, { norma, block });
    }
    const seleccion = caso.citas_esperadas.length === 0 ? control : [...fuentes.values()];
    const evidencia = seleccion.flatMap(({ norma, block }, i): Evidence[] => {
      const refDate = caso.fecha_referencia;
      const vigencia = resolveVigencia(norma, block, refDate);
      return vigencia.kind === 'vigente'
        ? [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }]
        : [];
    });
    const oro = answerFromDraft(caso.borrador_oro, evidencia, 0.3);
    const corrupta = answerFromDraft(caso.respuesta_corrupta, evidencia, 0.3);
    expect(validateCase(caso, oro, corrupta), caso.id).toEqual({ valid: true });
  }
});
