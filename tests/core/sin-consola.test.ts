// NUEVO-PORQUE: impide que el producto vuelva a registrar texto libre por consola.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const cli = new Set([
  'sources/boe/copia-cli.ts', // Progreso, informe y errores de la copia.
  'indice/embeber-cli.ts', // Progreso, coste y errores de la indexación.
  'indice/exportar-cli.ts', // Errores de la exportación.
]);

function autorizada(archivo: string, texto: string, posicion: number, linea: string) {
  // T57B exige avisar si el gasto real supera la estimación.
  if (archivo === 'indice/embeber.ts') {
    return linea === 'console.warn(`Aviso: ${reales} tokens reales superan los ${estimados} estimados`);';
  }
  // Solo el recuento final dentro del bloque de ejecución directa.
  if (archivo !== 'indice/cargar.ts') return false;
  const inicio = texto.indexOf('if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {');
  return inicio >= 0 && posicion > inicio && posicion < texto.indexOf('\n}', inicio) &&
    linea === "console.log('Trozos cargados:', await cargarIndice(pool));";
}

test('src solo usa console en las salidas autorizadas', () => {
  const infracciones: string[] = [];
  for (const archivo of readdirSync('src', { recursive: true, encoding: 'utf8' })) {
    if (!/\.[cm]?[jt]sx?$/.test(archivo) || cli.has(archivo)) continue;
    const texto = readFileSync('src/' + archivo, 'utf8');
    for (const uso of texto.matchAll(/\bconsole\s*\./g)) {
      const numero = texto.slice(0, uso.index).split('\n').length;
      const linea = texto.split('\n')[numero - 1]!.trim();
      if (!autorizada(archivo, texto, uso.index, linea)) infracciones.push(`${archivo}:${numero}`);
    }
  }
  expect(infracciones).toEqual([]);
});
