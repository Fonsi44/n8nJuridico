"use client";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Fuente } from "../Fuente";

const estructura = z.object({ fecha: z.iso.date().nullable() });
export function FechaCopia({ id }: { id?: string }) {
  const ruta = id ? "/api/copia/" + encodeURIComponent(id) : "/api/copia";
  // Cada cambio de ruta empieza en espera, incluso al volver a la norma anterior.
  return <Sello key={ruta} ruta={ruta} />;
}

function Sello({ ruta }: { ruta: string }) {
  const [sello, poner] = useState<string | null>();
  useEffect(() => {
    const cancelar = new AbortController();
    const { signal } = cancelar;
    async function consultar() {
      try {
        const respuesta = await fetch(ruta, { signal });
        if (signal.aborted) return;
        const fecha = respuesta.ok ? estructura.parse(await respuesta.json()).fecha : null;
        if (!signal.aborted) poner(fecha);
      } catch {
        if (!signal.aborted) poner(null);
      }
    }
    void consultar();
    return () => cancelar.abort();
  }, [ruta]);
  if (sello === undefined) return <p className="ayuda">Actualizando la fecha de la copia…</p>;
  return <Fuente sello={sello} />;
}
