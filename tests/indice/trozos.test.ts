import { createHash } from 'node:crypto';
import fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseIsoDate, type IsoDate } from '../../src/domain/types';
import { crearTrozador, type BloqueParaIndice } from '../../src/indice/trozos';

const fecha = parseIsoDate('2026-12-12');
const anterior = parseIsoDate('2020-01-01');
const futura = parseIsoDate('2027-01-01');
const prefijo = 'Ley de prueba › Preámbulo\n';
const version = (text: string, fechaVigencia = anterior, fechaPublicacion = fechaVigencia) => ({
  text, fechaVigencia, fechaPublicacion, idNorma: 'BOE-A-2020-1',
});
const bloque = {
  normaId: 'BOE-A-2020-1',
  blockId: 'pr',
  tituloNorma: 'Ley de prueba',
  tituloBloque: 'Preámbulo',
  derogada: false,
  versions: [version('Texto breve')],
};
const crearTrozos = (entrada: BloqueParaIndice, referencia: IsoDate) => crearTrozador(referencia)(entrada);
const articulo = { ...bloque, blockId: 'a9', tituloBloque: 'Artículo 9' };

test('mantiene los seis niveles, admite saltos de nivel y cierra los inferiores', () => {
  const trocear = crearTrozador(fecha);
  const encabezados = [
    ['LIBRO PRIMERO', 'General'],
    ['PARTE ESPECIAL', 'Contratos'],
    ['TÍTULO PRELIMINAR', 'Ámbito'],
    ['CAPÍTULO ÚNICO', 'Reglas'],
    ['Sección 1.ª', 'Primera sección'],
    ['Subsección 1.ª', 'Primera subsección'],
  ];
  for (const [titulo, subtitulo] of encabezados) {
    expect(trocear({
      ...bloque, tituloBloque: titulo!, versions: [version(`${titulo}\r\n  ${subtitulo}`)],
    })).toEqual([]);
  }
  const niveles = 'LIBRO PRIMERO General › PARTE ESPECIAL Contratos › TÍTULO PRELIMINAR Ámbito';
  expect(trocear(articulo)[0]?.texto).toBe(
    `Ley de prueba › ${niveles} › CAPÍTULO ÚNICO Reglas › Sección 1.ª Primera sección › Subsección 1.ª Primera subsección › Artículo 9\nTexto breve`,
  );
  expect(trocear({ ...bloque, tituloBloque: '', versions: [version('Capítulo II\nOtro')] })).toEqual([]);
  expect(trocear(articulo)[0]?.texto).toBe(`Ley de prueba › ${niveles} › Capítulo II Otro › Artículo 9\nTexto breve`);
  expect(trocear({ ...articulo, normaId: 'otra' })[0]?.texto).toBe('Ley de prueba › Artículo 9\nTexto breve');
});

test('repite los encabezados en cada parte sin cortar un párrafo que cabe con el prefijo', () => {
  const trocear = crearTrozador(fecha);
  trocear({ ...bloque, tituloBloque: 'TÍTULO I', versions: [version('TÍTULO I\nÁmbito')] });
  const cabecera = 'Ley de prueba › TÍTULO I Ámbito › Artículo 9\n';
  const parrafo = 'p'.repeat(7999 - Buffer.byteLength(cabecera)) + '\n';
  const trozos = trocear({ ...articulo, versions: [version('Introducción\n' + parrafo + 'Cierre')] });
  expect(trozos.map(trozo => trozo.texto)).toEqual([
    cabecera + 'Introducción\n', cabecera + parrafo, cabecera + 'Cierre',
  ]);
});

test('exige una designación completa para reconocer un encabezado', () => {
  for (const tituloBloque of ['Título', 'Título profesional', 'Título preliminarmente citado', 'Título 12a']) {
    const [trozo] = crearTrozos({ ...bloque, tituloBloque }, fecha);
    expect(trozo?.texto).toBe(`Ley de prueba › ${tituloBloque}\nTexto breve`);
  }
});

