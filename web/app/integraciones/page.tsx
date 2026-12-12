import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  ContactRound,
  FilePenLine,
  Files,
  KeyRound,
  ListChecks,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Video,
} from "lucide-react";
import { Escritorio } from "@/componentes/Escritorio";
import { PanelConexiones, type FilaServicio } from "@/componentes/cuenta/PanelConexiones";
import { ConsentimientoMicrosoft } from "@/componentes/cuenta/ConsentimientoMicrosoft";
import { leerAviso } from "@/lib/integraciones/avisos";
import { cuentaActual, sesionActual } from "@/lib/cuenta/sesion";
import { transaccion } from "@/lib/bd/conexion";
import { perfilDe } from "@/lib/mesa";
import { estadoConexiones } from "@/lib/integraciones/boveda";
import { integracionActiva } from "@/lib/integraciones/activas";
import { disponible, servicios, type Servicio } from "@/lib/integraciones/servicios";
import "./conexiones.css";

export const metadata = { title: "Conexiones", robots: { index: false, follow: false } };
const resultados = new Map([
  ["fallida", "No se pudo conectar. Verifique la cuenta de origen e inténtelo de nuevo."],
  ["identidad", "Elija la misma cuenta con la que entró en Cotejo."],
  ["cancelada", "Se canceló la autorización. No ha cambiado el acceso."],
  ["conectada", "Ha terminado la autorización. Compruebe el estado de cada conexión antes de usarla."],
]);
function Permisos() {
  return (
    <div className="permisos-despacho">
      <h3 className="linea">
        <KeyRound size={18} />
        Identidad
      </h3>
      <p>
        Entrar con Google o Microsoft verifica su identidad. Cada servicio le pedirá permiso por
        separado.
      </p>
      <h3 className="linea">
        <LockKeyhole size={18} />
        Solo usted
      </h3>
      <p>
        Los permisos pertenecen a su cuenta. Al importar un archivo, la copia sigue los permisos del
        expediente.
      </p>
      <h3 className="linea">
        <ShieldCheck size={18} />
        Retirar acceso
      </h3>
      <p>
        Puede revisar los permisos en{" "}
        <a target="_blank" rel="noreferrer" href="https://myaccount.google.com/connections">
          Google
        </a>
        , <ConsentimientoMicrosoft />.
      </p>
      <p>
        <Link href="/legal/privacidad">Consultar la política de privacidad</Link>
      </p>
    </div>
  );
}

type Estado = Awaited<ReturnType<typeof estadoConexiones>>[number];
function estadoVisible(activa: boolean, conexion?: Estado) {
  if (!conexion) return activa ? "Sin conectar" : "Desactivado";
  if (conexion.vencida) return "Revocación sin confirmar";
  if (conexion.retirada) return "Revocación pendiente";
  if (!conexion.vinculada) return "Requiere reconexión";
  if (!conexion.vigente) return conexion.renovable ? "Pendiente de renovar" : "Requiere reconexión";
  return activa ? "Conectado" : "Acceso en pausa";
}

const mostrarServicio = (s: Servicio, conexion?: Estado) =>
  !!conexion || s.uso === "documento" || integracionActiva(s.bandera);
const iconos = {
  documento: Files,
  correo: Mail,
  cliente: ContactRound,
  agenda: CalendarDays,
  tarea: ListChecks,
  escrito: FilePenLine,
  reunion: Video,
};
function filaServicio(s: Servicio, conexiones: Estado[]): FilaServicio[] {
  const conexion = conexiones.find((c) => c.proveedor === s.proveedor && c.servicio === s.servicio);
  if (!mostrarServicio(s, conexion)) return [];
  const activa = disponible(s);
  const Icono = iconos[s.uso];
  const descripcion = (
    <>
      <header className="entre">
        <h2 className="linea">
          <Icono size={21} />
          {s.nombre}
        </h2>
        <span className="ayuda">{estadoVisible(activa, conexion)}</span>
      </header>
      <p>{s.detalle}</p>
      {conexion && !conexion.retirada && !conexion.vinculada && (
        <p className="ayuda">
          Desconecte el permiso anterior y vuelva a conectar para comprobar su identidad.
        </p>
      )}
      {conexion?.vencida && (
        <p className="ayuda">
          Ha vencido el plazo de reintento. Revise el permiso en{" "}
          <a target="_blank" rel="noreferrer" href="https://myaccount.google.com/connections">
            su cuenta de Google
          </a>{" "}
          antes de volver a conectar.
        </p>
      )}
    </>
  );
  return [
    {
      servicio: { nombre: s.nombre, proveedor: s.proveedor, servicio: s.servicio },
      activa,
      conectada: !!conexion && !conexion.vencida,
      retirada: conexion?.retirada ?? false,
      descripcion,
    },
  ];
}

function Resumen({ conexiones }: { conexiones: Estado[] }) {
  const n = conexiones.filter((c) => !c.retirada).length;
  const pendientes = conexiones.length - n;
  const texto = n === 1 ? "Un permiso guardado" : n + " permisos guardados";
  return (
    <p className="resumen-permisos linea">
      <KeyRound size={17} />
      <strong>{n ? texto : "Ningún permiso guardado"}</strong>
      {pendientes > 0 && (
        <span>
          {pendientes === 1 ? "Una retirada por revisar" : pendientes + " retiradas por revisar"}
        </span>
      )}
    </p>
  );
}

function OpcionesLocales() {
  return (
    <aside className="operaciones-locales" aria-labelledby="alternativas">
      <h2 id="alternativas">Sin conectar otra cuenta</h2>
      <p>
        En el expediente puede subir archivos, importar un correo .eml con sus adjuntos y añadir clientes
        a mano. Desde la agenda puede descargar un recordatorio .ics.
      </p>
    </aside>
  );
}

export default async function Conexiones({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string }>;
}) {
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/mesa");
  const [perfil, conexiones, params] = await Promise.all([
    perfilDe(cuenta),
    transaccion((c) => estadoConexiones(c, cuenta.id)),
    searchParams,
  ]);
  const filas = servicios.flatMap((s) => filaServicio(s, conexiones));
  const justificante = await leerAviso(cuenta.id, await sesionActual(), params.aviso);
  const aviso = justificante
    ? justificante.nombre + " · " + resultados.get(justificante.resultado)
    : null;
  return (
    <Escritorio perfil={perfil} titulo="Conexiones" tituloPanel="Permisos" folios={<Permisos />}>
      <div
        className="vista-despacho vista-conexiones"
        role="region"
        aria-labelledby="titulo-conexiones"
        tabIndex={0}
      >
        <div className="hoja-despacho conexiones-cuenta">
          <h1 id="titulo-conexiones">Conexiones</h1>
          <Resumen conexiones={conexiones} />
          <p>
            Use la misma identidad con la que entró en Cotejo. Puede retirar un permiso aunque el
            servicio esté desactivado.
          </p>
          <PanelConexiones filas={filas} aviso={aviso} />
          {!filas.some((f) => f.activa) && <OpcionesLocales />}
          <p className="ayuda">
            Durante las pruebas, use solo material público o propio sin datos de terceros. Los servicios
            desactivados no pueden consultar su cuenta.
          </p>
        </div>
      </div>
    </Escritorio>
  );
}
