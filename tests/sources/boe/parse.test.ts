// NUEVO-PORQUE: fija la transformación de las respuestas reales del BOE a evidencia.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { NormaMeta } from '../../../src/domain/types';
import {
  buildQueryString, parseBlock, parseFullText, parseIndex, parseMetadata, parseSearch, rankNormas,
} from '../../../src/sources/boe/parse';

const lau = 'BOE-A-1994-26003';
const fixture = (name: string) => readFileSync(new URL(`../../fixtures/boe/${name}`, import.meta.url), 'utf8');

describe('parseo JSON del BOE', () => {
  const search = JSON.parse(fixture('busqueda-lau.json'));

  it('mapea los dos resultados y conserva las referencias oficiales', () => {
    const results = parseSearch(search);
    expect(results).toHaveLength(2);
    expect(results.find(n => n.id === lau)).toEqual({
      source: 'boe', id: lau, titulo: expect.stringMatching(/^Ley 29\/1994/),
      rango: 'Ley', ambito: 'Estatal', vigenciaAgotada: false, fechaVigencia: '1995-01-01',
      fechaDerogacion: null, anulada: false, fechaActualizacion: '20261113T084105Z',
      url: `https://www.boe.es/buscar/act.php?id=${lau}`, urlEli: 'https://www.boe.es/eli/es/l/1994/11/24/29',
    });
  });

  it('rechaza un error de API incluso con datos válidos y un registro incompleto', () => {
    expect(() => parseSearch({ ...search, status: { code: '400' } })).toThrow();
    expect(() => parseSearch({ status: { code: '400' } })).toThrow();
    expect(() => parseSearch({ ...search, data: [{ identificador: lau }] })).toThrow();
  });

  it('mapea la derogación de la Ley 30/1992 y su ausencia en la LAU', () => {
    const ley30 = parseMetadata(JSON.parse(fixture('ley30-metadatos.json')));
    expect(ley30).toMatchObject({
      id: 'BOE-A-1992-26318', fechaDerogacion: '2021-04-02', anulada: false, vigenciaAgotada: true,
    });
    expect(parseMetadata(JSON.parse(fixture('lau-metadatos.json'))).fechaDerogacion).toBeNull();
  });

  it('distingue la anulación y conserva la falta de fecha de vigencia y ELI', () => {
    const data = [{ ...search.data[0], estatus_anulacion: 'S', fecha_vigencia: null, url_eli: null }];
    expect(parseMetadata({ ...search, data })).toMatchObject({
      anulada: true, fechaVigencia: null, urlEli: null,
    });
    expect(() => parseMetadata({ ...search, data: [] })).toThrow();
  });
});

