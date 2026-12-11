// NUEVO-PORQUE: reconstruye una fuente BOE reproducible a partir de archivos locales.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Block, NormaMeta } from '../src/domain/types';
import { normalizeText } from '../src/core/normalize';
import { parseBlock, parseFullText, parseIndex, parseMetadata, rankNormas } from '../src/sources/boe/parse';
import { writerUserMessage } from '../src/pipeline/prompts';
import type { SourceConnector } from '../src/sources/types';

interface Fixture {
  norma: NormaMeta;
  sueltos: string[];
  texto?: string;
  indice?: string;
}

type ArchivosFixtures = ReadonlyMap<string, Buffer>;
type OrigenFixtures = string | ArchivosFixtures;

export async function leerFixtures(dir: string) {
  const entradas = await readdir(dir, { withFileTypes: true });
  const nombres = entradas.filter((e) => e.isFile() && /\.(?:json|xml)$/u.test(e.name)).map((e) => e.name).sort();
  const archivos = new Map(await Promise.all(nombres.map(async (nombre) =>
    [nombre, await readFile(join(dir, nombre))] as const,
  )));
  const hash = createHash('sha256');
  for (const [nombre, bytes] of archivos) {
    hash.update(nombre).update('\0').update(createHash('sha256').update(bytes).digest());
  }
  return { archivos, sha256: hash.digest('hex') };
}

async function leerTexto(origen: OrigenFixtures, archivo: string): Promise<string> {
  if (typeof origen === 'string') return readFile(join(origen, archivo), 'utf8');
  const bytes = origen.get(archivo);
  if (bytes === undefined) throw new Error(`Fixture ausente: ${archivo}`);
  return bytes.toString('utf8');
}

async function catalogo(origen: OrigenFixtures): Promise<Fixture[]> {
  const archivos = typeof origen === 'string' ? (await readdir(origen)).sort() : [...origen.keys()];
  const sufijo = '-metadatos.json';
  const prefijos = archivos.filter((nombre) => nombre.endsWith(sufijo)).map((nombre) => nombre.slice(0, -sufijo.length));
  const porLongitud = prefijos.toSorted((a, b) => b.length - a.length);
  return Promise.all(prefijos.map(async (prefijo) => {
    const norma = parseMetadata(JSON.parse(await leerTexto(origen, prefijo + sufijo)));
    return {
      norma,
      sueltos: archivos.filter((archivo) =>
        archivo.endsWith('.xml') && porLongitud.find((p) => archivo.startsWith(`${p}-`)) === prefijo
          && archivo !== `${prefijo}-texto.xml` && archivo !== `${prefijo}-indice.xml`,
      ),
      texto: archivos.find((archivo) => archivo === `${prefijo}-texto.xml`),
      indice: archivos.find((archivo) => archivo === `${prefijo}-indice.xml`),
    };
  }));
}

async function leerSueltos(origen: OrigenFixtures, fixture: Fixture) {
  return Promise.all(fixture.sueltos.map(async (archivo) =>
    parseBlock(fixture.norma.id, await leerTexto(origen, archivo)),
  ));
}

async function bloques(origen: OrigenFixtures, fixture: Fixture): Promise<Block[]> {
  if (fixture.texto === undefined) return leerSueltos(origen, fixture);
  const texto = await leerTexto(origen, fixture.texto);
  const porId = new Map(parseFullText(fixture.norma.id, texto).map((b) => [b.blockId, b]));
  for (const block of await leerSueltos(origen, fixture)) porId.set(block.blockId, block);
  return [...porId.values()];
}

/** Reserva de entrada según los mayores bloques que pueden llegar al verificador o redactor. */
export async function bytesMaximosEvidencia(origen: ArchivosFixtures, limite: number): Promise<number> {
  const tamanos = await Promise.all((await catalogo(origen)).map(async (fixture) =>
    (await bloques(origen, fixture)).map((block) =>
      Math.max(0, ...block.versions.map((version) => 2 * Buffer.byteLength(writerUserMessage('', [{
        ref: 'E8', norma: fixture.norma, block, version, refDate: version.fechaVigencia,
      }], '12345678')))),
    ),
  ));
  return tamanos.flat().sort((a, b) => b - a).slice(0, limite).reduce((suma, bytes) => suma + bytes, 0);
}

/** Bloques individuales, en orden de archivo, para ensayar corruptas en casos que esperan abstención. */
export async function leerBloquesDeControl(origen: OrigenFixtures): Promise<{ norma: NormaMeta; block: Block }[]> {
  const fuentes = await catalogo(origen);
  const grupos = await Promise.all(fuentes.map(async (f) =>
    (await leerSueltos(origen, f)).map((block) => ({ norma: f.norma, block })),
  ));
  return grupos.flat();
}

export function createFixtureConnector(origen: OrigenFixtures): SourceConnector {
  let fuente: Promise<Fixture[]> | undefined;
  const cargar = () => fuente ??= catalogo(origen);
  const cache = new Map<Fixture, Promise<Block[]>>();
  function cargarBloques(fixture: Fixture): Promise<Block[]> {
    if (typeof origen === 'string') return bloques(origen, fixture);
    const guardados = cache.get(fixture);
    if (guardados !== undefined) return guardados;
    const nuevos = bloques(origen, fixture);
    cache.set(fixture, nuevos);
    return nuevos;
  }
  async function buscar(normaId: string): Promise<Fixture> {
    const fixture = (await cargar()).find(({ norma }) => norma.id === normaId);
    if (!fixture) throw new Error(`Fixture ausente para ${normaId}`);
    return fixture;
  }

  return {
    source: 'boe',
    async search({ tituloWords, textoPhrases }, limit) {
      const normalizar = (value: string) => normalizeText(value).toLowerCase();
      const limpiarConsulta = (value: string) => normalizar(value.replace(/[¿?¡!"]/gu, ''));
      const titulos = tituloWords.map(limpiarConsulta).filter(Boolean);
      const frases = textoPhrases.map(limpiarConsulta).filter(Boolean);
      if (titulos.length + frases.length === 0 || limit <= 0) return [];
      const encontradas: NormaMeta[] = [];
      for (const fixture of await cargar()) {
        const titulo = normalizar(fixture.norma.titulo);
        if (!titulos.every((palabra) => titulo.includes(palabra))) continue;
        const textos = frases.length === 0 ? [] : (await cargarBloques(fixture)).flatMap(({ versions }) =>
          versions.map(({ text }) => normalizar(text)),
        );
        if (frases.every((frase) => textos.some((texto) => texto.includes(frase)))) encontradas.push(fixture.norma);
      }
      return rankNormas(encontradas).slice(0, Math.max(0, limit));
    },
    async getIndex(normaId) {
      const fixture = await buscar(normaId);
      if (fixture.indice) return parseIndex(await leerTexto(origen, fixture.indice));
      return (await cargarBloques(fixture)).map(({ blockId, titulo }) => ({ blockId, titulo }));
    },
    async getBlock(normaId, blockId) {
      const block = (await cargarBloques(await buscar(normaId))).find((b) => b.blockId === blockId);
      if (!block) throw new Error(`Fixture ausente para ${normaId}/${blockId}`);
      return block;
    },
    async getMetadata(normaId) {
      return (await buscar(normaId)).norma;
    },
    async getFullText(normaId) {
      return cargarBloques(await buscar(normaId));
    },
  };
}
