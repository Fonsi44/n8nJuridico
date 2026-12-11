// NUEVO-PORQUE: comprueba los resultados y fallos observables del conector BOE local.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createFixtureConnector, leerFixtures } from '../../eval/fixtures';
import { dirFixtures } from './datos';

const lau = 'BOE-A-1994-26003';
const ley30 = 'BOE-A-1992-26318';

test('devuelve los bloques sueltos como índice cuando falta el XML de índice', async () => {
  const conector = createFixtureConnector(dirFixtures);
  expect(await conector.getIndex(ley30)).toEqual([{ blockId: 'a1', titulo: 'Artículo 1' }]);
  await expect(conector.getMetadata('BOE-A-1900-1')).rejects.toThrow('Fixture ausente para BOE-A-1900-1');
  await expect(conector.getBlock(lau, 'a99')).rejects.toThrow(`Fixture ausente para ${lau}/a99`);
});

test('omite la lectura del catálogo cuando la consulta queda vacía o el límite es cero', async () => {
  const conector = createFixtureConnector(join('tmp_codex', 'salidas', 'catalogo-inexistente'));
  await expect(conector.search({ tituloWords: ['¿?'], textoPhrases: ['!'] }, 2)).resolves.toEqual([]);
  await expect(conector.search({ tituloWords: ['arrendamientos'], textoPhrases: [] }, 0)).resolves.toEqual([]);
  await expect(conector.search({ tituloWords: ['arrendamientos'], textoPhrases: [] }, 1))
    .rejects.toMatchObject({ code: 'ENOENT', syscall: 'scandir' });
});

test('normaliza la consulta y devuelve la norma cuyo texto contiene todas las frases', async () => {
  const conector = createFixtureConnector(dirFixtures);
  const resultados = await conector.search({
    tituloWords: ['¿ARRENDAMIENTOS?'],
    textoPhrases: ['"LIBREMENTE PACTADA POR LAS PARTES"', 'duración del arrendamiento'],
  }, 2);
  expect(resultados.map(({ id }) => id)).toEqual([lau]);
});

test('propaga el JSON inválido y el error de lectura de un XML que desaparece del catálogo', async () => {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'fixture-'));
  const metadatos = join(dir, 'lau-metadatos.json');
  const indice = join(dir, 'lau-indice.xml');
  try {
    await writeFile(metadatos, '{');
    await expect(createFixtureConnector(dir).getMetadata(lau)).rejects.toThrow(SyntaxError);

    await writeFile(metadatos, await readFile(join(dirFixtures, 'lau-metadatos.json')));
    await writeFile(indice, await readFile(join(dirFixtures, 'lau-indice.xml')));
    const conector = createFixtureConnector(dir);
    await expect(conector.getMetadata(lau)).resolves.toMatchObject({ id: lau });
    await rm(indice);
    await expect(conector.getIndex(lau)).rejects.toMatchObject({ code: 'ENOENT', path: indice });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('la huella cambia con los bytes y el conector de la ejecución conserva la instantánea original', async () => {
  const temporales = join('tmp_codex', 'salidas');
  await mkdir(temporales, { recursive: true });
  const dir = await mkdtemp(join(temporales, 'huella-fixture-'));
  const nombre = 'lau-metadatos.json';
  const metadatos = join(dir, nombre);
  try {
    const bytes = await readFile(join(dirFixtures, nombre));
    await writeFile(metadatos, bytes);
    const inicial = await leerFixtures(dir);
    await writeFile(join(dir, 'nota.txt'), 'Comentario ajeno a los fixtures');
    expect((await leerFixtures(dir)).sha256).toBe(inicial.sha256);
    await writeFile(metadatos, '{');
    const posterior = await leerFixtures(dir);
    expect(posterior.sha256).not.toBe(inicial.sha256);
    await expect(createFixtureConnector(inicial.archivos).getMetadata(lau)).resolves.toMatchObject({ id: lau });
    await expect(createFixtureConnector(posterior.archivos).getMetadata(lau)).rejects.toThrow(SyntaxError);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
