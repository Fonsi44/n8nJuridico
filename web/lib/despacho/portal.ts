import { createHmac, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { tituloDocumento } from "../documentos/contrato";
import { claveDe } from "../documentos/registro";
import type { Asunto } from "../documentos/repositorio";
import type { Carpeta } from "../expedientes/contrato";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, registrar, RecursoAusente } from "../expedientes/permisos";
import { cifrar, descifrar } from "../integraciones/cifrado";

export class ConflictoPortal extends Error {}

const uuid = z.uuid().toLowerCase();
const alcance = {
  accesoEsperado: uuid,
  compartidoEsperado: z.boolean(),
  confirmada: z.literal(true),
};
const vence = z.string().refine((valor) => new Date(valor).toJSON() === valor);
const alta = { ...alcance, operacionId: uuid, vence };
export const accionPortal = z.discriminatedUnion("accion", [
  z.strictObject({ accion: z.literal("pedir"), ...alta, titulo: tituloDocumento }),
  z.strictObject({ accion: z.literal("entregar"), ...alta, documentoId: uuid }),
  z.strictObject({ accion: z.literal("cancelar"), ...alcance, id: uuid }),
]);
type Alta = Exclude<z.infer<typeof accionPortal>, { accion: "cancelar" }>;

const detallePortal = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("pedir"), titulo: tituloDocumento }),
  z.strictObject({ tipo: z.literal("entregar"), documentoId: uuid }),
]);
type Detalle = z.infer<typeof detallePortal>;
type Alcance = Pick<Carpeta, "acceso" | "compartido">;
type Metadatos = Alcance & {
  id: string;
  operacion_id: string;
  documento_id: string | null;
  vence: Date;
};
type Fila = Metadatos & { creada: Date; cancelada: Date | null; detalle_cifrado: Buffer };

function cambio(anterior: Alcance, actual: Alcance) {
  return anterior.acceso !== actual.acceso || anterior.compartido !== actual.compartido;
}

// Lectura, alta y cancelación comparten el mismo límite exclusivo.
function haVencido(fin: Date, ahora: Date) {
  return ahora >= fin;
}

export function estadoPortal(
  fila: Pick<Fila, "cancelada" | "vence" | keyof Alcance>,
  actual: Alcance,
  ahora: Date,
) {
  if (fila.cancelada) return "cancelada";
  if (haVencido(fila.vence, ahora)) return "caducada";
  if (cambio(fila, actual)) return "desfasada";
  return "privada";
}

const propio = "despacho_id=$1 AND expediente_id=$2 AND autor_id=$3";

