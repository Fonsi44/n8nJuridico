// NUEVO-PORQUE: #0331, el chat no debe confirmar una premisa cuya cifra contradice su propia cita.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { auditDraft } from '../../src/core/audit';
import { parseIsoDate, type BlockVersion, type Evidence, type NormaMeta } from '../../src/domain/types';
import { cifras, corregirConfirmaciones, quitarConfirmacionContradicha } from '../../src/pipeline/premisa';

const PREGUNTA_LGT = '¿Es cierto que el plazo general del derecho de la Administración a liquidar una deuda tributaria es de diez años?';
const SEGUNDA_LGT = 'Entre esos derechos figura el de la Administración para determinar la deuda tributaria, según «a) El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación.» [E1]';

describe('quitarConfirmacionContradicha: casos nombrados de #0331', () => {
  it.each([
    ['pre-lgt-plazo ea1bea78 r2',
      'La premisa es correcta: el artículo 66 establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['pre-lgt-plazo 05cb1c0f r2',
      'Sí, la premisa es correcta: el artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['marcadores encadenados',
      'Sí, es correcto: el plazo es «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El plazo es «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['pre-lgt-plazo e975eb40 r1 (real)',
      'Sí, es cierto: el artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['un marcador sin espacio detrás',
      'Sí,el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Sí. Es correcto:»',
      'Sí. Es correcto: el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Efectivamente, la premisa es correcta:»',
      'Efectivamente, la premisa es correcta: el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Así es, la premisa es cierta:»',
      'Así es, la premisa es cierta: el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Correcto:»',
      'Correcto: el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Cierto,»',
      'Cierto, el artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Exacto.»',
      'Exacto. El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El artículo 66 dice «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['dos citas seguidas',
      'Sí: «Prescribirán a los cuatro años»«5 días más» [E1]',
      '«Prescribirán a los cuatro años»«5 días más» [E1]'],
    ['un «Sí,» solo ante diez años',
      'Sí, el plazo es de prescripción: «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
      'El plazo es de prescripción: «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
  ])('%s: quita solo el marcador de confirmación', (_, linea, esperada) => {
    expect(quitarConfirmacionContradicha(PREGUNTA_LGT, linea)).toBe(esperada);
  });

  it.each([
    ['la cifra coincide', '¿El plazo de prescripción es de cuatro años?',
      'Sí, el plazo es de cuatro años: «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['la corrección habitual no lleva marcador', PREGUNTA_LGT,
      'La premisa es incorrecta: «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['un «Sí» sin cifras (pre-lrjsp-amistad)', 'Un instructor sostiene que la amistad íntima jamás puede ser causa de abstención. ¿Es exacto?',
      'Sí, la amistad íntima con alguna de las personas mencionadas es motivo de abstención: «Tener amistad íntima o enemistad manifiesta con alguna de las personas mencionadas en el apartado anterior.» [E1]'],
    ['un «Sí» sin cifras (lit-rgpd-representacion)', '¿Puedo ejercer mis derechos por medio de un representante?',
      'Sí, el artículo 12.1 permite ejercer los derechos de los artículos 15 a 22 del Reglamento: «Los derechos podrán ejercerse directamente o por medio de representante legal o voluntario.» [E1]'],
    ['otra unidad en la pregunta', '¿Es cierto que el plazo es de diez días?',
      'Sí, el plazo es de prescripción: «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['la misma cifra escrita de otra forma', '¿El límite es de 3.000 euros?',
      'Sí, el límite es ese: «cuando ésta no supere los 3000 euros.» [E1]'],
    ['un «Sí,» con mayúscula a mitad de línea', PREGUNTA_LGT,
      'Lo dice el artículo 66. Sí, es «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['el marcador a mitad de línea', PREGUNTA_LGT,
      'El artículo 66 dice, sí, que «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Si,» condicional sin tilde (sin-lrjsp-firmas)', '¿Qué ocurre si pasan diez años sin convenio?',
      'Si, transcurrido el plazo, no hay convenio, se aplica «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['«Es correcto que» sin signo', PREGUNTA_LGT,
      'Es correcto que la norma fija «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['la pregunta trae otra cifra incidental de la misma unidad y la cita trae la que se confirma',
      'Llevo 3 años en el piso. ¿Es cierto que el mínimo es de cinco años?',
      'Sí, el mínimo es de cinco años: «hasta que el arrendamiento alcance una duración mínima de cinco años» [E1]'],
    ['la pregunta no trae cifra', '¿Cuál es el plazo de prescripción?',
      'Sí, el plazo es ese: «Prescribirán a los cuatro años los siguientes derechos:» [E1]'],
    ['la cita no trae cifra de la unidad', PREGUNTA_LGT,
      'Sí, la premisa es correcta: «a) El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación.» [E1]'],
  ])('no toca la línea si %s', (_, pregunta, linea) => {
    expect(quitarConfirmacionContradicha(pregunta, linea)).toBe(linea);
  });
});

describe('quitarConfirmacionContradicha: la unidad y la cifra decimal', () => {
  it('dispara aunque coincida una cifra de otra unidad', () => {
    expect(quitarConfirmacionContradicha('¿Es cierto que el plazo es de diez años y la multa de 100 euros?',
      'Sí, el plazo y la multa: «Prescribirán a los cuatro años» y «100 euros» [E1]'))
      .toBe('El plazo y la multa: «Prescribirán a los cuatro años» y «100 euros» [E1]');
  });

  it('compara la unidad entera, también con una cifra decimal', () => {
    expect(quitarConfirmacionContradicha('¿Es cierto que son 1,5 años?', 'Sí, el plazo: «Prescribirán a los cuatro años» [E1]'))
      .toBe('El plazo: «Prescribirán a los cuatro años» [E1]');
  });
});

describe('corregirConfirmaciones', () => {
  const auditoria = (lineas: string[]) => ({
    sentences: lineas.map(text => ({ kind: 'ok' as const, text, refs: ['E1'] })),
    failedRatio: 0, abstain: false, finalText: lineas.join('\n'),
  });

  it('cambia la línea en el texto final y en su frase, y deja igual el resto', () => {
    const [primera] = [
      'Sí, la premisa es correcta: el artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]',
    ];
    const r = corregirConfirmaciones(PREGUNTA_LGT, auditoria([primera!, SEGUNDA_LGT]));
    const corregida = 'El artículo 66 de la Ley General Tributaria establece que «Prescribirán a los cuatro años los siguientes derechos:» [E1]';
    expect(r.finalText).toBe(`${corregida}\n${SEGUNDA_LGT}`);
    expect(r.sentences.map(s => s.text)).toEqual([corregida, SEGUNDA_LGT]);
    expect(r.failedRatio).toBe(0);
  });

  it('no toca las frases retiradas ni una auditoría sin disparos', () => {
    const base = auditoria([SEGUNDA_LGT]);
    const retirada = { kind: 'removed' as const, reason: 'sin_marcador' as const,
      text: 'Sí, la premisa es correcta: «Prescribirán a los cuatro años los siguientes derechos:» [E1]' };
    const conRetirada = { ...base, sentences: [retirada, ...base.sentences] };
    expect(corregirConfirmaciones(PREGUNTA_LGT, conRetirada)).toEqual(conRetirada);
  });
});

// La copia reducida del extractor no debe derivar del auditor: se compara por su efecto en auditDraft.
const norma: NormaMeta = {
  source: 'boe', id: 'BOE-A-2003-23186', titulo: 'Ley 58/2003, de 17 de diciembre, General Tributaria.', rango: 'Ley',
  ambito: 'Estatal', fechaVigencia: parseIsoDate('2004-07-01'), vigenciaAgotada: false, fechaDerogacion: null,
  anulada: false, fechaActualizacion: '2026-10-07', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2003-23186', urlEli: null,
};
function evidencia(text: string): Evidence {
  const version: BlockVersion = { idNorma: norma.id, fechaPublicacion: parseIsoDate('2026-10-07'), fechaVigencia: parseIsoDate('2026-10-08'), text };
  return { ref: 'E1', norma, block: { source: 'boe', normaId: norma.id, blockId: 'a66', titulo: 'Artículo 66.', versions: [version] }, version, refDate: parseIsoDate('2026-12-11') };
}
const opciones = { failedRatioThreshold: 0.3 };
const SIN_CIFRA = 'La duración del arrendamiento será libremente pactada por las partes en todo caso.';

/** Para el auditor, `frase` lleva cifra si fuera de la cita no está respaldada por una cita sin cifras. */
function auditorVeCifra(frase: string): boolean {
  const verdict = auditDraft(`Son ${frase} en total: «${SIN_CIFRA}» [E1]`, [evidencia(SIN_CIFRA)], opciones).sentences[0]!;
  return verdict.kind === 'removed' && verdict.reason === 'cifra_sin_respaldo';
}

/** Para el auditor, `a` y `b` son la misma cifra si una cita con `b` respalda `a` escrita fuera. */
function auditorIguala(a: string, b: string): boolean {
  const cita = `El plazo será de ${b} desde la notificación del acto.`;
  return auditDraft(`El plazo es de ${a}: «${cita}» [E1]`, [evidencia(cita)], opciones).sentences[0]!.kind === 'ok';
}

const casosBateria = readFileSync(new URL('../../eval/cases/v1.1.jsonl', import.meta.url), 'utf8').split('\n').filter(Boolean)
  .map(linea => JSON.parse(linea) as { pregunta: string; respuesta_oro: { texto: string } });
const CANDIDATA = /(?:\d+(?:[.,]\d+)*|[a-záéíóúñ]+(?: y [a-záéíóúñ]+)?) *(?:%|(?:días|meses|años|euros|por ciento)\b)/giu;
const frasesBateria = [...new Set(casosBateria.flatMap(c => `${c.pregunta} ${c.respuesta_oro.texto}`.match(CANDIDATA) ?? []))];
const frasesAMano = ['diez años', '10 años', 'cuatro años', '3.000 euros', '3000 euros', 'tres mil euros', 'veintiún días',
  'treinta y un días', 'el 10 %', '10 por ciento', 'quince días', 'doce meses', '1,5 %', 'los años', 'muchos euros', 'doscientos euros',
  // signos, miles con punto, coma o espacio, decimales sueltos y cardinales dentro de compuestos (como en tests/core/audit.test.ts)
  '+5 %', '-5 %', '−5 %', '.5 %', ',5 %', '1 000 euros', '12 345 678 euros', '3.5 años', '1.000,50 euros', '1,000.50 euros',
  'ciento dos días', 'mil doce euros', 'trescientos cinco euros', 'cuarenta y dos días', 'dos millones de euros', 'uno años',
  'a5 días', '5a días', '1.5.0 %', '5días', '5  días', 'veinte días', 'treinta días', 'catorce años', '10%', '10  %',
  '10—años', '10–años', ',55 %', '.55 %'];

describe('el extractor de premisa.ts reconoce las mismas cifras que el auditor', () => {
  it('la batería aporta frases con cifra y sin ella', () => {
    expect(frasesBateria.length).toBeGreaterThan(20);
  });

  it.each([...frasesBateria, ...frasesAMano])('%s', frase => {
    expect(cifras(frase).length > 0).toBe(auditorVeCifra(frase));
  });

  it.each([
    ['diez años', '10 años'], ['3.000 euros', '3000 euros'], ['cuatro años', 'diez años'], ['10 %', '10 por ciento'],
    ['quince días', '15 días'], ['1,5 %', '1.5 %'], ['diez años', 'diez meses'], ['treinta días', '30 días'],
    ['1.000 euros', '1000 euros'], ['1 000 euros', '1000 euros'], ['3 000 euros', '3.000 euros'], ['-5 %', '−5 %'],
    [',5 %', '0,5 %'], ['.5 %', '0.5 %'], ['+3 días', '3 días'], ['-3 días', '3 días'], ['05 días', '5 días'], ['2,50 %', '2,5 %'],
    ['-0 %', '0 %'], ['1.000,5 euros', '1000,5 euros'], ['1,000.50 euros', '1000,5 euros'], ['1,000 euros', '1000 euros'],
    ['uno años', '1 años'], ['dos años', '2 años'], ['tres años', '3 años'], ['cinco años', '5 años'], ['seis años', '6 años'],
    ['siete años', '7 años'], ['ocho años', '8 años'], ['nueve años', '9 años'], ['doce meses', '12 meses'], ['veinte días', '20 días'],
    ['10 %', '10 por ciento'], ['10,0 %', '10 %'], ['0010 días', '10 días'], ['1.234.567 euros', '1234567 euros'],
    ['cuatro años', '4 años'], ['-3 días', '-4 días'], ['1005 días', '15 días'], ['2,05 %', '2,5 %'], ['2,500 %', '2,5 %'],
    ['1.000 euros', '1 euros'], ['1,000.5 euros', '1000 euros'], ['1.000,5 euros', '1000 euros'], ['10—años', '10 años'],
  ])('%s frente a %s', (a, b) => {
    const iguales = cifras(a).length > 0 && cifras(a).every(c => cifras(b).includes(c));
    expect(iguales).toBe(auditorIguala(a, b));
  });
});
