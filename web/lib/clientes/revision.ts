import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { DatabaseError, type PoolClient } from "pg";
import { z } from "zod";
import { claveDe } from "../documentos/registro";
import type { Asunto } from "../documentos/repositorio";
import { datosFicha, type Carpeta } from "../expedientes/contrato";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, registrar, RecursoAusente } from "../expedientes/permisos";
import { cifrar, descifrar } from "../integraciones/cifrado";
import {
  compararIntervinientes,
  interviniente,
  type Aviso,
  type Interviniente,
} from "./conflictos";
import { datosCliente } from "./contrato";
import { FichaInvalida } from "./errores";
import { claveCliente } from "./seleccion";

export const consulta = z.strictObject({
  interviniente,
  accesoEsperado: z.uuid(),
  compartidoEsperado: z.boolean(),
  sinTerceros: z.literal(true),
});
export const decision = consulta.extend({
  revision: z.string().regex(/^[0-9a-f]{64}$/),
  decision: z.enum(["aceptar", "pedir_autorizacion", "rechazar"]),
  referenciaEscrita: datosCliente.shape.nombre.nullable(),
  confirmada: z.literal(true),
});
export type Consulta = z.infer<typeof consulta>;
export type Decision = z.infer<typeof decision>;
export type Vista = { aviso: Aviso; revision: string };

type Contexto = { despacho: string; expediente: string; actor: string };
type Fuente = {
  tipo: "cliente" | "asunto" | "decision";
  expediente: string;
  acceso: string;
  version: string;
  actor: string;
  sobre: Buffer;
  clave: Buffer | null;
};

const derivar = (clave: Buffer, uso: string) => createHmac("sha256", clave).update(uso).digest();
const contexto = ({ despacho, expediente, actor }: Contexto, id: string) =>
  [despacho, expediente, actor, id].join(":");
const desfasada = () => new FichaInvalida("La revisión ha cambiado. Vuelva a comprobar.", 409);

function identificar(f: Fuente, despacho: string): Interviniente[] {
  const { tipo, expediente, version, actor, clave, sobre } = f;
  if (!clave) throw Error("Falta la clave del antecedente.");
  const contextoFicha = expediente + ":" + version;
  if (tipo === "cliente") {
    const texto = descifrar(sobre, claveCliente(clave, "ficha"), contextoFicha);
    const { nombre } = datosCliente.parse(JSON.parse(texto));
    return [{ papel: "cliente", nombre, documento: null, grupo: null }];
  }
  if (tipo === "asunto") {
    const texto = descifrar(sobre, derivar(clave, "asuntos/v1/ficha"), contextoFicha);
    const { partes } = datosFicha.parse(JSON.parse(texto));
    return partes.map(({ nombre, papel }) => ({ nombre, papel, documento: null, grupo: null }));
  }
  const texto = descifrar(
    sobre,
    derivar(clave, "conflictos/v1/evidencia"),
    contexto({ despacho, expediente, actor }, version),
  );
  return [consulta.parse(JSON.parse(texto).entrada).interviniente];
}

// Una instantánea del despacho. Las escrituras de fichas y permisos bloquean el
// expediente. NOWAIT evita la espera circular entre revisiones de asuntos distintos.
async function antecedentes(c: PoolClient, { despacho, actor }: Contexto) {
  try {
    const { rows } = await c.query<Fuente>(
      `WITH visibles AS MATERIALIZED (
        SELECT e.id, e.acceso FROM expedientes e
        JOIN miembros m ON m.despacho_id=e.despacho_id AND m.cuenta_id=$2
        WHERE e.despacho_id=$1 AND (e.creador_id=$2 OR (e.compartido AND EXISTS (
          SELECT 1 FROM asignaciones a
          WHERE a.despacho_id=$1 AND a.expediente_id=e.id AND a.cuenta_id=$2
          FOR SHARE NOWAIT
        )))
        FOR SHARE OF e NOWAIT
      )
      SELECT v.id AS expediente,v.acceso,f.*,k.clave FROM visibles v
      JOIN LATERAL (
        SELECT 'cliente' AS tipo,id AS version,autor_id AS actor,ficha_cifrada AS sobre
          FROM clientes WHERE despacho_id=$1 AND expediente_id=v.id
        UNION ALL
        SELECT 'asunto',version,NULL,ficha_cifrada FROM fichas_asunto WHERE expediente_id=v.id
        UNION ALL
        SELECT 'decision',id,actor_id,evidencia_cifrada FROM decisiones_conflicto
          WHERE despacho_id=$1 AND expediente_id=v.id
      ) f ON true
      LEFT JOIN claves_documentos k ON k.expediente_id=v.id
      ORDER BY v.id,f.tipo,f.version`,
      [despacho, actor],
    );
    return rows;
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "55P03") throw desfasada();
    throw error;
  }
}

