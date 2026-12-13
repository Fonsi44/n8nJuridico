import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, openAsBlob } from 'node:fs';
import { mkdir, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { setTimeout as pausa } from 'node:timers/promises';

const MODELO = 'text-embedding-3-large';
const DIMENSIONES = 3072;
const MAX_ENTRADAS = 50_000;
const MAX_BYTES = 200_000_000;
const PRECIO_NANODOLARES = 65;
const TERMINALES = ['completed', 'expired', 'failed', 'cancelled'];
const ACTIVOS = ['validating', 'in_progress', 'finalizing', 'cancelling'];

interface Config {
  entrada: string;
  directorio: string;
  clave: string;
  topeUsd: number;
  modelo?: string;
  limite?: number;
  fetch?: typeof fetch;
  esperar?: () => Promise<void>;
  signal?: AbortSignal;
  progreso?: (nombre: string, estado: string, tokensReales: number, costeUsd: number) => void;
}

interface Peticion {
  custom_id: string;
  body: { input: string };
}

interface Intento {
  nombre: string;
  entrada?: string;
  tokens: number;
  fichero?: string;
  lote?: string;
  creacion?: string;
  estado?: string;
  tokensReales?: number;
  tokensPendientes?: number;
  rechazoCola?: boolean;
}

interface Lote {
  base: string;
  tokens: number;
  intentos: Intento[];
}

interface Estado {
  modelo: string;
  huella: string;
  lotes: Lote[];
  error?: string;
}

interface RespuestaLote {
  id: string;
  status: string;
  output_file_id?: string | null;
  error_file_id?: string | null;
  input_file_id: string;
  errors?: unknown;
}

interface FilaSalida {
  custom_id: string;
  response?: {
    status_code: number;
    body?: {
      data?: { embedding?: string }[];
      usage?: { total_tokens: number };
      error?: { code?: string };
    };
  } | null;
  error?: { code?: string } | null;
}

function sha256(texto: string) {
  return createHash('sha256').update(texto).digest('hex');
}

function estimar(texto: string) {
  return Math.ceil(Buffer.byteLength(texto) / 3);
}

function json<T>(linea: string, origen: string): T {
  try {
    return JSON.parse(linea) as T;
  } catch {
    throw new Error(`JSON inválido en ${origen}`);
  }
}

function costeUsd(tokens: number) {
  return tokens * PRECIO_NANODOLARES / 1e9;
}

function comprobarTope(tokens: number, topeUsd: number) {
  const coste = costeUsd(tokens);
  if (coste > topeUsd) throw new Error(`Coste previsto ${coste} USD supera el tope de ${topeUsd} USD`);
}

function lineas(input: Readable) {
  const lector = createInterface({ input, crlfDelay: Infinity });
  lector.once('close', () => input.destroy());
  return lector;
}

async function* seleccion(config: Config, identidad: ReturnType<typeof createHash>) {
  let numero = 0;
  for await (const linea of lineas(createReadStream(config.entrada))) {
    config.signal?.throwIfAborted();
    identidad.update(linea).update('\n');
    yield { linea, numero: ++numero };
    if (numero === config.limite) break;
  }
}

function leerTrozo(linea: string, numero: number) {
  const trozo = json<{ texto: string; sha256: string }>(linea, `trozo ${numero}`);
  if (typeof trozo?.texto !== 'string' || trozo.texto.length === 0 || Buffer.byteLength(trozo.texto) > 8000 ||
      trozo.sha256 !== sha256(trozo.texto)) {
    throw new Error(`Texto o huella inválidos en trozo ${numero}`);
  }
  return trozo;
}

async function preparar(config: Config, modelo: string, previo?: Estado): Promise<Estado> {
  const identidad = createHash('sha256');
  const vistas = new Set<string>();
  const lotes: Lote[] = [];
  let bloque: string[] = [];
  let bytes = 0;
  let tokens = 0;

  async function volcar() {
    const base = `lote-${lotes.length + 1}`;
    await writeFile(join(config.directorio, base + '.entrada.jsonl'), bloque.join(''));
    lotes.push({ base, tokens, intentos: [] });
    bloque = [];
    bytes = 0;
    tokens = 0;
  }

  for await (const { linea, numero } of seleccion(config, identidad)) {
    if (previo) continue;
    const trozo = leerTrozo(linea, numero);
    if (vistas.has(trozo.sha256)) continue;
    vistas.add(trozo.sha256);
    const peticion = JSON.stringify({
      custom_id: trozo.sha256, method: 'POST', url: '/v1/embeddings',
      body: { model: modelo, input: trozo.texto, dimensions: DIMENSIONES, encoding_format: 'base64' },
    }) + '\n';
    const tamano = Buffer.byteLength(peticion);
    if (bloque.length === MAX_ENTRADAS || bytes + tamano > MAX_BYTES) await volcar();
    bloque.push(peticion);
    bytes += tamano;
    tokens += estimar(trozo.texto);
  }

  const huella = identidad.digest('hex');
  if (previo) {
    if (previo.huella !== huella || previo.modelo !== modelo) throw new Error('La selección o el modelo difieren del estado guardado');
    return previo;
  }
  comprobarTope(tokens + lotes.reduce((total, lote) => total + lote.tokens, 0), config.topeUsd);
  if (bloque.length) await volcar();
  return { modelo, huella, lotes };
}

function colaLlena(datos: unknown) {
  const texto = JSON.stringify(datos) ?? '';
  return /(?:enqueued|queue).{0,80}(?:limit|full)|(?:limit|exceed).{0,80}(?:enqueued|queue)|(?:enqueued_token_limit|token_limit_exceeded)/i.test(texto);
}

class ErrorHttp extends Error {
  constructor(operacion: string, readonly status: number, readonly cola: boolean) {
    super(`${operacion}: HTTP ${status}`);
  }
}

function apiPara(config: Config) {
  return async (ruta: string, operacion: string, init?: RequestInit) => {
    config.signal?.throwIfAborted();
    let respuesta: Response;
    try {
      respuesta = await (config.fetch ?? fetch)(`https://api.openai.com/v1${ruta}`, {
        signal: config.signal, ...init, headers: { authorization: `Bearer ${config.clave}`, ...init?.headers },
      });
    } catch {
      throw new Error(`${operacion}: fallo de transporte`);
    }
    if (!respuesta.ok) {
      const detalle = await respuesta.text();
      throw new ErrorHttp(operacion, respuesta.status, [400, 429].includes(respuesta.status) && colaLlena(detalle));
    }
    return respuesta;
  };
}

function idApi(id: string) {
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) throw new Error('Identificador de OpenAI inválido');
  return id;
}

