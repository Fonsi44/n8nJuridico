// NUEVO-PORQUE: fija qué causa atribuye el clasificador a cada línea retirada por cita_no_literal.
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { citasBreves, clasificarCitaNoLiteral, clasificarInformes, reconstruirFuentes, type Fuente } from '../../eval/clasificar-retiradas';

const vigente = 'El arrendatario podrá desistir del contrato una vez transcurridos al menos seis meses.';
const anterior = 'El arrendatario podrá desistir del contrato una vez transcurridos al menos doce meses.';
const otra = 'La fianza será de una mensualidad de renta en el arrendamiento de vivienda.';
const fuentes: Fuente[] = [
  { ref: 'E1', texto: vigente, otrasVersiones: [anterior] },
  { ref: 'E2', texto: otra, otrasVersiones: [] },
];

test.each([
  ['a_otra_version', `Puede desistir «${anterior}» [E1]`],
  ['b_marcador_sin_cita', `Puede desistir «${vigente}» [E1][E2]`],
  ['c_marcador_equivocado', `La fianza es de una mensualidad «${otra}» [E1]`],
  ['d_cita_suelta', `Puede desistir «${vigente}» [E1] «${otra}»`],
  ['e_no_figura', 'Puede desistir «El arrendatario podrá desistir libremente del contrato en cualquier momento» [E1]'],
  ['f_mayusculas', `Según la norma, «${vigente.replace('El', 'el')}» [E1]`],
  ['g_encabezado', 'Se aplica la «versión vigente desde 2004-07-01» [E1]'],
  ['e_no_figura', 'Se aplica la «versión vigente desde el primero de julio» [E1]'],
] as const)('clasifica %s', (clase, linea) => {
  expect(clasificarCitaNoLiteral(linea, fuentes).clase).toBe(clase);
});

test('informa la cita y dónde aparece cuando va bajo el marcador equivocado', () => {
  expect(clasificarCitaNoLiteral(`La fianza «${otra}» [E1]`, fuentes)).toStrictEqual({
    clase: 'c_marcador_equivocado', cita: `«${otra}»`, refs: ['E1'], en: ['E2'],
  });
});

test.each([
  ['una línea que la auditoría aprueba', `Puede desistir «${vigente}» [E1]`],
  ['una línea retirada por otro motivo', 'Puede desistir «seis meses» [E1]'],
])('no reproduce %s', (_nombre, linea) => {
  expect(clasificarCitaNoLiteral(linea, fuentes).clase).toBe('no_reproduce');
});

const huella = (texto: string) => createHash('sha256').update(texto, 'utf8').digest('hex');

test('reconstruye E1, E2… en orden con la versión cuya huella coincide y separa las demás', () => {
  const versiones = new Map([
    ['N|a1', [anterior, vigente]],
    ['N|a2', [otra]],
  ]);
  expect(reconstruirFuentes([
    { normaId: 'N', blockId: 'a1', huellaPasaje: huella(vigente) },
    { normaId: 'N', blockId: 'a2', huellaPasaje: huella(otra) },
  ], versiones)).toStrictEqual(fuentes);
});

test.each([
  ['una huella sin versión', [{ normaId: 'N', blockId: 'a1', huellaPasaje: huella('otro texto') }]],
  ['un bloque ausente', [{ normaId: 'N', blockId: 'a9', huellaPasaje: huella(vigente) }]],
  ['un bloque repetido', [
    { normaId: 'N', blockId: 'a1', huellaPasaje: huella(vigente) },
    { normaId: 'N', blockId: 'a1', huellaPasaje: huella(vigente) },
  ]],
  ['más de ocho pasajes', Array.from({ length: 9 }, (_, i) => ({ normaId: 'N', blockId: `b${i}`, huellaPasaje: huella(vigente) }))],
])('no reconstruye con %s', (_nombre, previas) => {
  const versiones = new Map([['N|a1', [vigente]], ...Array.from({ length: 9 }, (_, i) => [`N|b${i}`, [vigente]] as [string, string[]])]);
  expect(reconstruirFuentes(previas, versiones)).toBeUndefined();
});

