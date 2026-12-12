"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  detectarCitas,
  coincidencias,
  nombreReferencia,
  type ReferenciaLegal,
  type Coincidencia,
} from "@/lib/documentos/citas";
import { Dialogo, useDialogo } from "../Dialogo";

type Datos = { texto: string; url: string };
export function BuscarCita({ texto, url }: Datos) {
  const router = useRouter();
  const [pendiente, buscando] = useState(false);
  const [mensaje, informar] = useState("");
  const [referencias, cambiar] = useState<ReferenciaLegal[]>([]);
  const [destinos, listar] = useState<Coincidencia[]>([]);
  const peticion = useRef<AbortController | null>(null);
  const ventana = useDialogo();
  useEffect(() => () => peticion.current?.abort(), []);
  async function buscar(cita: ReferenciaLegal) {
    ventana.cerrar();
    informar("");
    buscando(true);
    const control = new AbortController();
    peticion.current = control;
    try {
      const r = await fetch(url + "/norma", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cita),
        signal: control.signal,
      });
      if (!r.ok) throw Error();
      const opciones = coincidencias.parse(await r.json());
      if (control.signal.aborted) return;
      if (!opciones.length) {
        informar("La copia no contiene esa referencia. Revise el número y el año.");
        return;
      }
      if (opciones.length === 1 && (!cita.articulo || opciones[0].articuloLocalizado)) {
        router.push(opciones[0].ruta);
        return;
      }
      listar(opciones);
      cambiar([]);
      ventana.abrir();
    } catch {
      if (!control.signal.aborted) informar("No se pudo consultar la copia. Vuelva a intentarlo.");
    } finally {
      buscando(false);
    }
  }
  function elegir() {
    const citas = detectarCitas(texto);
    if (!citas.length) {
      informar("No se reconoce una ley o decreto. Seleccione también su número y año.");
      return;
    }
    if (citas.length === 1) {
      void buscar(citas[0]);
      return;
    }
    listar([]);
    cambiar(citas);
    ventana.abrir();
  }
  return (
    <>
      <button className="boton primario" disabled={!texto || pendiente} onClick={elegir}>
        <Search size={16} /> Buscar la norma citada
      </button>
      <span role="status" className="ayuda">
        {pendiente ? "Buscando en la copia…" : mensaje}
      </span>
      <Dialogo
        titulo="Elija la referencia"
        clase="cuenta-dialogo referencias-documento"
        referencia={ventana.referencia}
      >
        {referencias.map((c) => (
          <button key={nombreReferencia(c)} className="accion" onClick={() => buscar(c)}>
            {nombreReferencia(c)}
          </button>
        ))}
        {destinos.map((d) => (
          <Link key={d.id} href={d.ruta} prefetch={false}>
            {d.titulo}
            {!d.articuloLocalizado && " · Abrir el índice para localizar el apartado"}
          </Link>
        ))}
      </Dialogo>
    </>
  );
}
