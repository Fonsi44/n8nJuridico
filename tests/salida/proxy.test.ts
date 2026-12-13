// NUEVO-PORQUE: conciliar por petición desde la aprobación hasta el inicio del transporte.
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { createServer, request } from 'node:http';
import { expect, test, vi } from 'vitest';
import { Aprobaciones } from '../../src/expediente/dominio/aprobacion';
import { compuesta, sha256 } from '../../src/expediente/dominio/huellas';
import { RegistroAutorizacionesEnMemoria } from '../../src/salida/autorizaciones';
import { conciliar, conciliarPeriodo, type MarcaPeticion } from '../../src/salida/conciliacion';
import { crearProxy, type RegistroObservaciones } from '../../src/salida/proxy';
import { crearEnvioPorProxy, crearPuerta, vigentePorId } from '../../src/salida/puerta';
import { RegistroEnMemoria } from '../../src/salida/registro';

const rutas = { anthropic: 'https://destino-a.invalid/', openai: 'https://destino-b.invalid/' };
const texto = 'TEXTO_SINTÉTICO 📝';
const cuerpo = Buffer.concat([Buffer.from('CUERPO_' + texto), Buffer.of(0xff, 0x80, 0)]);
const huellas = { pasaje: sha256(texto), diccionario: sha256('d'), politica: sha256('p'),
  detectores: sha256('v'), ocr: sha256('o') };
type Dependencias = Parameters<typeof crearProxy>[0];

function preparar(transporte: Dependencias['transportar'] = async () => ({ estado: 200 })) {
  const a = new Aprobaciones(['doc'], new Map([['id', { ...huellas, texto }]]));
  a.aprobar('id', texto, compuesta(huellas));
  const c = a.emitir('id');
  const autorizaciones = new RegistroAutorizacionesEnMemoria(vigentePorId);
  const registro = new RegistroEnMemoria();
  const consumir = vi.fn((id: string) => autorizaciones.consumir(id));
  const preparadas: MarcaPeticion[] = [];
  const iniciadas: MarcaPeticion[] = [];
  const observar = vi.fn(async (m: MarcaPeticion) => {
    await Promise.resolve();
    preparadas.push(m);
  });
  const resultado = vi.fn<RegistroObservaciones['resultado']>(async () => {});
  const observaciones = { observar, resultado, instantanea: async () => [...iniciadas] };
  // El receptor del ensayo distingue el inicio del intento de su preparación y de su resultado.
  const transportar = vi.fn(async (url: string, bytes: Uint8Array) => {
    const marca = preparadas.shift();
    if (!marca) throw new Error('Transporte sin observación previa');
    iniciadas.push(marca);
    return transporte(url, bytes);
  });
  const destinos = { ...rutas };
  const deps = { destinos, consumir, observaciones, vigentePorId, transportar };
  const real = crearProxy(deps);
  const proxy = vi.fn(real);
  const serializar = vi.fn(() => cuerpo);
  const coste = vi.fn(async () => 0.03);
  const enviar = crearEnvioPorProxy({ serializar, autorizaciones, proxy, coste });
  const puerta = crearPuerta(enviar, registro, a.vigente);
  const revocar = () => a.actualizar([], new Map());
  return { a, c, puerta, revocar, registro, coste, autorizaciones, deps, real, proxy, consumir,
    observar, resultado, observaciones, transportar, preparadas };
}

type Ensayo = ReturnType<typeof preparar>;

async function cotejar({ autorizaciones, observaciones, resultado }: Ensayo, conforme: boolean, faltantes: string[] = []) {
  const autorizadas = await autorizaciones.instantanea();
  const observadas = await observaciones.instantanea();
  const dictamen = await conciliarPeriodo(() => autorizaciones.instantanea(), () => observaciones.instantanea());
  expect(dictamen).toStrictEqual(conciliar(autorizadas, observadas));
  expect(dictamen).toStrictEqual({ conforme, faltantes, sobrantes: [], duplicadas: [], distintas: [] });
  const json = JSON.stringify([autorizadas, observadas, resultado.mock.calls]);
  expect(json).not.toMatch(/TEXTO_|CUERPO_|CABECERA_|https?:|\.invalid|authorization/i);
  const marca = { id: expect.any(String), destino: expect.any(String), bytes: expect.any(Number), sha256: expect.any(String) };
  expect(JSON.parse(json)).toStrictEqual([
    autorizadas.map(() => ({ marca, consumida: expect.any(Boolean) })),
    observadas.map(() => marca),
    resultado.mock.calls.map(() => [expect.any(String), expect.stringMatching(/^(confirmado|incierto)$/)]),
  ]);
  return { autorizadas, observadas };
}

