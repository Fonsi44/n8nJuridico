import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { rutaClientes } from "@/lib/clientes/contrato";

export const alcance = (e: Carpeta) => ({ accesoEsperado: e.acceso, compartidoEsperado: e.compartido });
export class ErrorFicha extends Error {}
export async function pedir(
  id: string,
  metodo: "GET" | "POST" | "DELETE",
  datos?: object,
  buscar = false,
  signal?: AbortSignal,
) {
  const r = await fetch(rutaClientes(id) + (buscar ? "/consultar" : ""), {
    method: metodo,
    cache: "no-store",
    signal,
    headers: datos ? { "Content-Type": "application/json" } : undefined,
    body: datos ? JSON.stringify(datos) : undefined,
  });
  const cuerpo: unknown = await r.json();
  if (!r.ok) throw new ErrorFicha(z.object({ message: z.string() }).parse(cuerpo).message);
  return { cuerpo, nuevo: r.status === 201 };
}
export function mensaje(e: unknown) {
  return e instanceof ErrorFicha
    ? e.message
    : "No se pudo confirmar la operación. Revise las fichas antes de repetirla.";
}
