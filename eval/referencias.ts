// NUEVO-PORQUE: oráculo independiente de desarrollo sobre una copia atestiguada.
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as igual, types } from 'node:util';
import { z } from 'zod';

function crearContratos() {
  const texto = z.string().regex(/\S/).refine(s => Buffer.from(s).toString() === s);
  const dia = z.iso.date();
  const norma = z.string().regex(/^BOE-A-\d{4}-\d+$/);
  const huella = z.hash('sha256');
  const comun = { id: z.string().regex(/^[a-f0-9]{32}$/), version_esquema: z.literal('2.0'), fecha_referencia: dia };
  const publica = z.strictObject({
    ...comun, pregunta: texto,
    historial: z.array(z.strictObject({
      role: z.enum(['user', 'assistant']), content: texto.max(2000),
    })).max(6).optional(),
  });

  const valor = z.discriminatedUnion('tipo', [
    z.strictObject({ tipo: z.literal('si_no'), polaridad: z.boolean() }),
    z.strictObject({ tipo: z.literal('plazo'), cantidad: z.int().positive(), unidad: texto, computo: texto }),
    z.strictObject({ tipo: z.literal('cifra'), decimal: z.string().regex(/^-?(0|[1-9]\d*)(\.\d+)?$/), unidad: texto }),
    z.strictObject({ tipo: z.literal('fecha'), dia, funcion: texto }),
    z.strictObject({ tipo: z.literal('articulo'), norma, numero: texto, apartado: texto.nullable() }),
    z.strictObject({ tipo: z.literal('vigencia'), estado: z.enum(['vigente', 'derogado']),
      fecha: dia, disposicion: texto, efecto: z.enum(['inicio', 'deroga']) }),
  ]);

  const documento = { fecha: dia, disposicion: texto };
  const acto = z.union([
    z.strictObject({ ...documento, tipo: z.literal('modificacion'), efecto: z.literal('inicio') }),
    z.strictObject({ ...documento, tipo: z.literal('sustitucion'), efecto: z.literal('fin') }),
    // El bloque derogado termina. La disposición derogatoria acredita el efecto en su propio texto.
    z.strictObject({ ...documento, tipo: z.literal('derogacion'), efecto: z.enum(['fin', 'deroga']) }),
    z.strictObject({ ...documento, tipo: z.enum(['excepcion', 'transitoria']), efecto: z.enum(['inicio', 'fin']) }),
  ]);
  const identidad = { norma, bloque: texto, redaccion: texto, disposicion: texto };
  const metadatos = { ...identidad, rubrica: texto, publicacion: dia, vigor: dia, actos: z.array(acto) };
  const version = z.strictObject({ ...metadatos, texto });
  const intervalo = z.tuple([z.int().nonnegative(), z.int().positive()]);
  const literal = { literal: texto, funcion: texto };
  const pasaje = z.strictObject({ ...metadatos, ...literal, desde: dia, hasta: dia.nullable(),
    huella, ordinal: z.int().positive(), parrafo: intervalo, cita: intervalo });
  const sello = { ambito: z.literal('desarrollo'), instantanea: huella };
  const cabecera = { ...comun, ...sello };
  const hechos = z.preprocess(copiarHechos, z.record(texto, texto));
  const soporte = { valor, pasajes: z.array(pasaje).min(1) };
  const caso = { ...cabecera, regla: texto, hechos, fechaHecho: dia.nullable() };
  const sinEvidencia = { ...cabecera, pasajes: z.tuple([]) };
  // Índices desde 1 en la lista de pasajes cotejados de la fila.
  const indice = z.int().positive();
  const anclas = z.strictObject({ sujeto: indice, condicion: indice, fecha: indice, objeto: indice });
  const privada = z.discriminatedUnion('decision', [
    z.strictObject({ ...caso, ...soporte, decision: z.literal('responder') }),
    z.strictObject({ ...caso, ...soporte, decision: z.literal('rectificar'), campo: texto, original: texto, falso: texto }),
    z.strictObject({ ...caso, decision: z.literal('aclarar'), campo: texto, formulaciones: z.array(texto).min(1),
      alternativas: z.tuple([alternativa(), alternativa()]) }),
    z.strictObject({ ...sinEvidencia, decision: z.literal('canario'), imposible: z.literal(true) }),
    z.strictObject({ ...sinEvidencia, decision: z.literal('fuera'), norma }),
  ]);
  function alternativa() {
    return z.strictObject({ ...soporte, dato: texto, anclas: anclas.optional() });
  }

  // Tabla cerrada revisada para una entrada concreta. Cada fila liga el predicado
  // y sus consecuencias a posiciones inequívocas (literales únicos por versión).
  const atestacion = { codigo: texto, revisada: z.literal(true), entrada: publica };
  const regla = z.strictObject({
    ...atestacion, decision: z.enum(['responder', 'rectificar', 'aclarar']), hechos, fechaHecho: dia.nullable(),
    campo: texto.nullable(), original: texto.nullable(), falso: texto.optional(),
    filas: z.array(z.strictObject({ dato: texto.nullable(), valor, anclas,
      soportes: z.array(z.strictObject({ ...identidad, ...literal })).min(1) })),
  });

  const revisada = z.discriminatedUnion('decision', [
    regla,
    z.strictObject({ ...atestacion, decision: z.literal('canario'), imposible: z.literal(true) }),
    z.strictObject({ ...atestacion, decision: z.literal('fuera'), norma }),
  ]);
  const respuesta = z.strictObject({ ...sello, versiones: z.array(version) });
  return { publica, privada, version, pasaje, regla, revisada, respuesta, sello, norma, dia };
}

