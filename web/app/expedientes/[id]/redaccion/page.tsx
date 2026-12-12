import { paginaPrivada } from "@/lib/expedientes/api";
import { leerBorrador } from "@/lib/redaccion/borradores";
import { perfilDe } from "@/lib/mesa";
import { Redactor } from "@/componentes/redaccion/Redactor";
import "@/app/redaccion.css";

export const metadata = { title: "Redactar escrito", robots: { index: false, follow: false } };
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return paginaPrivada(id, async (cuenta) => {
    const [datos, perfil] = await Promise.all([leerBorrador(cuenta, id), perfilDe(cuenta)]);
    return <Redactor key={id + "/" + cuenta.id} datos={datos} perfil={perfil} />;
  });
}
