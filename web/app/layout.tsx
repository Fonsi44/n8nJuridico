import type { Metadata } from "next";
import { cookies } from "next/headers";
import { leerTema } from "../lib/tema";
import { Preferencia } from "../componentes/Tema";
import { accesoGoogle, interfaz, lectura } from "./fuentes";
import { TooltipProvider } from "../componentes/ui/tooltip";
import "./tokens.css";
import "./base.css";
import "./mesa.css";
import "./cuenta.css";
import "./guardar.css";
import "./despacho.css";
import "./expedientes.css";
import "./documentos.css";
import "./chat.css";
import "./normas.css";
import "./publica.css";
import "./portada.css";

export const metadata: Metadata = {
  title: { default: "Cotejo · Consulta jurídica", template: "%s · Cotejo" },
  description: "Consulte la legislación consolidada disponible en la copia del BOE y compare redacciones de un artículo",
};

export default async function Raiz({ children }: { children: React.ReactNode }) {
  const tema = leerTema((await cookies()).get("tema")?.value);
  return (
    <html
      lang="es"
      data-tema={tema}
      className={[interfaz.variable, lectura.variable, accesoGoogle.variable].join(" ")}
    >
      <body>
        <a className="saltar" href="#contenido">
          Saltar al contenido
        </a>
        <Preferencia inicial={tema}>
          <TooltipProvider>{children}</TooltipProvider>
        </Preferencia>
      </body>
    </html>
  );
}