async function revisar(c: PoolClient, carpeta: Carpeta, { cuenta }: Asunto, entrada: Consulta) {
  comprobarAlcance(carpeta, entrada);
  const {
    rows: [ctx],
  } = await c.query<Contexto>(
    `SELECT e.despacho_id AS despacho,e.id AS expediente,u.id AS actor
     FROM expedientes e JOIN cuentas u ON u.id=$2 AND u.correo=$3
     WHERE e.id=$1 FOR SHARE OF u`,
    [carpeta.id, cuenta.id, cuenta.correo],
  );
  if (!ctx) throw new RecursoAusente();
  const fuentes = await antecedentes(c, ctx);
  const lista = fuentes.flatMap((f) => identificar(f, ctx.despacho));
  const aviso = compararIntervinientes(entrada.interviniente, lista);
  const versiones = fuentes.map((f) => [
    f.expediente,
    f.acceso,
    f.tipo,
    f.version,
    createHash("sha256").update(f.sobre).digest("hex"),
  ]);
  // Crear la clave del primer cotejo solo después de abrir todos los antecedentes.
  const clave = await claveDe(c, ctx.expediente);
  const revision = createHmac("sha256", derivar(clave, "conflictos/v1/revision"))
    .update(
      JSON.stringify([
        "conflictos/v1",
        ctx.despacho,
        ctx.expediente,
        ctx.actor,
        entrada,
        versiones,
        aviso,
        "Revisión interna necesaria",
      ]),
    )
    .digest("hex");
  return { ctx, clave, vista: { aviso, revision } };
}

export function comprobarConflictos(a: Asunto, entrada: Consulta): Promise<Vista> {
  return conExpediente(a.cuenta, a.expediente, async (c, carpeta) => {
    const { vista } = await revisar(c, carpeta, a, consulta.parse(entrada));
    return vista;
  });
}

export function registrarDecision(a: Asunto, entrada: Decision): Promise<{ id: string }> {
  return conExpediente(a.cuenta, a.expediente, async (c, carpeta) => {
    const {
      revision,
      decision: eleccion,
      referenciaEscrita,
      confirmada,
      ...peticion
    } = decision.parse(entrada);
    const { ctx, clave, vista } = await revisar(c, carpeta, a, peticion);
    if (!timingSafeEqual(Buffer.from(revision), Buffer.from(vista.revision))) throw desfasada();

    // La propia decisión será un nuevo antecedente al liberar el bloqueo.
    const id = randomUUID();
    const evidencia = {
      entrada: peticion,
      ...vista,
      decision: eleccion,
      referenciaEscrita,
      confirmada,
    };
    const sobre = cifrar(
      JSON.stringify(evidencia),
      derivar(clave, "conflictos/v1/evidencia"),
      contexto(ctx, id),
    );
    await c.query(
      `INSERT INTO decisiones_conflicto(id,despacho_id,expediente_id,actor_id,evidencia_cifrada)
       VALUES($1,$2,$3,$4,$5)`,
      [id, ctx.despacho, ctx.expediente, ctx.actor, sobre],
    );
    await registrar(c, ctx.expediente, ctx.actor, "Registró una decisión de conflicto");
    return { id };
  });
}
