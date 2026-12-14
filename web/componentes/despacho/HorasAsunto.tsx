"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { z } from "zod";
import { dia } from "../../lib/agenda/contrato";
import { centimos, concepto, segundos, tarifa } from "../../lib/despacho/minuta";
import type { Expediente } from "../../lib/expedientes/contrato";

const campos = {
  id: z.uuid(),
  concepto,
  fecha: dia,
  tarifaCentimosHora: centimos,
};
const base = { ...campos, version: z.uuid() };
const cronometro = { ...base, modalidad: z.literal("cronometro"), inicio: z.iso.datetime() };
const parte = z.union([
  z.strictObject({
    ...base,
    modalidad: z.literal("manual"),
    inicio: z.null(),
    fin: z.null(),
    segundos,
  }),
  z.strictObject({ ...cronometro, fin: z.null(), segundos: z.null() }),
  z.strictObject({ ...cronometro, fin: z.iso.datetime(), segundos }),
]);
const respuesta = z.strictObject({
  accesoEsperado: z.uuid(),
  compartidoEsperado: z.boolean(),
  partes: z
    .array(parte)
    .refine((ps) => new Set(ps.map((p) => p.id.toLowerCase())).size === ps.length),
});
const cambio = z.strictObject({ parte });
const minuta = z.strictObject({
  lineas: z.array(z.strictObject({ ...campos, segundos, importeCentimos: centimos })),
  totalCentimos: centimos,
  revision: z.hex().length(64),
});
type Vista = z.infer<typeof minuta>;
type Datos = z.infer<typeof respuesta>;
type Props = { expediente: Expediente };
const reintento = "No se pudo completar la petición. Vuelva a intentarlo.";
// Con UUID de 36 caracteres y compartidoEsperado=false, 414 partes ocupan
// 16 263 bytes al revisar y 16 354 al exportar. Otro UUID excede los 16 384 de cuerpo().
const maximoPartes = 414;

const alta = z.object({ concepto, tarifa });
const formularioAlta = z.discriminatedUnion("accion", [
  alta.extend({ accion: z.literal("iniciar") }),
  alta.extend({
    accion: z.literal("manual"),
    fecha: dia,
    segundos: z.string().regex(/^\d+$/).transform(Number).pipe(segundos),
  }),
]);
type Parte = z.infer<typeof parte>;
type Alta = z.infer<typeof formularioAlta> & { operacionId: string };
type Accion =
  | Alta
  | { accion: "detener"; id: string; version: string }
  | { accion: "previsualizar"; ids: string[] }
  | { accion: "exportar"; ids: string[]; revision: string; confirmada: true };

const invalidos = "Datos inválidos. Revise los campos del parte.";

function Altas({
  activo,
  ocupado,
  enviar,
  avisar,
}: {
  activo: boolean;
  ocupado: boolean;
  enviar: (accion: Alta, guardada: () => void) => void;
  avisar: (mensaje: string) => void;
}) {
  const operacion = useRef<{ accion: Alta["accion"]; id: string } | null>(null);
  function registrar(formulario: HTMLFormElement, accion: Alta["accion"]) {
    if (ocupado) return;
    const valores = Object.fromEntries(new FormData(formulario));
    const entrada = formularioAlta.safeParse({ ...valores, accion });
    if (!entrada.success) return avisar(invalidos);
    if (operacion.current?.accion !== accion) {
      operacion.current = { accion, id: crypto.randomUUID() };
    }
    const operacionId = operacion.current.id;
    function guardada() {
      operacion.current = null;
      formulario.reset();
    }
    enviar({ ...entrada.data, operacionId }, guardada);
  }
  return (
    <form
      autoComplete="off"
      onChange={() => {
        operacion.current = null;
      }}
      onSubmit={(e) => e.preventDefault()}
    >
      <fieldset>
        <legend>Registrar horas</legend>
        <div className="linea">
          <label>
            Concepto
            <input name="concepto" maxLength={120} readOnly={ocupado} />
          </label>
          <label>
            Tarifa por hora en euros
            <input name="tarifa" inputMode="decimal" readOnly={ocupado} />
          </label>
          <button
            type="button"
            className="boton"
            disabled={activo}
            aria-disabled={ocupado || activo}
            onClick={(e) => registrar(e.currentTarget.form!, "iniciar")}
          >
            Iniciar cronómetro
          </button>
        </div>
        <div className="linea">
          <label>
            Fecha
            <input name="fecha" type="date" readOnly={ocupado} />
          </label>
          <label>
            Duración en segundos
            <input name="segundos" inputMode="numeric" readOnly={ocupado} />
          </label>
          <button
            type="button"
            className="boton"
            aria-disabled={ocupado}
            onClick={(e) => registrar(e.currentTarget.form!, "manual")}
          >
            Guardar parte manual
          </button>
        </div>
      </fieldset>
    </form>
  );
}

