// NUEVO-PORQUE: recorrido sintético independiente de la captura y del corpus.
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { leerEntradaPublica, validarReferencia, type ReferenciaValidada } from '../../eval/referencias';
import { calcularRecuperacion, type Declaracion, type Evidencia, type Traza } from '../../eval/recuperacion';

const fecha = '2025-01-01';
const cabecera = {
  id: 'a'.repeat(32), version_esquema: '2.0', ambito: 'desarrollo',
  instantanea: 'b'.repeat(64), fecha_referencia: fecha,
} as const;
const caso: Declaracion = {
  ...cabecera, pregunta: 'PREGUNTA_PRIVADA', historial: [{ role: 'user', content: 'HISTORIAL' }],
  fechaHecho: null, replica: 1, limites: { evidencias: 8, tokens: 200 }, etapa: 'busqueda',
};
const cuerpo = 'Artículo 2001.\n\nEn 2025, el límite es 3.000 €.\nExcepción: acuerdo previo.';
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const visita = { norma: 'BOE-A-2000-1', bloque: 'a1', redaccion: 'nueva', huella: hash(cuerpo) };
const bloque: Evidencia = { ...visita, cuerpo, inicio: 0, prefijo: '', texto: cuerpo };
const otra = { ...visita, norma: 'BOE-A-2000-2' };
const vieja = { ...visita, redaccion: 'vieja' };
const bytes = Buffer.from(cuerpo);
const intervalo = (s: string): [number, number] => [bytes.indexOf(s), bytes.indexOf(s) + Buffer.byteLength(s)];
const p = {
  ...visita, disposicion: 'D', rubrica: 'R', publicacion: fecha, vigor: fecha, actos: [],
  desde: fecha, hasta: null, funcion: 'SOPORTE', literal: '3.000 €', ordinal: 3,
  cita: intervalo('3.000 €'), parrafo: intervalo('En 2025, el límite es 3.000 €.'),
};
const q = { ...p, ordinal: 4, literal: 'acuerdo previo.', cita: intervalo('acuerdo previo.'),
  parrafo: intervalo('Excepción: acuerdo previo.') };
const base = { ...cabecera, regla: 'REGLA_PRIVADA', hechos: {}, fechaHecho: null };
const valor = { tipo: 'si_no', polaridad: true } as const;
const ref = { ...base, decision: 'responder', valor, pasajes: [p] } satisfies ReferenciaValidada;
const vacia: Traza = { recorrido: caso, estado: 'completa', candidatas: [], visitas: [], seleccion: [] };

function medir(datos: Partial<Traza>, pasajes = [p]) {
  const r = calcularRecuperacion(caso, { ...ref, pasajes }, { ...vacia, ...datos });
  if (!('recuperacion' in r)) throw new Error('Faltan métricas');
  return r.recuperacion;
}

test('cinco normas distintas, sin reconstruir el resto tras el corte', () => {
  const primeras = ['x', 'x', 'y', 'z', 'w', visita.norma];
  const requeridas = [p, q, { ...p, ...otra }];
  expect(medir({ candidatas: [...primeras, otra.norma], estado: 'corte' }, requeridas))
    .toMatchObject({ normas5: 0.5, todas5: false });
  expect(medir({ candidatas: [visita.norma, otra.norma] }, requeridas))
    .toMatchObject({ normas5: 1, todas5: true });
});

test('la primera visita fija el grado incluso si se descarta', () => {
  for (const [visitas, ndcg10] of [
    [[otra], 0], [[vieja, visita], 1 / 3], [[{ ...visita, huella: hash('otra') }], 1 / 3],
    [[otra, otra, visita], 1 / Math.log2(3)], [[visita, visita], 1],
  ] as const) {
    const m = medir({ visitas }, [p, q]);
    expect(m.ndcg10).toBeCloseTo(ndcg10, 12);
    expect(m.todos10).toBe(visitas.some(v => v === visita) && visitas[0] !== vieja);
  }
});

