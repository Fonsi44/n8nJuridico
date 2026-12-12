import { redirect } from "next/navigation";
import { History, LockKeyhole, UsersRound } from "lucide-react";
import { Equipo } from "../../componentes/cuenta/Equipo";
import { Escritorio } from "../../componentes/Escritorio";
import { leerDespacho, type DatosDespacho } from "../../lib/cuenta/despacho";
import { cuentaActual } from "../../lib/cuenta/sesion";
import { perfilDe } from "../../lib/mesa";

export const metadata = { title: "Mi despacho", robots: { index: false, follow: false } };

const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

function Permisos() {
  return (
    <div className="permisos-despacho">
      <h3 className="linea">
        <LockKeyhole size={18} aria-hidden="true" /> Expedientes privados
      </h3>
      <p>Solo usted puede abrir sus expedientes privados, aunque añada personas al equipo.</p>
      <h3 className="linea">
        <UsersRound size={18} aria-hidden="true" /> Expedientes compartidos
      </h3>
      <p>
        El titular elige quién puede abrir y anotar un asunto. Los nuevos miembros necesitan una
        asignación expresa.
      </p>
      <p>Quien deje el equipo perderá el acceso a los asuntos compartidos. Sus notas se conservan.</p>
    </div>
  );
}

function Actividad({ cambios }: { cambios: DatosDespacho["actividad"] }) {
  return (
    <section className="actividad-despacho">
      <h2 className="linea">
        <History aria-hidden="true" size={20} /> Actividad del despacho
      </h2>
      {cambios.length ? (
        <>
          <p className="ayuda">Hasta 50 cambios recientes, en hora peninsular española.</p>
          <ol>
            {cambios.map((cambio) => (
              <li key={cambio.id}>
                <p>{cambio.detalle}</p>
                <div className="ayuda">
                  <time dateTime={cambio.fecha}>{fecha.format(new Date(cambio.fecha))}</time>
                  {" · "}
                  {cambio.actor}
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="ayuda">Aquí verá los cambios de nombre y las altas y bajas del equipo.</p>
      )}
    </section>
  );
}

function Despacho({ datos }: { datos: DatosDespacho }) {
  return (
    <>
      <Equipo nombre={datos.nombre} integrantes={datos.integrantes} />
      {datos.otros.length > 0 && (
        <section>
          <h2>Otros despachos en los que colabora</h2>
          <ul className="colaboraciones-despacho">
            {datos.otros.map((otro, i) => (
              <li key={i}>
                <strong>{otro.nombre}</strong>
                <span>Miembro</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Actividad cambios={datos.actividad} />
    </>
  );
}

export default async function MiDespacho() {
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/mesa");
  const [perfil, datos] = await Promise.all([perfilDe(cuenta), leerDespacho(cuenta.id)]);
  return (
    <Escritorio perfil={perfil} titulo="Mi despacho" tituloPanel="Permisos" folios={<Permisos />}>
      <div className="vista-despacho">
        <div className="hoja-despacho">
          {datos ? (
            <Despacho datos={datos} />
          ) : (
            <>
              <h1>Mi despacho</h1>
              <p role="alert">
                No se pudo identificar su despacho. Consulte al administrador de su cuenta.
              </p>
            </>
          )}
        </div>
      </div>
    </Escritorio>
  );
}