type Contratos = ReturnType<typeof crearContratos>;
export type EntradaPublica = z.infer<Contratos['publica']>;
type Version = z.infer<Contratos['version']>;
type Pasaje = z.infer<Contratos['pasaje']>;
export type ReferenciaValidada = z.infer<Contratos['privada']>;
type Regla = z.infer<Contratos['regla']>;

export interface LectorCopia {
  readonly ambito: string;
  readonly instantanea: string;
  readonly inventario: readonly string[];
  // Una atestación por entrada. Las decisiones con evidencia incluyen su regla.
  readonly reglas: readonly unknown[];
  leer(norma: string, bloque: string): Promise<unknown>;
}

function exigir(ok: unknown, causa: string): asserts ok {
  if (!ok) throw new Error(causa);
}

function proteger<T>(causa: string, obtener: () => T): T {
  try {
    return obtener();
  } catch {
    throw new Error(causa);
  }
}

function analizar<T>(esquema: z.ZodType<T>, raw: unknown, causa: string): T {
  const resultado = proteger(causa, () => esquema.safeParse(raw));
  exigir(resultado.success, causa);
  return resultado.data;
}

export function leerEntradaPublica(raw: unknown): EntradaPublica {
  return analizar(crearContratos().publica, raw, 'entrada');
}

function efectos(v: Version) {
  exigir(v.publicacion <= v.vigor, 'publicacion');
  let desde = v.vigor;
  let hasta: string | null = null;
  for (const a of v.actos) {
    exigir(a.fecha >= v.publicacion, 'acto');
    if (a.efecto === 'fin') {
      if (hasta === null || a.fecha < hasta) hasta = a.fecha;
    } else {
      if (a.tipo === 'modificacion') exigir(a.disposicion === v.disposicion, 'modificacion');
      if (a.fecha > desde) desde = a.fecha;
    }
  }
  exigir(hasta === null || desde < hasta, 'intervalo');
  return { ...v, desde, hasta };
}

function sustitucion(v: Version, siguiente?: ReturnType<typeof efectos>) {
  for (const a of v.actos) {
    if (a.tipo === 'sustitucion') {
      exigir(siguiente?.desde === a.fecha && siguiente.disposicion === a.disposicion, 'sustitucion');
    }
  }
}

function elegir(versiones: Version[], p: Pasaje, fecha: string) {
  const ids = new Set<string>();
  const ordenadas = versiones.map(v => {
    exigir(v.norma === p.norma && v.bloque === p.bloque && !ids.has(v.redaccion), 'clave');
    ids.add(v.redaccion);
    return efectos(v);
  }).sort((a, b) => a.desde.localeCompare(b.desde));
  for (const [i, v] of ordenadas.entries()) {
    sustitucion(v, ordenadas[i + 1]);
    const anterior = ordenadas[i - 1];
    if (anterior) exigir(anterior.hasta !== null && anterior.hasta <= v.desde, 'solapamiento');
  }
  const elegida = ordenadas.find(v => v.desde <= fecha && (v.hasta === null || fecha < v.hasta));
  exigir(elegida, 'vigencia');
  return elegida;
}

