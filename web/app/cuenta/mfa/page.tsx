import { SegundoFactor } from "../../../componentes/cuenta/SegundoFactor";

const titulo = "Verificación en dos pasos";
export const metadata = { title: titulo, robots: { index: false, follow: false } };

export default function PaginaMfa() {
  return (
    <main id="contenido" className="articulo cuenta-formulario">
      <h1>{titulo}</h1>
      <SegundoFactor />
    </main>
  );
}