test('una misma referencia validada distingue la versión vigente de la anterior (#0218)', async () => {
  const entrada = leerEntradaPublica({
    id: caso.id, version_esquema: caso.version_esquema, fecha_referencia: fecha,
    pregunta: caso.pregunta, historial: caso.historial,
  });
  const sello = { ambito: caso.ambito, instantanea: caso.instantanea };
  const acto = { tipo: 'modificacion', disposicion: p.disposicion, efecto: 'inicio', fecha };
  const pasaje = { ...p, actos: [acto] };
  const vigente = {
    norma: p.norma, bloque: p.bloque, redaccion: p.redaccion, disposicion: p.disposicion,
    rubrica: p.rubrica, publicacion: p.publicacion, vigor: p.vigor, actos: [acto], texto: cuerpo,
  };
  const anterior = { ...vigente, redaccion: vieja.redaccion, disposicion: 'D anterior',
    publicacion: '2020-01-01', vigor: '2020-02-01', texto: cuerpo.replace('3.000', '2.000'),
    actos: [{ ...acto, tipo: 'sustitucion', efecto: 'fin' }] };
  const referencia = await validarReferencia(entrada, { ...ref, pasajes: [pasaje] }, {
    ...sello, inventario: [p.norma],
    reglas: [{ decision: 'responder', codigo: ref.regla, revisada: true, entrada, hechos: ref.hechos,
      fechaHecho: null, campo: null, original: null, filas: [{ dato: null, valor,
        anclas: { sujeto: 1, condicion: 1, fecha: 1, objeto: 1 },
        soportes: [{ norma: p.norma, bloque: p.bloque, redaccion: p.redaccion,
          literal: p.literal, funcion: p.funcion, disposicion: p.disposicion }],
      }] }],
    async leer(norma, bloque) {
      expect([norma, bloque]).toEqual([p.norma, p.bloque]);
      return { ...sello, versiones: [anterior, vigente] };
    },
  });
  const copia = structuredClone(referencia);
  function congelar(objeto: unknown) {
    if (objeto === null || typeof objeto !== 'object') return;
    for (const valor of Object.values(objeto)) congelar(valor);
    Object.freeze(objeto);
  }
  congelar(referencia);
  const traza = { ...vacia, visitas: [visita] };
  expect(calcularRecuperacion(caso, referencia, traza))
    .toMatchObject({ recuperacion: { ndcg10: 1, todos10: true } });
  expect(referencia).toEqual(copia);
  expect(calcularRecuperacion(caso, referencia, {
    ...traza, visitas: [{ ...vieja, huella: hash(anterior.texto) }],
  })).toMatchObject({ recuperacion: { ndcg10: 1 / 3, todos10: false } });
  expect(referencia).toEqual(copia);
});

test('décima visita distinta incluida, undécima excluida, ideal truncado por bloque', () => {
  const diez = Array.from({ length: 10 }, (_, i) => ({ ...p, bloque: 'b' + i }));
  const visitas = [otra, ...diez.slice(0, 8), otra, visita];
  expect(medir({ visitas }).ndcg10).toBeCloseTo(1 / Math.log2(11), 12);
  expect(medir({ visitas: [...diez, visita] })).toMatchObject({ ndcg10: 0, todos10: false });
  expect(medir({ visitas: [...diez, visita] }, [...diez, p])).toMatchObject({ ndcg10: 1, todos10: false });
  expect(medir({ visitas: [visita] }, [p, q, { ...p, ...otra }]).ndcg10)
    .toBeCloseTo(1 / (1 + 1 / Math.log2(3)), 12);
});

