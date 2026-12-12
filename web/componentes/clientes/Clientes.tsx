"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ContactRound, BookUser, UserRoundMinus } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { Seccion } from "../expedientes/Acciones";
import { AltaCliente } from "./Alta";
import { alcance, mensaje, pedir } from "./pedir";
import {
  fuentes,
  fichaCliente,
  type FichaCliente,
  type ServicioContacto,
} from "@/lib/clientes/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";

type Datos = { expediente: Carpeta; clientes: number };
const dia = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: "Europe/Madrid" });
function Ficha({ dato, quitar }: { dato: FichaCliente; quitar: () => void }) {
  return (
    <li>
      <div className="datos-cliente">
        <strong>{dato.nombre}</strong>
        <p>{dato.correo}</p>
        {dato.origenes.map(({ servicio, importado }, i) => (
          <p className="ayuda" key={servicio + ":" + importado + ":" + i}>
            {fuentes[servicio]} · <time dateTime={importado}>{dia.format(new Date(importado))}</time>
          </p>
        ))}
      </div>
      {dato.retirable && (
        <button className="accion" aria-label={"Quitar ficha de " + dato.nombre} onClick={quitar}>
          <UserRoundMinus size={16} />
          Quitar ficha
        </button>
      )}
    </li>
  );
}
function Lista({ expediente, clientes }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const [fichas, mostrar] = useState<FichaCliente[]>([]);
  const [retirar, seleccionar] = useState<FichaCliente>();
  const [error, fallo] = useState("");
  const [pendiente, ocupar] = useState(false);
  const actual = useRef<AbortController | null>(null);
  function limpiar() {
    actual.current?.abort();
    actual.current = null;
    mostrar([]);
    seleccionar(undefined);
    fallo("");
    ocupar(false);
  }
  async function consultar() {
    limpiar();
    const control = new AbortController();
    actual.current = control;
    ventana.abrir();
    ocupar(true);
    try {
      const r = await pedir(expediente.id, "GET", undefined, false, control.signal);
      if (!control.signal.aborted) mostrar(fichaCliente.array().parse(r.cuerpo));
    } catch (e) {
      if (!control.signal.aborted) fallo(mensaje(e));
    } finally {
      if (!control.signal.aborted) ocupar(false);
    }
  }
  async function confirmar() {
    if (!retirar || pendiente) return;
    ocupar(true);
    fallo("");
    const control = actual.current;
    try {
      await pedir(expediente.id, "DELETE", { cliente: retirar.id, ...alcance(expediente) });
      router.refresh();
      if (control === actual.current) ventana.cerrar();
    } catch (e) {
      if (control === actual.current) fallo(mensaje(e));
    } finally {
      if (control === actual.current) ocupar(false);
    }
  }
  return (
    <>
      <button className="boton" onClick={consultar}>
        <BookUser size={17} />
        Ver clientes ({clientes})
      </button>
      <Dialogo
        titulo="Clientes del expediente"
        referencia={ventana.referencia}
        clase="cuenta-dialogo fichas-cliente"
        alCerrar={limpiar}
      >
        {retirar ? (
          <div className="retirar-cliente">
            <p>
              Se quitará la ficha de <strong>{retirar.nombre}</strong> de este expediente. Se conservará
              el contacto en su libreta de origen.
            </p>
            <div className="linea">
              <button
                className="boton"
                disabled={pendiente}
                onClick={() => {
                  seleccionar(undefined);
                  fallo("");
                }}
              >
                Cancelar
              </button>
              <button className="boton primario" disabled={pendiente} onClick={confirmar}>
                Confirmar retirada
              </button>
            </div>
          </div>
        ) : (
          <ul>
            {fichas.map((dato) => (
              <Ficha key={dato.id} dato={dato} quitar={() => seleccionar(dato)} />
            ))}
          </ul>
        )}
        {pendiente && <p role="status">Actualizando fichas…</p>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!pendiente && !fichas.length && !error && <p>El expediente ya no tiene clientes.</p>}
      </Dialogo>
    </>
  );
}
export function Clientes({ expediente, clientes, libretas }: Datos & { libretas: ServicioContacto[] }) {
  return (
    <Seccion
      id="clientes"
      titulo="Clientes"
      icono={<ContactRound size={20} />}
      accion={<AltaCliente {...{ expediente, libretas }} />}
    >
      {clientes > 0 ? (
        <Lista {...{ expediente, clientes }} />
      ) : (
        <p className="ayuda">Añada una ficha propia de prueba. Los datos se verán al abrir la lista.</p>
      )}
    </Seccion>
  );
}
