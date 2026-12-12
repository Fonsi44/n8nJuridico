import Link from "next/link";
import { Publica } from "../componentes/Publica";
export default function NoEncontrado() {
  return (
    <Publica>
      <div className="articulo">
        <h1>No se encontró la página</h1>
        <p>Revise la dirección o busque la norma por su título.</p>
        <Link href="/normas">Buscar normas</Link>
      </div>
    </Publica>
  );
}