const primero = { ...bloque, texto: cuerpo.split('Excepción')[0]! };
const segundo = { ...bloque, texto: q.literal, inicio: q.cita[0] };
test('las posiciones repetidas consumen cupo, un bloque puede cubrir dos pasajes', () => {
  const cinco = Array<Evidencia>(5).fill(primero);
  expect(medir({ seleccion: [...cinco, segundo] }, [p, q]))
    .toMatchObject({ evidenceRecall5: 0.5, seleccion: 1, completa: true });
  for (const seleccion of [[bloque], [...cinco.slice(1), segundo]]) {
    expect(medir({ seleccion }, [p, q])).toMatchObject({ evidenceRecall5: 1, completa: true });
  }
  expect(medir({ seleccion: [...cinco, primero, primero, primero, segundo] }, [p, q]))
    .toMatchObject({ seleccion: 0.5, completa: false });
});

test('identidad, huella de la copia, ordinal y posiciones UTF-8 exactas', () => {
  const [a, b] = p.cita;
  for (const cambio of [otra, vieja, { bloque: 'a2' }, { huella: hash('otro') }, { cuerpo: cuerpo + ' ' },
    { texto: cuerpo.replace(p.literal, '3000 €') + p.literal }, { texto: p.literal, inicio: cuerpo.indexOf(p.literal) },
    { texto: cuerpo.slice(0, cuerpo.indexOf('€')) }, { texto: p.literal, prefijo: p.literal, inicio: a }]) {
    expect(medir({ seleccion: [{ ...bloque, ...cambio }] }).evidenceRecall5).toBe(0);
  }
  for (const cambio of [{ ordinal: 2 }, { ordinal: 0 }, { cita: [a, b - 1] }, { cita: [a, b + 1] },
    { parrafo: [0, b] }, { cita: [a, bytes.length], literal: bytes.subarray(a).toString() }] satisfies Partial<typeof p>[]) {
    expect(medir({ seleccion: [bloque] }, [{ ...p, ...cambio }]).completa).toBe(false);
  }
});

test('sin traza se invalida, con listas vacías se mide cero', () => {
  expect(calcularRecuperacion(caso, ref)).toEqual({ id: caso.id, clase: 'responder',
    etapa: 'busqueda', estado: 'invalido', motivo: 'sin_traza' });
  expect(medir({})).toEqual({ normas5: 0, todas5: false, ndcg10: 0, todos10: false,
    evidenceRecall5: 0, seleccion: 0, completa: false, trozos: 'no_observado' });
});

const prefijo = 'índice ' + p.literal + '\n';
const trozo = (texto: string, inicio: number, parte = 1) => ({
  ...bloque, inicio, parte, prefijo, texto: prefijo + texto, sha256: hash(prefijo + texto),
});
const exacto = trozo(p.literal, p.cita[0]);
const parte = { inicio: p.cita[0], fin: p.cita[1], prefijo, sha256: hash(prefijo + p.literal) };
const particion = { ...visita, partes: [parte] };
const observada = { particiones: [particion] };

test('una partición repetida o incompleta deja los trozos sin observar en cualquier orden', () => {
  const incompleta = { ...particion, partes: [undefined] };
  const ordenes = [[particion, incompleta], [incompleta, particion]];
  expect(ordenes.map(particiones => medir({ particiones, trozos: [exacto] }).trozos))
    .toEqual(['no_observado', 'no_observado']);
});

test('las 341 listas ordenadas de particiones siguen la regla de unicidad', () => {
  const filas = {
    exacta: particion,
    distinta: { ...particion, partes: [{ ...parte, fin: parte.fin + 1 }] },
    incompleta: { ...particion, partes: [undefined] },
    ajena: { ...particion, ...otra },
  };
  type Fila = keyof typeof filas;
  const tipos: readonly Fila[] = ['exacta', 'distinta', 'incompleta', 'ajena'];
  let listas: Fila[][] = [[]];
  let total = 0;
  for (let longitud = 0; longitud <= 4; longitud++) {
    for (const lista of listas) {
      const propias = lista.filter(tipo => tipo !== 'ajena');
      const esperado = propias.length === 1 && propias[0] !== 'incompleta'
        ? Number(propias[0] === 'exacta')
        : 'no_observado';
      expect(medir({ particiones: lista.map(tipo => filas[tipo]), trozos: [exacto] }).trozos,
        JSON.stringify(lista)).toBe(esperado);
      total++;
    }
    listas = listas.flatMap(lista => tipos.map(tipo => [...lista, tipo]));
  }
  expect(total).toBe(341);
});

