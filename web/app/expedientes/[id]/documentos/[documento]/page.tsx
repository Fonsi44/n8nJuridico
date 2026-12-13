import { notFound } from "next/navigation";
import { z } from "zod";
import { Visor } from "@/componentes/documentos/Visor";
import { repositorioDocumentos } from "@/lib/documentos";
import { paginaPrivada } from "@/lib/expedientes/api";
import { perfilDe } from "@/lib/mesa";

export const metadata = { title: "Visor de documento", robots: { index: false, follow: false } };
export default async function Pagina({
  params,
}: {
  params: Promise<{ id: string; documento: string }>;
}) {
  const { id, documento } = await params;
  if (!z.uuid().safeParse(documento).success) notFound();
  return paginaPrivada(id, async (cuenta, expediente) => {
    const [ficha, perfil] = await Promise.all([
      repositorioDocumentos().ficha({ cuenta, expediente }, documento),
      perfilDe(cuenta),
    ]);
    if (ficha.formato !== "pdf") notFound();
    return <Visor key={documento} {...{ perfil, expediente, ficha }} />;
  });
}
