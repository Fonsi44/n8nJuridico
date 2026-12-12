// NUEVO-PORQUE: carga y sincroniza una copia del BOE con un punto de avance durable.
import { setTimeout as pausa } from 'node:timers/promises';
import { z } from 'zod';
import { sourceUpdateDate } from '../../cache/repo';
import type { Block, NormaMeta } from '../../domain/types';
import { parseFullText, parseMetadata, parseSearch } from './parse';

const BASE = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada';
const esperaInicialMs = 1000;
const maxReintentos = 3;

export interface RepositorioCopiaBoe {
  fechaUltimaCopia(): Promise<Date | null>;
  revisionCopiada(id: string): Promise<string | null>;
  guardar(meta: NormaMeta, bloques: Block[]): Promise<boolean>;
  marcarCopia(inicio: Date): Promise<void>;
  bytesDisco(): Promise<number>;
}

interface OpcionesCopia {
  repo: RepositorioCopiaBoe;
  fetch: typeof globalThis.fetch;
  concurrencia?: number;
  timeoutMs?: number;
  ahora?: () => Date;
  dormir?: (ms: number, signal: AbortSignal) => Promise<void>;
}

class ErrorPeticion extends Error {
  constructor(readonly codigo: number | 'timeout' | 'red' | 'json') {
    super(`BOE: ${codigo}`);
  }
}

const respuestaFicha = z.object({ status: z.unknown(), data: z.unknown() });
const envoltorioFicha = z.object({ metadatos: z.unknown() });

function leerFicha(json: unknown): NormaMeta {
  const { status, data } = respuestaFicha.parse(json);
  const contenido = envoltorioFicha.safeParse(Array.isArray(data) ? data[0] : data);
  const datos = contenido.success ? contenido.data.metadatos : data;
  return parseMetadata({ status, data: Array.isArray(datos) ? datos : [datos] });
}

function fechaRevision(marca: string): Date {
  const fecha = sourceUpdateDate(marca);
  if (!fecha) throw new Error('Marca de actualización inválida: ' + marca);
  return fecha;
}

function desde(ultima: Date): string {
  // El filtro tiene precisión de día. Releer también el anterior cubre los bordes
  // de calendario y las actualizaciones publicadas durante la ejecución anterior.
  const solape = new Date(ultima);
  solape.setUTCDate(solape.getUTCDate() - 1);
  return solape.toISOString().slice(0, 10).replaceAll('-', '');
}

function puedeReintentar(codigo: ErrorPeticion['codigo']): boolean {
  return codigo === 'timeout' || (typeof codigo === 'number' && codigo >= 500 && codigo <= 599);
}

function rutaListado(modo: 'completa' | 'incremental', ultima: Date | null): string {
  const params = new URLSearchParams({ limit: '-1' });
  if (modo === 'incremental') {
    if (!ultima) throw new Error('Ejecuta una copia completa antes de sincronizar');
    params.set('from', desde(ultima));
  }
  return `?${params}`;
}

function validarConcurrencia(concurrencia: number) {
  if (!Number.isSafeInteger(concurrencia) || concurrencia < 1) {
    throw new Error('La concurrencia debe ser un entero positivo');
  }
}

function estadoCopia(parada: AbortSignal, incompleta: boolean) {
  if (parada.aborted) return 'parada';
  return incompleta ? 'incompleta' : 'completa';
}