async function datosApi<T>(respuesta: Response): Promise<T> {
  return json<T>(await respuesta.text(), 'respuesta de OpenAI');
}

type Api = ReturnType<typeof apiPara>;

async function reconciliar(api: Api, intento: Intento) {
  let consulta = '?limit=100';
  for (;;) {
    const pagina = await datosApi<{
      data: (RespuestaLote & { metadata?: { n8njuridico?: string } })[];
      has_more: boolean;
      last_id: string;
    }>(await api('/batches' + consulta, 'listar lotes'));
    const lote = pagina.data.find(item => item.metadata?.n8njuridico === intento.creacion &&
      item.input_file_id === intento.fichero);
    if (lote) return idApi(lote.id);
    if (!pagina.has_more) throw new Error('Creación indeterminada: no se encontró el lote por sus metadatos');
    consulta = `?limit=100&after=${idApi(pagina.last_id)}`;
  }
}

type Guardar = () => Promise<void>;

async function enviar(api: Api, ruta: string, intento: Intento, guardar: Guardar) {
  if (!intento.fichero) {
    const form = new FormData();
    form.set('purpose', 'batch');
    form.set('file', await openAsBlob(ruta), intento.nombre + '.jsonl');
    const fichero = await datosApi<{ id: string }>(await api('/files', 'subir fichero', { method: 'POST', body: form }));
    intento.fichero = idApi(fichero.id);
    await guardar();
  }
  intento.creacion = randomUUID();
  await guardar();
  try {
    const lote = await datosApi<RespuestaLote>(await api('/batches', 'crear lote', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        input_file_id: intento.fichero, endpoint: '/v1/embeddings', completion_window: '24h',
        metadata: { n8njuridico: intento.creacion },
      }),
    }));
    intento.lote = idApi(lote.id);
    intento.estado = lote.status;
    await guardar();
    return true;
  } catch (error) {
    // Solo un rechazo explícito permite volver a emitir el POST.
    if (error instanceof ErrorHttp && error.status < 500 && error.status !== 408) {
      delete intento.creacion;
      await guardar();
      if (error.cola) return false;
    }
    throw error;
  }
}

