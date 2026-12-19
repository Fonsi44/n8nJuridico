// NUEVO-PORQUE: el criterio de aceptación de HECHOPREGUNTA es cero hechos del caso que disparan en main y no en la rama.
import { describe, expect, it } from 'vitest';
import { hechoConvertidoEnDeber as rama } from '../../src/pipeline/hecho';
import { hechoConvertidoEnDeber as main } from './hecho-main-0aafe959';
import { DUDOSAS, HECHOS_DEL_CASO, JURIDICAS } from './hecho-corpus';

// Autónomas de deber o de validez, las tres formas que el planificador produce.
const AUTONOMAS = ['¿Deben las partes cumplir la obligación?', '¿Es válido lo acordado entre las partes?', '¿Puede hacerse lo que exige la norma?'];

describe('corpus etiquetado de HECHOPREGUNTA', () => {
  it('no tiene preguntas repetidas y cada una abre con «¿»', () => {
    const todas = [...HECHOS_DEL_CASO, ...JURIDICAS, ...DUDOSAS].map(([pregunta]) => pregunta);
    expect(new Set(todas).size).toBe(todas.length);
    expect(todas.filter(pregunta => !pregunta.startsWith('¿'))).toEqual([]);
  });

  it('criterio de aceptación: cero hechos del caso que disparan en main y no en la rama', () => {
    const perdidos = HECHOS_DEL_CASO.flatMap(([pregunta]) => AUTONOMAS.filter(a => main(pregunta, a) && !rama(pregunta, a)).map(a => `${pregunta} → ${a}`));
    expect(perdidos).toEqual([]);
  });

  it('el corpus no es vacuo: main dispara en la mayoría de los hechos del caso', () => {
    const disparan = HECHOS_DEL_CASO.filter(([pregunta]) => main(pregunta, AUTONOMAS[0] ?? ''));
    expect(disparan.length).toBeGreaterThan(HECHOS_DEL_CASO.length / 2);
  });

  it.each(HECHOS_DEL_CASO)('hecho del caso: «%s» (%s) dispara en la rama si dispara en main', pregunta => {
    for (const autonoma of AUTONOMAS) if (main(pregunta, autonoma)) expect(rama(pregunta, autonoma), autonoma).toBe(true);
  });

  it.each(JURIDICAS)('jurídica: «%s» (%s) no dispara en la rama', pregunta => {
    for (const autonoma of AUTONOMAS) expect(rama(pregunta, autonoma), autonoma).toBe(false);
  });

  // Los espacios dobles no cambian nada: cada \\s+ de las exenciones acepta uno o más espacios.
  it.each(JURIDICAS)('jurídica con espacios dobles: «%s» (%s) no dispara', pregunta => {
    for (const autonoma of AUTONOMAS) expect(rama(pregunta.replaceAll(' ', '  '), autonoma), autonoma).toBe(false);
  });

  it.each(HECHOS_DEL_CASO)('hecho del caso con espacios dobles: «%s» (%s) dispara si dispara en main', pregunta => {
    for (const autonoma of AUTONOMAS) if (main(pregunta, autonoma)) expect(rama(pregunta.replaceAll(' ', '  '), autonoma), autonoma).toBe(true);
  });
});
