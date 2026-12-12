import { comprobarPermisoEntrada } from "../integraciones/entrada";
import type { PoolClient } from "pg";
import { z } from "zod";
import {
  fichaCorreo,
  contenidoCorreo,
  permisoCorreo,
  procedenciaCorreo,
  type PermisoCorreo,
  type ProcedenciaCorreo,
} from "../correo/contrato";
import { interpretarCorreo } from "../correo/mime";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, registrar, RecursoAusente } from "../expedientes/permisos";
import { conLote } from "./lote";
import { huellaDe, type PendienteLocal } from "./almacen";
import { verificarCopia, prepararArchivo, registrarArchivo, fichaBD, type Archivo } from "./registro";
import { DocumentoInvalido, type RepositorioDocumentos, type Asunto } from "./repositorio";

const fichaBDCorreo = fichaCorreo.extend({ creado: z.date().transform((d) => d.toISOString()) });
async function fichas(c: PoolClient, expediente: string, id?: string) {
  const r = await c.query(
    `SELECT m.id,m.titulo,m.tamano,m.creado,
   (SELECT count(*)::int FROM adjuntos_correo WHERE correo_id=m.id AND expediente_id=m.expediente_id) AS adjuntos,
   ARRAY(SELECT DISTINCT servicio FROM origenes_correo WHERE correo_id=m.id AND expediente_id=m.expediente_id ORDER BY servicio) AS origenes
   FROM correos m WHERE m.expediente_id=$1 AND ($2::uuid IS NULL OR m.id=$2) ORDER BY creado DESC,id`,
    [expediente, id ?? null],
  );
  return fichaBDCorreo.array().parse(r.rows);
}
const datosInternos = z.object({
  creado: z.date().transform((d) => d.toISOString()),
  sha256: z.string().length(64),
  clave: z.instanceof(Buffer).refine((b) => b.length === 32),
  tamano: z.int().positive(),
});
export async function correoComprobado(c: PoolClient, expediente: string, id: string) {
  const r = await c.query(
    "SELECT sha256,tamano,clave,creado FROM correos JOIN claves_documentos USING(expediente_id) WHERE expediente_id=$1 AND id=$2",
    [expediente, z.uuid().parse(id)],
  );
  if (!r.rowCount) throw new RecursoAusente();
  const { sha256, clave, tamano, creado } = datosInternos.parse(r.rows[0]);
  const bytes = await verificarCopia(expediente, id, sha256, clave, tamano);
  const a = await c.query(
    `SELECT d.id,d.titulo,d.tamano,d.formato,d.paginas,d.creado,d.sha256,a.orden FROM adjuntos_correo a
    JOIN documentos d ON d.id=a.documento_id AND d.expediente_id=a.expediente_id
    WHERE a.expediente_id=$1 AND a.correo_id=$2 ORDER BY a.orden`,
    [expediente, id],
  );
  const datos = await interpretarCorreo(bytes, "lectura");
  if (
    a.rows.length !== datos.adjuntos.length ||
    datos.adjuntos.some(
      (adjunto, i) => a.rows[i].orden !== i + 1 || huellaDe(adjunto) !== a.rows[i].sha256,
    )
  )
    throw new DocumentoInvalido("No se pudieron comprobar los adjuntos del correo.", 409);
  for (const adjunto of a.rows)
    await verificarCopia(expediente, adjunto.id, adjunto.sha256, clave, adjunto.tamano);
  const contenido = contenidoCorreo.parse({
    ...datos,
    adjuntos: fichaBD.array().parse(
      a.rows.map(({ id, titulo, tamano, formato, paginas, creado }) => ({
        id,
        titulo,
        tamano,
        formato,
        paginas,
        creado,
      })),
    ),
  });
  return { contenido, sha256, tamano, creado };
}