async function* filasApi(api: Api, lote: RespuestaLote): AsyncGenerator<FilaSalida> {
  for (const id of [lote.output_file_id, lote.error_file_id]) {
    if (!id) continue;
    const respuesta = await api(`/files/${idApi(id)}/content`, 'descargar fichero');
    if (!respuesta.body) throw new Error('Descarga sin cuerpo');
    const flujo = Readable.from(respuesta.body);
    for await (const linea of lineas(flujo)) yield json<FilaSalida>(linea, 'salida del lote');
  }
}

function vectorFila(fila: FilaSalida) {
  const { response, error } = fila;
  if (error || response?.status_code !== 200) return undefined;
  const base64 = response.body?.data?.[0]?.embedding;
  if (typeof base64 !== 'string') throw new Error('Embedding ausente');
  const vector = Buffer.from(base64, 'base64');
  if (vector.length !== DIMENSIONES * 4 || vector.toString('base64') !== base64) {
    throw new Error('Embedding base64 inválido');
  }
  return vector;
}

function usoFila(fila: FilaSalida, conVector: boolean) {
  const uso = fila.response?.body?.usage?.total_tokens;
  if (!conVector && uso === undefined) return 0;
  if (typeof uso !== 'number' || !Number.isSafeInteger(uso) || uso < 0) throw new Error('Uso de tokens inválido');
  return uso;
}

function errorFila(fila: FilaSalida) {
  const codigo = fila.error?.code ?? fila.response?.body?.error?.code ?? null;
  return { sha256: fila.custom_id, codigo, http: fila.response?.status_code ?? null };
}

function ficheroTemporal(ruta: string) {
  const temporal = ruta + '.part';
  const bloque: Buffer[] = [];
  return {
    iniciar: () => writeFile(temporal, ''),
    agregar: (datos: Buffer) => bloque.push(datos),
    async vaciar() {
      await writeFile(temporal, Buffer.concat(bloque), { flag: 'a' });
      bloque.length = 0;
    },
    publicar: () => rename(temporal, ruta),
  };
}

async function huellasEsperadas(entrada: string) {
  const esperadas = new Map<string, number>();
  for await (const linea of lineas(createReadStream(entrada))) {
    const peticion = json<Peticion>(linea, 'entrada del lote');
    esperadas.set(peticion.custom_id, estimar(peticion.body.input));
  }
  return esperadas;
}

function rutaEntrada(dir: string, intento: Intento) {
  return join(dir, (intento.entrada ?? intento.nombre) + '.entrada.jsonl');
}

async function recoger(api: Api, dir: string, intento: Intento, lote: RespuestaLote) {
  const prefijo = join(dir, intento.nombre);
  const esperadas = await huellasEsperadas(rutaEntrada(dir, intento));
  const bin = ficheroTemporal(prefijo + '.f32');
  const huellas = ficheroTemporal(prefijo + '.huellas.jsonl');
  const errores = ficheroTemporal(prefijo + '.errores.jsonl');
  const ficheros = [bin, huellas, errores];
  let reales = 0;
  let pendientes = intento.tokens;
  let enMemoria = 0;
  async function vaciar() {
    for (const fichero of ficheros) await fichero.vaciar();
    enMemoria = 0;
  }
  for (const fichero of ficheros) await fichero.iniciar();
  for await (const fila of filasApi(api, lote)) {
    const id = fila.custom_id;
    const estimados = esperadas.get(id);
    if (estimados === undefined) throw new Error('Huella desconocida o duplicada en la salida de OpenAI');
    esperadas.delete(id);
    const vector = vectorFila(fila);
    reales += usoFila(fila, Boolean(vector));
    if (vector) {
      pendientes -= estimados;
      bin.agregar(vector);
      huellas.agregar(Buffer.from(JSON.stringify({ sha256: id }) + '\n'));
    } else {
      errores.agregar(Buffer.from(JSON.stringify(errorFila(fila)) + '\n'));
    }
    enMemoria++;
    if (enMemoria === 128) await vaciar();
  }
  if (lote.status === 'completed' && esperadas.size !== 0) throw new Error('Salida incompleta para lote completado');
  await vaciar();
  for (const fichero of ficheros) await fichero.publicar();
  intento.tokensReales = reales;
  intento.tokensPendientes = lote.status === 'completed' ? 0 : pendientes;
}

