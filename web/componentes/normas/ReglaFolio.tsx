"use client";
import { useEffect, useState, type ReactNode } from "react";
import { contenido } from "../../lib/boe/articulo";
import type { Evidencia, Version } from "../../lib/chat/contrato";
import { Regla } from "./Regla";

export function ReglaFolio({ evidencia, children }: { evidencia: Evidencia; children: ReactNode }) {
  const { norma, block, version } = evidencia;
  const url =
    "/api/normas/" + encodeURIComponent(norma.id) + "/bloques/" + encodeURIComponent(block.blockId);
  const [resultado, poner] = useState<{ url: string; versiones?: Version[] }>();
  useEffect(() => {
    const controlador = new AbortController();
    fetch(url, { signal: controlador.signal })
      .then((r) => r.json())
      .then((datos) => {
        const bloque = contenido.parse(datos);
        if (bloque.id !== block.blockId) throw Error("Bloque distinto");
        poner({ url, versiones: bloque.versiones });
      })
      .catch(() => {
        if (!controlador.signal.aborted) poner({ url });
      });
    return () => controlador.abort();
  }, [url, block.blockId]);
  if (resultado?.url !== url)
    return (
      <>
        <p className="ayuda">Consultando redacciones…</p>
        {children}
      </>
    );
  if (!resultado.versiones)
    return (
      <>
        <p className="ayuda">
          No se han podido consultar otras redacciones. Se conserva el folio del chat.
        </p>
        {children}
      </>
    );
  return (
    <Regla aplicada base={version} versiones={resultado.versiones}>
      {children}
    </Regla>
  );
}