test('reconoce numeraciones y designaciones de encabezado escritas de distintas formas', () => {
  const trocear = crearTrozador(fecha);
  const encabezados = [
    'TÍTULO PRELIMINAR', 'CAPÍTULO ÚNICO', 'PARTE ÚNICA', 'PARTE GENERAL', 'PARTE ESPECIAL',
    'LIBRO PRIMERO', 'SECCIÓN PRIMERA', 'CAPÍTULO SEGUNDO', 'SECCIÓN SEGUNDA',
    'CAPÍTULO TERCERO', 'SECCIÓN TERCERA',
    'CAPÍTULO CUARTO', 'SECCIÓN CUARTA', 'CAPÍTULO QUINTO', 'SECCIÓN QUINTA',
    'CAPÍTULO SEXTO', 'SECCIÓN SEXTA', 'CAPÍTULO SÉPTIMO', 'SECCIÓN SÉPTIMA',
    'CAPÍTULO OCTAVO', 'SECCIÓN OCTAVA', 'CAPÍTULO NOVENO', 'SECCIÓN NOVENA',
    'CAPÍTULO DÉCIMO', 'SECCIÓN DÉCIMA', 'CAPÍTULO 12',
  ];
  for (const titulo of encabezados) {
    expect(trocear({ ...bloque, tituloBloque: `  ${titulo}`, versions: [version(titulo)] })).toEqual([]);
  }
  const sinRotulo = { ...bloque, tituloBloque: ' ', versions: [version('\n\nCAPÍTULO II\nOtro')] };
  expect(trocear(sinRotulo)).toEqual([]);
});

test('conserva los campos, la jerarquía y la huella exacta del texto', () => {
  const texto = prefijo + 'Texto breve';
  expect(crearTrozos(bloque, fecha)).toEqual([{
    id: 'BOE-A-2020-1#pr#1',
    normaId: 'BOE-A-2020-1',
    blockId: 'pr',
    parte: 1,
    fechaVigencia: anterior,
    derogada: false,
    texto,
    sha256: createHash('sha256').update(texto).digest('hex'),
  }]);
});

test('20.000 bytes en 40 párrafos de 500 se conservan completos en tres trozos', () => {
  const lineas = Array.from({ length: 40 }, (_, i) => String(i).padEnd(499, 'x') + '\n');
  const trozos = crearTrozos({ ...bloque, versions: [version(lineas.join(''))] }, fecha);
  expect(trozos).toHaveLength(3);
  expect(trozos.map(trozo => trozo.id)).toEqual([1, 2, 3].map(i => `BOE-A-2020-1#pr#${i}`));
  expect(trozos.map(trozo => trozo.parte)).toEqual([1, 2, 3]);
  const corte = Math.floor((8000 - Buffer.byteLength(prefijo)) / 500);
  expect(trozos.map(trozo => trozo.texto)).toEqual([0, corte, 2 * corte].map(i =>
    prefijo + lineas.slice(i, i + corte).join(''),
  ));
  expect(trozos.every(trozo => Buffer.byteLength(trozo.texto) <= 8000)).toBe(true);
});

test('parte un párrafo sobredimensionado entre caracteres UTF-8 y conserva los saltos', () => {
  const texto = 'Primero\r\n\n' + '🦉'.repeat(2400) + '\nÚltimo';
  const trozos = crearTrozos({ ...bloque, versions: [version(texto)] }, fecha);
  expect(trozos).toHaveLength(3);
  expect(trozos[0]?.texto).toBe(prefijo + 'Primero\r\n\n');
  expect(trozos[1]?.texto).toBe(prefijo + '🦉'.repeat(Math.floor((8000 - Buffer.byteLength(prefijo)) / 4)));
  expect(trozos.map(trozo => trozo.texto.slice(prefijo.length)).join('')).toBe(texto);
  for (const trozo of trozos) {
    expect(Buffer.byteLength(trozo.texto)).toBeLessThanOrEqual(8000);
    expect(trozo.texto).toBe(Buffer.from(trozo.texto).toString('utf8'));
  }
});

test('aplica el límite inclusivo al texto completo, con la jerarquía en una línea', () => {
  const texto = 'x'.repeat(8000 - Buffer.byteLength(prefijo));
  const trozos = crearTrozos({ ...bloque, tituloBloque: 'Preámbulo', versions: [version(texto)] }, fecha);
  expect(trozos.map(trozo => trozo.texto)).toEqual([prefijo + texto]);
  expect(crearTrozos({ ...bloque, tituloNorma: 'Ley\r\nde prueba', tituloBloque: 'Preámbulo\nI' }, fecha)[0]?.texto)
    .toBe('Ley de prueba › Preámbulo I\nTexto breve');
});

