"use client";

import { useRef, useState, type FormEvent } from "react";
import { interviniente } from "../../lib/clientes/conflictos";
import type { Consulta, Vista } from "../../lib/clientes/revision";
import type { Expediente } from "../../lib/expedientes/contrato";

type Datos = { expediente: Pick<Expediente, "id" | "acceso" | "compartido"> };
type Revision = Vista & { consulta: Consulta };

function Campos() {
  return (
    <>
      <div className="linea">
        <label>
          Papel
          <select name="papel" defaultValue="contrario">
            {interviniente.shape.papel.options.map((papel) => (
              <option key={papel}>{papel}</option>
            ))}
          </select>
        </label>
        <label>
          Nombre
          <input name="nombre" required maxLength={120} />
        </label>
        <label>
          Documento
          <input name="documento" maxLength={120} />
        </label>
        <label>
          Grupo
          <input name="grupo" maxLength={120} />
        </label>
      </div>
      <p className="ayuda">
        Indique el grupo o el papel de representante si procede. El cotejo no los deduce.
      </p>
      <label>
        <input type="checkbox" required /> Solo uso datos de prueba, sin datos reales de terceros
      </label>
    </>
  );
}

function Resultado({ aviso }: Vista) {
  return (
    <>
      <div role="status">
        {aviso.estado === "posible_coincidencia" ? (
          <>
            <h3>Posible coincidencia</h3>
            <p>Revise las coincidencias por {aviso.motivos.join(", ")}.</p>
          </>
        ) : (
          <p>Revise también los antecedentes que no constan aquí.</p>
        )}
      </div>
      <p>Este registro no acredita autorización escrita ni habilita para actuar o enviar.</p>
      <div className="linea">
        <label>
          <input required type="radio" name="decision" value="aceptar" /> Aceptar
        </label>
        <label>
          <input type="radio" name="decision" value="pedir_autorizacion" /> Pedir autorización
        </label>
        <label>
          <input type="radio" name="decision" value="rechazar" /> Rechazar
        </label>
        <label>
          Referencia escrita (opcional)
          <input name="referencia" maxLength={120} />
        </label>
      </div>
    </>
  );
}

const opcional = (datos: FormData, campo: string) => String(datos.get(campo)).trim() || null;

function Formulario({ expediente }: Datos) {
  const [vista, mostrar] = useState<Revision | null>(null);
  const [ocupado, esperar] = useState(false);
  const [error, avisar] = useState("");
  const [guardada, guardar] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  function editar() {
    mostrar(null);
    avisar("");
    guardar(false);
  }

  async function enviar(datos: object, consulta?: Consulta) {
    esperar(true);
    avisar("");
    try {
      const respuesta = await fetch("/api/expedientes/" + expediente.id + "/clientes/conflictos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      if (respuesta.status === 409) {
        mostrar(null);
        avisar("La revisión o el acceso ha cambiado. Vuelva a comprobar.");
      } else if (consulta && respuesta.status === 200) {
        const resultado: Vista = await respuesta.json();
        mostrar({ ...resultado, consulta });
      } else if (!consulta && respuesta.status === 201) {
        mostrar(null);
        formulario.current?.reset();
        guardar(true);
      } else {
        throw Error();
      }
    } catch {
      mostrar(null);
      avisar(
        consulta ? "No se pudo completar la comprobación." : "No se pudo registrar la decisión.",
      );
    } finally {
      esperar(false);
    }
  }

  function comprobar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (ocupado || !e.currentTarget.checkValidity()) return;
    editar();
    const datos = new FormData(e.currentTarget);
    const persona = interviniente.safeParse({
      papel: datos.get("papel"),
      nombre: datos.get("nombre"),
      documento: opcional(datos, "documento"),
      grupo: opcional(datos, "grupo"),
    });
    if (!persona.success) return avisar("Revise el nombre, el documento y el grupo.");
    const consulta: Consulta = {
      interviniente: persona.data,
      accesoEsperado: expediente.acceso,
      compartidoEsperado: expediente.compartido,
      sinTerceros: true,
    };
    void enviar({ accion: "comprobar", ...consulta }, consulta);
  }

  function decidir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (ocupado || !vista || !e.currentTarget.checkValidity()) return;
    const datos = new FormData(e.currentTarget);
    void enviar({
      accion: "decidir",
      ...vista.consulta,
      revision: vista.revision,
      decision: datos.get("decision"),
      referenciaEscrita: opcional(datos, "referencia"),
      confirmada: true,
    });
  }

  return (
    <>
      <form ref={formulario} autoComplete="off" onSubmit={comprobar} onChange={editar}>
        <fieldset disabled={ocupado}>
          <legend>Interviniente de prueba</legend>
          <Campos />
          <button className="boton" disabled={ocupado}>
            Comprobar conflicto
          </button>
        </fieldset>
      </form>
      {vista && (
        <form autoComplete="off" onSubmit={decidir}>
          <fieldset disabled={ocupado}>
            <legend>Decisión tras la revisión</legend>
            <Resultado {...vista} />
            <button className="boton primario" disabled={ocupado}>
              Registrar decisión
            </button>
          </fieldset>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {guardada && <p role="status">Decisión registrada.</p>}
    </>
  );
}

// Desmontar el formulario aísla los resultados pendientes de la siguiente apertura.
function Panel({ expediente }: Datos) {
  const [abierto, abrir] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  return (
    <section
      className="asunto"
      aria-label="Conflictos de intereses"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          abrir(false);
          boton.current?.focus();
        }
      }}
    >
      <h2>Revisión interna necesaria</h2>
      <p className="ayuda">
        Solo se cotejan los asuntos a los que tiene acceso en este despacho. El historial puede
        estar incompleto.
      </p>
      <p className="ayuda">El historial de clientes retirados no se conserva.</p>
      <button className="boton" ref={boton} aria-expanded={abierto} onClick={() => abrir(!abierto)}>
        {abierto ? "Cerrar comprobación" : "Comprobar conflicto"}
      </button>
      {abierto && <Formulario expediente={expediente} />}
    </section>
  );
}

export function Conflictos({ expediente }: Datos) {
  return (
    <Panel
      key={[expediente.id, expediente.acceso, expediente.compartido].join(":")}
      expediente={expediente}
    />
  );
}