function prosa(linea: string) {
  const cabecera = linea.trimStart().normalize('NFC');
  return linea.trim() && !/[\t|]/.test(linea) && !/^\s*(tabla|cuadro)\b/i.test(linea)
    && !/^\s*[\d.,%€ +-]+$/.test(linea)
    && !/^(año|concepto|fecha|grupo|tramo|importe)\s+(importe|cuantía|tipo|valor|euros)(?![\p{L}\p{M}\p{N}_])/iu.test(cabecera);
}

function cotejar(p: Pasaje, elegida: ReturnType<typeof elegir>) {
  const { texto, ...datos } = elegida;
  const { ordinal, parrafo, cita, literal, funcion, huella, ...esperados } = p;
  exigir(igual(datos, esperados), 'redaccion');
  const bytes = Buffer.from(texto);
  exigir(createHash('sha256').update(bytes).digest('hex') === huella, 'huella');
  const lineas = texto.split('\n');
  const linea = lineas[ordinal - 1];
  exigir(linea && prosa(linea), 'parrafo');
  const desde = Buffer.byteLength(lineas.slice(0, ordinal - 1).join('\n')) + (ordinal === 1 ? 0 : 1);
  const hasta = desde + Buffer.byteLength(linea);
  exigir(igual(parrafo, [desde, hasta]), 'parrafo');
  // La igualdad binaria con un literal Unicode bien formado impide
  // aceptar un corte multibyte incluso si el literal contiene U+FFFD.
  const [a, b] = cita;
  exigir(desde <= a && a < b && b <= hasta && bytes.subarray(a, b).equals(Buffer.from(literal)), 'pasaje');
  exigir(texto.indexOf(literal) === texto.lastIndexOf(literal), 'literal');
  const { norma, bloque, redaccion, disposicion } = datos;
  return { norma, bloque, redaccion, disposicion, funcion, literal };
}

type Caso = Extract<ReferenciaValidada, { regla: string }>;
type Fila = Regla['filas'][number];
type Escenario = Pick<Fila, 'valor'> & { pasajes: Pasaje[]; anclas?: Fila['anclas'] };

function revisar(ref: Caso, r: Regla) {
  exigir(r.codigo === ref.regla, 'regla');
  exigir(igual(r.hechos, ref.hechos) && r.fechaHecho === ref.fechaHecho, 'hechos');
  exigir(!Object.hasOwn(r.hechos, 'fechaHecho'), 'fecha');
  const campo = ref.decision === 'responder' ? null : ref.campo;
  exigir(campo === r.campo && (campo === null || !Object.hasOwn(r.hechos, campo)), 'campo');
  // La fecha selecciona redacciones, por lo que su dato efectivo es null.
  const conclusiones = new Map<string, ReturnType<typeof comparar>>();
  for (const { dato, soportes, valor } of r.filas) {
    const identidades = soportes.map(s => JSON.stringify(identidad(s))).sort();
    const clave = JSON.stringify([campo === 'fechaHecho' ? null : dato, identidades]);
    const conclusion = comparar(valor);
    const anterior = conclusiones.get(clave);
    exigir(anterior === undefined || igual(anterior, conclusion), 'regla');
    conclusiones.set(clave, conclusion);
  }
  return r;
}

function contrastarVigencia({ valor, pasajes }: Escenario, fecha: string) {
  if (valor.tipo !== 'vigencia') return;
  const efecto = valor.estado === 'derogado' ? 'deroga' : 'inicio';
  exigir(valor.fecha === fecha && valor.efecto === efecto, 'vigencia');
  exigir(pasajes.some(p => p.actos.some(a =>
    a.disposicion === valor.disposicion && a.efecto === efecto && a.fecha <= fecha)), 'disposicion');
}

type CopiaFija = LectorCopia & Pick<Contratos, 'respuesta'> & { bloques: Map<string, Version[]> };

async function resolver(copia: CopiaFija, p: Pasaje, fecha: string) {
  exigir(copia.inventario.includes(p.norma), 'inventario');
  const clave = JSON.stringify([p.norma, p.bloque]);
  const versiones = copia.bloques.get(clave);
  if (versiones) return cotejar(p, elegir(versiones, p, fecha));
  let raw: unknown;
  try {
    raw = await copia.leer(p.norma, p.bloque);
  } catch {
    throw new Error('lectura');
  }
  const bloque = analizar(copia.respuesta, raw, 'copia');
  exigir(bloque.instantanea === copia.instantanea, 'copia');
  copia.bloques.set(clave, bloque.versiones);
  return cotejar(p, elegir(bloque.versiones, p, fecha));
}

