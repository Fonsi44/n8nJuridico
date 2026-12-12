import { cookies } from "next/headers";
import { z } from "zod";
import { Consulta } from "../../componentes/Consulta";
export const metadata = { title: "Mesa de trabajo" };
export default async function Mesa() {
  const barra = z
    .enum(["0", "1"])
    .catch("1")
    .parse((await cookies()).get("atajo_barra")?.value);
  return <Consulta barra={barra === "1"} />;
}