function tiempo(s: number) {
  return Math.floor(s / 60) + " min " + (s % 60) + " s";
}

function Reloj({ inicio }: { inicio: string }) {
  const [ahora, actualizar] = useState(Date.now);
  useEffect(() => {
    const intervalo = setInterval(() => actualizar(Date.now()), 1000);
    return () => clearInterval(intervalo);
  }, []);
  return <span>{tiempo(Math.max(0, Math.floor((ahora - Date.parse(inicio)) / 1000)))}</span>;
}

class EstadoHttp extends Error {
  constructor(readonly estado: number) {
    super();
  }
}

function mensaje(estado: number) {
  if ([401, 403, 404].includes(estado)) return "No se pudo verificar el acceso.";
  if (estado === 409) return "Recargue la ficha del asunto y vuelva a revisar los partes.";
  if (estado === 400) return invalidos;
  return reintento;
}

async function solicitar(url: string, signal: AbortSignal, cuerpo?: object) {
  const r = await fetch(
    url,
    cuerpo
      ? {
          signal,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cuerpo),
        }
      : { signal, cache: "no-store" },
  );
  if (r.status !== 200) throw new EstadoHttp(r.status);
  return r;
}

function comprobarVista(valor: unknown, partes: Parte[], ids: string[]) {
  const vista = minuta.parse(valor);
  const pendientes = new Map(partes.filter((p) => ids.includes(p.id)).map((p) => [p.id, p]));
  if (vista.lineas.length !== ids.length) throw new Error();
  for (const linea of vista.lineas) {
    const p = pendientes.get(linea.id);
    if (
      !p ||
      p.concepto !== linea.concepto ||
      p.fecha !== linea.fecha ||
      p.segundos !== linea.segundos ||
      p.tarifaCentimosHora !== linea.tarifaCentimosHora
    )
      throw new Error();
    pendientes.delete(linea.id);
  }
  return vista;
}

function euros(centimos: number) {
  // Dividir por 100 en coma flotante puede perder un céntimo.
  const cifras = String(centimos).padStart(3, "0");
  return cifras.slice(0, -2) + "," + cifras.slice(-2) + " €";
}

