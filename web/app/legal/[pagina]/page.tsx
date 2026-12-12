import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Publica } from "../../../componentes/Publica";

const textos = {
  aviso: {
    titulo: "Aviso legal",
    apartados: [
      [
        "Objeto",
        "Cotejo facilita la lectura y comparación de legislación estatal consolidada. El texto consolidado es informativo. Para conocer los efectos jurídicos consulte el diario oficial.",
      ],
      [
        "Titularidad y contacto",
        "Falta incorporar la identidad del titular, los datos de contacto y la información registral antes de la publicación.",
      ],
      [
        "Origen de la información",
        "Los textos proceden de la Agencia Estatal Boletín Oficial del Estado. Las respuestas del asistente requieren revisión profesional.",
      ],
    ],
  },
  privacidad: {
    titulo: "Privacidad",
    apartados: [
      [
        "Información que aporta",
        "El servicio trata el correo de la cuenta y las consultas, archivos, notas y tareas que usted decide incorporar. Los asuntos compartidos son accesibles a los miembros autorizados.",
      ],
      [
        "Consultas y documentos",
        "Al enviar una pregunta se comunica su contenido al servicio de consulta. El visor no envía fragmentos al chat. Al pulsar «Buscar la norma citada» se consulta la referencia normativa en la copia local. En esta demostración incorpore solo documentos públicos o propios sin datos de terceros.",
      ],
      [
        "Borradores privados",
        "Puede guardar un borrador por expediente en su cuenta. Solo usted puede abrir ese escrito, también al trabajar en un asunto compartido. Puede eliminarlo desde el editor. No incluya datos de terceros.",
      ],
      [
        "Descarga de escritos",
        "La descarga de Word o PDF se prepara en el servidor local con el texto que ve en el editor. Esta operación no guarda los cambios del borrador ni envía documentos a servicios externos. La copia descargada queda en su dispositivo.",
      ],
      [
        "Preferencias y sesión",
        "La aplicación usa una cookie de sesión y cookies de preferencias para el tema de lectura y el atajo del teclado.",
      ],
      [
        "Revisión pendiente",
        "El titular debe concretar responsable, base jurídica, proveedores, transferencias, conservación, canal de derechos y vías de reclamación antes de la publicación.",
      ],
    ],
  },
  condiciones: {
    titulo: "Condiciones",
    apartados: [
      [
        "Uso profesional",
        "Revise el texto de la norma, la fecha de aplicación y los hechos de su asunto antes de utilizar una respuesta. La coincidencia literal de una cita no acredita una conclusión jurídica.",
      ],
      [
        "Acceso y colaboración",
        "Proteja el acceso a su cuenta. Utilice solo documentos públicos o propios sin datos de terceros. Revise los permisos del despacho antes de compartir un expediente.",
      ],
      [
        "Ámbito del servicio",
        "La consulta se limita a la legislación estatal consolidada. El titular debe concretar las condiciones de contratación, disponibilidad, baja, responsabilidad y resolución de incidencias antes de ofrecer el servicio.",
      ],
    ],
  },
};
export default async function Legal({ params }: { params: Promise<{ pagina: string }> }) {
  const validada = z.enum(["aviso", "privacidad", "condiciones"]).safeParse((await params).pagina);
  if (!validada.success) notFound();
  const datos = textos[validada.data];
  return (
    <Publica>
      <div className="documentos-legales">
        <nav aria-label="Documentos legales">
          {Object.entries(textos).map(([id, ficha]) => (
            <Link
              key={id}
              href={"/legal/" + id}
              aria-current={validada.data === id ? "page" : undefined}
            >
              {ficha.titulo}
            </Link>
          ))}
        </nav>
        <article className="articulo">
          <h1>{datos.titulo}</h1>
          <p>
            <strong>Borrador pendiente de revisión del propietario</strong>
          </p>
          {datos.apartados.map(([titulo, texto]) => (
            <section key={titulo}>
              <h2>{titulo}</h2>
              <p>{texto}</p>
            </section>
          ))}
        </article>
      </div>
    </Publica>
  );
}