// La clave es común al asunto. Ni la visibilidad actual ni el autor limitan esta comprobación.
async function hayDatosProtegidos(c: PoolClient, expediente: string) {
  const { rows } = await c.query<{ existen: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM preparaciones_portal WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM documentos WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM correos WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM origenes_cliente WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM clientes WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM fichas_asunto WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM decisiones_conflicto WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM partes_horas WHERE expediente_id=$1)
      OR EXISTS (SELECT 1 FROM borradores WHERE expediente_id=$1 AND docx_cifrado IS NOT NULL)
      OR EXISTS (SELECT 1 FROM enlaces_salida WHERE expediente_id=$1 AND reunion_cifrada IS NOT NULL)
      AS existen`,
    [expediente],
  );
  return rows[0].existen;
}

async function contexto(c: PoolClient, ficha: Carpeta, autor: string) {
  const {
    rows: [fila],
  } = await c.query<{ despacho_id: string; clave: Buffer | null }>(
    `SELECT despacho_id, (SELECT clave FROM claves_documentos WHERE expediente_id=e.id FOR SHARE) AS clave
     FROM expedientes e WHERE id=$1`,
    [ficha.id],
  );
  if (!fila.clave && (await hayDatosProtegidos(c, ficha.id))) throw Error();
  return { c, ficha, ids: [fila.despacho_id, ficha.id, autor.toLowerCase()], clave: fila.clave };
}
type Contexto = Awaited<ReturnType<typeof contexto>>;

function subclave(clave: Buffer) {
  return createHmac("sha256", clave).update("portal/v1").digest();
}

function autenticado(ctx: Contexto, fila: Metadatos) {
  return JSON.stringify([
    ...ctx.ids,
    fila.id,
    fila.operacion_id,
    fila.acceso,
    fila.compartido,
    fila.documento_id,
    fila.vence.toISOString(),
  ]);
}

function abrir(ctx: Contexto, fila: Fila) {
  if (!ctx.clave) throw Error();
  const texto = descifrar(fila.detalle_cifrado, subclave(ctx.clave), autenticado(ctx, fila));
  const detalle = detallePortal.parse(JSON.parse(texto));
  if ((detalle.tipo === "entregar" ? detalle.documentoId : null) !== fila.documento_id)
    throw Error();
  return detalle;
}

function vista(ctx: Contexto, fila: Fila, detalle: Detalle, ahora: Date) {
  return {
    id: fila.id,
    detalle,
    creada: fila.creada.toISOString(),
    vence: fila.vence.toISOString(),
    estado: estadoPortal(fila, ctx.ficha, ahora),
  };
}

async function reloj(c: PoolClient) {
  const { rows } = await c.query<{ ahora: Date }>("SELECT clock_timestamp() AS ahora");
  return rows[0].ahora;
}

export function leerPortal(a: Asunto) {
  return conExpediente(a.cuenta, a.expediente, async (c, ficha) => {
    if (!ficha.propio) throw new RecursoAusente();
    const ctx = await contexto(c, ficha, a.cuenta.id);
    const { rows } = await c.query<Fila>(
      `SELECT * FROM preparaciones_portal WHERE ${propio} ORDER BY creada DESC, id ASC`,
      ctx.ids,
    );
    const ahora = await reloj(c);
    return { preparaciones: rows.map((fila) => vista(ctx, fila, abrir(ctx, fila), ahora)) };
  });
}

async function cancelar(ctx: Contexto, id: string) {
  const parametros = [...ctx.ids, id];
  const {
    rows: [fila],
  } = await ctx.c.query<Fila>(
    `SELECT * FROM preparaciones_portal WHERE ${propio} AND id=$4 FOR UPDATE`,
    parametros,
  );
  if (!fila) throw new RecursoAusente();
  const detalle = abrir(ctx, fila);
  const ahora = await reloj(ctx.c);
  if (!fila.cancelada) {
    if (haVencido(fila.vence, ahora)) throw new ConflictoPortal();
    await ctx.c.query(`UPDATE preparaciones_portal SET cancelada=$5 WHERE ${propio} AND id=$4`, [
      ...parametros,
      ahora,
    ]);
    fila.cancelada = ahora;
    await registrar(ctx.c, ctx.ficha.id, ctx.ids[2], "Canceló una preparación privada del portal.");
  }
  return vista(ctx, fila, detalle, ahora);
}

async function guardar(ctx: Contexto, datos: Alta) {
  const detalle: Detalle =
    datos.accion === "pedir"
      ? { tipo: "pedir", titulo: datos.titulo }
      : { tipo: "entregar", documentoId: datos.documentoId };
  const {
    rows: [previa],
  } = await ctx.c.query<Fila>(
    `SELECT * FROM preparaciones_portal WHERE ${propio} AND operacion_id=$4`,
    [...ctx.ids, datos.operacionId],
  );
  const ahora = await reloj(ctx.c);
  if (previa) {
    const original = abrir(ctx, previa);
    if (
      cambio(previa, ctx.ficha) ||
      previa.vence.toISOString() !== datos.vence ||
      JSON.stringify(original) !== JSON.stringify(detalle)
    )
      throw new ConflictoPortal();
    return vista(ctx, previa, original, ahora);
  }

  const fin = new Date(datos.vence);
  if (haVencido(fin, ahora)) throw new ConflictoPortal();
  const meta = {
    id: randomUUID(),
    operacion_id: datos.operacionId,
    acceso: ctx.ficha.acceso,
    compartido: ctx.ficha.compartido,
    documento_id: detalle.tipo === "entregar" ? detalle.documentoId : null,
    vence: fin,
  };
  const clave = ctx.clave ?? (await claveDe(ctx.c, ctx.ficha.id));
  const sobre = cifrar(JSON.stringify(detalle), subclave(clave), autenticado(ctx, meta));
  const {
    rows: [fila],
  } = await ctx.c.query<Fila>(
    `INSERT INTO preparaciones_portal
      (despacho_id,expediente_id,autor_id,id,operacion_id,acceso,compartido,documento_id,creada,vence,detalle_cifrado)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      ...ctx.ids,
      meta.id,
      meta.operacion_id,
      meta.acceso,
      meta.compartido,
      meta.documento_id,
      ahora,
      fin,
      sobre,
    ],
  );
  await registrar(ctx.c, ctx.ficha.id, ctx.ids[2], "Guardó una preparación privada del portal.");
  return vista(ctx, fila, detalle, ahora);
}

export function operarPortal(a: Asunto, entrada: unknown) {
  return conExpediente(a.cuenta, a.expediente, async (c, ficha) => {
    if (!ficha.propio) throw new RecursoAusente();
    const datos = accionPortal.parse(entrada);
    comprobarAlcance(ficha, datos);
    if (datos.accion === "entregar") {
      const documento = await c.query(
        "SELECT 1 FROM documentos WHERE expediente_id=$1 AND id=$2 FOR SHARE",
        [ficha.id, datos.documentoId],
      );
      if (!documento.rowCount) throw new RecursoAusente();
    }
    const ctx = await contexto(c, ficha, a.cuenta.id);
    return datos.accion === "cancelar" ? cancelar(ctx, datos.id) : guardar(ctx, datos);
  });
}
