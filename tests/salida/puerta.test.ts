import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import { expect, expectTypeOf, test, vi } from 'vitest';
import { Aprobaciones } from '../../src/expediente/dominio/aprobacion';
import { compuesta, sha256 } from '../../src/expediente/dominio/huellas';
import { RegistroAutorizacionesEnMemoria } from '../../src/salida/autorizaciones';
import { conciliar, type MarcaPeticion } from '../../src/salida/conciliacion';
import type { ContenidoAprobado } from '../../src/salida/contenido-aprobado';
import { crearEnvioPorProxy, crearPuerta, vigentePorId } from '../../src/salida/puerta';
import { RegistroEnMemoria } from '../../src/salida/registro';

const texto = 'Seudónimo 📝';
const huellas = { pasaje: sha256(texto), diccionario: sha256('d'), politica: sha256('p'),
  detectores: sha256('v'), ocr: sha256('o') };
function preparar() {
  const a = new Aprobaciones(['doc'], new Map([['id', { ...huellas, texto }]]));
  a.aprobar('id', texto, compuesta(huellas));
  const registro = new RegistroEnMemoria();
  const enviar = vi.fn(async () => 0.02);
  const puerta = crearPuerta(enviar, registro, a.vigente);
  return { a, registro, enviar, puerta, c: a.emitir('id') };
}