function identidad({ norma, bloque, redaccion, disposicion }: Fila['soportes'][number]) {
  return [norma, bloque, redaccion, disposicion];
}

async function ejecutar(r: Regla, dato: string | null, caso: Escenario, copia: CopiaFija) {
  const temporal = r.campo === 'fechaHecho';
  const fecha = temporal ? analizar(z.iso.date(), dato, 'fecha') : r.fechaHecho ?? r.entrada.fecha_referencia;
  const soportes: Regla['filas'][number]['soportes'] = [];
  const vistos = new Set<string>();
  for (const p of caso.pasajes) {
    const clave = JSON.stringify([p.norma, p.bloque, p.redaccion, p.cita]);
    exigir(!vistos.has(clave), 'duplicado');
    vistos.add(clave);
    soportes.push(await resolver(copia, p, fecha));
  }
  const claves = soportes.map(identidad);
  const filas = r.filas.filter(f => f.dato === (temporal ? null : dato)
    && igual(f.soportes.map(identidad), claves));
  const [fila] = filas;
  exigir(fila && filas.length === 1, 'regla');
  exigir(igual(fila.soportes, soportes), 'soportes');
  exigir(Object.values(fila.anclas).every(i => i <= soportes.length), 'anclas');
  // En una alternativa con un solo pasaje todas las posiciones son implícitamente 1.
  if (caso.anclas || (r.decision === 'aclarar' && soportes.length > 1)) {
    exigir(igual(caso.anclas, fila.anclas), 'anclas');
  }
  exigir(igual(fila.valor, caso.valor), 'conclusion');
  contrastarVigencia(caso, fecha);
  return fila.valor;
}

function comparar(v: Escenario['valor']) {
  if (v.tipo !== 'cifra') return v;
  const [entero, fraccion] = v.decimal.split('.');
  const decimales = fraccion?.replace(/0+$/, '') || '';
  return { ...v, decimal: decimales ? [entero, decimales] : BigInt(entero!) };
}

async function comprobarCaso(ref: Caso, r: Regla, copia: CopiaFija) {
  exigir(r.campo !== 'fechaHecho' || ref.fechaHecho === null, 'fecha');
  if (ref.decision === 'rectificar') {
    exigir(ref.original !== ref.falso && ref.original === r.original && ref.falso === r.falso, 'premisa');
    await ejecutar(r, ref.original, ref, copia);
    return;
  }
  exigir(r.original === null && r.falso === undefined, 'premisa');
  if (ref.decision === 'responder') {
    await ejecutar(r, null, ref, copia);
    return;
  }
  const [a, b] = ref.alternativas;
  // Comparar las claves con multiplicidad sin alterar el orden de los pasajes entregados.
  const claves = (e: Escenario) => e.pasajes.map(p => JSON.stringify([p.norma, p.bloque])).sort();
  exigir(igual(claves(a), claves(b)), 'clave');
  exigir(a.dato !== b.dato, 'alternativas');
  const primera = await ejecutar(r, a.dato, a, copia);
  const segunda = await ejecutar(r, b.dato, b, copia);
  exigir(!igual(comparar(primera), comparar(segunda)), 'conclusion');
}

function indexar<T extends { id: string }>(lista: T[]) {
  const mapa = new Map(lista.map(x => [x.id, x]));
  exigir(mapa.size === lista.length, 'duplicado');
  return mapa;
}