test('preserva el título del bloque al acotar un título de norma largo en UTF-8', () => {
  const tituloNorma = 'á'.repeat(1500);
  const [trozo] = crearTrozos({ ...articulo, tituloNorma }, fecha);
  const cabecera = 'á'.repeat(Math.floor((1000 - Buffer.byteLength(' › Artículo 9\n')) / 2)) + ' › Artículo 9\n';
  expect(trozo?.texto).toBe(cabecera + 'Texto breve');
  expect(Buffer.byteLength(cabecera)).toBeLessThanOrEqual(1000);
});

test('mantiene el anexo al recortar la norma y lo omite si impediría incluir el título del bloque', () => {
  const trocear = crearTrozador(fecha);
  trocear({ ...bloque, tituloBloque: 'ANEXO I', versions: [version('ANEXO I\nContenido')] });
  const [conAnexo] = trocear({ ...articulo, tituloNorma: 'x'.repeat(1200) });
  const final = ' › ANEXO I › Artículo 9\n';
  expect(conAnexo?.texto).toBe('x'.repeat(1000 - Buffer.byteLength(final)) + final + 'Texto breve');
  const tituloBloque = 'b'.repeat(985);
  expect(trocear({ ...articulo, tituloBloque })[0]?.texto).toBe('Ley de pr › ' + tituloBloque + '\nTexto breve');
});

test('un encabezado de 300 bytes conserva solo el rótulo y el título, con límite de 200 bytes', () => {
  const trocear = crearTrozador(fecha);
  const inicio = 'TÍTULO I\n';
  const titulo = 'é'.repeat(104);
  const texto = inicio + titulo + '\n' + 'x'.repeat(299 - Buffer.byteLength(inicio + titulo));
  expect(Buffer.byteLength(texto)).toBe(300);
  expect(trocear({ ...bloque, tituloBloque: 'TÍTULO I', versions: [version(texto)] })).toEqual([]);
  expect(trocear(articulo)[0]?.texto).toBe(
    'Ley de prueba › TÍTULO I ' + 'é'.repeat(95) + ' › Artículo 9\nTexto breve',
  );
  const corto = { ...bloque, tituloBloque: 'CAPÍTULO I', versions: [version('CAPÍTULO I\nÁmbito\nLínea ajena')] };
  expect(trocear(corto)).toEqual([]);
  expect(trocear(articulo)[0]?.texto).toContain(' › CAPÍTULO I Ámbito › ');
  const largo = { ...corto, versions: [version('CAPÍTULO I\n' + 'x'.repeat(301 - Buffer.byteLength('CAPÍTULO I\n')))] };
  expect(trocear(largo)).toHaveLength(1);
  expect(trocear(articulo)[0]?.texto).toContain(' › CAPÍTULO I › ');
});

test('acota primero la jerarquía intermedia y conserva los títulos de norma y bloque', () => {
  const trocear = crearTrozador(fecha);
  const tituloNorma = 'Ley ' + 'n'.repeat(220);
  trocear({ ...bloque, tituloNorma, tituloBloque: 'ANEXO I', versions: [version('ANEXO I\nContenido')] });
  for (const rotulo of ['LIBRO I', 'PARTE I', 'TÍTULO I', 'CAPÍTULO I', 'SECCIÓN I', 'SUBSECCIÓN I']) {
    trocear({ ...bloque, tituloNorma, tituloBloque: rotulo, versions: [version(rotulo + '\n' + 'x'.repeat(210))] });
  }
  const [trozo] = trocear({ ...articulo, tituloNorma });
  const cabecera = trozo!.texto.split('\n')[0]!;
  expect(Buffer.byteLength(cabecera + '\n')).toBeLessThanOrEqual(1000);
  expect(cabecera.startsWith(tituloNorma + ' › ANEXO I › ')).toBe(true);
  expect(cabecera.endsWith(' › Artículo 9')).toBe(true);
  expect(cabecera).toContain(' › SUBSECCIÓN I ');
});