async function falta(e: Ensayo, consumida: boolean) {
  const id = e.proxy.mock.calls[0]![0];
  const { autorizadas, observadas } = await cotejar(e, !consumida, [id]);
  expect(autorizadas).toEqual([{ marca: expect.objectContaining({ id }), consumida }]);
  expect(observadas).toEqual([]);
  expect(e.consumir.mock.calls).toEqual([[id]]);
  expect(e.transportar).not.toHaveBeenCalled();
  expect(e.resultado).not.toHaveBeenCalled();
  expect(e.coste).not.toHaveBeenCalled();
  expect(e.registro.entradas).toEqual([]);
}

test('exige exactamente dos destinos propios, incluso con claves ocultas o heredadas', () => {
  const { deps } = preparar();
  for (const destinos of [
    {}, { openai: rutas.openai }, { anthropic: rutas.anthropic },
    Object.create(rutas),
    { ...rutas, otro: rutas.openai }, { ...rutas, [Symbol()]: '' },
    Object.defineProperty({ ...rutas }, 'oculto', { value: rutas.anthropic }),
  ]) {
    expect(() => crearProxy({ ...deps, destinos })).toThrow('Mapa de destinos inválido');
  }
  const destinos = Object.assign(Object.create({ openai: rutas.openai }), { anthropic: rutas.anthropic, otro: '' });
  expect(() => crearProxy({ ...deps, destinos })).toThrow('Falta el destino');
});

test.each(['anthropic', 'openai'])('valida la URL HTTPS canónica de %s al construir', clave => {
  const { deps } = preparar();
  for (const valor of [null, 2, new URL(rutas.openai), 'TEXTO_URL_INCOMPLETA']) {
    expect(() => crearProxy({ ...deps, destinos: { ...rutas, [clave]: valor } })).toThrow(new Error('URL inválida'));
  }
  for (const valor of [
    'http://destino-a.invalid/',
    'https://nombre@destino-a.invalid/', 'https://:clave@destino-a.invalid/',
    rutas.openai + '?dato=1', rutas.openai + '#seccion', 'https://destino-a.invalid',
    'https://DESTINO-B.invalid/', 'https://destino-a.invalid:443/',
  ]) {
    expect(() => crearProxy({ ...deps, destinos: { ...rutas, [clave]: valor } })).toThrow(new Error('URL no permitida'));
  }
});

test('rechaza destinos ajenos, URL, objetos y propiedades heredadas antes de consumir', async () => {
  const e = preparar();
  for (const valor of ['__proto__', 'constructor', 'toString', rutas.openai, 'otro', ['openai'], null]) {
    await expect(e.real('id', valor as string, cuerpo)).rejects.toThrow('Destino inválido');
  }
  expect(e.consumir).not.toHaveBeenCalled();
  expect(e.observar).not.toHaveBeenCalled();
  expect(e.transportar).not.toHaveBeenCalled();
});

test('usa la copia validada con ambos destinos aunque cambie el mapa', async () => {
  const e = preparar();
  Object.assign(e.deps.destinos, { openai: rutas.anthropic, anthropic: rutas.openai });
  await e.puerta(e.c, 'openai');
  await e.puerta(e.c, 'anthropic');
  expect(e.transportar.mock.calls.map(([url]) => url)).toEqual([rutas.openai, rutas.anthropic]);
  await cotejar(e, true);
});

test('dos peticiones al mismo destino tienen marcas medidas, inmutables y sin contenido', async () => {
  const e = preparar();
  await e.puerta(e.c, 'openai');
  await e.puerta(e.c, 'openai');
  const ids = e.proxy.mock.calls.map(([id]) => id);
  expect(new Set(ids).size).toBe(2);
  const marcas = ids.map(id => ({ id, destino: 'openai', bytes: cuerpo.byteLength,
    sha256: createHash('sha256').update(cuerpo).digest('hex') }));
  const { autorizadas, observadas } = await cotejar(e, true);
  expect(autorizadas).toStrictEqual(marcas.map(marca => ({ marca, consumida: true })));
  expect(observadas).toStrictEqual(marcas);
  expect(e.resultado.mock.calls).toStrictEqual(ids.map(id => [id, 'confirmado']));
  expect(e.consumir.mock.calls).toEqual(ids.map(id => [id]));
  expect(e.registro.entradas).toHaveLength(2);
  expect(e.registro.entradas[0]).toMatchObject({ huellas, coste: 0.03, bytes: Buffer.byteLength(texto) });
  for (const [i, marca] of observadas.entries()) {
    expect(Object.isFrozen(marca)).toBe(true);
    expect(marca).not.toBe(autorizadas[i]!.marca);
    const orden = [e.consumir, e.observar, e.transportar, e.resultado, e.coste].map(f => f.mock.invocationCallOrder[i]);
    expect(orden).toEqual([...orden].sort((a, b) => a! - b!));
  }
});

