// NUEVO-PORQUE: carga y sincroniza una copia del BOE con un punto de avance durable.
import { setTimeout as pausa } from 'node:timers/promises';
import { sourceUpdateDate } from '../../cache/repo';
import type { Block, NormaMeta } from '../../domain/types';
import { parseFullText, parseMetadata, parseSearch } from './parse';

const BASE = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada';
const esperaInicialMs = 1000;
const maxReintentos = 3;
export const concurrenciaPorDefecto = 4;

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
  tamanoPagina?: number;
  signal?: AbortSignal;
  informar?: (mensaje: string) => void;
  timeoutMs?: number;
  ahora?: () => Date;
  dormir?: (ms: number, signal: AbortSignal) => Promise<void>;
}

class ErrorPeticion extends Error {
  constructor(readonly codigo: number | 'timeout' | 'red' | 'json') {
    super(`BOE: ${codigo}`);
  }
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

function validarEnteroPositivo(valor: number, nombre: string) {
  if (!Number.isSafeInteger(valor) || valor < 1) {
    throw new Error(`${nombre} debe ser un entero positivo`);
  }
}

function estadoCopia(parada: AbortSignal, incompleta: boolean) {
  if (parada.aborted) return 'parada';
  return incompleta ? 'incompleta' : 'completa';
}

export async function ejecutarCopia(modo: 'completa' | 'incremental', {
  repo, fetch, concurrencia = concurrenciaPorDefecto, tamanoPagina = 1000, signal: externa, informar,
  timeoutMs = 30_000, ahora = () => new Date(),
  dormir = (ms, signal) => pausa(ms, undefined, { signal }),
}: OpcionesCopia) {
  validarEnteroPositivo(concurrencia, 'La concurrencia');
  validarEnteroPositivo(tamanoPagina, 'El tamaño de página');
  const inicio = ahora();
  const reloj = performance.now();

  const parada = new AbortController();
  const signal = externa ? AbortSignal.any([externa, parada.signal]) : parada.signal;
  const errores: Record<string, number> = {};
  const incidencias: { norma: string | null; detalle: string }[] = [];
  let peticiones = 0;
  let normas = 0;
  let bloques = 0;
  let omitidas = 0;
  let fallidas = 0;
  let incompleta = false;
  let proximoProgreso = 100;
  let progreso = Promise.resolve();

  function contar(codigo: string | number) {
    errores[codigo] = (errores[codigo] ?? 0) + 1;
  }

  function avisarFallo(norma: string | null, fase: string, codigo: string | number) {
    informar?.(`Fallo norma=${norma ?? '-'} fase=${fase} código=${codigo}`);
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
      void res.body?.cancel().catch(() => {});
      throw new ErrorPeticion(res.status);
    }
    const resultado = await leer(res);
    peticion.throwIfAborted();
    return resultado;
  }