async function nuevoIntento(dir: string, lote: Lote): Promise<Intento> {
  const anterior = lote.intentos.at(-1);
  if (!anterior) return { nombre: lote.base, tokens: lote.tokens };
  const nombre = `${lote.base}-reintento-${lote.intentos.length}`;
  if (anterior.rechazoCola && anterior.tokensReales === 0 && anterior.tokensPendientes === anterior.tokens) {
    return { nombre, tokens: anterior.tokens, entrada: anterior.entrada ?? anterior.nombre, fichero: anterior.fichero };
  }
  const existentes = new Set<string>();
  for await (const linea of lineas(createReadStream(join(dir, anterior.nombre + '.huellas.jsonl')))) {
    existentes.add(json<{ sha256: string }>(linea, 'huellas guardadas').sha256);
  }
  const destino = await open(join(dir, nombre + '.entrada.jsonl'), 'w');
  try {
    for await (const linea of lineas(createReadStream(rutaEntrada(dir, anterior)))) {
      if (!existentes.has(json<Peticion>(linea, 'entrada del lote').custom_id)) await destino.writeFile(linea + '\n');
    }
  } finally {
    await destino.close();
  }
  return { nombre, tokens: anterior.tokensPendientes! };
}

function balance(estado: Estado) {
  let reales = 0;
  let pendientes = 0;
  let estimados = 0;
  for (const lote of estado.lotes) {
    estimados += lote.tokens;
    reales += lote.intentos.reduce((suma, intento) => suma + (intento.tokensReales ?? 0), 0);
    const ultimo = lote.intentos.at(-1);
    pendientes += ultimo?.tokensPendientes ?? ultimo?.tokens ?? lote.tokens;
  }
  return { reales, pendientes, estimados };
}

function controlLiquidacion(config: Config, estado: Estado) {
  let avisados = 0;
  return (nombre?: string, status?: string) => {
    const { reales, estimados } = balance(estado);
    const coste = costeUsd(reales);
    if (nombre && status) config.progreso?.(nombre, status, reales, coste);
    if (coste > config.topeUsd) {
      throw new Error(`Coste real ${coste} USD supera el tope de ${config.topeUsd} USD (${reales} tokens reales, ${estimados} estimados)`);
    }
    if (reales > estimados && reales !== avisados) {
      console.warn(`Aviso: ${reales} tokens reales superan los ${estimados} estimados`);
      avisados = reales;
    }
  };
}

type Liquidar = ReturnType<typeof controlLiquidacion>;

async function consultar(api: Api, dir: string, lote: Lote, guardar: Guardar, liquidar: Liquidar) {
  const intento = lote.intentos.at(-1);
  if (!intento?.lote || intento.tokensReales !== undefined) return;
  const remoto = await datosApi<RespuestaLote>(await api(`/batches/${intento.lote}`, 'consultar lote'));
  intento.estado = remoto.status;
  if (TERMINALES.includes(remoto.status)) {
    await recoger(api, dir, intento, remoto);
    intento.rechazoCola = remoto.status === 'failed' && colaLlena(remoto.errors);
    await guardar();
    liquidar(intento.nombre, remoto.status);
    return intento.rechazoCola ? 'cola' : undefined;
  }
  if (!ACTIVOS.includes(remoto.status)) throw new Error('Estado de lote desconocido');
  await guardar();
  return 'activo';
}

async function despachar(api: Api, config: Config, estado: Estado, lote: Lote, guardar: Guardar, reemplazos: Set<Lote>) {
  let intento = lote.intentos.at(-1);
  if (intento?.lote) {
    if (intento.tokensReales === undefined || intento.tokensPendientes === 0) return;
    if (reemplazos.has(lote)) throw new Error(`El reemplazo de ${lote.base} terminó con huellas pendientes`);
    reemplazos.add(lote);
    intento = undefined;
  }
  const { reales, pendientes } = balance(estado);
  comprobarTope(reales + pendientes, config.topeUsd);
  if (!intento) {
    intento = await nuevoIntento(config.directorio, lote);
    lote.intentos.push(intento);
    await guardar();
  }
  return await enviar(api, rutaEntrada(config.directorio, intento), intento, guardar)
    ? 'enviado' : 'cola';
}