test('las mayúsculas informan también en qué evidencia sería literal, aunque lleve otro marcador', () => {
  expect(clasificarCitaNoLiteral(`La fianza: «${otra.replace('La', 'la')}» [E1]`, fuentes)).toStrictEqual({
    clase: 'f_mayusculas', cita: `«${otra.replace('La', 'la')}»`, refs: ['E1'], en: ['E2'],
  });
});

test('citasBreves devuelve solo las citas que la auditoría tiene por cortas, con caracteres y palabras', () => {
  expect(citasBreves(`Rige «Salvo pacto en contrario» y también «${vigente}» o «una asignación fija» [E1]`)).toStrictEqual([
    { cita: '«Salvo pacto en contrario»', caracteres: 24, palabras: 4 },
    { cita: '«una asignación fija»', caracteres: 19, palabras: 3 },
  ]);
});

test('reconstruye con exactamente ocho pasajes', () => {
  const previas = Array.from({ length: 8 }, (_, i) => ({ normaId: 'N', blockId: `b${i}`, huellaPasaje: huella(vigente) }));
  const versiones = new Map(previas.map(p => [`N|${p.blockId}`, [vigente]]));
  expect(reconstruirFuentes(previas, versiones)?.map(f => f.ref)).toStrictEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8']);
});

test('una cita breve con comillas interiores se mide sin las exteriores', () => {
  expect(citasBreves('Rige «el "pacto" en contra» [E1]')).toStrictEqual([
    { cita: '«el "pacto" en contra»', caracteres: 20, palabras: 4 },
  ]);
});

test('clasificarInformes recorre solo las respuestas con textos y cuenta por motivo y clase', async () => {
  const previa = (blockId: string, texto: string) => ({ normaId: 'N', blockId, huellaPasaje: huella(texto) });
  const informes = [{
    lote: 'L', replica: 2, respuestas: [
      { caseId: 'sin-textos', versionesPrevias: [previa('a1', vigente)], diagnosticoAuditoria: {} },
      {
        caseId: 'con-textos', versionesPrevias: [previa('a1', vigente), previa('a2', otra)],
        diagnosticoAuditoria: { lineasRetiradas: [
          { motivo: 'cita_no_literal', texto: `La fianza «${otra}» [E1]` },
          { motivo: 'cita_corta', texto: 'Rige «una asignación fija» [E1]' },
          { motivo: 'sin_cita', texto: 'Sin cita [E1]' },
        ] },
      },
      {
        caseId: 'sin-huella', versionesPrevias: [previa('a1', 'texto que ya no está')],
        diagnosticoAuditoria: { lineasRetiradas: [{ motivo: 'cita_no_literal', texto: `«${vigente}» [E1]` }] },
      },
    ],
  }];
  const leidas: string[][] = [];
  const leer = async (previas: readonly { blockId: string }[]) => {
    leidas.push(previas.map(p => p.blockId));
    return new Map([['N|a1', [anterior, vigente]], ['N|a2', [otra]]]);
  };
  const { recuento, filas } = await clasificarInformes(informes, leer);
  expect(leidas).toStrictEqual([['a1', 'a2'], ['a1']]);
  expect(recuento).toStrictEqual({
    'cita_no_literal/c_marcador_equivocado': 1, cita_corta: 1, sin_cita: 1, 'cita_no_literal/no_reconstruible': 1,
  });
  expect(filas[0]).toStrictEqual({
    lote: 'L', replica: 2, caseId: 'con-textos', motivo: 'cita_no_literal', texto: `La fianza «${otra}» [E1]`,
    clase: 'c_marcador_equivocado', cita: `«${otra}»`, refs: ['E1'], en: ['E2'],
  });
  expect(filas[1]).toMatchObject({ caseId: 'con-textos', breves: [{ cita: '«una asignación fija»', caracteres: 19, palabras: 3 }] });
  expect(filas[2]).toStrictEqual({ lote: 'L', replica: 2, caseId: 'con-textos', motivo: 'sin_cita', texto: 'Sin cita [E1]' });
  expect(filas[3]).toMatchObject({ caseId: 'sin-huella', clase: 'no_reconstruible' });
});

test('una cita sin cerrar no da citas breves', () => {
  expect(citasBreves('Rige «sin cerrar nunca [E1]')).toStrictEqual([]);
});
