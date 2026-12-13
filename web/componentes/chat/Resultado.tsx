import { ArrowUpRight, PencilLine } from "lucide-react";
import type { ReactNode } from "react";
import type { Abstencion, TurnoVisible } from "../../lib/chat/contrato";
import Link from "next/link";
import { rutaNorma } from "../../lib/boe/articulo";
import { foliar, type Folio } from "../../lib/chat/folios";
import { Frases } from "./Frases";
import { FechaCopia } from "./FechaCopia";

const titulos = {
  sin_evidencia: "Sin evidencia suficiente",
  auditoria: "La respuesta no superó el cotejo",
  fuente_no_disponible: "Fuente no disponible",
  llm_no_disponible: "Servicio de respuesta no disponible",
  presupuesto: "Límite de consulta alcanzado",
  fecha_por_precisar: "Falta precisar la fecha",
};
function Alternativas({
  datos,
  reformular,
}: {
  datos: Omit<Abstencion, "conversationId" | "causaTecnica">;
  reformular?: () => void;
}) {
  return (
    <section className="abstencion">
      <h3>{titulos[datos.reason]}</h3>
      <p className="texto-legal">{datos.message}</p>
      {reformular && (
        <button className="boton" onClick={reformular}>
          <PencilLine size={17} />
          Reformular
        </button>
      )}
      {!!datos.tried.length && (
        <details>
          <summary>Qué se buscó</summary>
          <ul>
            {datos.tried.map((intento, i) => (
              <li key={i}>BOE · {intento.terms}</li>
            ))}
          </ul>
        </details>
      )}
      {!datos.candidates.length && <FechaCopia />}
      {!!datos.candidates.length && (
        <>
          <h4>Normas candidatas</h4>
          {datos.candidates.map((n) => (
            <div key={n.id}>
              <Link href={rutaNorma(n.id)} prefetch={false}>
                {n.titulo} <ArrowUpRight size={15} />
              </Link>
              <FechaCopia id={n.id} />
            </div>
          ))}
        </>
      )}
    </section>
  );
}
export function Avisos({ avisos }: { avisos: string[] }) {
  if (!avisos.length) return null;
  return (
    <section className="avisos ayuda">
      <h4>Avisos de la consulta</h4>
      {avisos.map((aviso, i) => (
        <p key={i}>{aviso}</p>
      ))}
    </section>
  );
}
function Procedencia({ folios }: { folios: Folio[] }) {
  const fuentes = [...new Set(folios.map((f) => f.evidencia.norma.id))];
  return (
    <div className="procedencia">
      {fuentes.map((id) => (
        <div key={id}>
          {fuentes.length > 1 && <p className="ayuda">{id}</p>}
          <FechaCopia id={id} />
        </div>
      ))}
    </div>
  );
}

type Props = {
  turno: TurnoVisible;
  activo?: Folio;
  children?: ReactNode;
  seleccionar: (f: Folio, lista: Folio[]) => void;
  escribir?: (texto: string) => void;
};
export function Resultado({ turno, activo, seleccionar, escribir, children }: Props) {
  const { pregunta, resultado } = turno;
  const folios = foliar(resultado);
  return (
    <article className="turno">
      <h2>{pregunta}</h2>
      {resultado.kind === "answer" ? (
        <Frases
          frases={resultado.audit.sentences}
          activo={activo}
          folios={folios}
          seleccionar={(f) => seleccionar(f, folios)}
        />
      ) : (
        <Alternativas datos={resultado} reformular={escribir ? () => escribir(pregunta) : undefined} />
      )}
      <Avisos avisos={resultado.notices} />
      {resultado.kind === "answer" && <Procedencia folios={folios} />}
      {turno.gasto && <p className="ayuda">Gasto de la consulta · {turno.gasto}</p>}
      {children}
    </article>
  );
}