test('copia el Buffer compartido antes de esperar el consumo y conserva cada byte', async () => {
  const e = preparar();
  const compartido = Buffer.from(cuerpo);
  e.proxy.mockImplementationOnce((id, destino) => {
    const pendiente = e.real(id, destino, compartido);
    compartido.fill(0);
    return pendiente;
  });
  await e.puerta(e.c, 'openai');
  const enviados = e.transportar.mock.calls[0]![1];
  expect(enviados.buffer).not.toBe(compartido.buffer);
  expect(enviados).toStrictEqual(Uint8Array.from(cuerpo));
  await cotejar(e, true);
});

test.each(['id', 'huella', 'destino', 'longitud'])('discrepancia de %s consume sin observar', async diferencia => {
  const e = preparar();
  if (diferencia === 'id' || diferencia === 'longitud') {
    e.consumir.mockImplementationOnce(async id => {
      const m = (await e.autorizaciones.consumir(id))!;
      return diferencia === 'id' ? { ...m, id: '00000000-0000-4000-8000-000000000001' } : { ...m, bytes: m.bytes + 1 };
    });
  } else {
    e.proxy.mockImplementationOnce((id, destino, bytes) => {
      if (diferencia === 'huella') bytes[0] = bytes[0]! ^ 1;
      return e.real(id, diferencia === 'destino' ? 'anthropic' : destino, bytes);
    });
  }
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  expect(e.observar).not.toHaveBeenCalled();
  await falta(e, true);
});

test('un id desconocido devuelve null y no crea historial', async () => {
  const e = preparar();
  await expect(e.real('00000000-0000-4000-8000-000000000001', 'openai', cuerpo)).rejects.toThrow();
  expect(e.consumir).toHaveResolvedWith(null);
  expect(e.observar).not.toHaveBeenCalled();
  expect(e.transportar).not.toHaveBeenCalled();
  expect(await cotejar(e, true)).toStrictEqual({ autorizadas: [], observadas: [] });
});

test('revocar antes de consumir deja un faltante sin consumo que no invalida', async () => {
  const e = preparar();
  e.proxy.mockImplementationOnce((...args) => {
    e.revocar();
    return e.real(...args);
  });
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  expect(e.consumir).toHaveResolvedWith(null);
  expect(e.observar).not.toHaveBeenCalled();
  await falta(e, false);
});

test('revocar durante observar deja la marca preparada y el consumo sin transporte', async () => {
  const e = preparar();
  e.observar.mockImplementationOnce(async m => {
    e.preparadas.push(m);
    await Promise.resolve();
    e.revocar();
  });
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  expect(e.preparadas).toHaveLength(1);
  await expect(e.proxy.mock.results[0]!.value).rejects.toThrow('Autorización no vigente');
  await falta(e, true);
});

test('el transporte empieza antes de la siguiente microtarea tras comprobar la vigencia', async () => {
  let activo = false;
  const e = preparar(async () => ({ estado: activo ? 200 : 400 }));
  const vigente = vi.fn((id: string) => {
    activo = vigentePorId(id);
    queueMicrotask(() => { activo = false; });
    return activo;
  });
  e.proxy.mockImplementationOnce(crearProxy({ ...e.deps, vigentePorId: vigente }));
  await e.puerta(e.c, 'openai');
  expect(vigente).toHaveBeenCalledExactlyOnceWith(e.proxy.mock.calls[0]![0]);
  expect(vigente).toHaveBeenCalledAfter(e.observar);
  await cotejar(e, true);
});

test('un valor verdadero de otro tipo no acredita la vigencia', async () => {
  const e = preparar();
  e.proxy.mockImplementationOnce(crearProxy({ ...e.deps, vigentePorId: () => 1 as unknown as boolean }));
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  await falta(e, true);
});

test.each(['consumo', 'observación', 'vigencia'])('un fallo de %s corta el envío y oculta el texto del error', async fase => {
  const e = preparar();
  const fallo = new Error(texto);
  if (fase === 'consumo') e.consumir.mockRejectedValueOnce(fallo);
  if (fase === 'observación') e.observar.mockRejectedValueOnce(fallo);
  if (fase === 'vigencia') e.proxy.mockImplementationOnce(crearProxy({ ...e.deps, vigentePorId: () => { throw fallo; } }));
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  const mensaje = fase === 'vigencia' ? 'Autorización no vigente' : 'Petición no autorizada u observación fallida';
  await expect(e.proxy.mock.results[0]!.value).rejects.toThrow(new Error(mensaje));
  expect(e.observar).toHaveBeenCalledTimes(fase === 'consumo' ? 0 : 1);
  await falta(e, fase !== 'consumo');
});

