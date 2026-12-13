"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const anclaServicio = (servicio: string) => "servicio-" + encodeURIComponent(servicio);

export function EnlaceConexion({ servicio, alAbrir }: { servicio: string; alAbrir: () => void }) {
  // El fragmento solo identifica el servicio, sin datos ni ruta de regreso al asunto.
  return (
    <Link
      href={"/integraciones#" + anclaServicio(servicio)}
      target="_blank"
      rel="noopener noreferrer"
      prefetch={false}
      className="enlace-permiso"
      onClick={alAbrir}
      onAuxClick={(e) => {
        if (e.button === 1) alAbrir();
      }}
    >
      Conexiones <ArrowUpRight aria-hidden="true" size={15} /> <span>(otra pestaña)</span>
    </Link>
  );
}
