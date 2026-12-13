"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Users, LockKeyhole } from "lucide-react";
import type { ComponentProps, RefObject } from "react";
import type { Perfil } from "../lib/mesa";
import { rutaExpediente, type Carpeta } from "../lib/expedientes/contrato";
import { Marco } from "./Marco";
import { Historial } from "./cuenta/Historial";
import { useAcceso } from "./cuenta/Acceso";
import { NuevoExpediente } from "./expedientes/Guardar";

function Carpetas({ expedientes, activa }: { expedientes: Carpeta[]; activa?: string }) {
  return (
    <>
      <NuevoExpediente />
      <div className="pestañas">
        {expedientes.map((e) => (
          <Link
            className="carpeta"
            key={e.id}
            href={rutaExpediente(e.id)}
            prefetch={false}
            aria-current={e.id === activa ? "page" : undefined}
          >
            <span className="pestaña" aria-hidden="true" />
            <span>{e.nombre}</span>
            <span className="tipo-carpeta linea ayuda">
              {e.compartido ? <Users size={14} /> : <LockKeyhole size={13} />}
              {e.compartido ? e.despacho : "Privado"}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
type Props = Omit<ComponentProps<typeof Marco>, "cuenta" | "historial" | "carril"> & {
  perfil?: Perfil;
  activa?: string;
  conversacion?: string;
  acceso?: RefObject<HTMLDialogElement | null>;
};
export function Escritorio({
  perfil,
  activa,
  conversacion,
  acceso,
  ordenes = [],
  herramientas,
  ...resto
}: Props) {
  const router = useRouter();
  const { cuenta, formulario } = useAcceso({ correo: perfil?.correo, solicitud: acceso });
  if (!perfil)
    return (
      <>
        <Marco {...resto} cuenta={cuenta} ordenes={ordenes} />
        {formulario}
      </>
    );
  const equipo = () => router.push("/despacho");
  const carpetas = perfil.expedientes.map((e) => ({
    nombre: "Abrir expediente · " + e.nombre + " · " + e.id.slice(0, 6),
    ejecutar: () => router.push(rutaExpediente(e.id)),
  }));
  return (
    <Marco
      {...resto}
      cuenta={cuenta}
      herramientas={
        <>
          <Link href="/despacho" className="accion" prefetch={false}>
            <Building2 size={18} /> Mi despacho
          </Link>
          {herramientas}
        </>
      }
      carril={<Carpetas expedientes={perfil.expedientes} activa={activa} />}
      historial={<Historial consultas={perfil.consultas} actual={conversacion} />}
      ordenes={[...ordenes, { nombre: "Mi despacho", ejecutar: equipo }, ...carpetas]}
    />
  );
}
