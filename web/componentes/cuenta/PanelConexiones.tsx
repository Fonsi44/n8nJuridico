"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Administrar, type ControlServicio, type ResultadoRetirada } from "./Permiso";
import { anclaServicio } from "../integraciones/EnlaceConexion";
import { ConsentimientoMicrosoft } from "./ConsentimientoMicrosoft";

export type FilaServicio = ControlServicio & { descripcion: ReactNode };
const filtros = { todos: "Todos", google: "Google", microsoft: "Microsoft" };
type Filtro = keyof typeof filtros;

function selector(filtro: Filtro, filas: FilaServicio[]) {
  return filtro === "todos" ? filas : filas.filter((f) => f.servicio.proveedor === filtro);
}

function Proveedores({
  filas,
  filtro,
  elegir,
  pendiente,
}: {
  pendiente: boolean;
  filas: FilaServicio[];
  filtro: Filtro;
  elegir: (valor: Filtro) => void;
}) {
  return (
    <fieldset className="filtro-proveedores" disabled={pendiente}>
      <legend className="solo-lector">Filtrar por proveedor</legend>
      {(Object.keys(filtros) as Filtro[]).map((clave) => (
        <label key={clave}>
          <input
            type="radio"
            name="proveedor"
            value={clave}
            checked={clave === filtro}
            onChange={() => elegir(clave)}
          />
          {filtros[clave]}
          <span aria-hidden="true">{selector(clave, filas).length}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Retirada({ resultado }: { resultado: ResultadoRetirada }) {
  const aviso = useRef<HTMLDivElement>(null);
  useEffect(() => {
    aviso.current?.focus();
  }, [resultado]);
  return (
    <div className="aviso-conexion" role="status" tabIndex={-1} ref={aviso}>
      <strong>{resultado.nombre}</strong>
      <p>{resultado.texto}</p>
      {resultado.manual && (
        <p>
          <ConsentimientoMicrosoft />
        </p>
      )}
    </div>
  );
}

export function PanelConexiones({ filas, aviso }: { filas: FilaServicio[]; aviso: string | null }) {
  const router = useRouter();
  const lista = useRef<HTMLUListElement>(null);
  useEffect(() => {
    // Con la respuesta progresiva de Next, el navegador puede buscar el ancla
    // antes de que exista la fila. Solo enfocar un servicio de este panel.
    const destino = document.getElementById(location.hash.slice(1));
    if (!destino || destino.parentElement !== lista.current) return;
    destino.focus({ preventScroll: true });
    destino.scrollIntoView({ block: "center" });
  }, []);
  const [filtro, elegir] = useState<Filtro>("todos");
  const [peticion, esperar] = useState(false);
  const [actualizando, actualizar] = useTransition();
  const pendiente = peticion || actualizando;
  // El servidor puede retirar toda la fila tras una desconexión. El aviso
  // pertenece al panel para que se conserve al actualizar el listado.
  const [resultado, mostrar] = useState<ResultadoRetirada>();
  function alRetirar(r: ResultadoRetirada) {
    mostrar(r);
    actualizar(() => router.refresh());
  }
  const filtrar = filas.length > 2;
  const visibles = selector(filtrar ? filtro : "todos", filas);
  return (
    <>
      {resultado ? (
        <Retirada resultado={resultado} />
      ) : (
        aviso && (
          <p role="status" className="aviso-conexion">
            {aviso}
          </p>
        )
      )}
      {filtrar && (
        <>
          <Proveedores filas={filas} filtro={filtro} elegir={elegir} pendiente={pendiente} />
          <p className="solo-lector" aria-live="polite">
            {visibles.length} {visibles.length === 1 ? "servicio" : "servicios"}
            {filtro === "todos" ? " en total" : " de " + filtros[filtro]}
          </p>
        </>
      )}
      <ul
        ref={lista}
        className="lista-servicios"
        aria-label="Servicios de la cuenta"
        aria-busy={pendiente}
      >
        {visibles.map(({ descripcion, ...control }) => (
          <li
            className="servicio-cuenta"
            id={anclaServicio(control.servicio.servicio)}
            tabIndex={-1}
            key={control.servicio.proveedor + ":" + control.servicio.servicio}
          >
            {descripcion}
            <Administrar {...control} {...{ alRetirar, pendiente, esperar }} />
          </li>
        ))}
      </ul>
    </>
  );
}
