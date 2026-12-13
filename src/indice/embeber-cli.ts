import { parseArgs } from 'node:util';
import { embeber } from './embeber';

const control = new AbortController();
const interrumpir = () => control.abort(new Error('Ejecución interrumpida'));
process.on('SIGINT', interrumpir);
process.on('SIGTERM', interrumpir);

try {
  const { values, positionals } = parseArgs({
    options: { modelo: { type: 'string' }, limite: { type: 'string' } },
    allowPositionals: true,
  });
  const [entrada, directorio] = positionals;
  if (positionals.length !== 2 || !entrada || !directorio) {
    throw new Error('Uso: pnpm indice:embeber <trozos.jsonl> <dir-salida> [--modelo text-embedding-3-large] [--limite N]');
  }
  await embeber({
    signal: control.signal,
    progreso(nombre, estado, tokens, coste) {
      console.log(`${nombre}: ${estado}, ${tokens} tokens reales acumulados, ${coste} USD acumulados`);
    },
    entrada,
    directorio,
    modelo: values.modelo,
    limite: values.limite === undefined ? undefined : Number(values.limite),
    clave: process.env.OPENAI_API_KEY ?? '',
    topeUsd: Number(process.env.OPENAI_TOPE_USD),
  });
  process.exitCode = 0;
} catch (error) {
  console.error(String(error));
  process.exitCode = 1;
} finally {
  process.off('SIGINT', interrumpir);
  process.off('SIGTERM', interrumpir);
}
