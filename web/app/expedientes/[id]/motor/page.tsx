import { notFound } from "next/navigation";
import { motorDisponible } from "@/config/motor";
import { operar } from "@/lib/motor/acceso";
import { paginaPrivada } from "@/lib/expedientes/api";
import { ControlMotor } from "@/componentes/motor/Control";
import "@/app/motor.css";

export const metadata = { title: "Revisión del expediente", robots: { index: false, follow: false } };
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const proveedor = motorDisponible();
  if (!proveedor) notFound();
  const { id } = await params;
  return paginaPrivada(id, async (cuenta) => {
    const inicial = await operar(cuenta, id, proveedor.servicio);
    return <ControlMotor key={id} inicial={inicial} />;
  });
}
