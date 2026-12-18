// NUEVO-PORQUE: orden de eval/clasificar-retiradas.ts; solo E/S: lee informes y la caché local y escribe JSON.
// Uso: pnpm exec tsx --env-file-if-exists=.env.local eval/clasificar-retiradas-cli.ts [--atribuidas <salida.json>] <informe.json>…
// --atribuidas recibe la salida JSON de retiradas-terna.py y limita el recuento a las abstenciones que atribuye.
// Con el verificador activo, «en» da posiciones de versionesPrevias (E1 = primera), no los marcadores del redactor.
// Lee de la caché local (DATABASE_URL) el texto de cada pasaje; la huellaPasaje del informe decide la versión.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { atribuidas, clasificarInformes, clave, type Informe, type Previa } from './clasificar-retiradas';

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();
try {
  const argumentos = process.argv.slice(2);
  const conFiltro = argumentos[0] === '--atribuidas';
  const filtro = conFiltro ? atribuidas(JSON.parse(await readFile(argumentos[1] ?? '', 'utf8'))) : undefined;
  const informes = await Promise.all(argumentos.slice(conFiltro ? 2 : 0).map(async ruta => JSON.parse(await readFile(ruta, 'utf8')) as Informe));
  const leer = async (previas: readonly Previa[]) => {
    const versiones = new Map<string, string[]>();
    for (const previa of previas) {
      const { rows } = await cliente.query<{ versions: { text: string }[] }>(
        "select versions from public.source_blocks where source = 'boe' and doc_id = $1 and block_id = $2", [previa.normaId, previa.blockId]);
      versiones.set(clave(previa), rows.flatMap(r => r.versions.map(v => v.text)));
    }
    return versiones;
  };
  console.log(JSON.stringify(await clasificarInformes(informes, leer, filtro), null, 2));
} finally {
  await cliente.end();
}
