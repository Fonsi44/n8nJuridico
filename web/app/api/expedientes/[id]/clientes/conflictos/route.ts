import { z } from "zod";
import { conClientes, type RutaCliente } from "../../../../../../lib/clientes/api";
import {
  comprobarConflictos,
  consulta,
  decision,
  registrarDecision,
} from "../../../../../../lib/clientes/revision";
import { cuerpo, fallo, json } from "../../../../../../lib/http";

const solicitud = z.discriminatedUnion("accion", [
  consulta
    .extend({ accion: z.literal("comprobar") })
    .transform(({ accion, ...entrada }) => ({ accion, entrada })),
  decision
    .extend({ accion: z.literal("decidir") })
    .transform(({ accion, ...entrada }) => ({ accion, entrada })),
]);

export function POST(req: Request, ruta: RutaCliente) {
  return conClientes(req, ruta, async (a) => {
    const datos = await cuerpo(req, solicitud);
    if (!datos) return fallo("Revise los datos de la comprobación.");
    return datos.accion === "comprobar"
      ? json(await comprobarConflictos(a, datos.entrada))
      : json(await registrarDecision(a, datos.entrada), 201);
  });
}
