import { paginaPrivada } from "../../../lib/expedientes/api";
import { leerExpediente } from "../../../lib/expedientes/lectura";
import { perfilDe } from "../../../lib/mesa";
import { Asunto } from "../../../componentes/expedientes/Asunto";

export const metadata = { title: "Expediente", robots: { index: false, follow: false } };
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return paginaPrivada(id, async (cuenta) => {
    const [expediente, perfil] = await Promise.all([leerExpediente(cuenta, id), perfilDe(cuenta)]);
    return <Asunto key={id} {...{ expediente, perfil }} />;
  });
}
