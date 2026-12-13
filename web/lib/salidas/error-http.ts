import { CitaAusente } from "../redaccion/escrito";
import { ErrorDeImpresion } from "../redaccion/impresion";
import { CopiaExistente } from "./errores";
import { fallo } from "../http";
import { EntregaRevisada, RequiereRevision, SinConexion, SinConfirmacion } from "./errores";

export function errorDeSalida(e: unknown) {
  if (e instanceof CopiaExistente)
    return fallo("Ya hay una copia de esta versión. Ábrala en el servicio de destino.", 409);
  if (e instanceof ErrorDeImpresion) return fallo(e.message, e.estado);
  if (e instanceof CitaAusente) return fallo(e.message, 409);
  if (e instanceof SinConexion) return fallo("Revise la autorización en Conexiones.", 409);
  if (e instanceof RequiereRevision)
    return fallo("Revise y apruebe los datos actuales del expediente y el contenido final.", 409);
  if (e instanceof EntregaRevisada)
    return fallo(
      "Se ha comprobado el resultado de la operación anterior. Revise la versión actual antes de enviar.",
      409,
    );
  if (e instanceof SinConfirmacion)
    return fallo(
      "La entrega está sin confirmar. Al volver a revisar, Cotejo comprobará primero la operación anterior.",
      503,
    );
  if (e instanceof RangeError) return fallo("El calendario no permite representar esa fecha.");
  throw e;
}
