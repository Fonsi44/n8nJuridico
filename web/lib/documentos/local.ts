import { randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, registrar, RecursoAusente } from "../expedientes/permisos";
import { datosSubida, fichaDocumento } from "./contrato";
import { huellaDe, escribir, recuperar } from "./almacen";
import { identificar } from "./formatos";
import { DocumentoInvalido, type Procedencia, type RepositorioDocumentos } from "./repositorio";

const campos = "id,titulo,formato,tamano,paginas,creado";
const fichaBD = fichaDocumento.extend({ creado: z.date().transform((d) => d.toISOString()) });
const interno = fichaBD.extend({
  sha256: z.string().length(64),
  clave: z.instanceof(Buffer).refine((b) => b.length === 32),
});
async function buscar(c: PoolClient, expediente: string, id: string) {
  const { rows } = await c.query(
    "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 AND id=$2",
    [expediente, z.uuid().parse(id)],
  );
  if (!rows.length) throw new RecursoAusente();
  return fichaBD.parse(rows[0]);
}

async function cupo(c: PoolClient, expediente: string, paginas: number | null) {
  const { rows } = await c.query<{ n: number; total: number }>(
    "SELECT COUNT(*)::int AS n, COALESCE(SUM(paginas),0)::int AS total FROM documentos WHERE expediente_id=$1",
    [expediente],
  );
  if (rows[0].n >= 50 || rows[0].total + (paginas ?? 0) > 2000)
    throw new DocumentoInvalido(
      "El expediente admite hasta 50 documentos y 2.000 páginas contabilizadas.",
      413,
    );
}
async function claveDe(c: PoolClient, expediente: string) {
  await c.query(
    "INSERT INTO claves_documentos (expediente_id,clave) VALUES ($1,$2) ON CONFLICT DO NOTHING",
    [expediente, randomBytes(32)],
  );
  const { rows } = await c.query<{ clave: Buffer }>(
    "SELECT clave FROM claves_documentos WHERE expediente_id=$1",
    [expediente],
  );
  return rows[0].clave;
}

async function procedencia(c: PoolClient, id: string, origen?: Procedencia) {
  if (!origen) return;
  await c.query(
    "INSERT INTO origenes_documento(documento_id,proveedor,servicio,id_externo) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
    [id, origen.proveedor, origen.servicio, origen.idExterno],
  );
}

// La web solo conserva originales de demostración hasta la migración al motor.
export const local: RepositorioDocumentos = {
  listar: ({ cuenta, expediente }) =>
    conExpediente(cuenta, expediente, async (c) => {
      const { rows } = await c.query(
        "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 ORDER BY creado DESC,id",
        [expediente],
      );
      return fichaBD.array().parse(rows);
    }),
  ficha: ({ cuenta, expediente }, id) =>
    conExpediente(cuenta, expediente, (c) => buscar(c, expediente, id)),
  abrir: ({ cuenta, expediente }, id) =>
    conExpediente(cuenta, expediente, async (c) => {
      const { rows } = await c.query(
        "SELECT " +
          campos +
          ",sha256,clave FROM documentos JOIN claves_documentos USING(expediente_id) WHERE expediente_id=$1 AND id=$2",
        [expediente, z.uuid().parse(id)],
      );
      if (!rows.length) throw new RecursoAusente();
      const { clave, sha256, ...ficha } = interno.parse(rows[0]);
      const bytes = await recuperar({ expediente, id, huella: sha256 }, clave, ficha.tamano);
      return { ficha, bytes };
    }),
  async guardar({ cuenta, expediente }, entrada, bytes, origen) {
    const datos = datosSubida.parse(entrada);
    // No decodificar archivos de un asunto no autorizado ni tener la BD bloqueada durante la lectura.
    await conExpediente(cuenta, expediente, async (_, actual) => {
      comprobarAlcance(actual, datos);
    });
    const { formato, paginas } = await identificar(bytes);
    const huella = huellaDe(bytes);
    return conExpediente(cuenta, expediente, async (c, actual) => {
      comprobarAlcance(actual, datos);
      const previo = await c.query(
        "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 AND sha256=$2",
        [expediente, huella],
      );
      if (previo.rows.length) {
        const ficha = fichaBD.parse(previo.rows[0]);
        await procedencia(c, ficha.id, origen);
        return { ficha, nuevo: false };
      }
      await cupo(c, expediente, paginas);
      const { rows } = await c.query(
        "INSERT INTO documentos (expediente_id,autor_id,titulo,formato,tamano,sha256,paginas) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING " +
          campos,
        [expediente, cuenta.id, datos.titulo, formato, bytes.length, huella, paginas],
      );
      const ficha = fichaBD.parse(rows[0]);
      await procedencia(c, ficha.id, origen);
      const clave = await claveDe(c, expediente);
      await registrar(c, expediente, cuenta.id, "Añadió el documento " + ficha.id.slice(0, 8) + ".");
      await escribir({ expediente, id: ficha.id, huella }, clave, bytes);
      return { ficha, nuevo: true };
    });
  },
};