test('la marca exige identidad real aunque el comprobador diga que sí', async () => {
  const { enviar, registro, c } = preparar();
  const puerta = crearPuerta(enviar, registro, () => true);
  expectTypeOf<string>().not.toMatchTypeOf<Parameters<typeof puerta>[0]>();
  const { id, huellas, texto } = c;
  expectTypeOf({ id, huellas, texto }).not.toMatchTypeOf<ContenidoAprobado>();
  for (const falso of [texto, { ...c }, Object.create(c)]) {
    await expect(puerta(falso as ContenidoAprobado, 'openai')).rejects.toThrow('Contenido no aprobado');
  }
  expect(enviar).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('comprueba la vigencia justo antes de llamar al puerto', async () => {
  const { a, enviar, registro, c, puerta } = preparar();
  a.actualizar(['doc', 'nuevo'], new Map([['id', huellas]]));
  await expect(puerta(c, 'openai')).rejects.toThrow('Contenido no aprobado');
  expect(enviar).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('solo registra metadatos, mide UTF-8 y conserva el historial', async () => {
  const { c, puerta, enviar, registro } = preparar();
  const destinos = ['anthropic', 'openai'] as const;
  for (const destino of destinos) await puerta(c, destino);
  expect(enviar.mock.calls).toEqual(destinos.map(destino => [destino, texto]));
  expect(JSON.stringify(registro.entradas)).not.toContain(texto);
  expect(registro.entradas).toEqual(destinos.map(destino => ({
    destino, huellas, bytes: Buffer.byteLength(texto), coste: 0.02,
  })));
  expect(Object.isFrozen(registro.entradas[0])).toBe(true);
  expect(Object.isFrozen(registro.entradas)).toBe(true);
});

test('rechaza destino libre y coste ajeno al contrato sin registrar texto', async () => {
  const { c, puerta, enviar, registro } = preparar();
  await expect(puerta(c, texto as 'openai')).rejects.toThrow('Destino inválido');
  expect(enviar).not.toHaveBeenCalled();
  for (const coste of [texto as unknown as number, NaN, Infinity, -1]) {
    enviar.mockResolvedValueOnce(coste);
    await expect(puerta(c, 'openai')).rejects.toThrow('Coste inválido');
  }
  enviar.mockResolvedValueOnce(0);
  await puerta(c, 'openai');
  expect(registro.entradas).toHaveLength(1);
  expect(registro.entradas[0]?.coste).toBe(0);
});

test('un comprobador asíncrono inyectado por error no autoriza el envío', async () => {
  const { c, enviar, registro } = preparar();
  const puerta = crearPuerta(enviar, registro, (async () => false) as unknown as () => boolean);
  await expect(puerta(c, 'openai')).rejects.toThrow('Contenido no aprobado');
  expect(enviar).not.toHaveBeenCalled();
});

test('el registro en memoria descarta campos extra y no guarda referencias mutables', () => {
  const registro = new RegistroEnMemoria();
  const dato = { destino: 'openai' as const, coste: 1, bytes: 42, texto, huellas: { ...huellas, texto } };
  registro.registrar(dato);
  dato.huellas.ocr = sha256('otro OCR');
  expect(JSON.stringify(registro.entradas)).not.toContain(texto);
  expect(registro.entradas).toEqual([{ destino: 'openai', coste: 1, bytes: 42, huellas }]);
});

function prepararProxy() {
  const { a, c, registro } = preparar();
  const vigente = vi.fn(a.vigente);
  const autorizaciones = new RegistroAutorizacionesEnMemoria(vigentePorId);
  const original = Buffer.of(0xff, 0x80, 0);
  const serializar = vi.fn(() => original);
  const proxy = vi.fn<Parameters<typeof crearEnvioPorProxy>[0]['proxy']>(async id => {
    if (!await autorizaciones.consumir(id)) throw new Error('Sin autorización');
  });
  const coste = vi.fn(async () => 0.03);
  const enviar = crearEnvioPorProxy({ serializar, autorizaciones, proxy, coste });
  const puerta = crearPuerta(enviar, registro, vigente);
  return { a, c, registro, vigente, autorizaciones, original, serializar, proxy, coste, enviar, puerta };
}

test('fuera de la puerta no hay vigencia ni se llega a serializar', async () => {
  const { enviar, serializar, autorizaciones, proxy } = prepararProxy();
  await expect(enviar('openai', texto)).rejects.toThrow(/^Petición no aprobada$/);
  expect(vigentePorId('id')).toBe(false);
  expect(serializar).not.toHaveBeenCalled();
  expect(await autorizaciones.instantanea()).toEqual([]);
  expect(proxy).not.toHaveBeenCalled();
});

test('rechaza la copia, una emisión sustituida y cambios de texto o destino en el puerto', async () => {
  const { a, c, puerta, enviar, registro, vigente, serializar, proxy } = prepararProxy();
  await expect(puerta({ ...c }, 'openai')).rejects.toThrow('Contenido no aprobado');
  a.aprobar('id', texto, compuesta(huellas));
  await expect(puerta(c, 'openai')).rejects.toThrow('Contenido no aprobado');
  const nueva = a.emitir('id');
  for (const desvio of [() => enviar('openai', texto + 'x'), () => enviar('anthropic', texto)]) {
    await expect(crearPuerta(desvio, registro, vigente)(nueva, 'openai')).rejects.toThrow();
  }
  expect(serializar).not.toHaveBeenCalled();
  expect(proxy).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('sustituir la aprobación durante la serialización impide insertar la marca', async () => {
  const { a, c, puerta, serializar, original, autorizaciones, proxy, registro } = prepararProxy();
  serializar.mockImplementation(() => {
    a.aprobar('id', texto, compuesta(huellas));
    return original;
  });
  await expect(puerta(c, 'openai')).rejects.toThrow('No se pudo completar el envío');
  expect(await autorizaciones.instantanea()).toEqual([]);
  expect(proxy).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('autoriza la copia binaria antes del proxy, espera el éxito y registra el coste al final', async () => {
  const { c, puerta, autorizaciones, original, serializar, proxy, coste, registro, vigente } = prepararProxy();
  const bytes = Uint8Array.from(original);
  const orden: string[] = [];
  const autorizar = autorizaciones.autorizar.bind(autorizaciones);
  vi.spyOn(autorizaciones, 'autorizar').mockImplementation(async marca => {
    expect(vigentePorId(marca.id)).toBe(true);
    original.fill(1);
    await Promise.resolve();
    await autorizar(marca);
    orden.push('autorizada');
  });
  let comprobar = () => true;
  proxy.mockImplementation(async (id, destino, cuerpo) => {
    orden.push('proxy');
    comprobar = AsyncLocalStorage.bind(() => vigentePorId(id));
    expect(id).toMatch(/^[a-f0-9-]{14}4[a-f0-9-]{21}$/);
    expect(destino).toBe('anthropic');
    expect(cuerpo).toEqual(bytes);
    const marca = await autorizaciones.consumir(id);
    expect(marca).toEqual({
      id, destino, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.byteLength,
    });
    orden.push('consumida');
  });
  coste.mockImplementation(async () => {
    expect(registro.entradas).toEqual([]);
    orden.push('coste');
    return 0.04;
  });
  await puerta(c, 'anthropic');
  expect(orden).toEqual(['autorizada', 'proxy', 'consumida', 'coste']);
  expect(serializar.mock.calls).toEqual([['anthropic', texto]]);
  expect(coste.mock.calls).toEqual([['anthropic', bytes]]);
  expect(registro.entradas).toEqual([{ destino: 'anthropic', huellas, bytes: Buffer.byteLength(texto), coste: 0.04 }]);
  expect(vigente).toHaveBeenCalledTimes(4);
  for (const [contenido] of vigente.mock.calls) expect(contenido).toBe(c);
  expect(comprobar()).toBe(false);
});

test('al volver del proxy el id ya caducó y el mismo contexto no permite repetir el envío', async () => {
  const { c, enviar, registro, vigente, proxy } = prepararProxy();
  const puerta = crearPuerta(async (destino, cuerpo) => {
    const coste = await enviar(destino, cuerpo);
    const [id] = proxy.mock.calls[0]!;
    expect(vigentePorId(id)).toBe(false);
    await expect(enviar(destino, cuerpo)).rejects.toThrow('Petición no aprobada');
    return coste;
  }, registro, vigente);
  await puerta(c, 'openai');
  expect(proxy).toHaveBeenCalledTimes(1);
});

test('una nueva petición del mismo texto recibe otro UUID y otra autorización', async () => {
  const { puerta, c, autorizaciones, proxy } = prepararProxy();
  await puerta(c, 'openai');
  await puerta(c, 'openai');
  const ids = proxy.mock.calls.map(([id]) => id);
  expect(new Set(ids).size).toBe(2);
  const historial = await autorizaciones.instantanea();
  expect(historial.map(a => a.marca.id)).toEqual(ids);
  expect(historial.map(a => a.consumida)).toEqual([true, true]);
});

test('dos aprobaciones simultáneas del mismo texto conservan su identidad y su propio id', async () => {
  const { c, a, registro, enviar, proxy, autorizaciones } = prepararProxy();
  const segunda = preparar();
  expect(segunda.c).not.toBe(c);
  const ids: string[] = [];
  const comprobaciones: boolean[][] = [];
  proxy.mockImplementation(async id => {
    ids.push(id);
    await Promise.resolve();
    comprobaciones.push(ids.map(vigentePorId));
    expect(await autorizaciones.consumir(id)).toMatchObject({ id });
  });
  await Promise.all([crearPuerta(enviar, registro, a.vigente)(c, 'openai'),
    crearPuerta(enviar, registro, segunda.a.vigente)(segunda.c, 'openai')]);
  expect(comprobaciones).toEqual([[true, false], [false, true]]);
  expect(ids.map(vigentePorId)).toEqual([false, false]);
  expect(registro.entradas).toHaveLength(2);
});

test('el mismo comprobador puede denegar el consumo aunque la entrada y la autorización sean válidas', async () => {
  const { c, puerta, vigente, proxy, autorizaciones, registro } = prepararProxy();
  const consumir = vi.spyOn(autorizaciones, 'consumir');
  proxy.mockImplementation(async id => {
    vigente.mockReturnValue(1 as unknown as boolean);
    if (!await autorizaciones.consumir(id)) throw new Error(texto);
  });
  await expect(puerta(c, 'openai')).rejects.toThrow('No se pudo completar el envío');
  expect(vigente).toHaveBeenCalledTimes(3);
  for (const [contenido] of vigente.mock.calls) expect(contenido).toBe(c);
  expect(await consumir.mock.results[0]?.value).toBeNull();
  expect(await autorizaciones.instantanea()).toMatchObject([{ consumida: false }]);
  expect(registro.entradas).toEqual([]);
});

test('si se revoca después de consumir, falta la observación y la conciliación no es conforme', async () => {
  const { c, a, puerta, proxy, autorizaciones, registro, coste } = prepararProxy();
  const observadas: MarcaPeticion[] = [];
  const transportar = vi.fn();
  proxy.mockImplementation(async id => {
    const marca = await autorizaciones.consumir(id);
    if (!marca) throw new Error();
    a.aprobar('id', texto, compuesta(huellas));
    if (!vigentePorId(id)) throw new Error('Revocada');
    observadas.push(marca);
    transportar();
  });
  await expect(puerta(c, 'openai')).rejects.toThrow('No se pudo completar el envío');
  expect(transportar).not.toHaveBeenCalled();
  expect(coste).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
  expect(observadas).toEqual([]);
  const historial = await autorizaciones.instantanea();
  expect(historial).toMatchObject([{ consumida: true }]);
  expect(conciliar(historial, observadas)).toMatchObject({ conforme: false, faltantes: [proxy.mock.calls[0]?.[0]] });
});

test.each(['serializar', 'autorizar', 'proxy', 'coste'])('si falla %s, oculta los datos y cierra el contexto', async fallo => {
  const { puerta, c, serializar, autorizaciones, proxy, coste, registro } = prepararProxy();
  const autorizar = autorizaciones.autorizar.bind(autorizaciones);
  const error = new Error(texto);
  let comprobar = () => false;
  const espia = vi.spyOn(autorizaciones, 'autorizar').mockImplementation(async marca => {
    comprobar = AsyncLocalStorage.bind(() => vigentePorId(marca.id));
    if (fallo === 'autorizar') throw error;
    await autorizar(marca);
  });
  if (fallo === 'serializar') serializar.mockImplementation(() => { throw error; });
  if (fallo === 'proxy') proxy.mockRejectedValue(error);
  if (fallo === 'coste') coste.mockRejectedValue(error);
  await expect(puerta(c, 'openai')).rejects.toThrow(/^No se pudo completar el envío$/);
  expect(serializar).toHaveBeenCalledTimes(1);
  expect(espia).toHaveBeenCalledTimes(fallo === 'serializar' ? 0 : 1);
  expect(proxy).toHaveBeenCalledTimes(['proxy', 'coste'].includes(fallo) ? 1 : 0);
  expect(coste).toHaveBeenCalledTimes(fallo === 'coste' ? 1 : 0);
  expect(registro.entradas).toEqual([]);
  expect(comprobar()).toBe(false);
});

test('una tarea que conserva la cadena asíncrona no puede iniciar un envío tras el cierre', async () => {
  const { c, enviar, registro, vigente, proxy } = prepararProxy();
  let diferido = () => enviar('openai', texto);
  const puerta = crearPuerta(async () => {
    diferido = AsyncLocalStorage.bind(diferido);
    throw new Error('Cancelada');
  }, registro, vigente);
  await expect(puerta(c, 'openai')).rejects.toThrow('Cancelada');
  await expect(diferido()).rejects.toThrow();
  expect(proxy).not.toHaveBeenCalled();
});
