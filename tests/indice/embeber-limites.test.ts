import { createHash } from 'node:crypto';
import { mkdtemp, open, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { embeber } from '../../src/indice/embeber';

test('divide por los bytes del JSONL serializado aunque todas las peticiones quepan por número', { timeout: 35_000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'embeber-bytes-'));
  const entrada = join(dir, 'trozos.jsonl');
  try {
    const fichero = await open(entrada, 'w');
    try {
      const textoBase = String.fromCharCode(0).repeat(7990);
      for (let i = 0; i < 4160; i += 32) {
        const bloque = Array.from({ length: 32 }, (_, j) => {
          const texto = textoBase + (i + j);
          const sha256 = createHash('sha256').update(texto).digest('hex');
          return JSON.stringify({ id: String(i + j), texto, sha256 }) + '\n';
        });
        await fichero.writeFile(bloque.join(''));
      }
    } finally {
      await fichero.close();
    }

    const fixture = (nombre: string) => readFile(new URL('../fixtures/openai-real/' + nombre, import.meta.url), 'utf8');
    const [subido, creado] = await Promise.all([fixture('fichero-subido.json'), fixture('lote-creado.json')]);
    const tamanos: number[] = [];
    const fetchFalso: typeof fetch = async (url, init) => {
      if (String(url).endsWith('/v1/files')) {
        const file = (init?.body as FormData).get('file') as File;
        tamanos.push(file.size);
        return new Response(subido);
      }
      expect(String(url)).toMatch(/\/v1\/batches$/);
      return tamanos.length === 2 ? new Response('denegado', { status: 401 }) : new Response(creado);
    };
    await expect(embeber({
      entrada, directorio: join(dir, 'salida'), topeUsd: 2, clave: 'sin-red', fetch: fetchFalso,
    })).rejects.toThrow('HTTP 401');
    expect(tamanos).toHaveLength(2);
    expect(tamanos[0]).toBeGreaterThan(199_900_000);
    expect(tamanos.every(bytes => bytes <= 200_000_000)).toBe(true);
    expect(tamanos.reduce((total, bytes) => total + bytes, 0)).toBeGreaterThan(200_000_000);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