async function reconciliarPendientes(api: Api, estado: Estado, guardar: Guardar) {
  // Reconcilia todas las creaciones indeterminadas antes de iniciar nuevos trabajos.
  for (const lote of estado.lotes) {
    const intento = lote.intentos.at(-1);
    if (intento?.creacion && !intento.lote) {
      intento.lote = await reconciliar(api, intento);
      await guardar();
    }
  }
}

async function consultarPendientes(api: Api, dir: string, estado: Estado, guardar: Guardar, reemplazos: Set<Lote>, liquidar: Liquidar) {
  let activo = false;
  let cola = false;
  for (const lote of estado.lotes) {
    const consulta = await consultar(api, dir, lote, guardar, liquidar);
    activo ||= consulta === 'activo';
    if (consulta === 'cola') {
      reemplazos.delete(lote);
      cola = true;
    }
  }
  return { activo, cola };
}

async function despacharPendientes(api: Api, config: Config, estado: Estado, guardar: Guardar, reemplazos: Set<Lote>) {
  let enviado = false;
  for (const lote of estado.lotes) {
    const envio = await despachar(api, config, estado, lote, guardar, reemplazos);
    if (envio === 'cola') return 'cola';
    enviado ||= envio === 'enviado';
  }
  return enviado ? 'enviado' : undefined;
}

async function ejecutar(config: Config, estado: Estado, guardar: Guardar) {
  const api = apiPara(config);
  const esperar = config.esperar ?? (() => pausa(30_000, undefined, { signal: config.signal }));
  const reemplazos = new Set<Lote>();
  const liquidar = controlLiquidacion(config, estado);
  liquidar();
  await reconciliarPendientes(api, estado, guardar);
  for (;;) {
    config.signal?.throwIfAborted();
    const { activo, cola } = await consultarPendientes(api, config.directorio, estado, guardar, reemplazos, liquidar);
    const envio = cola ? 'cola' : await despacharPendientes(api, config, estado, guardar, reemplazos);
    if (envio === 'enviado') continue;
    if (!activo && !envio) return liquidar();
    await esperar();
  }
}

function validarConfig(config: Config) {
  const modelo = config.modelo ?? MODELO;
  if (modelo !== MODELO) throw new Error('Modelo sin tarifa y dimensiones verificadas');
  if (!config.clave.trim()) throw new Error('Falta OPENAI_API_KEY');
  if (!Number.isFinite(config.topeUsd) || config.topeUsd <= 0) throw new Error('OPENAI_TOPE_USD debe ser un importe positivo');
  if (config.limite !== undefined && (!Number.isSafeInteger(config.limite) || config.limite < 1)) {
    throw new Error('--limite requiere un entero positivo');
  }
  return modelo;
}

export async function embeber(config: Config) {
  const modelo = validarConfig(config);
  await mkdir(config.directorio, { recursive: true, mode: 0o700 });
  const ruta = join(config.directorio, 'estado.json');
  const candado = join(config.directorio, 'ejecucion.lock');
  const bloqueo = await open(candado, 'wx', 0o600).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'EEXIST') throw error;
    throw new Error(`Hay un candado en ${candado}; comprueba el PID guardado antes de retirarlo`);
  });
  try {
    await bloqueo.writeFile(String(process.pid));
    const texto = await readFile(ruta, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error;
    });
    const estado = await preparar(config, modelo, texto === undefined ? undefined : json<Estado>(texto, 'estado'));
    async function guardar() {
      await writeFile(ruta + '.part', JSON.stringify(estado, null, 2) + '\n');
      await rename(ruta + '.part', ruta);
    }
    delete estado.error;
    await guardar();
    try {
      await ejecutar(config, estado, guardar);
    } catch (error) {
      estado.error = String(error);
      await guardar();
      throw error;
    }
  } finally {
    await bloqueo.close();
    await rm(candado);
  }
}