test.each([
  [199, false], [200, true], [299, true], [300, false], [302, false], [201.5, false],
  [undefined, false], [NaN, false], ['200', false],
] as const)('estado %s, solo un entero 2xx permite registrar coste', async (estado, confirmado) => {
  const e = preparar(async () => ({ estado: estado as number }));
  const envio = e.puerta(e.c, 'openai');
  if (confirmado) await envio;
  else await expect(envio).rejects.toThrow();
  const { observadas } = await cotejar(e, true);
  expect(observadas).toHaveLength(1);
  expect(e.transportar).toHaveBeenCalledTimes(1);
  expect(e.resultado.mock.calls).toStrictEqual([[observadas[0]!.id, confirmado ? 'confirmado' : 'incierto']]);
  expect(e.registro.entradas).toHaveLength(confirmado ? 1 : 0);
});

test.each(['excepción', 'respuesta perdida'])('transporte con %s se concilia como intento incierto', async modo => {
  const e = preparar(() => {
    if (modo === 'excepción') throw new Error(texto);
    return Promise.resolve(undefined!);
  });
  await expect(e.puerta(e.c, 'openai')).rejects.toThrow();
  await expect(e.proxy.mock.results[0]!.value).rejects.toThrow(new Error('Resultado incierto'));
  const { observadas } = await cotejar(e, true);
  expect(e.transportar).toHaveBeenCalledTimes(1);
  expect(e.resultado.mock.calls).toStrictEqual([[observadas[0]!.id, 'incierto']]);
  expect(e.coste).not.toHaveBeenCalled();
});

test.each(['éxito', 'fallo al confirmar', 'fallo al anotar incertidumbre'])(
  '%s impide reutilizar la misma autorización incluso dentro de la puerta', async caso => {
    const incierto = caso === 'fallo al anotar incertidumbre';
    const e = preparar(async () => ({ estado: incierto ? 500 : 200 }));
    if (caso !== 'éxito') e.resultado.mockRejectedValueOnce(new Error(texto));
    const repetir = vi.fn(e.real);
    e.proxy.mockImplementationOnce(async (...args) => {
      try {
        await e.real(...args);
      } finally {
        await expect(repetir(...args)).rejects.toThrow();
      }
    });
    const envio = e.puerta(e.c, 'openai');
    if (caso === 'éxito') await envio;
    else {
      await expect(envio).rejects.toThrow();
      await expect(e.proxy.mock.results[0]!.value).rejects.toThrow(new Error('No se pudo anotar el resultado'));
      expect(e.coste).not.toHaveBeenCalled();
    }
    const { observadas } = await cotejar(e, true);
    const id = observadas[0]!.id;
    expect(e.consumir.mock.calls).toEqual([[id], [id]]);
    expect(e.consumir).toHaveLastResolvedWith(null);
    expect(e.observar).toHaveBeenCalledTimes(1);
    expect(e.transportar).toHaveBeenCalledTimes(1);
    expect(e.resultado.mock.calls).toStrictEqual([[id, incierto ? 'incierto' : 'confirmado']]);
  },
);

test.each([200, 302])('POST local con estado %i recibe los bytes una vez y no sigue Location', async estado => {
  const host = '127.0.0.1';
  const recibidas: unknown[] = [];
  const servidor = createServer((req, res) => {
    const partes: Buffer[] = [];
    req.on('data', parte => partes.push(parte));
    req.on('end', () => {
      recibidas.push([req.method, req.url, req.headers['x-ensayo'], Buffer.concat(partes)]);
      if (estado === 302) res.setHeader('Location', '/segunda');
      res.writeHead(estado).end();
    });
  });
  try {
    servidor.listen(0, host);
    await once(servidor, 'listening');
    const direccion = servidor.address();
    if (!direccion || typeof direccion === 'string') throw new Error('Sin puerto local');
    const e = preparar((_url, bytes) => new Promise((resolve, reject) => {
      const req = request({ host, port: direccion.port, method: 'POST', path: '/primera',
        headers: { 'X-Ensayo': 'CABECERA_SINTETICA' } }, res => {
        res.on('end', () => resolve({ estado: res.statusCode! }));
        res.resume();
      });
      req.on('error', reject);
      req.end(bytes);
    }));
    const envio = e.puerta(e.c, 'openai');
    if (estado === 302) await expect(envio).rejects.toThrow();
    else await envio;
    expect(recibidas).toStrictEqual([['POST', '/primera', 'CABECERA_SINTETICA', cuerpo]]);
    const { observadas } = await cotejar(e, true);
    expect(e.transportar).toHaveBeenCalledExactlyOnceWith(rutas.openai, Uint8Array.from(cuerpo));
    expect(e.resultado.mock.calls).toStrictEqual([[observadas[0]!.id, estado === 302 ? 'incierto' : 'confirmado']]);
  } finally {
    await new Promise<void>(resolve => servidor.close(() => resolve()));
  }
});
