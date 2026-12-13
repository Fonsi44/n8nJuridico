import { ArrowUpLeft, BriefcaseBusiness, House, ShoppingBag } from "lucide-react";
const temas = [
  {
    icono: House,
    titulo: "Alquiler de vivienda",
    pregunta:
      "¿Qué duración mínima tiene un contrato de alquiler de vivienda según la Ley de Arrendamientos Urbanos?",
  },
  {
    icono: ShoppingBag,
    titulo: "Desistimiento en compras por internet",
    pregunta: "¿Qué plazo tiene un consumidor para desistir de una compra por internet?",
  },
  {
    icono: BriefcaseBusiness,
    titulo: "Vacaciones anuales",
    pregunta: "¿Cómo fija el Estatuto de los Trabajadores las vacaciones anuales?",
  },
];

export function Ejemplos({ elegir }: { elegir: (texto: string) => void }) {
  return (
    <section className="propuestas">
      <h2>Partir de una pregunta</h2>
      <div className="ejemplos">
        {temas.map(({ icono: Icono, titulo, pregunta }) => (
          <button key={titulo} onClick={() => elegir(pregunta)}>
            <Icono aria-hidden="true" size={17} />
            {titulo}
            <ArrowUpLeft aria-hidden="true" size={17} />
          </button>
        ))}
      </div>
    </section>
  );
}

export function Inicio() {
  return (
    <header className="inicio">
      <h1>¿Qué quiere consultar?</h1>
      <p>Si la fecha es relevante, inclúyala para situar la consulta.</p>
    </header>
  );
}