describe('parseo XML del BOE', () => {
  it('lee el índice y conserva el preámbulo sin título', () => {
    const index = parseIndex(fixture('lau-indice.xml'));
    expect(index).toHaveLength(90);
    expect(index[0]).toEqual({ blockId: 'preambulo', titulo: '' });
    expect(index).toContainEqual({ blockId: 'a9', titulo: 'Artículo 9' });
  });

  it('lee las nueve redacciones del a9 sin notas editoriales', () => {
    const block = parseBlock(lau, fixture('lau-a9.xml'));
    expect(block).toMatchObject({ source: 'boe', normaId: lau, blockId: 'a9', titulo: 'Artículo 9' });
    expect(block.versions).toHaveLength(9);
    expect(block.versions[0]).toMatchObject({
      idNorma: lau, fechaPublicacion: '1994-11-25', fechaVigencia: '1995-01-01',
      text: expect.stringMatching(/^Artículo 9\. Plazo mínimo\.\n1\./),
    });
    expect(block.versions[1]?.idNorma).toBe('BOE-A-2009-18733');
    for (const version of block.versions) expect(version.text).not.toMatch(/Ref\. BOE-|Se modifica|Téngase en cuenta/);
  });

  it('lee los 90 bloques y excluye la redacción sin fecha de vigencia del a10', () => {
    const blocks = parseFullText(lau, fixture('lau-texto.xml'));
    expect(blocks).toHaveLength(90);
    expect(blocks[0]).toMatchObject({ blockId: 'preambulo', titulo: '' });
    const versions = blocks.find(b => b.blockId === 'a10')?.versions;
    expect(versions).toHaveLength(10);
    expect(versions?.at(-1)?.idNorma).toBe('BOE-A-2026-23754');
    expect(versions?.some(v => v.idNorma === 'BOE-A-2026-20822')).toBe(false);
  });

  it('conserva la tabla de ingresos de la transitoria segunda de la LAU entre sus párrafos', () => {
    const blocks = parseFullText(lau, fixture('lau-texto.xml'));
    const version = blocks.find(b => b.blockId === 'dtsegunda')?.versions.at(-1);
    expect(version?.text).toContain([
      'Número de personas que convivan en la vivienda arrendada\tLímite en número de veces el salario mínimo interprofesional',
      '1 ó 2\t2,5',
      '3 ó 4\t3',
      'Más de 4\t3,5',
    ].join('\n'));
    expect(version?.text).toMatch(/no excedan de los límites siguientes:\nNúmero de personas/u);
    expect(version?.text).toMatch(/Más de 4\t3,5\nLos ingresos a considerar/u);
  });

  it('lee filas directas y secciones de tabla sin arrastrar notas editoriales de las celdas', () => {
    const xml = `<response><status><code>200</code></status><data><bloque id="a1">
      <version id_norma="${lau}" fecha_publicacion="19941125" fecha_vigencia="19950101">
        <table><caption>Tramos</caption>
          <thead><tr><th>Tipo</th><th>Importe</th></tr></thead>
          <tbody><tr><td><p>Primera</p><p>clase <em>especial</em></p><p class="nota_pie">Nota</p></td><td>12,5</td></tr></tbody>
          <tfoot><tr><td>Totales</td><td/></tr></tfoot>
        </table>
        <table><tr><td>Texto</td><td>13</td></tr></table>
      </version></bloque></data></response>`;
    expect(parseBlock(lau, xml).versions[0]?.text).toBe('Tramos\nTipo\tImporte\nPrimera clase especial\t12,5\nTotales\t\nTexto\t13');
  });

  it('conserva el orden, la puntuación, los números y los párrafos directos', () => {
    const xml = `<response><status><code>200</code></status><data><bloque id="a1" titulo="Artículo 1">
      <version id_norma="${lau}" fecha_publicacion="19941125" fecha_vigencia="19950101">
        <p>  texto  <a href="#x"><em>ref</em></a>, más <strong>001</strong> &amp; otra vez. </p>
        <p class="nota_pie_2">Nota directa</p><p class="nota_pie">Nota</p>
        <blockquote><p class="parrafo">Nota anidada</p></blockquote>
        <p class="parrafo"> Segundo párrafo. </p>
      </version></bloque></data></response>`;
    expect(parseBlock(lau, xml).versions[0]?.text).toBe('texto ref, más 001 & otra vez.\nSegundo párrafo.');
  });

  it('rechaza un estado de API erróneo, XML malformado y un bloque ausente', () => {
    expect(() => parseIndex('<response><status><code>400</code></status><data/></response>')).toThrow();
    expect(() => parseFullText(lau, '<response><status><code>200</code></status><data><texto></data></response>')).toThrow();
    expect(() => parseBlock(lau, '<response><status><code>200</code></status><data/></response>')).toThrow();
  });
});

it('construye consultas de título y frases y elimina signos', () => {
  expect(buildQueryString({ tituloWords: ['¿arrendamientos?', '¡urbanos!'], textoPhrases: ['"plazo mínimo"'] }))
    .toBe('titulo:arrendamientos and titulo:urbanos and texto:"plazo mínimo"');
  expect(buildQueryString({ tituloWords: [], textoPhrases: ['¿plazo?'] })).toBe('texto:"plazo"');
});

it('aplica los tres criterios en orden y conserva los empates', () => {
  const [base] = parseSearch(JSON.parse(fixture('busqueda-lau.json')));
  const result = (id: string, rango: string, vigenciaAgotada = false, ambito = 'Estatal') =>
    ({ ...base!, id, rango, vigenciaAgotada, ambito });
  const norms = [
    result('autonómica', 'Ley', false, 'Autonómico'), result('orden', 'Orden'),
    result('agotada', 'Ley', true), result('otro', 'Resolución'),
    result('rdl', 'Real Decreto-ley'), result('rd', 'Real Decreto'),
    result('ley', 'Ley'), result('rdleg', 'Real Decreto Legislativo'),
  ];
  expect(rankNormas(norms).map(n => n.id)).toEqual([
    'rdl', 'ley', 'rdleg', 'rd', 'orden', 'otro', 'agotada', 'autonómica',
  ]);
  expect(norms[0]?.id).toBe('autonómica');
});