export async function ejecutarCopia(modo: 'completa' | 'incremental', {
  repo, fetch, concurrencia = 4, timeoutMs = 30_000, ahora = () => new Date(),
  dormir = (ms, signal) => pausa(ms, undefined, { signal }),
}: OpcionesCopia) {
  validarConcurrencia(concurrencia);
  const inicio = ahora();
  const reloj = performance.now();

  const parada = new AbortController();
  const { signal } = parada;
  const errores: Record<string, number> = {};
  const incidencias: { norma: string | null; detalle: string }[] = [];
  let peticiones = 0;
  let normas = 0;
  let bloques = 0;
  let omitidas = 0;
  let fallidas = 0;
  let incompleta = false;

  function contar(codigo: string | number) {
    errores[codigo] = (errores[codigo] ?? 0) + 1;
  }

  async function intentar<T>(
    ruta: string, formato: string, leer: (res: Response) => Promise<T>, peticion: AbortSignal,
  ): Promise<T> {
    peticiones++;
    const res = await fetch(BASE + ruta, {
      headers: { Accept: formato, 'User-Agent': 'chat-juridico-local/0.1' },
      redirect: 'error',
      signal: peticion,
    });
    if (!res.ok) {
      const error = new ErrorPeticion(res.status);
      if (res.status === 403 || res.status === 429) {
        contar(res.status);
        parada.abort(error);
      }
      void res.body?.cancel().catch(() => {});
      throw error;
    }
    const resultado = await leer(res);
    peticion.throwIfAborted();
    return resultado;
  }

  async function pedir<T>(ruta: string, formato: string, leer: (res: Response) => Promise<T>): Promise<T> {
    for (let reintentos = 0; ; reintentos++) {
      signal.throwIfAborted();
      const plazo = AbortSignal.timeout(timeoutMs);
      try {
        return await intentar(ruta, formato, leer, AbortSignal.any([signal, plazo]));
      } catch (causa) {
        signal.throwIfAborted();
        const error = plazo.aborted ? new ErrorPeticion('timeout')
          : causa instanceof ErrorPeticion ? causa
          : new ErrorPeticion(causa instanceof SyntaxError ? 'json' : 'red');
        contar(error.codigo);
        if (!puedeReintentar(error.codigo) || reintentos === maxReintentos) throw error;
      }
      await dormir(esperaInicialMs * 2 ** reintentos, signal);
    }
  }

  const json = (ruta: string) => pedir<unknown>(ruta, 'application/json', res => res.json());
  const xml = (ruta: string) => pedir(ruta, 'application/xml', res => res.text());

  async function descargar(id: string, revision: Date) {
    const ruta = '/id/' + encodeURIComponent(id);
    let texto = await xml(ruta + '/texto');
    let meta = leerFicha(await json(ruta));
    const version = fechaRevision(meta.fechaActualizacion);
    if (meta.id !== id || version < revision) {
      throw new Error('La ficha no corresponde a la revisión anunciada');
    }
    // El XML carece de revisión de la norma. Listado y ficha delimitan la
    // descarga; si cambió entre ambos, la ficha nueva pasa a ser el límite inicial.
    if (version > revision) {
      texto = await xml(ruta + '/texto');
      meta = leerFicha(await json(ruta));
      if (meta.id !== id || fechaRevision(meta.fechaActualizacion).getTime() !== version.getTime()) {
        throw new Error('La revisión volvió a cambiar durante la descarga');
      }
    }
    return { meta, texto: parseFullText(id, texto) };
  }

  type Fase = 'datos' | 'postgres' | 'configuracion';

  function registrar(causa: unknown, norma: string | null, fase: Fase) {
    incompleta = true;
    if (norma !== null) fallidas++;
    if (!(causa instanceof ErrorPeticion)) contar(fase);
    if (incidencias.length < 10) {
      incidencias.push({ norma, detalle: (causa instanceof Error ? causa.message : String(causa)).slice(0, 300) });
    }
  }

  async function copiar(entrada: NormaMeta) {
    const { id } = entrada;
    let fase: 'datos' | 'postgres' = 'datos';
    try {
      const revision = fechaRevision(entrada.fechaActualizacion);
      fase = 'postgres';
      const copiada = await repo.revisionCopiada(id);
      signal.throwIfAborted();
      if (copiada && fechaRevision(copiada) >= revision) {
        omitidas++;
        return;
      }

      fase = 'datos';
      const { meta, texto } = await descargar(id, revision);
      signal.throwIfAborted();
      fase = 'postgres';
      if (await repo.guardar(meta, texto)) {
        normas++;
        bloques += texto.length;
      } else {
        const vigente = await repo.revisionCopiada(id);
        if (!vigente || fechaRevision(vigente) < revision) {
          throw new Error('Postgres tiene una ficha más nueva sin copia completa');
        }
        omitidas++;
      }
    } catch (causa) {
      if (!signal.aborted) registrar(causa, id, fase);
    }
  }

  async function copiarListado() {
    let fase: Fase = 'postgres';
    try {
      const ultima = await repo.fechaUltimaCopia();
      fase = 'configuracion';
      const listado = rutaListado(modo, ultima);
      fase = 'datos';
      const lista = parseSearch(await json(listado));
      let siguiente = 0;
      async function trabajador() {
        while (!signal.aborted && siguiente < lista.length) {
          await copiar(lista[siguiente++]!);
        }
      }
      await Promise.all(Array.from({ length: Math.min(concurrencia, lista.length) }, trabajador));
      if (signal.aborted) registrar(signal.reason, null, 'datos');
    } catch (causa) {
      registrar(causa, null, fase);
    }
  }

  await copiarListado();

  let bytesDisco: number | null = null;
  try {
    bytesDisco = await repo.bytesDisco();
    if (!incompleta) await repo.marcarCopia(inicio);
  } catch (causa) {
    registrar(causa, null, 'postgres');
  }
  const duracionMs = performance.now() - reloj;
  return {
    estado: estadoCopia(signal, incompleta),
    normas, bloques, omitidas, fallidas, bytesDisco, duracionMs, peticiones,
    peticionesPorSegundo: peticiones * 1000 / duracionMs,
    errores, incidencias,
  };
}
