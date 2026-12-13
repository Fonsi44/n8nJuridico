import { randomUUID } from "node:crypto";
// Mensaje escrito y codificado por la prueba local sin consultar buzones.
export function mensajePropio(adjuntos: Buffer[] = [], html = false) {
  const separador = "cotejo" + randomUUID();
  const cabeceras = [
    "From: Prueba local <archivo@ejemplo.test>",
    "To: <destino@ejemplo.test>",
    "Date: Tue, 02 Mar 2027 11:15:00 +0100",
    "Subject: =?utf-8?B?" + Buffer.from("Revisión del anexo").toString("base64") + "?=",
    "Message-ID: <" + randomUUID() + "@ejemplo.test>",
    "MIME-Version: 1.0",
    'Content-Type: multipart/mixed; boundary="' + separador + '"',
  ];
  const cuerpo = html
    ? '<p>Revisar el anexo de prueba.</p><img src="https://ejemplo.test/pixel">'
    : "Revisar el anexo de prueba.";
  const partes = [
    "--" + separador,
    "Content-Type: text/" + (html ? "html" : "plain") + "; charset=utf-8",
    "",
    "" + cuerpo,
  ];
  for (const a of adjuntos)
    partes.push(
      "--" + separador,
      "Content-Type: application/octet-stream",
      'Content-Disposition: attachment; filename="nombre-original-privado.pdf"',
      "Content-Transfer-Encoding: base64",
      "",
      a
        .toString("base64")
        .match(/.{1,76}/g)
        ?.join("\r\n") ?? "",
    );
  return Buffer.from([...cabeceras, "", ...partes, "--" + separador + "--", ""].join("\r\n"));
}