function Minuta({ vista }: { vista: Vista }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <caption>Minuta de trabajo. No es una factura</caption>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Concepto</th>
            <th>Tiempo</th>
            <th>Tarifa por hora</th>
            <th>Importe</th>
          </tr>
        </thead>
        <tbody>
          {vista.lineas.map((l) => (
            <tr key={l.id}>
              <td>{l.fecha}</td>
              <td style={{ whiteSpace: "pre-wrap" }}>{l.concepto}</td>
              <td>{tiempo(l.segundos)}</td>
              <td>{euros(l.tarifaCentimosHora)}</td>
              <td>{euros(l.importeCentimos)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={4}>Total</th>
            <td>{euros(vista.totalCentimos)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

async function descargar(r: Response, signal: AbortSignal) {
  const tipo = r.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (tipo !== "text/csv") throw new Error();
  const blob = await r.blob();
  signal.throwIfAborted();
  const enlace = document.createElement("a");
  const url = URL.createObjectURL(blob);
  try {
    enlace.href = url;
    enlace.download = "minuta.csv";
    document.body.append(enlace);
    enlace.click();
  } finally {
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

function Panel({ expediente }: Props) {
  const [abierto, abrir] = useState(false);
  const [datos, mostrar] = useState<Datos>();
  const [ids, seleccionar] = useState<string[]>([]);
  const [vista, revisar] = useState<Vista>();
  const [error, avisar] = useState("");
  const [ocupado, esperar] = useState(false);
  const curso = useRef<AbortController | null>(null);
  const cabecera = useRef<HTMLButtonElement>(null);
  const exceso = ids.length > maximoPartes;
  const puedeRevisar = ids.length > 0 && !exceso;
  const url = "/api/expedientes/" + encodeURIComponent(expediente.id) + "/horas";

  useLayoutEffect(() => () => curso.current?.abort(), []);

  function retirar() {
    // El botón de apertura sobrevive a la lectura. Si el foco salió del panel, respetarlo.
    const boton = cabecera.current;
    if (boton?.parentElement?.contains(document.activeElement)) boton.focus();
    mostrar(undefined);
    seleccionar([]);
    revisar(undefined);
  }

  async function leer(signal: AbortSignal) {
    retirar();
    const r = await solicitar(url, signal);
    const estado = respuesta.parse(await r.json());
    signal.throwIfAborted();
    if (
      estado.accesoEsperado !== expediente.acceso ||
      estado.compartidoEsperado !== expediente.compartido
    ) {
      avisar("Recargue la ficha del asunto");
      return;
    }
    mostrar(estado);
  }

  async function enviar(signal: AbortSignal, accion: Accion, datos: Datos, guardada?: () => void) {
    if ("ids" in accion && !puedeRevisar) return;
    if (accion.accion !== "exportar") revisar(undefined);
    const { accesoEsperado, compartidoEsperado } = datos;
    const r = await solicitar(url, signal, { ...accion, accesoEsperado, compartidoEsperado });
    if (accion.accion === "exportar") return descargar(r, signal);
    const valor: unknown = await r.json();
    signal.throwIfAborted();
    if (accion.accion === "previsualizar") {
      revisar(comprobarVista(valor, datos.partes, accion.ids));
      return;
    }
    cambio.parse(valor);
    guardada?.();
    await leer(signal);
  }

  async function ejecutar(accion?: Accion, guardada?: () => void) {
    if (curso.current) return;
    const control = new AbortController();
    const { signal } = control;
    curso.current = control;
    esperar(true);
    avisar("");
    try {
      if (accion && datos) await enviar(signal, accion, datos, guardada);
      else await leer(signal);
    } catch (e) {
      if (signal.aborted) return;
      const estado = e instanceof EstadoHttp ? e.estado : 0;
      if ([401, 403, 404, 409].includes(estado)) retirar();
      avisar(mensaje(estado));
    } finally {
      if (!signal.aborted) {
        curso.current = null;
        esperar(false);
      }
    }
  }

  function alternar() {
    abrir(!abierto);
    if (!abierto) return void ejecutar();
    curso.current?.abort();
    curso.current = null;
    esperar(false);
    retirar();
    avisar("");
  }

  function marcar(id: string, seleccionado: boolean) {
    revisar(undefined);
    seleccionar(seleccionado ? [...ids, id] : ids.filter((i) => i !== id));
  }

  return (
    <section className="asunto" aria-label="Registro de horas">
      <button ref={cabecera} className="boton" aria-expanded={abierto} onClick={alternar}>
        Horas y minuta
      </button>
      {ocupado && <p role="status">Actualizando horas…</p>}
      {error && <p role="alert">{error}</p>}
      {error && !datos && (
        <button className="boton" onClick={() => ejecutar()}>
          Recargar horas
        </button>
      )}
      {datos && (
        <>
          <p className="ayuda">Solo se muestran sus horas de este asunto</p>
          <Altas
            activo={datos.partes.some((p) => p.segundos === null)}
            ocupado={ocupado}
            enviar={ejecutar}
            avisar={avisar}
          />
          <ul className="movimientos">
            {datos.partes.map((p) => (
              <li key={p.id}>
                {p.segundos === null ? (
                  <>
                    {p.concepto} · {p.fecha} · <Reloj inicio={p.inicio} />{" "}
                    <button
                      className="boton"
                      aria-disabled={ocupado}
                      onClick={() => ejecutar({ accion: "detener", id: p.id, version: p.version })}
                    >
                      Detener cronómetro
                    </button>
                  </>
                ) : (
                  <label className="linea">
                    <input
                      type="checkbox"
                      checked={ids.includes(p.id)}
                      disabled={ocupado}
                      onChange={(e) => marcar(p.id, e.target.checked)}
                    />
                    {p.concepto} · {p.fecha} · {tiempo(p.segundos)} · {euros(p.tarifaCentimosHora)}
                    /h
                  </label>
                )}
              </li>
            ))}
          </ul>
          {exceso && (
            <p role="alert">
              Seleccione menos partes para revisar y descargar la minuta (máximo {maximoPartes})
            </p>
          )}
          <button
            className="boton"
            disabled={!puedeRevisar}
            aria-disabled={ocupado || !puedeRevisar}
            onClick={() => ejecutar({ accion: "previsualizar", ids })}
          >
            Revisar minuta
          </button>
          {vista && (
            <>
              <Minuta vista={vista} />
              <button
                className="boton primario"
                aria-disabled={ocupado}
                onClick={() =>
                  ejecutar({ accion: "exportar", ids, revision: vista.revision, confirmada: true })
                }
              >
                Confirmar y descargar
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

export function HorasAsunto({ expediente }: Props) {
  return (
    <Panel
      key={[expediente.id, expediente.acceso, expediente.compartido].join(":")}
      expediente={expediente}
    />
  );
}
