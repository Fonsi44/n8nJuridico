import type { Metadata } from "next";
import { cookies } from "next/headers";
import { leerTema } from "../lib/tema";
import { Preferencia } from "../componentes/Tema";
import "./tokens.css";
import "./base.css";
import "./mesa.css";
import "./cuenta.css";
import "./guardar.css";
import "./despacho.css";
import "./expedientes.css";
import "./chat.css";
import "./normas.css";
import "./publica.css";

export const metadata: Metadata = {
  title: { default: "Cotejo · Consulta jurídica", template: "%s · Cotejo" },
  description: "Consulta legislación estatal consolidada y coteja las citas con su redacción en el BOE.",
};

export default async function Raiz({ children }: { children: React.ReactNode }) {
  const tema = leerTema((await cookies()).get("tema")?.value);
  return (
    <html lang="es" data-tema={tema}>
      <body>
        <a className="saltar" href="#contenido">
          Saltar al contenido
        </a>
        <Preferencia inicial={tema}>{children}</Preferencia>
      </body>
    </html>
  );
}
