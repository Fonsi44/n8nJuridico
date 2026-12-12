"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { ArrowUpRight, Unplug } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import type { Permiso } from "@/lib/integraciones/boveda";

const mensaje = z.object({ message: z.string() });
async function gestionar(s: Permiso, quitar: boolean) {
  const peticion = await fetch("/api/integraciones/" + s.proveedor + "/" + s.servicio, {
    method: quitar ? "DELETE" : "POST",
  });
  const datos: unknown = await peticion.json();
  if (!peticion.ok) return mensaje.parse(datos).message;
  if (!quitar) {
    const { url } = z.object({ url: z.url() }).parse(datos);
    const dominio =
      s.proveedor === "google" ? "https://accounts.google.com" : "https://login.microsoftonline.com";
    if (new URL(url).origin !== dominio) throw Error();
    location.assign(url);
    return "";
  }
  const r = z.object({ revocada: z.boolean().nullable(), manual: z.boolean() }).parse(datos);
  if (r.revocada) return "Google confirmó la retirada de los permisos.";
  if (r.revocada === null && !r.manual) return "No queda una conexión local que retirar.";
  return s.proveedor === "google"
    ? "Se retiró el acceso local. Espere 30 segundos para reintentarlo o revise el permiso en su cuenta de Google."
    : "Se retiró el acceso local. Complete la retirada del permiso en su cuenta de Microsoft.";
}
export function Administrar({
  servicio,
  conectada,
  retirada,
  activa,
}: {
  servicio: Permiso & { nombre: string };
  conectada: boolean;
  retirada: boolean;
  activa: boolean;
}) {
  const router = useRouter();
  const dialogo = useDialogo();
  const [pendiente, esperar] = useState(false);
  const [aviso, avisar] = useState("");
  async function aplicar(quitar: boolean) {
    if (pendiente) return;
    esperar(true);
    avisar("");
    try {
      avisar(await gestionar(servicio, quitar));
      if (quitar) router.refresh();
    } catch {
      avisar("No se pudo confirmar el cambio. Revise sus conexiones e inténtelo de nuevo.");
    } finally {
      esperar(false);
    }
  }
  return (
    <>
      {activa && !conectada && (
        <button type="button" className="boton" disabled={pendiente} onClick={() => void aplicar(false)}>
          Conectar {servicio.nombre}
          <ArrowUpRight size={17} />
        </button>
      )}
      {conectada && (
        <button type="button" className="accion" disabled={pendiente} onClick={dialogo.abrir}>
          <Unplug size={16} />
          {retirada ? "Reintentar retirada de " : "Desconectar "}
          {servicio.nombre}
        </button>
      )}
      {aviso && (
        <p role="status" className="ayuda">
          {aviso}
        </p>
      )}
      <Dialogo
        titulo={"Desconectar " + servicio.nombre}
        referencia={dialogo.referencia}
        clase="cuenta-dialogo"
      >
        <p>
          Se borrará el permiso guardado aquí. Los documentos que ya importó seguirán en sus expedientes.
        </p>
        <p>
          {servicio.proveedor === "google"
            ? "Google retirará todos los permisos de esta identidad en el mismo proyecto. Cotejo desconectará también los demás servicios de Google de esa identidad."
            : "Para retirar también el consentimiento en Microsoft, revise las aplicaciones de su cuenta."}
        </p>
        <div className="entre">
          <button type="button" className="accion" onClick={dialogo.cerrar}>
            Cancelar
          </button>
          <button
            type="button"
            className="boton primario"
            onClick={() => {
              dialogo.cerrar();
              void aplicar(true);
            }}
          >
            Confirmar desconexión
          </button>
        </div>
      </Dialogo>
    </>
  );
}