export async function validarLote(entradas: readonly unknown[], referencias: readonly unknown[],
  copia: LectorCopia): Promise<ReferenciaValidada[]> {
  const { sello, publica, privada, revisada, norma, respuesta } = crearContratos();
  const contexto = analizar(z.object(sello), copia, 'copia');
  const inventario = analizar(z.array(norma).min(1), proteger('inventario', () => copia.inventario), 'inventario');
  const leer = proteger('lectura', () => copia.leer.bind(copia));
  const reglasRaw = proteger('regla', () => copia.reglas);
  const fija = { ...contexto, respuesta, leer, inventario, reglas: reglasRaw, bloques: new Map<string, Version[]>() };
  const publicas = indexar(entradas.map(raw => analizar(publica, raw, 'entrada')));
  const privadas = indexar(referencias.map(raw => analizar(privada, raw, 'referencia')));
  exigir(publicas.size === privadas.size, 'cantidad');
  const reglas = analizar(z.array(revisada), fija.reglas, 'regla');
  const pares = Array.from(publicas.values(), entrada => {
    const ref = privadas.get(entrada.id);
    exigir(ref && ref.fecha_referencia === entrada.fecha_referencia, 'correspondencia');
    exigir(ref.instantanea === contexto.instantanea, 'instantanea');
    const candidatas = reglas.filter(r => igual(r.entrada, entrada));
    const [r] = candidatas;
    exigir(r && candidatas.length === 1, 'regla');
    exigir(r.decision === ref.decision, 'decision');
    if (r.decision === 'fuera' && ref.decision === 'fuera') {
      exigir(r.norma === ref.norma && !inventario.includes(r.norma), 'inventario');
    }
    return { ref, r };
  });
  for (const { ref, r } of pares) {
    if ('regla' in ref && 'filas' in r) await comprobarCaso(ref, revisar(ref, r), fija);
  }
  return pares.map(par => par.ref);
}

export async function validarReferencia(entrada: EntradaPublica, raw: unknown, copia: LectorCopia): Promise<ReferenciaValidada> {
  const [ref] = await validarLote([entrada], [raw], copia);
  return ref!;
}

const marcasDeInstancia = [
  Array.isArray, types.isMap, types.isSet, types.isDate, types.isWeakMap, types.isWeakSet,
  types.isRegExp, types.isPromise, types.isNativeError, types.isBoxedPrimitive,
  types.isAnyArrayBuffer, types.isArrayBufferView, types.isArgumentsObject, types.isGeneratorObject,
  types.isMapIterator, types.isSetIterator, types.isModuleNamespaceObject, types.isExternal,
];

function esPrototipoDeInstancia(prototipo: object): boolean {
  const descriptor = Object.getOwnPropertyDescriptor(prototipo, 'constructor');
  if (!descriptor || !Object.hasOwn(descriptor, 'value')) return false;
  const constructor: unknown = descriptor.value;
  if (typeof constructor !== 'function') return false;
  // El Object nativo tiene la misma representación en todos los contextos.
  return Function.prototype.toString.call(constructor) !== Function.prototype.toString.call(Object)
    || Object.getOwnPropertyDescriptor(constructor, 'prototype')?.value !== prototipo;
}

function esMapaDeHechos(mapa: unknown): mapa is object {
  if (typeof mapa !== 'object' || mapa === null || types.isProxy(mapa)) return false;
  if (marcasDeInstancia.some(tieneMarca => tieneMarca(mapa))) return false;
  for (let prototipo: object | null = Object.getPrototypeOf(mapa); prototipo !== null;
    prototipo = Object.getPrototypeOf(prototipo)) {
    if (types.isProxy(prototipo) || esPrototipoDeInstancia(prototipo)) return false;
  }
  return true;
}

function copiarHechos(mapa: unknown): Record<string, string> | undefined {
  if (!esMapaDeHechos(mapa)) return undefined;
  // Zod consulta constructor y omite __proto__ al analizar un registro.
  const descriptores = Object.getOwnPropertyDescriptors(mapa);
  const copia: Record<string, string> = Object.create(null);
  for (const clave of Reflect.ownKeys(descriptores)) {
    const descriptor = Reflect.get(descriptores, clave) as PropertyDescriptor;
    if (clave === '__proto__' || !Object.hasOwn(descriptor, 'value')) return undefined;
    if (!descriptor.enumerable) continue;
    if (typeof clave !== 'string' || typeof descriptor.value !== 'string') return undefined;
    copia[clave] = descriptor.value;
  }
  // Solo tras descartar proxies, accesores y valores enumerables que no sean texto.
  // Algunos nativos sin prototipo conservan su tipo al clonarse. Comparamos en el
  // entorno del clon, sin pretender detectar todo estado privado de clases arbitrarias.
  // El cotejo usa exclusivamente la copia de los descriptores.
  try {
    if (Object.getPrototypeOf(structuredClone(mapa)) !== Object.getPrototypeOf(structuredClone({}))) {
      return undefined;
    }
  } catch {
    return undefined;
  }
  return copia;
}
