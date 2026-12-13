"use client";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Fuente } from "../Fuente";

const estructura = z.object({ fecha: z.iso.date().nullable() });
export function FechaCopia({ id }: { id?: string }) {
  const [dato, poner] = useState<{ id?: string; sello: string | null }>();
  useEffect(() => {
    const cancelar = new AbortController();
    fetch("/api/copia" + (id ? "/" + encodeURIComponent(id) : ""), { signal: cancelar.signal })
      .then((r) => r.json())
      .then((obj) => poner({ id, sello: estructura.parse(obj).fecha }))
      .catch(() => {
        if (!cancelar.signal.aborted) poner({ id, sello: null });
      });
    return () => cancelar.abort();
  }, [id]);
  if (!dato || dato.id !== id) return <p className="ayuda">Actualizando la fecha de la copia…</p>;
  return <Fuente sello={dato.sello} />;
}
