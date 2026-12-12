"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Transferencia efímera en la pestaña. Ni la URL ni el almacenamiento del navegador contienen el texto.
type Borrador = { id: string; correo: string; texto: string };
let pendiente: Borrador | undefined;

export function usePrepararConsulta(correo: string) {
  const router = useRouter();
  return (texto: string) => {
    const id = crypto.randomUUID();
    pendiente = { id, correo, texto };
    router.push("/mesa?borrador=" + id);
  };
}
export function useBorrador(id?: string, correo?: string) {
  const [texto] = useState(() =>
    pendiente && pendiente.id === id && pendiente.correo === correo ? pendiente.texto : "",
  );
  useEffect(() => {
    if (id && pendiente?.id === id) {
      pendiente = undefined;
      window.history.replaceState(null, "", "/mesa");
    }
  }, [id]);
  return texto;
}
