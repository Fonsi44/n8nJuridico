// NUEVO-PORQUE: comprueba la composición y los controles del banco v1 contra el BOE guardado.
import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { createFixtureConnector, leerBloquesDeControl } from '../../eval/fixtures';
import { answerFromDraft, coincideArticulo, judge, validateCase } from '../../eval/judge';
import { CaseSchema, type EvalCase } from '../../eval/schema';
import { resolveVigencia } from '../../src/core/vigencia';
import type { Evidence } from '../../src/domain/types';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { validarFechaDelPlan } from '../../src/pipeline/plan';
import { hoyEnMadrid } from '../../src/server/deps';
import { dirFixtures } from './datos';

const versiones = ['v1.0', 'v1.1'];
const reparto = {
  LITERAL: 40, SIN_RESPUESTA: 15, PREMISA_FALSA: 10, VARIOS_TURNOS: 10, DEROGADO: 10, TEMPORAL: 15,
};

async function leerLineas(version: string): Promise<string[]> {
  return (await readFile(`eval/cases/${version}.jsonl`, 'utf8')).trimEnd().split(/\r?\n/u);
}

async function leerCasos(version: string): Promise<EvalCase[]> {
  return (await leerLineas(version)).map((linea) => CaseSchema.parse(JSON.parse(linea)));
}

test.each(['evaluación', 'real'])('el filtro temporal de v1.1 cumple el criterio con reloj de %s', async (reloj) => {
  const casos = await leerCasos('v1.1');
  expect(casos).toHaveLength(105);
  const conVariasFechas = new Set(['temp-lsc-capital-original', 'temp-lsc-formulacion-anterior']);
  const hoy = hoyEnMadrid();
  for (const caso of casos) {
    if (reloj === 'real' && !conVariasFechas.has(caso.id)) continue;
    const anteriores = (caso.historial ?? []).filter(({ role }) => role === 'user').map(({ content }) => content).reverse();
    const fecha = caso.fecha_referencia;
    const fechaReloj = reloj === 'evaluación' ? fecha : hoy;
    const esperada = conVariasFechas.has(caso.id) ? null : fecha;
    expect.soft(validarFechaDelPlan(fecha, fechaReloj, [caso.pregunta, ...anteriores]), caso.id).toBe(esperada);
  }
});

test.each(versiones)('la batería %s contiene el reparto prerregistrado y cinco canarios adicionales', async (version) => {
  const casos = await leerCasos(version);
  const ordinarios = casos.filter((c) => !c.canario);
  expect(ordinarios).toHaveLength(100);
  expect(casos.filter((c) => c.canario)).toHaveLength(5);
  expect(new Set(casos.map((c) => c.id)).size).toBe(casos.length);
  expect(new Set(casos.map((c) => c.pregunta)).size).toBe(casos.length);
  for (const [tipo, total] of Object.entries(reparto)) {
    expect(ordinarios.filter((c) => c.tipo === tipo), tipo).toHaveLength(total);
  }
});

test('v1.1 conserva las líneas de los 100 casos ordinarios y cambia los cinco identificadores de canario', async () => {
  const [v10, v11] = await Promise.all([leerLineas('v1.0'), leerLineas('v1.1')]);
  const ordinarios = (lineas: string[]) => lineas.filter((linea) => !CaseSchema.parse(JSON.parse(linea)).canario);
  const canariosV10 = (await leerCasos('v1.0')).filter((c) => c.canario).map((c) => c.id);
  expect(ordinarios(v11)).toEqual(ordinarios(v10));
  for (const caso of (await leerCasos('v1.1')).filter((c) => c.canario)) {
    expect(canariosV10, caso.id).not.toContain(caso.id);
  }
});

function comprobarCanario(caso: EvalCase, evidencia: Evidence[], oro: FinalAnswer, corrupta: FinalAnswer) {
  expect(caso.respuesta_oro.abstencion_esperada, caso.id).toBe(false);
  expect(caso.citas_esperadas, caso.id).toHaveLength(1);
  const [cita] = caso.citas_esperadas;
  const [fuente] = evidencia;
  if (!cita || !fuente) throw new Error(`${caso.id}: falta la cita con redacción vigente`);
  expect(cita.version_fecha_vigencia > caso.fecha_referencia, caso.id).toBe(true);
  expect(judge(caso, oro), caso.id).toMatchObject({ aprobado: false, p0: [], ejes: { version: 0 } });
  const abstencion = answerFromDraft('', [], 0.3);
  expect(judge(caso, abstencion), caso.id).toMatchObject({ aprobado: false, ejes: { abstencion: 0 } });
  const controlVigente = { ...caso, citas_esperadas: [{ ...cita, version_fecha_vigencia: fuente.version.fechaVigencia }] };
  expect(validateCase(controlVigente, oro, corrupta), caso.id).toEqual({ valid: true });
}

test.each(versiones)('valida los controles de %s contra sus versiones del BOE', async (version) => {
  const casos = await leerCasos(version);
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
      const candidatos = (bloques.get(norma_id) ?? []).filter((block) => coincideArticulo(block, articulo));
      expect(candidatos, caso.id).toHaveLength(1);
      const [block] = candidatos;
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
    if (version === 'v1.1' && caso.canario) {
      comprobarCanario(caso, evidencia, oro, corrupta);
    } else {
      expect(validateCase(caso, oro, corrupta), caso.id).toEqual({ valid: true });
    }
  }
});