type Correo = {
  datos: PermisoCorreo;
  bytes: Buffer;
  huella: string;
  adjuntos: Archivo[];
  origen?: ProcedenciaCorreo;
};
async function preparar(
  datos: PermisoCorreo,
  bytes: Buffer,
  origen?: ProcedenciaCorreo,
): Promise<Correo> {
  const fuente = origen && procedenciaCorreo.parse(origen);
  const m = await interpretarCorreo(bytes, "alta", fuente?.mensaje);
  const adjuntos: Archivo[] = [];
  for (const a of m.adjuntos) adjuntos.push(await prepararArchivo(a));
  return {
    datos,
    bytes,
    huella: huellaDe(bytes),
    adjuntos,
    origen: fuente,
  };
}
async function reservar(c: PoolClient, a: Asunto, m: Correo) {
  const { expediente, cuenta } = a;
  const previo = await c.query<{ id: string }>(
    "SELECT id FROM correos WHERE expediente_id=$1 AND sha256=$2",
    [expediente, m.huella],
  );
  if (previo.rows[0]) {
    await correoComprobado(c, expediente, previo.rows[0].id);
    return { id: previo.rows[0].id, nuevo: false };
  }
  const r = await c.query<{ id: string }>(
    `INSERT INTO correos(despacho_id,expediente_id,autor_id,titulo,tamano,sha256)
   SELECT despacho_id,id,$2,$3,$4,$5 FROM expedientes WHERE id=$1
   AND (SELECT count(*) FROM correos WHERE expediente_id=$1)<50 RETURNING id`,
    [expediente, cuenta.id, m.datos.titulo, m.bytes.length, m.huella],
  );
  if (!r.rowCount) throw new DocumentoInvalido("Cada expediente admite hasta 50 correos.", 413);
  return { id: r.rows[0].id, nuevo: true };
}
async function guardarAdjuntos(c: PoolClient, a: Asunto, id: string, adjuntos: Archivo[]) {
  const lote: PendienteLocal[] = [];
  const reservados = new Map<string, string>();
  for (const [posicion, archivo] of adjuntos.entries()) {
    let documento = reservados.get(archivo.huella);
    if (!documento) {
      const doc = await registrarArchivo(c, a, null, archivo);
      documento = doc.ficha.id;
      reservados.set(archivo.huella, documento);
      if (doc.nuevo)
        lote.push({
          ubicacion: { expediente: a.expediente, id: documento, huella: archivo.huella },
          bytes: archivo.bytes,
        });
    }
    await c.query(
      `INSERT INTO adjuntos_correo(despacho_id,expediente_id,correo_id,orden,documento_id)
      SELECT despacho_id,expediente_id,id,$3,$4 FROM correos WHERE id=$1 AND expediente_id=$2`,
      [id, a.expediente, posicion + 1, documento],
    );
  }
  return lote;
}
async function guardar(c: PoolClient, a: Asunto, m: Correo) {
  const { cuenta, expediente } = a;
  if (m.origen) await comprobarPermisoEntrada(c, cuenta.id, m.origen.servicio, m.origen.versionPermiso);
  const { id, nuevo } = await reservar(c, a, m);
  const fuente = m.origen ?? { servicio: "local", idExterno: m.huella };
  await c.query(
    `INSERT INTO origenes_correo(despacho_id,expediente_id,correo_id,servicio,id_externo)
   SELECT despacho_id,expediente_id,id,$3,$4 FROM correos WHERE id=$1 AND expediente_id=$2 ON CONFLICT DO NOTHING`,
    [id, expediente, fuente.servicio, fuente.idExterno],
  );
  const lote = nuevo ? await guardarAdjuntos(c, a, id, m.adjuntos) : [];
  const [ficha] = await fichas(c, expediente, id);
  if (nuevo) {
    await registrar(c, expediente, cuenta.id, "Incorporó un correo al expediente.");
    lote.push({ ubicacion: { expediente, id, huella: m.huella }, bytes: m.bytes });
  }
  return { resultado: { ficha, nuevo }, lote };
}

type Correos = Pick<RepositorioDocumentos, "listarCorreos" | "abrirCorreo" | "guardarCorreo">;
export const correosLocales: Correos = {
  listarCorreos: ({ cuenta, expediente }) =>
    conExpediente(cuenta, expediente, (c) => fichas(c, expediente)),
  abrirCorreo: ({ cuenta, expediente }, id) =>
    conExpediente(
      cuenta,
      expediente,
      async (c) => (await correoComprobado(c, expediente, id)).contenido,
    ),
  async guardarCorreo(a, entrada, bytes, origen) {
    const datos = permisoCorreo.parse(entrada);
    await conExpediente(a.cuenta, a.expediente, async (_, actual) => comprobarAlcance(actual, datos));
    const m = await preparar(datos, bytes, origen);
    return conLote(a, datos, (c) => guardar(c, a, m));
  },
};
