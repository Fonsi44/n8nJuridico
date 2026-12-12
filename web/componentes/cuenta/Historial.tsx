"use client";
import { useState } from "react";
import { MessagesSquare, Search } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { simplificar } from "../../lib/boe/articulo";
import type { Resumen } from "../../lib/chat/contrato";

export function rutaMesa(id: string) {
  return "/mesa?conversacion=" + encodeURIComponent(id);
}
function Enlace({ consulta, actual }: { consulta: Resumen; actual?: string }) {
  return (
    // Una navegación de documento relee el historial autorizado aunque el usuario haya vaciado la mesa.
    <a
      className="consulta-abre"
      href={rutaMesa(consulta.id)}
      aria-current={consulta.id === actual ? "page" : undefined}
      title={consulta.titulo}
    >
      <span>{consulta.titulo}</span>
    </a>
  );
}
export function Historial({ consultas, actual }: { consultas: Resumen[]; actual?: string }) {
  const { referencia, abrir } = useDialogo();
  const [filtro, cambiar] = useState("");
  const buscado = simplificar(filtro);
  const resultados = consultas.filter((item) => simplificar(item.titulo).includes(buscado));
  return (
    <nav className="historial" aria-label="Conversaciones personales">
      <h2 className="linea">
        <MessagesSquare size={18} /> Conversaciones
      </h2>
      {!consultas.length && (
        <p className="ayuda">Sus consultas aparecerán aquí al recibir la respuesta.</p>
      )}
      {consultas.slice(0, 5).map((c) => (
        <Enlace key={c.id} consulta={c} actual={actual} />
      ))}
      {consultas.length > 5 && (
        <button className="accion" onClick={abrir}>
          Ver todas
        </button>
      )}
      <Dialogo titulo="Mis conversaciones" referencia={referencia} alCerrar={() => cambiar("")}>
        <label className="filtro">
          <Search size={18} />
          <input
            type="search"
            aria-label="Buscar conversación"
            placeholder="Buscar por la primera pregunta"
            value={filtro}
            onChange={(e) => cambiar(e.target.value)}
          />
        </label>
        <div className="lista">
          {resultados.map((c) => (
            <Enlace key={c.id} consulta={c} actual={actual} />
          ))}
        </div>
        {!resultados.length && (
          <p role="status">No hay consultas con ese título. Pruebe otras palabras.</p>
        )}
      </Dialogo>
    </nav>
  );
}
