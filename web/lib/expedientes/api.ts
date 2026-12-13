import { notFound, redirect } from "next/navigation";
import { cuentaActual, type Cuenta } from "../cuenta/sesion";
import { fallo, json, mismoOrigen } from "../http";
import { RecursoAusente, SinPermiso } from "./permisos";
import { TareaDesfasada, HorarioInvalido } from "../agenda/contrato";
import { CambioDeAcceso } from "./escritura";
import { identificador } from "./contrato";

export async function conCuenta(peticion: Request, ejecutar: (cuenta: Cuenta) => Promise<Response>) {
  if (!["GET", "HEAD"].includes(peticion.method) && !mismoOrigen(peticion))
    return fallo("Vuelva a abrir el expediente desde la mesa.", 403);
  try {
    const cuenta = await cuentaActual();
    if (!cuenta) return fallo("Inicie sesión para acceder a la mesa.", 401);
    return await ejecutar(cuenta);
  } catch (e) {
    if (e instanceof HorarioInvalido) return fallo(e.message, 400);
    if (e instanceof TareaDesfasada) return fallo(e.message, 409);
    if (e instanceof CambioDeAcceso) return json({ message: e.message, actual: e.actual }, 409);
    if (e instanceof RecursoAusente)
      return fallo("No se encontró el elemento solicitado. Revise sus expedientes.", 404);
    if (e instanceof SinPermiso) return fallo("Solo el titular puede modificar el acceso.", 403);
    return fallo("No se ha podido abrir el expediente. Vuelva a intentarlo.", 503);
  }
}
export async function paginaPrivada<T>(id: string, leer: (cuenta: Cuenta, id: string) => Promise<T>) {
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/mesa");
  if (!identificador.safeParse(id).success) notFound();
  try {
    return await leer(cuenta, id);
  } catch (e) {
    if (e instanceof RecursoAusente || e instanceof SinPermiso) notFound();
    throw e;
  }
}
