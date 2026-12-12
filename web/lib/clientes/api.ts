import type { Asunto } from "../documentos/repositorio";
import { DocumentoInvalido } from "../documentos/repositorio";
import { conCuenta } from "../expedientes/api";
import { identificador } from "../expedientes/contrato";
import { SinPermiso, RecursoAusente } from "../expedientes/permisos";
import { CambioDeAcceso } from "../expedientes/escritura";
import { fallo } from "../http";
import { FichaInvalida } from "./errores";

export type RutaCliente = { params: Promise<{ id: string }> };
export function conClientes(
  req: Request,
  ruta: RutaCliente,
  usar: (asunto: Asunto) => Promise<Response>,
) {
  return conCuenta(req, async (cuenta) => {
    const expediente = identificador.safeParse((await ruta.params).id).data;
    if (!expediente) return fallo("Revise el expediente.");
    try {
      return await usar({ cuenta, expediente });
    } catch (e) {
      if (e instanceof DocumentoInvalido || e instanceof FichaInvalida)
        return fallo(e.message, e.estado);
      if (e instanceof SinPermiso)
        return fallo("Solo el titular del asunto o quien incorporó la ficha puede retirarla.", 403);
      throw e;
    }
  });
}
export function errorConsulta(e: unknown): never {
  if (
    e instanceof FichaInvalida ||
    e instanceof DocumentoInvalido ||
    e instanceof RecursoAusente ||
    e instanceof CambioDeAcceso
  )
    throw e;
  throw new FichaInvalida(
    "No se pudo consultar la libreta. Vuelva a buscar el contacto o añádalo a mano.",
    502,
  );
}
