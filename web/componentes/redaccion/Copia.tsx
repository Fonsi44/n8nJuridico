"use client";
import { useState } from "react";
import { FileCheck2 } from "lucide-react";
import { huellaVista, vistaEscrito, ErrorDeImpresion } from "@/lib/redaccion/impresion";
import type { DocumentoEscrito } from "@/lib/redaccion/escrito";
import { nombreCopia, nombreEnDestino, type OpcionEscrito } from "@/lib/salidas/contrato";
import { RevisionSalida } from "../integraciones/RevisionSalida";

export type EstadoCopia = {
  editores: OpcionEscrito[];
  version: string | null;
  acceso: string;
  compartido: boolean;
};
type Props = {
  id: string;
  documento: DocumentoEscrito;
  estado: EstadoCopia;
  destino: OpcionEscrito;
  ocupada: boolean;
  ocupar: (p: boolean) => void;
};
function vista(documento: DocumentoEscrito) {
  try {
    return vistaEscrito(documento);
  } catch (e) {
    if (e instanceof ErrorDeImpresion) return e.message;
    throw e;
  }
}
function Contenido({ partes }: { partes: ReturnType<typeof vistaEscrito> }) {
  return (
    <section className="prueba-copia" aria-label="Contenido de la copia" tabIndex={0}>
      {partes.map((p, i) => (
        <div key={i}>
          {p.tipo === "titulo" || p.tipo === "apartado" ? <strong>{p.texto}</strong> : <p>{p.texto}</p>}
          {p.nota && (
            <p className="ayuda">
              {p.nota.numero}. {p.nota.referencia}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
export function Copia({ id, documento, estado, destino, ocupada, ocupar }: Props) {
  const [nombre, nombrar] = useState("Escrito");
  if (!estado.version)
    return (
      <p className="alcance-exportar" role="status">
        Guarde el borrador antes de preparar una copia en {destino.nombre}. Podrá revisar el texto y las
        notas antes de confirmar.
      </p>
    );
  const partes = vista(documento);
  if (typeof partes === "string")
    return (
      <p role="alert" className="error">
        {partes}
      </p>
    );
  const correcto = nombreCopia.safeParse(nombre).data;
  const datos = async () => ({
    nombre: correcto,
    huella_vista: await huellaVista(documento),
    version: estado.version,
    accesoEsperado: estado.acceso,
    compartidoEsperado: estado.compartido,
  });
  return (
    <div className="copia-escrito">
      <label className="cuenta-campo">
        Nombre de la copia
        <input
          maxLength={95}
          autoComplete="off"
          disabled={ocupada}
          value={nombre}
          onChange={(e) => nombrar(e.currentTarget.value)}
        />
      </label>
      {correcto ? (
        <p className="ayuda linea">
          <FileCheck2 size={16} aria-hidden="true" />
          <span>{nombreEnDestino(destino.servicio, correcto)}</span>
        </p>
      ) : (
        <p className="error" role="alert">
          Use un nombre de archivo sin rutas ni caracteres especiales.
        </p>
      )}
      <Contenido partes={partes} />
      <p className="ayuda">
        {destino.servicio === "docs"
          ? "Google convertirá el archivo Word en un documento editable. Compruebe las notas después de la conversión."
          : "El archivo Word se guardará en la carpeta de la aplicación en OneDrive."}{" "}
        Revise los permisos de la copia en el destino. Los cambios que haga allí quedarán fuera del
        expediente.
      </p>
      {correcto && (
        <RevisionSalida
          key={[destino.servicio, nombre, estado.version, estado.acceso].join("/")}
          url={"/api/expedientes/" + id + "/escrito"}
          {...{ datos, destino, ocupada, ocupar }}
        />
      )}
    </div>
  );
}
