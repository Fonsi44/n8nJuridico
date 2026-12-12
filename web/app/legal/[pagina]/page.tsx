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
      [
        "Marcas de los proveedores",
        "Google, Gmail, Google Calendar, Google Docs, Google Drive, Google Meet y Google Tasks son marcas de Google LLC. Microsoft, Microsoft Teams, Microsoft To Do, OneDrive, Outlook y Word son marcas del grupo de empresas Microsoft. Cotejo es independiente. Las marcas identifican las opciones de acceso y los servicios compatibles.",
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
        "Cotejo de originales",
        "Al abrir «Cotejar», Cotejo comprueba la huella SHA-256 del original guardado y muestra su procedencia registrada. La copia que elija para comparar se lee en su navegador. Ni el archivo elegido ni su huella se envían al servidor.",
      ],
      [
        "Descarga de escritos",
        "La descarga de Word o PDF se prepara en el servidor local con el texto que ve en el editor. Esta operación no guarda los cambios del borrador ni envía documentos a servicios externos. La copia descargada queda en su dispositivo.",
      ],
      [
        "Escritos en la nube",
        "Google Docs y Word en OneDrive están desactivados por defecto. Cuando estén disponibles, se le pedirá guardar el borrador, revisar el nombre, el contenido y las notas y autorizar la copia. Se conservará cifrado el archivo Word de la revisión junto al borrador hasta que lo modifique o elimine. Google podrá convertirlo en un documento editable y Microsoft lo recibirá en la carpeta de la aplicación. Desconectar el servicio o borrar el borrador no elimina la copia externa.",
      ],
      [
        "Google y Microsoft",
        "Al identificarse con un proveedor, Cotejo vincula su cuenta mediante el identificador de usuario y el correo verificado. El inicio de sesión no da acceso a sus archivos. Cada servicio solicita un permiso separado. Los permisos de acceso y renovación se cifran en la base de la web. Puede retirarlos en Conexiones y revisar el consentimiento en el proveedor. En Microsoft, complete la retirada en su cuenta.",
      ],
      [
        "Retirada de permisos",
        "Al desconectar Google, se retiran los servicios de la misma identidad vinculados al proyecto. Si Google no lo confirma, el acceso local queda cortado. Para reintentar la retirada se reserva un único permiso cifrado por servicio, también al borrar la cuenta. El plazo para usarlo es de 24 horas. Se elimina al confirmarse o en la siguiente limpieza tras el vencimiento.",
      ],
      [
        "Archivos importados",
        "Cuando elige un archivo, el selector del proveedor recibe el origen de la aplicación y un permiso temporal. Google limita el permiso a archivos abiertos o creados con la aplicación. Microsoft pide lectura de todos los archivos personales, por lo que OneDrive está desactivado por defecto. Se conservan una copia cifrada en el expediente y el servicio, identificador y fecha de importación. Desconectar mantiene las copias ya incorporadas.",
      ],
      [
        "Correo y adjuntos",
        "Al incorporar un archivo .eml se cifran el mensaje completo, incluidas las cabeceras y los nombres que contenga, y los adjuntos compatibles. Quienes tengan acceso al expediente podrán leer el remitente, el asunto y el texto y abrir los adjuntos. El listado muestra el título que elija o una referencia. Se conservan el origen, la huella SHA-256 y la fecha de incorporación. La aplicación no verifica la identidad del remitente.",
      ],
      [
        "Lectura de Gmail y Outlook",
        "Las opciones de lectura de Gmail y Outlook están desactivadas por defecto. El permiso de cada proveedor cubre todo el buzón. Si lo activa, se buscará el identificador que usted indique y se descargará únicamente el mensaje coincidente con sus adjuntos. Se guardarán el original cifrado, el identificador del proveedor, la fecha y el servicio. Al desconectar se conservan los mensajes ya incorporados. Puede usar un archivo .eml sin autorizar el acceso al buzón.",
      ],
      [
        "Clientes del expediente",
        "En esta fase use solo una ficha propia de prueba. Se cifran nombre, correo e identificador de origen por expediente. Se conservan el servicio, la fecha y una huella para reconocer duplicados en el mismo asunto. Las personas con acceso al expediente pueden consultar las fichas. El titular o quien incorporó la ficha puede quitarla de ese asunto. El contacto original y sus permisos de acceso no cambian.",
      ],
      [
        "Búsqueda en contactos",
        "Google y Outlook solicitan lectura de la libreta de contactos. Ambas opciones están apagadas por defecto. Si se activan, el proveedor recibirá la dirección que elija buscar. Se solicita una coincidencia por correo para su revisión. La selección cifrada dura cinco minutos y se vincula a su sesión. Solo al confirmarla se crea la ficha.",
      ],
      [
        "Listas de tareas",
        "Google Tasks y Microsoft To Do están desactivados por defecto. Los permisos permiten leer y modificar listas y tareas. Tras revisar y autorizar cada envío, su lista predeterminada recibirá el título elegido, el día y el estado. Se conservará una referencia para actualizar la misma tarea. Desconectar mantiene las tareas ya entregadas.",
      ],
      [
        "Agenda y calendarios",
        "El archivo de calendario se descarga en su dispositivo con el título revisado y el día que haya indicado. En las citas, el inicio y el fin se interpretan con la hora de Madrid. La descarga no incluye invitados ni enlaces. Google Calendar y Outlook están desactivados por defecto. Cuando estén disponibles, se le pedirá autorización para cada destino. El motor deberá comprobar su aprobación de los datos y de la versión final antes de enviarla o actualizarla. La web guardará una referencia por destino, la versión, la huella y la fecha de confirmación.",
      ],
      [
        "Reuniones en la agenda",
        "Google Meet y Microsoft Teams están desactivados por defecto. Necesitan permiso para modificar eventos. Al confirmar una reunión se enviarán el título revisado, la fecha y las horas a su calendario para obtener un enlace privado, sin invitados. Solo la persona que lo solicitó podrá consultarlo aquí mientras conserve acceso y autorización. La web cifra el enlace y retira su copia al editar o completar la cita, cambiar de identidad o desconectar el servicio. Esos cambios no cancelan la reunión en el proveedor. Revísela allí.",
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