describe('orden de búsqueda de Ley Orgánica', () => {
  it('sitúa la Ley Orgánica de la ficha del BOE delante de una Orden', () => {
    const organica = parseMetadata(JSON.parse(fixture('lopdgdd-metadatos.json')));
    expect(organica).toMatchObject({
      id: 'BOE-A-2018-16673', rango: 'Ley Orgánica', ambito: 'Estatal', vigenciaAgotada: false,
    });
    const normas = [{ ...organica, id: 'orden', rango: 'Orden' }, organica];
    const antes = normas.map(norma => ({ ...norma }));
    expect(rankNormas(normas).map(norma => norma.id)).toEqual(['BOE-A-2018-16673', 'orden']);
    expect(normas).toEqual(antes);
  });

  it('aplica la clase 3 solo a la etiqueta exacta y conserva los empates', () => {
    const norma = (id: string, rango: string, vigenciaAgotada = false, ambito = 'Estatal'): NormaMeta => ({
      source: 'boe', id, titulo: 'Ley Orgánica de navegación fluvial', rango, ambito, vigenciaAgotada,
      fechaVigencia: null, fechaDerogacion: null, anulada: false,
      fechaActualizacion: '20261211T000000Z', url: '', urlEli: null,
    });
    const organica = norma('lo', 'Ley Orgánica');
    const ley = norma('ley', 'Ley');
    const legislativo = norma('rdleg', 'Real Decreto Legislativo');
    const decretoLey = norma('rdl', 'Real Decreto-ley');
    const decreto = norma('rd', 'Real Decreto');
    const orden = norma('orden', 'Orden');
    const resolucion = norma('otra', 'Resolución');
    const municipal = norma('municipal', 'Ley Orgánica Municipal');
    const agotada = norma('agotada', 'Ley Orgánica', true);
    const autonomica = norma('aut', 'Ley Orgánica', false, 'Autonómico');
    const casos = [
      [[resolucion, decreto, orden, organica, ley, legislativo, decretoLey],
        ['lo', 'ley', 'rdleg', 'rdl', 'rd', 'orden', 'otra']],
      [[decretoLey, ley, organica, legislativo, resolucion, orden, decreto],
        ['rdl', 'ley', 'lo', 'rdleg', 'rd', 'orden', 'otra']],
      [[autonomica, agotada, resolucion, organica, decreto],
        ['lo', 'rd', 'otra', 'agotada', 'aut']],
      [[ley, legislativo, decretoLey, organica, municipal, resolucion, orden],
        ['ley', 'rdleg', 'rdl', 'lo', 'orden', 'municipal', 'otra']],
    ] as const;
    for (const [entrada, ids] of casos) {
      const normas = [...entrada];
      const antes = normas.map(norma => ({ ...norma }));
      expect(rankNormas(normas).map(norma => norma.id)).toEqual(ids);
      expect(normas).toEqual(antes);
    }
  });
});
// Casos añadidos por la auditoría con Stryker (D27): respuestas de error del BOE en XML.
describe('XML de error o incompleto del BOE', () => {
  const envolver = (codigo: string, data = '<data><bloque id="a1" tipo="precepto" titulo="Artículo 1"><version id_norma="X" fecha_publicacion="20000101" fecha_vigencia="20000101"><p class="articulo">Artículo 1.</p></version></bloque></data>') =>
    `<?xml version="1.0" encoding="utf-8"?><response><status><code>${codigo}</code><text>x</text></status>${data}</response>`;
  it('acepta un XML correcto con estado 200', () => {
    expect(parseBlock(lau, envolver('200')).blockId).toBe('a1');
  });
  it('rechaza un estado distinto de 200', () => {
    expect(() => parseBlock(lau, envolver('404'))).toThrow(/404/);
  });
  it('rechaza una respuesta sin <data>', () => {
    expect(() => parseBlock(lau, envolver('200', ''))).toThrow(/Falta <data>/);
  });
  it('rechaza un XML mal formado', () => {
    expect(() => parseBlock(lau, '<response><status>')).toThrow(/XML/);
  });
  it('rechaza un índice sin título de bloque', () => {
    const indice = '<?xml version="1.0"?><response><status><code>200</code></status><data><bloque><id>a1</id></bloque></data></response>';
    expect(() => parseIndex(indice)).toThrow(/titulo/);
  });
});

// Primera prueba real (issue 0004): sin resultados, el BOE devuelve "data": "" en vez de una lista vacía.
describe('búsqueda sin resultados', () => {
  it('data vacía como cadena da una lista vacía', () => {
    expect(parseSearch(JSON.parse(fixture('busqueda-sin-resultados.json')))).toEqual([]);
  });
});
