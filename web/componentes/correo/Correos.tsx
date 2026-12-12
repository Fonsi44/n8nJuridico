"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Mail, MailOpen, Paperclip } from "lucide-react";
import {
  contenidoCorreo,
  nombresCorreo,
  tituloCorreo,
  rutaCorreos,
  type ServicioCorreo,
  type FichaCorreo,
  type ContenidoCorreo,
} from "@/lib/correo/contrato";
import { nombreVisible, peso, rutaDescarga, type Documento } from "@/lib/documentos/contrato";
import { rutaExpediente, type Carpeta } from "@/lib/expedientes/contrato";
import { Seccion } from "../expedientes/Acciones";
import { Dialogo, useDialogo } from "../Dialogo";
import { Cotejar } from "../documentos/Cotejar";
import { ImportarCorreo } from "./Importar";

const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});
function Adjunto({ id, d }: { id: string; d: Documento }) {
  const etiqueta = nombreVisible(d) + " · " + d.formato.toUpperCase() + " · " + peso(d.tamano);
  return (
    <li className="linea">
      <Paperclip size={16} />
      {d.formato === "pdf" ? (
        <Link prefetch={false} href={rutaExpediente(id) + "/documentos/" + d.id}>
          {etiqueta}
        </Link>
      ) : (
        <a href={rutaDescarga(id, d.id)} download>
          {etiqueta}
        </a>
      )}
    </li>
  );
}
function Mensaje({ m, id }: { m: ContenidoCorreo; id: string }) {
  return (
    <article>
      <h3>{m.asunto || "Sin asunto"}</h3>
      <p className="remitente-correo">{m.remitente}</p>
      <p className="ayuda">
        {m.fecha ? fecha.format(new Date(m.fecha)) + " · Hora de Madrid" : "Sin fecha reconocible"}
      </p>
      <p className="ayuda">
        Datos declarados en el mensaje. La identidad del remitente no está verificada.
      </p>
      <div className="texto-legal texto-correo" dir="auto">
        {m.texto || "Mensaje sin texto."}
      </div>
      {m.adjuntos.length > 0 && (
        <>
          <h3>Adjuntos</h3>
          <ul>
            {m.adjuntos.map((d, i) => (
              <Adjunto key={d.id + i} {...{ d, id }} />
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
function Fila({ correo, id }: { correo: FichaCorreo; id: string }) {
  const dialogo = useDialogo();
  const [datos, mostrar] = useState<ContenidoCorreo>();
  const [error, fallo] = useState(false);
  const carga = useRef<AbortController | null>(null);
  const titulo = tituloCorreo(correo);
  async function abrir() {
    carga.current?.abort();
    const actual = new AbortController();
    carga.current = actual;
    fallo(false);
    mostrar(undefined);
    dialogo.abrir();
    try {
      const r = await fetch(rutaCorreos(id) + "/" + correo.id, {
        cache: "no-store",
        signal: actual.signal,
      });
      if (!r.ok) throw Error();
      const contenido = contenidoCorreo.parse(await r.json());
      if (!actual.signal.aborted) mostrar(contenido);
    } catch {
      if (!actual.signal.aborted) fallo(true);
    }
  }
  const n = correo.adjuntos;
  return (
    <li className="linea">
      <MailOpen size={22} />
      <div>
        <button
          className="abrir-correo"
          aria-label={"Abrir correo · " + titulo}
          onClick={() => void abrir()}
        >
          {titulo}
        </button>
        <p className="ayuda">
          {correo.origenes.map((k) => nombresCorreo[k]).join(", ")} · {n}{" "}
          {n === 1 ? "adjunto" : "adjuntos"} · {peso(correo.tamano)}
        </p>
        <p className="ayuda">Incorporado el {fecha.format(new Date(correo.creado))}</p>
      </div>
      <span className="acciones-original">
        <Cotejar id={correo.id} tipo="correo" nombre={titulo} />
      </span>
      <Dialogo
        clase="cuenta-dialogo lectura-correo"
        referencia={dialogo.referencia}
        titulo={titulo}
        alCerrar={() => {
          carga.current?.abort();
          mostrar(undefined);
        }}
      >
        {error ? (
          <p role="alert" className="error">
            No se pudo abrir el mensaje. Revise el acceso al expediente.
          </p>
        ) : datos ? (
          <Mensaje m={datos} id={id} />
        ) : (
          <p role="status">Abriendo mensaje…</p>
        )}
      </Dialogo>
    </li>
  );
}
type Props = { expediente: Carpeta; correos: FichaCorreo[]; limite: number; buzones: ServicioCorreo[] };
export function Correos({ expediente, correos, limite, buzones }: Props) {
  return (
    <Seccion
      id="correos"
      titulo="Correo"
      icono={<Mail size={20} />}
      accion={
        limite > 0 && (
          <ImportarCorreo
            key={expediente.acceso}
            buzones={buzones}
            expediente={expediente}
            limite={Math.min(10, limite)}
          />
        )
      }
    >
      {correos.length ? (
        <ul className="lista-documentos">
          {correos.map((c) => (
            <Fila key={c.id} correo={c} id={expediente.id} />
          ))}
        </ul>
      ) : (
        <p className="ayuda">Guarde un mensaje con sus adjuntos sin conectar su buzón.</p>
      )}
    </Seccion>
  );
}
