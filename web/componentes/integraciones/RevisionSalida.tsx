"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole, Send, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { resultadoSalida, type PasoSalida, type ResultadoSalida } from "@/lib/salidas/contrato";
type Destino = { servicio: string; nombre: string; activa: boolean; conectada: boolean };
type Props = {
  url: string;
  destino: Destino;
  titulo?: string;
  datos: Record<string, unknown> | (() => Promise<Record<string, unknown>>);
  ocupada: boolean;
  ocupar: (v: boolean) => void;
};

async function solicitar(url: string, datos: object, decision: PasoSalida) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...datos, ...decision }),
  });
  const cuerpo: unknown = await r.json();
  if (!r.ok) return z.object({ message: z.string() }).parse(cuerpo).message;
  return resultadoSalida.parse(cuerpo);
}
function Informacion({ destino }: Pick<Props, "destino">) {
  if (!destino.activa)
    return (
      <p className="aviso-motor">
        <LockKeyhole size={17} />
        <span>
          La puerta de salida del motor está pendiente de conexión. Nada se enviará a {destino.nombre}.
        </span>
      </p>
    );
  if (!destino.conectada)
    return (
      <p className="ayuda">
        Autorice {destino.nombre} en{" "}
        <Link href="/integraciones" prefetch={false}>
          Conexiones
        </Link>{" "}
        y vuelva al expediente.
      </p>
    );
  return (
    <p className="ayuda">
      El motor comprobará su aprobación del expediente y le pedirá confirmar la versión final. Cualquier
      cambio exige otra revisión.
    </p>
  );
}
export function RevisionSalida({ url, destino, titulo, datos, ocupada, ocupar }: Props) {
  const router = useRouter();
  const [revision, fijar] = useState<ResultadoSalida>();
  const [error, avisar] = useState("");

  async function pedir(decision: PasoSalida) {
    if (ocupada || !destino.activa || !destino.conectada) return;
    ocupar(true);
    avisar("");

    fijar(undefined);
    try {
      const entrada = typeof datos === "function" ? await datos() : datos;
      const r = await solicitar(url, { ...entrada, servicio: destino.servicio }, decision);
      if (typeof r === "string") return avisar(r);
      fijar(r);
      if (r.estado === "confirmada") router.refresh();
    } catch {
      avisar("Se interrumpió la operación. Revise el destino antes de volver a intentarlo.");
    } finally {
      ocupar(false);
    }
  }
  if (revision?.estado === "confirmada")
    return <p role="status">El motor confirmó la entrega en {destino.nombre}.</p>;
  if (revision?.estado === "revisar") {
    return <Confirmar key={revision.revision_id} {...{ destino, titulo, revision, ocupada, pedir }} />;
  }
  return (
    <>
      <Informacion destino={destino} />
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button
        className="boton primario"
        type="button"
        disabled={ocupada || !destino.activa || !destino.conectada}
        onClick={() => void pedir({ accion: "revisar" })}
      >
        <ShieldCheck size={17} />
        Revisar con el motor
      </button>
    </>
  );
}

function Confirmar({
  destino,
  titulo,
  revision,
  ocupada,
  pedir,
}: Pick<Props, "destino" | "titulo" | "ocupada"> & {
  revision: Extract<ResultadoSalida, { estado: "revisar" }>;
  pedir: (decision: PasoSalida) => Promise<void>;
}) {
  const [conforme, aceptar] = useState(false);
  const accion = revision.modo === "actualizar" ? "Actualizar en " : "Crear en ";
  return (
    <>
      {titulo && (
        <p className="titulo-revisado">
          Título final · <strong>{titulo}</strong>
        </p>
      )}
      <label className="confirmar-envio">
        <input type="checkbox" checked={conforme} onChange={(e) => aceptar(e.target.checked)} />
        He revisado la versión final y autorizo su envío a {destino.nombre}.
      </label>
      <button
        type="button"
        className="boton primario"
        disabled={ocupada || !conforme || !destino.activa || !destino.conectada}
        onClick={() =>
          void pedir({
            accion: "enviar",
            revision_id: revision.revision_id,
            huella_final: revision.huella_final,
          })
        }
      >
        <Send size={16} />
        {accion + destino.nombre}
      </button>
    </>
  );
}