test('varios aciertos pueden compartir una fila y el orden de aciertos no resuelve ambigüedades', () => {
  const otroAcierto = { ...exacto, ...otra };
  const otraParticion = { ...particion, ...otra };
  const pasajes = [p, { ...p, ...otra }];
  const permutaciones = [[exacto, exacto, otroAcierto], [exacto, otroAcierto, exacto],
    [otroAcierto, exacto, exacto]];
  for (const trozos of permutaciones) {
    for (const particiones of [[particion, otraParticion], [otraParticion, particion]]) {
      expect(medir({ particiones, trozos }, pasajes).trozos).toBe(1);
      expect(medir({ particiones: [...particiones, otraParticion], trozos }, pasajes).trozos)
        .toBe('no_observado');
    }
  }
});

test('una posición positiva fuera de la partición observada no acredita', () => {
  expect(medir({ ...observada, trozos: [{ ...exacto, parte: 999 }] }).trozos).toBe(0);
});

test('sin la huella de un trozo observado, la métrica queda sin observar', () => {
  expect(medir({ ...observada, trozos: [{ ...exacto, sha256: undefined }] }).trozos).toBe('no_observado');
});

test('un trozo necesita parte, prefijo, huella propia y desplazamiento, sin unir partes', () => {
  const a = p.cita[0];
  expect(medir({ ...observada, trozos: [exacto] }, [p, q])).toMatchObject({ trozos: 0.5, seleccion: 0 });
  const fragmentos = [trozo('3.000 ', a), trozo('€', a + 6, 2)];
  const dividida = { ...visita, partes: [
    { ...parte, fin: a + 6, sha256: hash(prefijo + '3.000 ') },
    { ...parte, inicio: a + 6, sha256: hash(prefijo + '€') },
  ] };
  expect(medir({ particiones: [dividida], trozos: fragmentos }).trozos).toBe(0);
  for (const trozos of [[], [trozo('', a)],
    ...[{ sha256: hash('') }, { parte: 0 }, { parte: 1.5 }, { prefijo: 'otro' },
      { inicio: a + 1 }, { inicio: -1 }, { inicio: a - 0.1 }, { huella: hash('') }]
      .map(cambio => [{ ...exacto, ...cambio }])]) {
    const particiones = [particion, { ...particion, huella: hash('') }];
    expect(medir({ particiones, trozos, seleccion: [bloque] })).toMatchObject({ trozos: 0, seleccion: 1 });
  }
});

test('cada parte se coteja en orden con los bytes y metadatos de su propia partición', () => {
  const ultima = trozo(q.literal, q.cita[0], 2);
  const filaFinal = { inicio: q.cita[0], fin: q.cita[1], prefijo, sha256: hash(prefijo + q.literal) };
  const completa = { ...particion, partes: [parte, filaFinal] };
  expect(medir({ particiones: [completa], trozos: [ultima, exacto, exacto] }, [p, q]).trozos).toBe(1);
  expect(medir({ particiones: [completa], trozos: [ultima, ultima] }, [p, q]).trozos).toBe(0.5);
  expect(medir({ particiones: [completa], trozos: [{ ...ultima, parte: 1 }] }, [q]).trozos).toBe(0);
  expect(medir({ particiones: [{ ...completa, partes: [filaFinal, parte] }], trozos: [exacto, ultima] },
    [p, q]).trozos).toBe(0);
  for (const cambio of [
    { inicio: parte.inicio + 1 }, { fin: parte.fin - 1 }, { fin: parte.fin + 1 },
    { prefijo: '' }, { sha256: hash('ajeno') },
    { inicio: cuerpo.indexOf(p.literal), fin: cuerpo.indexOf(p.literal) + p.literal.length },
  ]) {
    expect(medir({ particiones: [{ ...particion, partes: [{ ...parte, ...cambio }] }],
      trozos: [exacto] }).trozos).toBe(0);
  }
  for (const cambio of [otra, vieja, { bloque: 'a2' }, { huella: hash('otro') }]) {
    const ajena = { ...particion, ...cambio };
    expect(medir({ particiones: [ajena], trozos: [exacto] }).trozos).toBe('no_observado');
    expect(medir({ particiones: [ajena, { ...particion, partes: [] }], trozos: [exacto] }).trozos).toBe(0);
    expect(medir({ particiones: [particion, ajena], trozos: [{ ...exacto, ...cambio }] }).trozos).toBe(0);
    expect(medir({ particiones: [ajena, particion], trozos: [exacto] }).trozos).toBe(1);
  }
});

