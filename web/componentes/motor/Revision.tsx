import { useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { obstaculos, aprobacionAplicable } from "../../lib/motor/revision";
import type { Entorno } from "./Panel";
import { Menciones } from "./Menciones";
import { Combinaciones, Identidades } from "./Identidades";
import type { Revision } from "../../contratos/motor";

export type DatosRevision = Entorno & { r: Revision };
const anular =
  "Un documento nuevo, una corrección, un nuevo OCR o una regeneración invalidan la aprobación afectada y obligan a revisar el conjunto y los envíos pendientes.";

function Aprobacion({ r, vista, decidir }: DatosRevision) {
  const ventana = useDialogo();
  const [leido, aceptar] = useState(false);
  const bloqueos = obstaculos(vista);
  const vigente = aprobacionAplicable(vista);
  return (
    <section className="aprobacion">
      <div>
        <h3 className="linea">
          {vigente ? <ShieldCheck size={18} /> : <LockKeyhole size={18} />}
          {vigente ? "Aprobación vigente" : "Aprobación del conjunto"}
        </h3>
        {r.aprobacion && !vigente && (
          <p className="error">La aprobación anterior ya no es válida. {r.aprobacion.motivo}</p>
        )}
        <p>{anular}</p>
        {!vigente && !!bloqueos.length && (
          <ul>
            {bloqueos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </div>
      {!vigente && (
        <button className="boton primario" onClick={ventana.abrir} disabled={!!bloqueos.length}>
          Aprobar
        </button>
      )}
      <Dialogo
        titulo="Aprobar la revisión"
        clase="decision-motor"
        referencia={ventana.referencia}
        alCerrar={() => aceptar(false)}
      >
        <p>{r.riesgo_residual}</p>
        <p>{anular}</p>
        <label className="linea">
          <input type="checkbox" checked={leido} onChange={(e) => aceptar(e.target.checked)} />
          He revisado los documentos en conjunto y las combinaciones de datos.
        </label>
        <button
          className="boton primario"
          disabled={!leido || !!bloqueos.length}
          onClick={() => {
            decidir({ accion: "aprobar", huellas: r.huellas, revalidar_conjunto: true });
            ventana.cerrar();
          }}
        >
          Confirmar aprobación
        </button>
      </Dialogo>
    </section>
  );
}
const modos = ["Páginas", "Identidades", "Combinaciones"] as const;
export function RevisionDatos({ vista, decidir }: Entorno) {
  const [modo, elegir] = useState<(typeof modos)[number]>("Páginas");
  const r = vista.revision;
  if (!r) return <p>La revisión todavía no está disponible. Consulte el progreso del expediente.</p>;
  const props = { vista, decidir, r };
  return (
    <section>
      <h2>Revisión de datos personales</h2>
      <p className="bajada-motor">
        Revise las menciones antes de aprobar la seudonimización del expediente.
      </p>
      <div role="group" aria-label="Revisar datos" className="pestanas-revision">
        {modos.map((m) => (
          <button key={m} aria-pressed={m === modo} onClick={() => elegir(m)}>
            {m}
          </button>
        ))}
      </div>
      {modo === "Páginas" && <Menciones {...props} />}
      {modo === "Identidades" && <Identidades {...props} />}
      {modo === "Combinaciones" && <Combinaciones {...props} />}
      <Aprobacion key={r.huellas.conjunto} {...props} />
    </section>
  );
}
