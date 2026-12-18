// NUEVO-PORQUE: orden de eval/clasificar-retiradas.ts; solo E/S: lee informes y la caché local y escribe JSON.
// Uso: pnpm exec tsx --env-file-if-exists=.env.local eval/clasificar-retiradas-cli.ts <informe.json>…
// Lee de la caché local (DATABASE_URL) el texto de cada pasaje; la huellaPasaje del informe decide la versión.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { clasificarInformes, clave, type Informe, type Previa } from './clasificar-retiradas';

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();
try {
  const informes = await Promise.all(process.argv.slice(2).map(async ruta => JSON.parse(await readFile(ruta, 'utf8')) as Informe));
  const leer = async (previas: readonly Previa[]) => {
    const versiones = new Map<string, string[]>();
    for (const previa of previas) {
      const { rows } = await cliente.query<{ versions: { text: string }[] }>(
        "select versions from public.source_blocks where source = 'boe' and doc_id = $1 and block_id = $2", [previa.normaId, previa.blockId]);
      versiones.set(clave(previa), rows.flatMap(r => r.versions.map(v => v.text)));
    }
    return versiones;
  };
  console.log(JSON.stringify(await clasificarInformes(informes, leer), null, 2));
} finally {
  await cliente.end();
}
