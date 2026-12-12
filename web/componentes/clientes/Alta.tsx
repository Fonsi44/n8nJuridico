"use client";
import { useState, useRef, type FormEvent } from "react";
import { EnlaceConexion } from "../integraciones/EnlaceConexion";
import { useRouter } from "next/navigation";
import { LockKeyhole, Users, UserRoundPlus, Search } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { Destinos } from "../integraciones/Destinos";
import type { Carpeta } from "@/lib/expedientes/contrato";
import {
  datosCliente,
  correoCliente,
  servicioContacto,
  fuentes,
  vistaContacto,
  type ServicioContacto,
  type VistaContacto,
} from "@/lib/clientes/contrato";
import { alcance, mensaje, pedir } from "./pedir";

type Origen = "manual" | ServicioContacto;
type Props = { expediente: Carpeta; libretas: ServicioContacto[] };
const inicial = { nombre: "", correo: "", acepta: false };
function useFicha(expediente: Carpeta) {
  const dialogo = useDialogo();
  const router = useRouter();
  const [origen, fijar] = useState<Origen>("manual");
  const [datos, anotar] = useState(inicial);
  const [vista, mostrar] = useState<VistaContacto>();
  const [aviso, anunciar] = useState("");
  const [error, fallo] = useState("");
  const [pendiente, ocupar] = useState(false);
  const actual = useRef<AbortController | null>(null);
  function cambiar(valor: string) {
    actual.current?.abort();
    actual.current = null;
    fallo("");
    ocupar(false);
    anotar(inicial);
    fijar(servicioContacto.safeParse(valor).data ?? "manual");
    mostrar(undefined);
  }
  function editar(parte: Partial<typeof inicial>) {
    fallo("");
    anotar({ ...datos, acepta: false, ...parte });
  }
  function abrir() {
    cambiar("manual");
    anunciar("");
    dialogo.abrir();
  }
  const manual = origen === "manual";
  const listo = manual
    ? datosCliente.safeParse({ nombre: datos.nombre, correo: datos.correo }).success
    : correoCliente.safeParse(datos.correo).success;
  const buscar = !manual && !vista;
  function preparar() {
    const p = { ...alcance(expediente), usoAutorizado: true, sinTerceros: true };
    return vista
      ? { ...p, modo: "elegido", seleccion: vista.seleccion }
      : manual
        ? { ...p, modo: "manual", nombre: datos.nombre, correo: datos.correo }
        : { ...p, servicio: origen, correo: datos.correo };
  }
  function notificarError(error: unknown) {
    if (vista) {
      mostrar(undefined);
      anotar({ ...datos, acepta: false });
    }
    fallo(mensaje(error));
  }
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!listo || !datos.acepta || actual.current) return;
    const control = new AbortController();
    actual.current = control;
    ocupar(true);
    fallo("");
    try {
      const r = await pedir(expediente.id, "POST", preparar(), buscar, control.signal);
      if (control.signal.aborted) return;
      if (buscar) {
        mostrar(vistaContacto.parse(r.cuerpo));
        anotar({ ...datos, acepta: false });
      } else {
        anunciar(
          r.nuevo ? "Ficha incorporada al expediente." : "La ficha ya figura en este expediente.",
        );
        dialogo.cerrar();
        router.refresh();
      }
    } catch (e) {
      if (!control.signal.aborted) notificarError(e);
    } finally {
      if (actual.current === control) {
        actual.current = null;
        ocupar(false);
      }
    }
  }
  return {
    dialogo,
    origen,
    datos,
    vista,
    aviso,
    error,
    pendiente,
    cambiar,
    editar,
    abrir,
    manual,
    listo,
    buscar,
    enviar,
  };
}
type Modelo = ReturnType<typeof useFicha>;
function Campos({ m }: { m: Modelo }) {
  if (m.vista)
    return (
      <div className="vista-contacto" role="status">
        <strong>{m.vista.nombre}</strong>
        <p>{m.vista.correo}</p>
        <p className="ayuda">
          Compruebe el nombre y la dirección. La selección de {fuentes[m.origen]} caduca en cinco
          minutos.
        </p>
        <button
          type="button"
          className="accion"
          disabled={m.pendiente}
          onClick={() => m.cambiar(m.origen)}
        >
          Volver a buscar
        </button>
      </div>
    );
  return (
    <>
      {m.manual && (
        <label className="cuenta-campo">
          Nombre visible
          <input
            required
            autoComplete="off"
            maxLength={120}
            value={m.datos.nombre}
            onChange={(e) => m.editar({ nombre: e.currentTarget.value })}
          />
        </label>
      )}
      <label className="cuenta-campo">
        Correo del cliente
        <input
          type="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          value={m.datos.correo}
          onChange={(e) => m.editar({ correo: e.currentTarget.value })}
        />
      </label>
      {!m.manual && (
        <p className="aviso-motor ayuda">
          <span>
            Buscaremos esta dirección exacta en {fuentes[m.origen]}. El permiso permite leer todos sus
            contactos. Revíselo en{" "}
            <EnlaceConexion servicio={m.origen} alAbrir={() => m.editar({ acepta: false })} />.
          </span>
        </p>
      )}
    </>
  );
}
function Confirmar({ m }: { m: Modelo }) {
  const texto = m.buscar ? "Buscar en " + fuentes[m.origen] : "Guardar ficha";
  return (
    <>
      <label className="uso-documento">
        <input
          type="checkbox"
          required
          disabled={!m.listo}
          checked={m.datos.acepta}
          onChange={(e) => m.editar({ acepta: e.currentTarget.checked })}
        />
        <span>
          Uso una ficha propia, sin datos de terceros.{" "}
          {m.buscar ? "Autorizo esta búsqueda." : "Confirmo que puedo incorporarla al expediente."}
        </span>
      </label>
      {m.error && (
        <p role="alert" className="error">
          {m.error}
        </p>
      )}
      <button className="boton primario" disabled={!m.listo || !m.datos.acepta || m.pendiente}>
        {m.buscar && <Search size={16} />}
        {m.pendiente ? "Un momento…" : texto}
      </button>
    </>
  );
}
export function AltaCliente({ expediente, libretas }: Props) {
  const m = useFicha(expediente);
  const Icono = expediente.compartido ? Users : LockKeyhole;
  return (
    <>
      <button className="accion" onClick={m.abrir}>
        <UserRoundPlus size={17} />
        Añadir cliente
      </button>
      <span role="status" className={m.aviso ? "ayuda aviso-subida" : "solo-lector"}>
        {m.aviso}
      </span>
      <Dialogo
        titulo="Añadir cliente"
        clase="cuenta-dialogo alta-cliente"
        referencia={m.dialogo.referencia}
        alCerrar={() => m.cambiar("manual")}
      >
        <form onSubmit={m.enviar}>
          <fieldset className="cuenta-formulario" disabled={m.pendiente}>
            <legend className="solo-lector">Ficha del cliente</legend>
            <p className="linea">
              <Icono size={17} />
              {expediente.compartido ? "Compartido con " + expediente.despacho : "Privado · Solo usted"}
            </p>
            {libretas.length > 0 && (
              <Destinos
                leyenda="Origen"
                opciones={["manual" as const, ...libretas].map((servicio) => ({
                  servicio,
                  nombre: fuentes[servicio],
                }))}
                valor={m.origen}
                elegir={m.cambiar}
                ocupada={m.pendiente}
              />
            )}
            <Campos m={m} />
            <p className="ayuda">
              La ficha no da acceso al expediente ni envía una invitación. Podrán verla quienes tengan
              acceso al asunto.
            </p>
            <Confirmar m={m} />
          </fieldset>
        </form>
      </Dialogo>
    </>
  );
}