  async function pedir<T>(
    ruta: string, formato: string, leer: (res: Response) => Promise<T>,
    fase: 'listado' | 'metadatos' | 'texto', norma: string | null,
  ): Promise<T> {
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
        avisarFallo(norma, fase, error.codigo);
        if (error.codigo === 403 || error.codigo === 429) parada.abort(error);
        if (!puedeReintentar(error.codigo) || reintentos === maxReintentos) throw error;
      }
      await dormir(esperaInicialMs * 2 ** reintentos, signal);
    }
  }

  async function descargar(id: string, revision: Date) {
    const ruta = '/id/' + encodeURIComponent(id);
    const leerTexto = () => pedir(ruta + '/texto', 'application/xml', res => res.text(), 'texto', id);
    const leerMeta = async () => parseMetadata(
      await pedir<unknown>(ruta + '/metadatos', 'application/json', res => res.json(), 'metadatos', id),
    );
    let texto = await leerTexto();
    let meta = await leerMeta();
    const version = fechaRevision(meta.fechaActualizacion);
    if (meta.id !== id || version < revision) {
      throw new Error('La ficha no corresponde a la revisión anunciada');
    }
    // El XML carece de revisión de la norma. Listado y ficha delimitan la
    // descarga; si cambió entre ambos, la ficha nueva pasa a ser el límite inicial.
    if (version > revision) {
      texto = await leerTexto();
      meta = await leerMeta();
      if (meta.id !== id || fechaRevision(meta.fechaActualizacion).getTime() !== version.getTime()) {
        throw new Error('La revisión volvió a cambiar durante la descarga');
      }
    }
    return { meta, texto: parseFullText(id, texto) };
  }

  type Fase = 'datos' | 'postgres' | 'configuracion';

  function anotar(causa: unknown, norma: string | null) {
    if (incidencias.length < 10) {
      incidencias.push({ norma, detalle: (causa instanceof Error ? causa.message : String(causa)).slice(0, 300) });
    }
  }

  function registrar(causa: unknown, norma: string | null, fase: Fase) {
    incompleta = true;
    if (norma !== null) fallidas++;
    if (!(causa instanceof ErrorPeticion)) {
      contar(fase);
      avisarFallo(norma, fase, fase);
    }
    anotar(causa, norma);
  }

  async function medirDisco() {
    try {
      return await repo.bytesDisco();
    } catch (causa) {
      registrar(causa, null, 'postgres');
      return null;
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
    } finally {
      const procesadas = normas + omitidas + fallidas;
      if (informar && procesadas === proximoProgreso) {
        proximoProgreso += 100;
        const recuento = `copiadas=${normas} omitidas=${omitidas} fallidas=${fallidas}`;
        const ritmo = procesadas * 60_000 / (performance.now() - reloj);
        progreso = progreso.then(async () => {
          informar(`Progreso ${recuento} normas/min=${ritmo.toFixed(1)} bytes=${await medirDisco()}`);
        });
        await progreso;
      }
    }
  }

  async function copiarListado() {
    let fase: Fase = 'postgres';
    try {
      signal.throwIfAborted();
      const ultima = await repo.fechaUltimaCopia();
      fase = 'configuracion';
      const params = new URLSearchParams({ limit: String(tamanoPagina), offset: '0' });
      if (modo === 'incremental') {
        if (!ultima) throw new Error('Ejecuta una copia completa antes de sincronizar');
        params.set('from', desde(ultima));
      }
      fase = 'datos';
      const vistas = new Set<string>();
      let offset = 0;
      while (!signal.aborted) {
        params.set('offset', String(offset));
        const pagina = parseSearch(await pedir<unknown>(
          `?${params}`, 'application/json', res => res.json(), 'listado', null,
        ));
        if (pagina.length === 0) break;
        offset += pagina.length;
        let siguiente = 0;
        async function trabajador() {
          while (!signal.aborted && siguiente < pagina.length) {
            const entrada = pagina[siguiente++]!;
            if (vistas.has(entrada.id)) continue;
            vistas.add(entrada.id);
            await copiar(entrada);
          }
        }
        await Promise.all(Array.from({ length: Math.min(concurrencia, pagina.length) }, trabajador));
      }
    } catch (causa) {
      if (!signal.aborted) registrar(causa, null, fase);
    }
  }

  async function marcarCopia() {
    try {
      if (!signal.aborted && !incompleta) await repo.marcarCopia(inicio);
    } catch (causa) {
      registrar(causa, null, 'postgres');
    }
  }

  await copiarListado();
  const bytesDisco = await medirDisco();
  await marcarCopia();
  if (signal.aborted) anotar(signal.reason, null);
  const duracionMs = performance.now() - reloj;
  return {
    estado: estadoCopia(signal, incompleta),
    normas, bloques, omitidas, fallidas, bytesDisco, duracionMs, peticiones,
    peticionesPorSegundo: peticiones * 1000 / duracionMs,
    errores, incidencias,
  };
}
