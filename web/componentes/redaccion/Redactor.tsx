"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, Save, Trash2 } from "lucide-react";
import { Escritorio } from "../Escritorio";
import { Dialogo, useDialogo } from "../Dialogo";
import type { Perfil } from "../../lib/mesa";
import type { PaginaBorrador } from "../../lib/redaccion/borradores";
import {
  plantillas,
  plantilla,
  componer,
  insertar,
  retirar,
  limiteCitas,
  type Cursor,
} from "../../lib/redaccion/escrito";
import { Biblioteca } from "./Biblioteca";
import { Hoja, nombreTramo } from "./Hoja";
import type { OpcionEscrito } from "@/lib/salidas/contrato";
import { Exportar } from "./Exportar";
import { useEdicion } from "./edicion";

const inicio = { apartado: 1, tramo: 0, posicion: 0 };
type Edicion = ReturnType<typeof useEdicion>;
function Acciones({ edicion: e, reiniciar }: { edicion: Edicion; reiniciar: () => void }) {
  const ventana = useDialogo();
  return (
    <>
      <div className="entre control-escrito">
        <label>
          Plantilla
          <select
            value={e.escrito.plantilla}
            onChange={(evento) =>
              e.cambiar({ ...e.escrito, plantilla: plantilla.parse(evento.target.value) })
            }
          >
            {Object.entries(plantillas).map(([v, p]) => (
              <option key={v} value={v}>
                {p.nombre}
              </option>
            ))}
          </select>
        </label>
        <div className="linea">
          {e.version && (
            <button className="icono" aria-label="Eliminar borrador" onClick={ventana.abrir}>
              <Trash2 size={17} />
            </button>
          )}
          <button className="boton" disabled={!e.cambios} onClick={() => e.enviar(false)}>
            <Save size={17} />
            Guardar borrador
          </button>
        </div>
      </div>
      <div className="linea estado-escrito">
        <LockKeyhole aria-hidden="true" size={15} />
        <span role="status">{e.pendiente ? "Actualizando el borrador…" : e.estado}</span>
        <span className="ayuda">Solo visible para usted</span>
      </div>
      {e.aviso && (
        <p role="alert" className="error">
          {e.aviso}
        </p>
      )}
      <Dialogo titulo="Eliminar borrador" clase="descarte-escrito" referencia={ventana.referencia}>
        <p>
          Se eliminarán el borrador guardado y los cambios de esta pestaña. Las consultas y los
          documentos seguirán en el expediente.
        </p>
        <div className="linea">
          <button className="boton" onClick={ventana.cerrar}>
            Cancelar
          </button>
          <button
            className="boton primario"
            onClick={() => {
              ventana.cerrar();
              reiniciar();
              void e.enviar(true);
            }}
          >
            Confirmar eliminación
          </button>
        </div>
      </Dialogo>
    </>
  );
}
function enfocar(cursor: Cursor) {
  requestAnimationFrame(() => {
    const t = document.getElementById(nombreTramo(cursor.apartado, cursor.tramo));
    if (t instanceof HTMLTextAreaElement) {
      t.focus();
      t.setSelectionRange(cursor.posicion, cursor.posicion);
      t.scrollIntoView({ block: "nearest" });
    }
  });
}
export function Redactor({
  datos,
  perfil,
  editores,
}: {
  datos: PaginaBorrador;
  perfil: Perfil;
  editores: OpcionEscrito[];
}) {
  const edicion = useEdicion(datos);
  const { escrito, cambiar, pendiente } = edicion;
  const [cursor, anotar] = useState<Cursor>(inicio);
  const seleccionar = useCallback(
    (c: Cursor) =>
      anotar((anterior) =>
        anterior.apartado === c.apartado &&
        anterior.tramo === c.tramo &&
        anterior.posicion === c.posicion
          ? anterior
          : c,
      ),
    [],
  );
  const documento = componer(escrito, datos.citas);
  const lleno = documento.notas.length >= limiteCitas;
  function elegir(id: string) {
    if (lleno || pendiente) return;
    cambiar(insertar(escrito, cursor, id));
    const nuevo = { ...cursor, tramo: cursor.tramo + 1, posicion: 0 };
    seleccionar(nuevo);
    enfocar(nuevo);
  }
  function quitar(apartado: number, tramo: number) {
    const nuevo = { apartado, tramo, posicion: escrito.apartados[apartado][tramo].texto.length };
    cambiar(retirar(escrito, apartado, tramo));
    seleccionar(nuevo);
    enfocar(nuevo);
  }
  const panel = (
    <Biblioteca
      citas={datos.citas}
      destino={documento.apartados[cursor.apartado].titulo}
      {...{ pendiente, elegir, lleno }}
    />
  );
  return (
    <Escritorio
      perfil={perfil}
      activa={datos.id}
      titulo="Redacción"
      tituloPanel="Citas guardadas"
      folios={panel}
    >
      <div className="redactor">
        <div className="caja-escrito">
          <Link className="linea volver-escrito" href={"/expedientes/" + datos.id} prefetch={false}>
            <ArrowLeft size={16} /> {datos.nombre}
          </Link>
          <div className="entre cabecera-redactor">
            <h1>Redactar escrito</h1>
            <Exportar
              id={datos.id}
              escrito={escrito}
              documento={documento}
              ocupado={pendiente}
              nube={{
                editores,
                acceso: datos.acceso,
                compartido: datos.compartido,
                version: edicion.cambios ? null : edicion.version,
              }}
            />
          </div>
          <fieldset disabled={pendiente}>
            <legend className="solo-lector">Editor de escrito privado</legend>
            <Acciones edicion={edicion} reiniciar={() => seleccionar(inicio)} />
            <Hoja {...{ documento, escrito, cambiar, cursor, seleccionar, quitar, lleno }} />
          </fieldset>
        </div>
      </div>
    </Escritorio>
  );
}
