"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { leerTema, type Tema } from "../lib/tema";

const Contexto = createContext<{ tema: Tema; cambiar: (tema: Tema) => void } | null>(null);

export function Preferencia({ inicial, children }: { inicial: Tema; children: ReactNode }) {
  const [tema, guardar] = useState(inicial);
  function cambiar(valor: Tema) {
    document.documentElement.dataset.tema = valor;
    document.cookie = "tema=" + valor + "; Path=/; Max-Age=31536000; SameSite=Strict; Secure";
    guardar(valor);
  }
  return <Contexto.Provider value={{ tema, cambiar }}>{children}</Contexto.Provider>;
}

export function SelectorTema() {
  const preferencia = useContext(Contexto);
  if (!preferencia) return null;
  const Icono = { sistema: Monitor, claro: Sun, oscuro: Moon }[preferencia.tema];
  return (
    <label className="tema" title="Tema de la interfaz">
      <Icono aria-hidden="true" size={18} />
      <select
        aria-label="Tema de la interfaz"
        value={preferencia.tema}
        onChange={(evento) => preferencia.cambiar(leerTema(evento.target.value))}
      >
        <option value="sistema">Sistema</option>
        <option value="claro">Claro</option>
        <option value="oscuro">Oscuro</option>
      </select>
    </label>
  );
}
