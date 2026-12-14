import { FichaAsunto } from "../../../componentes/expedientes/FichaAsunto";
import { Conflictos } from "../../../componentes/clientes/Conflictos";
import { contarClientes } from "@/lib/clientes/registro";
import { fuentesVisibles } from "@/lib/clientes/contactos";
import { servicioCorreo } from "@/lib/correo/contrato";
import { opcionesAgendaDe } from "@/lib/salidas/agenda";
import { motorDisponible } from "@/config/motor";
import { paginaPrivada } from "../../../lib/expedientes/api";
import { leerExpediente } from "../../../lib/expedientes/lectura";
import { perfilDe } from "../../../lib/mesa";
import { repositorioDocumentos } from "@/lib/documentos";
import { limiteMB } from "@/lib/documentos/formatos";
import { integracionActiva } from "@/lib/integraciones/activas";
import { Asunto } from "../../../componentes/expedientes/Asunto";
import { HorasAsunto } from "../../../componentes/despacho/HorasAsunto";

export const metadata = {
  title: "Expediente",
  robots: { index: false, follow: false },
};
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return paginaPrivada(id, async (cuenta) => {
    const [expediente, perfil, documentos, opcionesAgenda, correos, clientes] = await Promise.all([
      leerExpediente(cuenta, id),
      perfilDe(cuenta),
      repositorioDocumentos().listar({ cuenta, expediente: id }),
      opcionesAgendaDe(cuenta, id),
      repositorioDocumentos().listarCorreos({ cuenta, expediente: id }),
      contarClientes({ cuenta, expediente: id }),
    ]);
    const limite = process.env.WEB_ALMACEN_DIR ? limiteMB() : 0;
    return (
      <>
        <FichaAsunto key={"ficha-" + id} id={id} />
        <Conflictos key={"conflictos-" + id} expediente={expediente} />
        <Asunto
          key={id}
          motorActivo={!!motorDisponible()}
          buzones={servicioCorreo.options.filter((s) => integracionActiva(s))}
          clientes={clientes}
          libretas={fuentesVisibles()}
          drive={integracionActiva("google_drive")}
          onedrive={integracionActiva("onedrive")}
          {...{
            expediente,
            perfil,
            documentos,
            limite,
            opcionesAgenda,
            correos,
          }}
        />
        <HorasAsunto key={"horas-" + id} expediente={expediente} />
      </>
    );
  });
}
