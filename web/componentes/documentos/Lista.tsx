import Link from "next/link";
import { rutaExpediente } from "@/lib/expedientes/contrato";
import { Download, Files, FileText, FileImage } from "lucide-react";
import { Seccion } from "../expedientes/Acciones";
import { Cotejar } from "./Cotejar";
import { Subir } from "./Subir";
import { Nube } from "./Nube";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { nombreVisible, peso, rutaDescarga, type Documento } from "@/lib/documentos/contrato";

export type ArchivoLocal = { documentos: Documento[]; limite: number };
function Fila({ id, d }: { id: string; d: Documento }) {
  const nombre = nombreVisible(d);
  const Icono = d.formato === "jpeg" || d.formato === "png" ? FileImage : FileText;
  return (
    <li className="linea">
      <Icono size={23} aria-hidden="true" />
      <div>
        {d.formato === "pdf" ? (
          <Link
            className="abrir-documento"
            aria-label={"Abrir PDF · " + nombre}
            href={rutaExpediente(id) + "/documentos/" + d.id}
            prefetch={false}
          >
            <strong>{nombre}</strong>
          </Link>
        ) : (
          <strong>{nombre}</strong>
        )}
        <p className="ayuda">
          {d.formato.toUpperCase()} · {peso(d.tamano)}
          {d.formato === "pdf" && " · " + d.paginas + (d.paginas === 1 ? " página" : " páginas")}
        </p>
      </div>
      <span className="acciones-original">
        <Cotejar id={d.id} tipo="documento" nombre={nombre} />
        <a className="accion" href={rutaDescarga(id, d.id)} download aria-label={"Descargar " + nombre}>
          <Download size={17} aria-hidden="true" /> Descargar
        </a>
      </span>
    </li>
  );
}
export function ListaDocumentos({
  expediente,
  documentos,
  limite,
  drive = false,
  onedrive = false,
}: ArchivoLocal & { expediente: Carpeta; drive?: boolean; onedrive?: boolean }) {
  return (
    <Seccion
      titulo="Documentos"
      id="documentos"
      icono={<Files size={20} />}
      accion={
        limite > 0 && (
          <>
            <Subir expediente={expediente} limite={limite} />
            {(drive || onedrive) && <Nube {...{ expediente, drive, onedrive, limite }} />}
          </>
        )
      }
    >
      {documentos.length > 0 && (
        <ul className="lista-documentos">
          {documentos.map((d) => (
            <Fila key={d.id} d={d} id={expediente.id} />
          ))}
        </ul>
      )}
      {!documentos.length && limite > 0 && (
        <p className="ayuda">Incorpore un PDF, un documento de Word o una imagen.</p>
      )}
      {!limite && (
        <p className="ayuda">Para subir archivos, configure el almacén local de documentos.</p>
      )}
    </Seccion>
  );
}
