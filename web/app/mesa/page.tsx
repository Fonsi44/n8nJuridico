import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { z } from "zod";
import { Consulta } from "../../componentes/Consulta";
import { cuentaActual } from "../../lib/cuenta/sesion";
import { historial, leerConversacion } from "../../lib/chat/historial";

export const metadata = { title: "Mesa de trabajo", robots: { index: false, follow: false } };
const ruta = z.object({ conversacion: z.uuid().optional() });
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Mesa({ searchParams }: Props) {
  const parametros = ruta.safeParse(await searchParams);
  if (!parametros.success) notFound();
  const id = parametros.data.conversacion;
  const barra = z
    .enum(["0", "1"])
    .catch("1")
    .parse((await cookies()).get("atajo_barra")?.value);
  const cuenta = await cuentaActual();
  const opciones = { barra: barra === "1", conectado: !!process.env.CHAT_API_URL };
  if (!cuenta) {
    if (id) redirect("/mesa");
    return <Consulta key="nueva" iniciales={[]} {...opciones} />;
  }
  const [registro, iniciales] = await Promise.all([
    historial(cuenta.id),
    id ? leerConversacion(cuenta.id, id) : [],
  ]);
  if (id && !iniciales.length) notFound();
  return (
    <Consulta
      key={id ?? "nueva"}
      iniciales={iniciales}
      {...opciones}
      perfil={{ correo: cuenta.correo, ...registro }}
    />
  );
}
