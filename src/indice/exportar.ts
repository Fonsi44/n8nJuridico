import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import type { Pool } from 'pg';
import type { IsoDate } from '../domain/types';
import { crearTrozador, type BloqueParaIndice, type ModoIndice } from './trozos';

async function* leerCopia(pool: Pool): AsyncGenerator<BloqueParaIndice> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    // El cursor conserva la misma vista de la copia y limita la memoria a una tanda.
    await client.query(`
      DECLARE bloques_boe NO SCROLL CURSOR FOR
      SELECT d.doc_id AS "normaId", b.block_id AS "blockId", d.metadata->>'titulo' AS "tituloNorma",
             b.titulo AS "tituloBloque", COALESCE(d.metadata->'derogada' = 'true'::jsonb, false) AS derogada,
             b.versions
      FROM source_docs d
      JOIN source_blocks b ON b.source = d.source AND b.doc_id = d.doc_id
      WHERE d.source = 'boe' AND d.copy_updated_at = d.source_updated_at AND b.copy_position IS NOT NULL
      ORDER BY d.doc_id COLLATE "C", b.copy_position, b.block_id COLLATE "C"
    `);
    for (;;) {
      const { rows } = await client.query<BloqueParaIndice>('FETCH FORWARD 128 FROM bloques_boe');
      if (rows.length === 0) break;
      yield* rows;
    }
    await client.query('COMMIT');
  } finally {
    // Si la lectura o la escritura fallan, cerrar la conexión descarta el cursor y la transacción.
    client.release(true);
  }
}

export async function exportarCopia(
  pool: Pool, salida: string, fechaReferencia: IsoDate, modo: ModoIndice = 'fecha',
): Promise<void> {
  const manifiesto = salida + '.manifest.json';
  const temporal = salida + '.tmp';
  await mkdir(temporal);
  const ficheroTemporal = join(temporal, 'trozos.jsonl');
  const manifiestoTemporal = join(temporal, 'manifest.json');
  const hash = createHash('sha256');
  let trozos = 0;

  async function* lineas() {
    const trocear = crearTrozador(fechaReferencia, modo);
    for await (const bloque of leerCopia(pool)) {
      for (const trozo of trocear(bloque)) {
        const linea = JSON.stringify(trozo) + '\n';
        hash.update(linea, 'utf8');
        trozos++;
        yield linea;
      }
    }
  }

  try {
    await pipeline(lineas(), createWriteStream(ficheroTemporal));
    await writeFile(manifiestoTemporal, JSON.stringify({
      fechaReferencia, trozos, sha256: hash.digest('hex'),
    }) + '\n');
    // Publica el manifiesto al final para que una interrupción deje la exportación sin recibo.
    await rm(manifiesto, { force: true });
    await rename(ficheroTemporal, salida);
    await rename(manifiestoTemporal, manifiesto);
  } finally {
    await rm(temporal, { recursive: true, force: true });
  }
}
