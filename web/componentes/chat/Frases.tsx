import Markdown from "react-markdown";
import { CheckCheck } from "lucide-react";
import type { Frase } from "../../lib/chat/contrato";
import { citasDe, type Folio } from "../../lib/chat/folios";
import { useVerFolios } from "../Marco";

const razones = {
  sin_marcador: "falta la referencia a la fuente",
  ref_inexistente: "la referencia no figura entre las fuentes consultadas",
  no_vigente: "el texto citado no estaba vigente en la fecha consultada",
  sin_cita: "falta una cita literal",
  cita_no_literal: "la cita no coincide con el texto del BOE",
  cita_corta: "el fragmento es demasiado breve para comprobar la cita",
  cifra_sin_respaldo: "la cita no respalda una de las cantidades",
} satisfies Record<Extract<Frase, { kind: "removed" }>["reason"], string>;

export function Retiradas({ frases }: { frases: Frase[] }) {
  return frases
    .filter((f) => f.kind === "removed")
    .map((f, i) => (
      <details className="retirada" key={i}>
        <summary>Frase retirada</summary>
        <p>Motivo: {razones[f.reason]}.</p>
        <blockquote>{f.text}</blockquote>
      </details>
    ));
}

interface Opciones {
  folios: Folio[];
  seleccionar: (folio: Folio) => void;
}

function Comprobada({
  frase,
  folios,
  seleccionar,
}: Opciones & { frase: Extract<Frase, { kind: "ok" }> }) {
  const abrir = useVerFolios();
  const limpio = frase.text.replace(/\s*\[(E\d+)\]/g, (texto, ref: string) =>
    frase.refs.includes(ref) ? "" : texto,
  );
  return (
    <div className="frase">
      <div className="texto-legal">
        <Markdown
          skipHtml
          allowedElements={["p", "strong", "em", "ul", "ol", "li", "blockquote", "code", "br"]}
          unwrapDisallowed
        >
          {limpio}
        </Markdown>
      </div>
      <div className="linea firma">
        {citasDe(frase, folios).map((f) => (
          <button
            key={f.numero}
            className="ref-folio"
            aria-label={"Consultar folio F" + f.numero + ", " + f.evidencia.block.titulo}
            onClick={() => {
              seleccionar(f);
              abrir();
            }}
          >
            F{f.numero}
          </button>
        ))}
        <span className="linea">
          <CheckCheck aria-hidden="true" size={17} />
          Cita literal comprobada
        </span>
      </div>
    </div>
  );
}

export function Frases({ frases, ...opciones }: Opciones & { frases: Frase[] }) {
  return (
    <>
      {frases.map(
        (frase, i) => frase.kind === "ok" && <Comprobada key={i} frase={frase} {...opciones} />,
      )}
      <Retiradas frases={frases} />
    </>
  );
}
