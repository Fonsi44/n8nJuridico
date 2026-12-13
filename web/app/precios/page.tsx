import { notFound } from "next/navigation";
import { planes, preciosVisibles } from "../../config/planes";
import { Publica } from "../../componentes/Publica";

export default function Precios() {
  if (!preciosVisibles()) notFound();
  return (
    <Publica>
      <article className="articulo planes-aprobados">
        <h1>Precios</h1>
        {planes.map((p) => (
          <section key={p.nombre}>
            <h2>{p.nombre}</h2>
            <p>{p.importe}</p>
            <p>{p.condiciones}</p>
          </section>
        ))}
      </article>
    </Publica>
  );
}