test('exporta capítulos de 50 KB bajo su anexo y reinicia al llegar al siguiente', () => {
  const trocear = crearTrozador(fecha);
  const norma = { ...bloque, normaId: 'BOE-A-1990-2728' };
  const procesar = (blockId: string, tituloBloque: string, texto: string) =>
    trocear({ ...norma, blockId, tituloBloque, versions: [version(texto)] });
  procesar('t', 'TÍTULO I', 'TÍTULO I\nReglas comunes');
  expect(procesar('ai', 'ANEXO I', 'ANEXO I\nContenido')[0]?.texto).toBe('Ley de prueba › ANEXO I\nANEXO I\nContenido');

  const parrafos = 'x'.repeat(499).concat('\n').repeat(100);
  for (const [id, rotulo] of [['ci', 'CAPÍTULO PRIMERO'], ['cii', 'CAPÍTULO SEGUNDO']] as const) {
    const texto = rotulo + '\nCaracterísticas técnicas\n' + parrafos;
    const prefijo = `Ley de prueba › ANEXO I › ${rotulo}\n`;
    const trozos = procesar(id, rotulo, texto);
    expect(trozos).toHaveLength(7);
    expect(trozos.map(trozo => trozo.texto.slice(prefijo.length)).join('')).toBe(texto);
    expect(trozos.every(trozo => trozo.texto.startsWith(prefijo) && Buffer.byteLength(trozo.texto) <= 8000)).toBe(true);
    expect(procesar('detalle', 'Artículo 1', 'Detalle')[0]?.texto).toBe(
      `Ley de prueba › ANEXO I › ${rotulo} › Artículo 1\nDetalle`,
    );
  }
  expect(procesar('anii', '', 'ANEXO II\nOtro anexo')[0]?.texto).toBe('Ley de prueba › ANEXO II\nANEXO II\nOtro anexo');
  expect(procesar('detalle', 'Artículo 1', 'Detalle')[0]?.texto).toBe('Ley de prueba › ANEXO II › Artículo 1\nDetalle');
});

test.each([
  ['segunda', 'Disposición final segunda', 'Se modifica la ley.'],
  ['p', 'Preámbulo', 'Texto introductorio'],
  ['f', 'Firma', 'Texto de la firma'],
  ['sin-rotulo', '', 'Disposición adicional primera\nContenido'],
  ['cierre-innominado', '', 'Por tanto,\nMando a todos los españoles que guarden esta ley.'],
  ['apertura-innominada', '', 'FELIPE VI\nREY DE ESPAÑA\nA todos los que la presente vieren y entendieren.'],
])('reinicia la jerarquía por el rótulo del bloque %s', (blockId, tituloBloque, texto) => {
  const trocear = crearTrozador(fecha);
  trocear({ ...bloque, tituloBloque: 'CAPÍTULO I', versions: [version('CAPÍTULO I\nÁmbito')] });
  const [trozo] = trocear({ ...bloque, blockId, tituloBloque, versions: [version(texto)] });
  expect(trozo?.texto).toBe(`Ley de prueba › ${tituloBloque || texto.split('\n')[0]}\n${texto}`);
  expect(trocear(articulo)[0]?.texto).toBe('Ley de prueba › Artículo 9\nTexto breve');
});

test('excluye las versiones vacías y las partes que solo contienen espacios', () => {
  for (const texto of ['', ' \t\r\n ']) {
    expect(crearTrozos({ ...bloque, versions: [version(texto)] }, fecha)).toEqual([]);
  }
  const [unico, sobrante] = crearTrozos({
    ...bloque, versions: [version(' '.repeat(7999 - Buffer.byteLength(prefijo)) + '\nTexto')],
  }, fecha);
  expect(unico).toMatchObject({ parte: 1, texto: prefijo + 'Texto' });
  expect(sobrante).toBeUndefined();
});

test('rechaza un título de bloque que por sí solo impide respetar el límite del prefijo', () => {
  const tituloBloque = 'x'.repeat(1000);
  expect(() => crearTrozos({ ...bloque, tituloBloque }, fecha)).toThrow('BOE-A-2020-1#pr');
});

test('usa exactamente los bytes disponibles tanto entre líneas como dentro de una línea', () => {
  const limite = 8000 - Buffer.byteLength(prefijo);
  const linea = 'a'.repeat(limite - 2) + '\n';
  expect(crearTrozos({ ...bloque, versions: [version(linea + 'x')] }, fecha).map(trozo => trozo.texto))
    .toEqual([prefijo + linea + 'x']);
  const larga = 'á'.repeat(Math.floor(limite / 2)) + 'a'.repeat(limite % 2);
  expect(crearTrozos({ ...bloque, versions: [version(larga + 'x')] }, fecha).map(trozo => trozo.texto))
    .toEqual([prefijo + larga, prefijo + 'x']);
});

