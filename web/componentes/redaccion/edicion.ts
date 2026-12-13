import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import type { PaginaBorrador } from "../../lib/redaccion/borradores";
import { escrito as validar, nuevoEscrito, type Escrito } from "../../lib/redaccion/escrito";
const error = z.object({ message: z.string() });
const guardado = z.object({ version: z.uuid() });
const borrado = z.object({ borrado: z.literal(true) });

function useCambios(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    function salir(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function navegar(e: MouseEvent) {
      const enlace = e.target instanceof Element ? e.target.closest("a") : null;
      if (
        !enlace ||
        enlace.target ||
        enlace.hasAttribute("download") ||
        e.ctrlKey ||
        e.metaKey ||
        enlace.getAttribute("href")?.startsWith("#")
      )
        return;
      if (!window.confirm("Hay cambios sin guardar. ¿Salir del editor y descartarlos?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", salir);
    document.addEventListener("click", navegar, true);
    return () => {
      window.removeEventListener("beforeunload", salir);
      document.removeEventListener("click", navegar, true);
    };
  }, [activo]);
}

async function persistir(
  id: string,
  escrito: Escrito,
  version: string | null,
  eliminar: boolean,
): Promise<{ mensaje: string } | { version: string | null }> {
  const r = await fetch("/api/expedientes/" + id + "/borrador", {
    method: eliminar ? "DELETE" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(eliminar ? { version } : { version, escrito }),
  });
  const datos: unknown = await r.json();
  if (!r.ok) return { mensaje: error.parse(datos).message };
  if (!eliminar) return guardado.parse(datos);
  borrado.parse(datos);
  return { version: null };
}
export function useEdicion(datos: PaginaBorrador) {
  const [escrito, editar] = useState(datos.escrito);
  const [previo, memorizar] = useState(datos.escrito);
  const [version, actualizar] = useState(datos.version);
  const [estado, anunciar] = useState(datos.version ? "Borrador guardado" : "Borrador privado");
  const [aviso, avisar] = useState("");
  const [pendiente, esperar] = useState(false);
  const ocupado = useRef(false);
  const cambios = escrito !== previo;
  useCambios(cambios);
  function cambiar(nuevo: Escrito) {
    if (ocupado.current) return;
    editar(nuevo);
    avisar("");
  }
  async function enviar(eliminar: boolean) {
    if (ocupado.current) return;
    if (!eliminar && !validar.safeParse(escrito).success) {
      avisar("Revise los caracteres del escrito y el máximo de 50.000 caracteres y 40 citas.");
      return;
    }
    ocupado.current = true;
    esperar(true);
    avisar("");
    try {
      const r = await persistir(datos.id, escrito, version, eliminar);
      if ("mensaje" in r) {
        avisar(r.mensaje);
        return;
      }
      const nuevo = eliminar ? nuevoEscrito() : escrito;
      editar(nuevo);
      memorizar(nuevo);
      actualizar(r.version);
      anunciar(eliminar ? "Borrador eliminado" : "Borrador guardado");
    } catch {
      avisar("No se pudo confirmar la operación. Conserve sus cambios y vuelva a intentarlo.");
    } finally {
      ocupado.current = false;
      esperar(false);
    }
  }
  return {
    escrito,
    cambiar,
    version,
    cambios,
    aviso,
    pendiente,
    enviar,
    estado: cambios ? "Cambios sin guardar" : estado,
  };
}
