// NUEVO-PORQUE: reconstruye una fuente BOE reproducible a partir de archivos locales.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Block, NormaMeta } from '../src/domain/types';
import { normalizeText } from '../src/core/normalize';
import { parseBlock, parseFullText, parseIndex, parseMetadata, rankNormas } from '../src/sources/boe/parse';
import type { SourceConnector } from '../src/sources/types';

interface Fixture {
  norma: NormaMeta;
  sueltos: string[];
  texto?: string;
  indice?: string;
}

async function catalogo(dir: string): Promise<Fixture[]> {
  const archivos = (await readdir(dir)).sort();
  const sufijo = '-metadatos.json';
  const prefijos = archivos.filter((nombre) => nombre.endsWith(sufijo)).map((nombre) => nombre.slice(0, -sufijo.length));
  const porLongitud = prefijos.toSorted((a, b) => b.length - a.length);
  return Promise.all(prefijos.map(async (prefijo) => {
    const norma = parseMetadata(JSON.parse(await readFile(join(dir, prefijo + sufijo), 'utf8')));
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

async function leerSueltos(dir: string, fixture: Fixture) {
  return Promise.all(fixture.sueltos.map(async (archivo) =>
    parseBlock(fixture.norma.id, await readFile(join(dir, archivo), 'utf8')),
  ));
}

/** Bloques individuales, en orden de archivo, para ensayar corruptas en casos que esperan abstención. */
export async function leerBloquesDeControl(dir: string): Promise<{ norma: NormaMeta; block: Block }[]> {
  const fuentes = await catalogo(dir);
  const grupos = await Promise.all(fuentes.map(async (f) =>
    (await leerSueltos(dir, f)).map((block) => ({ norma: f.norma, block })),
  ));
  return grupos.flat();
}

export function createFixtureConnector(dir: string): SourceConnector {
  let fuente: Promise<Fixture[]> | undefined;
  const cargar = () => fuente ??= catalogo(dir);
  async function buscar(normaId: string): Promise<Fixture> {
    const fixture = (await cargar()).find(({ norma }) => norma.id === normaId);
    if (!fixture) throw new Error(`Fixture ausente para ${normaId}`);
    return fixture;
  }

  async function bloques(fixture: Fixture): Promise<Block[]> {
    if (fixture.texto === undefined) return leerSueltos(dir, fixture);
    const texto = await readFile(join(dir, fixture.texto), 'utf8');
    const porId = new Map(parseFullText(fixture.norma.id, texto).map((b) => [b.blockId, b]));
    for (const block of await leerSueltos(dir, fixture)) porId.set(block.blockId, block);
    return [...porId.values()];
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
        const textos = frases.length === 0 ? [] : (await bloques(fixture)).flatMap(({ versions }) =>
          versions.map(({ text }) => normalizar(text)),
        );
        if (frases.every((frase) => textos.some((texto) => texto.includes(frase)))) encontradas.push(fixture.norma);
      }
      return rankNormas(encontradas).slice(0, Math.max(0, limit));
    },
    async getIndex(normaId) {
      const fixture = await buscar(normaId);
      if (fixture.indice) return parseIndex(await readFile(join(dir, fixture.indice), 'utf8'));
      return (await bloques(fixture)).map(({ blockId, titulo }) => ({ blockId, titulo }));
    },
    async getBlock(normaId, blockId) {
      const block = (await bloques(await buscar(normaId))).find((b) => b.blockId === blockId);
      if (!block) throw new Error(`Fixture ausente para ${normaId}/${blockId}`);
      return block;
    },
    async getMetadata(normaId) {
      return (await buscar(normaId)).norma;
    },
    async getFullText(normaId) {
      return bloques(await buscar(normaId));
    },
  };
}
