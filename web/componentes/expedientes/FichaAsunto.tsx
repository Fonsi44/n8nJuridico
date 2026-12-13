"use client";
import { useState } from "react";
import { papel, type Ficha } from "../../lib/expedientes/contrato";

import { fecha } from "../../lib/fecha";
const momento = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

type Datos = Ficha["datos"];
type Parte = Datos["partes"][number];
type Editor = { datos: Datos; cambiar: (datos: Datos) => void };

function Partes({ datos, cambiar, clientes }: Editor & { clientes: Ficha["clientes"] }) {
  const { partes } = datos;
  function editar(i: number, cambio: Partial<Parte>) {
    cambiar({ ...datos, partes: partes.with(i, { ...partes[i], ...cambio }) });
  }
  return (
    <>
      <h3>Partes</h3>
      {partes.map((p, i) => (
        <div className="linea" key={i}>
          <label>
            Papel {i + 1}
            <select
              value={p.papel}
              onChange={(e) =>
                editar(i, {
                  papel: papel.parse(e.target.value),
                  clienteId: null,
                })
              }
            >
              {papel.options.map((valor) => (
                <option key={valor}>{valor}</option>
              ))}
            </select>
          </label>
          {p.papel === "cliente" && (
            <label>
              Cliente {i + 1}
              <select
                value={p.clienteId ?? ""}
                onChange={(e) => {
                  const cliente = clientes.find((c) => c.id === e.target.value);
                  editar(i, {
                    clienteId: cliente?.id ?? null,
                    nombre: cliente?.nombre ?? p.nombre,
                  });
                }}
              >
                <option value="">Sin enlace</option>
                {clientes.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Nombre {i + 1}
            <input
              required
              maxLength={120}
              disabled={p.clienteId !== null}
              value={p.nombre}
              onChange={(e) => editar(i, { nombre: e.target.value })}
            />
          </label>
          <button
            type="button"
            onClick={() => cambiar({ ...datos, partes: partes.filter((_, j) => j !== i) })}
          >
            Quitar parte {i + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          cambiar({
            ...datos,
            partes: [...partes, { papel: "otro", nombre: "", clienteId: null }],
          })
        }
      >
        Añadir parte
      </button>
    </>
  );
}

function Cuestiones({ datos, cambiar }: Editor) {
  const { cuestiones } = datos;
  return (
    <>
      <h3>Cuestiones</h3>
      <p>Indique la fecha que determina la norma aplicable y por qué.</p>
      {cuestiones.map((q, i) => (
        <div className="linea" key={i}>
          {(["titulo", "fecha", "fundamento"] as const).map((campo, j) => (
            <label key={campo}>
              {["Cuestión", "Fecha jurídica", "Fundamento"][j]} {i + 1}
              <input
                required
                type={campo === "fecha" ? "date" : "text"}
                maxLength={campo === "fundamento" ? 400 : 200}
                value={q[campo]}
                onChange={(e) =>
                  cambiar({
                    ...datos,
                    cuestiones: cuestiones.with(i, {
                      ...q,
                      [campo]: e.target.value,
                    }),
                  })
                }
              />
            </label>
          ))}
          <button
            type="button"
            onClick={() =>
              cambiar({
                ...datos,
                cuestiones: cuestiones.filter((_, j) => j !== i),
              })
            }
          >
            Quitar cuestión {i + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          cambiar({
            ...datos,
            cuestiones: [...cuestiones, { titulo: "", fecha: "", fundamento: "" }],
          })
        }
      >
        Añadir cuestión
      </button>
    </>
  );
}

function Campos({ datos, cambiar, clientes }: Editor & { clientes: Ficha["clientes"] }) {
  return (
    <>
      <div className="linea">
        <label>
          Órgano
          <input
            maxLength={120}
            value={datos.organo}
            onChange={(e) => cambiar({ ...datos, organo: e.target.value })}
          />
        </label>
        <label>
          Procedimiento
          <input
            maxLength={120}
            value={datos.procedimiento}
            onChange={(e) => cambiar({ ...datos, procedimiento: e.target.value })}
          />
        </label>
        <label>
          Cuantía en céntimos
          <input
            type="number"
            min={0}
            step={1}
            value={datos.cuantiaCentimos ?? ""}
            onChange={(e) =>
              cambiar({
                ...datos,
                cuantiaCentimos: e.target.value === "" ? null : e.target.valueAsNumber,
              })
            }
          />
        </label>
      </div>
      <Partes {...{ datos, cambiar, clientes }} />
      <Cuestiones {...{ datos, cambiar }} />
    </>
  );
}

export function FichaAsunto({ id }: { id: string }) {
  const [ficha, mostrar] = useState<Ficha>();
  const [error, avisar] = useState("");
  const [guardada, confirmar] = useState(false);
  const [ocupado, esperar] = useState(false);
  const url = "/api/expedientes/" + id + "/ficha";
  async function consultar() {
    esperar(true);
    avisar("");
    confirmar(false);
    try {
      const respuesta = ficha
        ? await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accesoEsperado: ficha.accesoEsperado,
              compartidoEsperado: ficha.compartidoEsperado,
              version: ficha.version,
              datos: ficha.datos,
            }),
          })
        : await fetch(url);
      const resultado = await respuesta.json();
      if (!respuesta.ok) {
        avisar(resultado.message);
        return;
      }
      mostrar(resultado);
      confirmar(!!ficha);
    } catch {
      avisar("No se pudo consultar o guardar la ficha. Inténtelo de nuevo.");
    } finally {
      esperar(false);
    }
  }
  return (
    <section className="asunto" aria-label="Ficha del asunto">
      {ficha ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void consultar();
          }}
        >
          <fieldset disabled={ocupado}>
            <legend>Ficha del asunto</legend>
            <p className="ayuda">
              {ficha.compartidoEsperado
                ? "Visible para los miembros asignados."
                : "Asunto privado."}
            </p>
            <Campos
              datos={ficha.datos}
              clientes={ficha.clientes}
              cambiar={(datos) => {
                mostrar({ ...ficha, datos });
                confirmar(false);
                avisar("");
              }}
            />
            <div className="entre">
              <button className="boton primario">Guardar ficha</button>
              <button
                type="button"
                onClick={() => {
                  mostrar(undefined);
                  avisar("");
                  confirmar(false);
                }}
              >
                Cerrar ficha
              </button>
            </div>
          </fieldset>
        </form>
      ) : (
        <button className="boton" disabled={ocupado} onClick={consultar}>
          Ficha del asunto
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {guardada && <p role="status">Ficha guardada.</p>}
      {ficha && (
        <>
          <h3>Cronología guardada</h3>
          <ol className="movimientos">
            {ficha.cronologia.map((e, i) => (
              <li key={i}>
                <time dateTime={e.fecha}>
                  {"detalle" in e ? momento.format(new Date(e.fecha)) : fecha(e.fecha)}
                </time>{" "}
                · {"detalle" in e ? e.detalle + " · " + e.autor : e.titulo + " · " + e.fundamento}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
