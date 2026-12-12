import { env } from "node:process";
import { z } from "zod";
import {
  gastoMensaje,
  type ProveedorAnalisis,
  type ProveedorComprobacion,
} from "../lib/nucleo/contratos";

const activa = z.literal("1");

export function analisisDisponible(proveedor?: ProveedorAnalisis) {
  return activa.safeParse(env.WEB_ANALISIS_EXPEDIENTE).success ? proveedor : undefined;
}

export function comprobacionDisponible(proveedor?: ProveedorComprobacion) {
  return activa.safeParse(env.WEB_COMPROBADOR).success ? proveedor : undefined;
}

// Solo se entrega al navegador la representación del importe validado para ese turno.
export function gastoPorMensaje(dato?: unknown): string | undefined {
  if (!activa.safeParse(env.WEB_GASTO).success) return;
  const gasto = gastoMensaje.safeParse(dato);
  if (!gasto.success) return;
  return gasto.data.importe.replace(".", ",") + " " + gasto.data.moneda;
}