test('excluye bloques sin versión aplicable y elige una sola redacción según la fecha', () => {
  const versions = [version('Futura', futura), version('Antigua'), version('Revisada', anterior, fecha)];
  expect(crearTrozos({ ...bloque, versions: [versions[0]!] }, fecha)).toEqual([]);
  expect(crearTrozos({ ...bloque, versions: [] }, fecha)).toEqual([]);
  const resultado = crearTrozos({ ...bloque, derogada: true, versions }, fecha);
  expect(resultado).toHaveLength(1);
  expect(resultado[0]).toMatchObject({ fechaVigencia: anterior, texto: prefijo + 'Revisada', derogada: true });
  const nuevo = crearTrozos({ ...bloque, versions }, futura);
  expect(nuevo).toHaveLength(1);
  expect(nuevo[0]).toMatchObject({ fechaVigencia: futura, texto: prefijo + 'Futura' });
});

const todas = (versions: BloqueParaIndice['versions']) =>
  crearTrozador(fecha, 'todas')({ ...bloque, derogada: true, versions });
const huella = (texto: string) => createHash('sha256').update(texto).digest('hex');

test('encadena redacciones, incluso futuras, sin renumerar al insertar una intermedia', () => {
  const inicial = version(' Original ');
  const final = version('Final', futura);
  const antes = todas([final, inicial]);
  const versiones = [final, inicial, version('Media', fecha)];
  const despues = todas(versiones);
  expect(despues).toHaveLength(3);
  for (const [i, v] of [inicial, versiones[2]!, final].entries()) {
    const clave = `${v.fechaVigencia}~${huella(v.text).slice(0, 12)}`;
    expect(despues[i]).toMatchObject({
      id: `${bloque.normaId}#pr#${clave}#1`, version: clave, vigenteDesde: v.fechaVigencia,
      vigenteHasta: [fecha, futura, null][i], derogada: true, texto: prefijo + v.text,
    });
  }
  expect(antes.map(t => t.id)).toEqual([despues[0]!.id, despues[2]!.id]);
  expect(crearTrozos({ ...bloque, versions: versiones }, fecha)).toEqual([{
    id: 'BOE-A-2020-1#pr#1', normaId: bloque.normaId, blockId: 'pr', parte: 1,
    fechaVigencia: fecha, derogada: false, texto: prefijo + 'Media', sha256: huella(prefijo + 'Media'),
  }]);
});

test('funde textos conservando la publicación ganadora y deja vacíos los intervalos perdedores', () => {
  const ultima = version('B', anterior, fecha);
  const versiones = [ultima, version('Z'), { ...ultima, idNorma: 'A', text: 'X' },
    version('B'), version('A', anterior, fecha)];
  for (const lista of [versiones, [...versiones].reverse()]) {
    expect(todas(lista).map(t => [t.texto, t.vigenteHasta])).toEqual([
      [prefijo + 'Z', anterior], [prefijo + 'X', anterior], [prefijo + 'A', anterior], [prefijo + 'B', null],
    ]);
  }
});

test('un encabezado futuro no altera los hashes del artículo vigente', () => {
  const trocear = crearTrozador(fecha, 'todas');
  const normal = crearTrozador(fecha);
  const titulo = { ...bloque, tituloBloque: 'TÍTULO I',
    versions: [version('TÍTULO I\nActual'), version('TÍTULO I\nNuevo', futura)] };
  normal(titulo);
  expect(trocear(titulo)).toEqual([]);
  expect(trocear(articulo)[0]!.sha256).toBe(normal(articulo)[0]!.sha256);
});

test('ids únicos por bloque para cualquier combinación de fechas, textos y duplicados', () => {
  fc.assert(fc.property(fc.array(fc.tuple(fc.constantFrom(anterior, fecha, futura),
    fc.constantFrom('a', 'b', 'a'.repeat(8001)))), entradas => {
    const trozos = todas(entradas.map(([dia, texto]) => version(texto, dia)));
    expect(new Set(trozos.map(t => t.id)).size).toBe(trozos.length);
    expect(new Set(trozos.map(t => t.version)).size).toBe(new Set(entradas.map(e => e.join())).size);
  }));
});