test('la ausencia de metadatos se propaga incluso con un acierto exacto', () => {
  expect(medir({ trozos: [] }).trozos).toBe(0);
  expect(medir({ trozos: [exacto] }).trozos).toBe('no_observado');
  for (const campo of Object.keys(exacto)) {
    expect(medir({ ...observada, trozos: [exacto, { ...exacto, [campo]: undefined }] }).trozos)
      .toBe('no_observado');
  }
  const otroBloque = { ...visita, bloque: 'a2' };
  const ajeno = { ...exacto, ...otroBloque };
  expect(medir({ ...observada, trozos: [exacto, ajeno] }).trozos).toBe('no_observado');
  expect(medir({ particiones: [particion, { partes: [parte] }], trozos: [exacto, ajeno] }).trozos)
    .toBe('no_observado');
  for (const partes of [undefined, [undefined], ...Object.keys(parte).map(campo => [{ ...parte, [campo]: undefined }])]) {
    expect(medir({ particiones: [particion, { ...otroBloque, partes }], trozos: [ajeno, exacto] }).trozos)
      .toBe('no_observado');
  }
});

test('el cotejo con la partición también exige que el trozo acredite el pasaje en el cuerpo', () => {
  const inicioCaracter = cuerpo.indexOf(p.literal);
  for (const [acierto, fila] of [
    [{ ...exacto, cuerpo: cuerpo + ' ' }, parte],
    [{ ...exacto, sha256: hash('otra huella') }, { ...parte, sha256: hash('otra huella') }],
    [{ ...exacto, prefijo: 'sin coincidencia' }, { ...parte, prefijo: 'sin coincidencia',
      fin: parte.inicio + Buffer.byteLength(exacto.texto.slice('sin coincidencia'.length)) }],
    [{ ...exacto, inicio: inicioCaracter }, { ...parte, inicio: inicioCaracter,
      fin: inicioCaracter + Buffer.byteLength(p.literal) }],
    [{ ...exacto, texto: prefijo + p.literal + '!', sha256: hash(prefijo + p.literal + '!') },
      { ...parte, fin: parte.fin + 1, sha256: hash(prefijo + p.literal + '!') }],
  ] as const) {
    expect(medir({ particiones: [{ ...particion, partes: [fila] }], trozos: [acierto] }).trozos).toBe(0);
  }
});

test('los resultados y el diagnóstico técnico omiten el contenido de la partición', () => {
  const secreta = { ...particion, partes: [{ ...parte, prefijo: 'PREFIJO PRIVADO', sha256: hash('fragmento') }] };
  expect(medir({ particiones: [secreta], trozos: [exacto] })).toEqual({
    normas5: 0, todas5: false, ndcg10: 0, todos10: false, evidenceRecall5: 0,
    seleccion: 0, completa: false, trozos: 0,
  });
  const rota = { ...vacia, trozos: [exacto], get particiones(): never {
    throw new Error(JSON.stringify({ secreta, texto: exacto.texto, fragmento: p.literal }));
  } };
  expect(calcularRecuperacion(caso, ref, rota)).toEqual({
    id: caso.id, clase: 'responder', etapa: 'busqueda', estado: 'invalido', motivo: 'tecnico',
  });
});

