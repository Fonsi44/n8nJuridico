// NUEVO-PORQUE: detecta preguntas y turnos de la batería filtrados al código del producto.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

function archivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entrada) => {
      const ruta = join(dir, entrada.name);
      if (entrada.isFile()) return [ruta];
      if (entrada.isDirectory()) return archivos(ruta);
      return [];
    });
}

function normalizar(texto: string): string {
  return texto.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim();
}

function entradasBateria() {
  return archivos('eval/cases').filter((ruta) => ruta.endsWith('.jsonl'))
    .flatMap((ruta) => readFileSync(ruta, 'utf8').split(/\r?\n/u).filter((linea) => linea.trim()))
    .flatMap((linea) => {
      const c: { id: string; pregunta: string; historial?: { content: string }[] } = JSON.parse(linea);
      return [c.pregunta, ...(c.historial ?? []).map(({ content }) => content)]
        .map((texto) => ({ id: c.id, texto: normalizar(texto) }));
    }).filter(({ texto }) => texto.length > 0);
}

test('el código del producto no contiene preguntas ni turnos de la batería', () => {
  const rutas = ['src', 'app'].flatMap((dir) => {
    // app se incorpora en T10/T11. src siempre se comprueba.
    if (dir === 'src') return archivos(dir);
    return readdirSync('.').includes(dir) ? archivos(dir) : [];
  });
  const entradas = entradasBateria();
  expect(entradas.length).toBeGreaterThan(0);
  const fugas = rutas.flatMap((ruta) => {
    const contenido = normalizar(readFileSync(ruta, 'utf8'));
    return entradas.filter(({ texto }) => contenido.includes(texto)).map(({ id }) => ({ ruta, id }));
  });
  expect(fugas).toEqual([]);
});