test('una fila tabulada no es un párrafo aunque coincida la huella', () => {
  const tabla = cuerpo.replace('En 2025', 'En\t2025');
  const huella = hash(tabla);
  expect(medir({ seleccion: [{ ...bloque, cuerpo: tabla, texto: tabla, huella }] },
    [{ ...p, huella }]).completa).toBe(false);
});

const normal: Declaracion = { ...caso, etapa: 'respuesta' };
const respuesta = { ...vacia, recorrido: normal, seleccion: [bloque] };
test('la supervivencia se contrasta pasaje por pasaje en esa misma respuesta', () => {
  const referencia = { ...ref, pasajes: [p, q] };
  const recortado = { ...segundo, texto: segundo.texto.slice(0, -1) };
  expect(calcularRecuperacion(normal, referencia, { ...respuesta, verificador: [primero, recortado],
    redactor: [segundo] })).toMatchObject({ recuperacion: { seleccion: 1 },
    supervivencia: { verificador: 0.5, redactor: 0.5, ambos: 0 } });
  expect(calcularRecuperacion(normal, referencia, { ...respuesta, verificador: [bloque],
    redactor: [primero] })).toMatchObject({ supervivencia: { verificador: 1, redactor: 0.5, ambos: 0.5 } });
  expect(calcularRecuperacion(normal, referencia, { ...respuesta, seleccion: [segundo],
    verificador: [primero], redactor: [bloque] })).toMatchObject({
    supervivencia: { verificador: 0, redactor: 0.5, ambos: 0 } });
  expect(calcularRecuperacion(caso, ref, vacia)).not.toHaveProperty('supervivencia');
});

test('distingue etapa no alcanzada, no observada y vacía', () => {
  expect(calcularRecuperacion(normal, ref, respuesta)).toMatchObject({ supervivencia: {
    verificador: 'no_observado', redactor: 'no_observado', ambos: 'no_observado' } });
  expect(calcularRecuperacion(normal, ref, { ...respuesta, verificador: [], redactor: 'no_alcanzada' }))
    .toMatchObject({ supervivencia: { verificador: 0, redactor: 'no_alcanzada', ambos: 'no_alcanzada' } });
  expect(calcularRecuperacion(normal, ref, { ...respuesta, verificador: 'no_alcanzada' }))
    .toMatchObject({ supervivencia: { verificador: 'no_alcanzada', ambos: 'no_alcanzada' } });
  expect(calcularRecuperacion(normal, ref, { ...respuesta, verificador: [bloque] }))
    .toMatchObject({ supervivencia: { verificador: 1, ambos: 'no_observado' } });
});

test('rechaza cada diferencia de recorrido antes de acceder a los datos', () => {
  for (const cambio of [
    { id: 'SECRETO' }, { instantanea: 'otra' }, { replica: 2 }, { etapa: 'respuesta' },
    { fecha_referencia: '2026-01-01' }, { fechaHecho: fecha }, { ambito: 'reservado' },
    { pregunta: 'otra' }, { historial: [] }, { limites: { evidencias: 8, tokens: 201 } },
  ]) {
    const traza = { ...vacia, recorrido: { ...caso, ...cambio },
      get visitas(): never { throw new Error('SECRETO'); } } as Traza;
    expect(calcularRecuperacion(caso, ref, traza)).toEqual({ id: caso.id, clase: 'responder',
      etapa: 'busqueda', estado: 'invalido', motivo: 'recorrido' });
  }
  for (const cambio of [{ id: 'SECRETO' }, { instantanea: 'otra' }, { ambito: 'otro' },
    { fecha_referencia: '2026-01-01' }, { fechaHecho: fecha }, { version_esquema: '1.0' }]) {
    expect(calcularRecuperacion(caso, { ...ref, ...cambio } as ReferenciaValidada, vacia))
      .toEqual({ id: caso.id, clase: 'responder', etapa: 'busqueda', estado: 'invalido', motivo: 'referencia' });
  }
});

test('tanto el fallo declarado como una lectura fallida o listas ausentes invalidan sin detalles', () => {
  for (const traza of [{ recorrido: caso, estado: 'fallo' as const },
    { ...vacia, get seleccion(): never { throw new Error('SECRETO'); } },
    ...['candidatas', 'visitas', 'seleccion'].map(k => ({ ...vacia, [k]: undefined }))]) {
    expect(calcularRecuperacion(caso, ref, traza)).toEqual({ id: caso.id, clase: 'responder',
      etapa: 'busqueda', estado: 'invalido', motivo: 'tecnico' });
  }
});

test('separa clases sin exponer alternativas, hechos, literales ni metadatos de traza', () => {
  const alternativa = { dato: 'SECRETO', valor, pasajes: [p] };
  for (const r of [
    { ...cabecera, decision: 'canario', imposible: true, pasajes: [] },
    { ...cabecera, decision: 'fuera', norma: visita.norma, pasajes: [] },
    { ...base, decision: 'aclarar', campo: 'HECHO', formulaciones: ['SECRETO'],
      alternativas: [alternativa, alternativa] },
  ] satisfies ReferenciaValidada[]) {
    expect(calcularRecuperacion(caso, r, vacia)).toEqual({
      id: caso.id, etapa: 'busqueda', clase: r.decision, estado: 'valido' });
    expect(calcularRecuperacion(caso, r).estado).toBe('invalido');
  }
  const rectificar = { ...ref, decision: 'rectificar', campo: 'X', original: 'Y', falso: 'Z' } as const;
  const traza = { ...vacia, visitas: [visita], seleccion: [bloque], candidatas: [p.norma] };
  for (const r of [ref, rectificar]) {
    expect(calcularRecuperacion(caso, r, traza)).toEqual({ clase: r.decision, id: caso.id,
      estado: 'valido', etapa: 'busqueda', recuperacion: { normas5: 1, todas5: true,
        ndcg10: 1, todos10: true, seleccion: 1, completa: true, evidenceRecall5: 1, trozos: 'no_observado' } });
  }
});

test('primera línea, inicio del párrafo y extremos de fragmentos en bytes', () => {
  const literal = 'Artículo';
  const inicial = { ...p, ordinal: 1, parrafo: intervalo('Artículo 2001.'), literal, cita: intervalo(literal) };
  expect(medir({ seleccion: [bloque] }, [inicial]).completa).toBe(true);
  const fragmento = { ...bloque, inicio: p.cita[0], texto: p.literal + '.' };
  expect(medir({ seleccion: [fragmento] }).completa).toBe(true);
  for (const e of [
    { ...fragmento, inicio: fragmento.inicio + 0.1 },
    { ...bloque, inicio: -bytes.length, texto: p.literal },
    { ...fragmento, prefijo: '!', texto: '?' + fragmento.texto },
    { ...fragmento, texto: p.literal + '!' },
    { ...bloque, inicio: p.cita[0] + 1, texto: p.literal.slice(1) },
  ]) expect(medir({ seleccion: [e] }).completa).toBe(false);
  const anterior = { ...p, cita: intervalo('2001.'), literal: '2001.' };
  expect(medir({ seleccion: [bloque] }, [anterior]).completa).toBe(false);
});

test('solo completa y corte son estados utilizables, también en casos sin métricas', () => {
  const canario: ReferenciaValidada = { ...cabecera, decision: 'canario', imposible: true, pasajes: [] };
  const erronea = { ...vacia, estado: 'ERROR_PRIVADO' } as unknown as Traza;
  expect(calcularRecuperacion(caso, canario, erronea)).toEqual({ id: caso.id, clase: 'canario',
    estado: 'invalido', etapa: 'busqueda', motivo: 'tecnico' });
});
