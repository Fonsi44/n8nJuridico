import { expect, test } from "vitest";
import {
  leerRespuestaAcotada,
  urlDescargaDrive,
  urlFichaDrive,
  validarFichaDrive,
} from "../lib/integraciones/drive";

const MB = 1024 * 1024;
const pdf = {
  id: "1AbCdEfGhIjKlMnOpQrStUvWxYz012345",
  name: "Escrito.pdf",
  mimeType: "application/pdf",
  size: "2048",
};

test("una ficha PDF dentro del límite se acepta con su formato y su título", () => {
  expect(validarFichaDrive(pdf, 20 * MB)).toEqual({
    ok: true,
    formato: "pdf",
    titulo: "Escrito.pdf",
    id: pdf.id,
    tamano: 2048,
  });
});

test("DOCX, PNG y JPEG se reconocen por su tipo", () => {
  const docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  expect(validarFichaDrive({ ...pdf, mimeType: docx }, MB)).toMatchObject({ ok: true, formato: "docx" });
  expect(validarFichaDrive({ ...pdf, mimeType: "image/png" }, MB)).toMatchObject({
    ok: true,
    formato: "png",
  });
  expect(validarFichaDrive({ ...pdf, mimeType: "image/jpeg" }, MB)).toMatchObject({
    ok: true,
    formato: "jpeg",
  });
});

test("un documento nativo de Google se rechaza con el motivo, sin exportarlo", () => {
  const r = validarFichaDrive({ ...pdf, mimeType: "application/vnd.google-apps.document" }, MB);
  expect(r).toMatchObject({ ok: false });
  expect(r.ok === false && r.motivo).toMatch(/PDF o Word/);
});

test("un archivo mayor que el límite o de tamaño desconocido se rechaza", () => {
  expect(validarFichaDrive({ ...pdf, size: String(MB + 1) }, MB)).toMatchObject({ ok: false });
  expect(validarFichaDrive({ ...pdf, size: undefined }, MB)).toMatchObject({ ok: false });
  expect(validarFichaDrive({ ...pdf, size: "no-es-numero" }, MB)).toMatchObject({ ok: false });
});

test("un identificador con caracteres de ruta o de consulta se rechaza", () => {
  for (const id of ["../etc", "a/b", "abc?x=1", "corto", "id con espacio 1234567890"]) {
    expect(validarFichaDrive({ ...pdf, id }, MB)).toMatchObject({ ok: false });
  }
});

test("un título con caracteres de control se sustituye por uno neutro", () => {
  const r = validarFichaDrive({ ...pdf, name: "a\u0000b\nc.pdf" }, MB);
  expect(r.ok && r.titulo).toBe("Documento de Google Drive");
});

test("las URL de ficha y de descarga usan solo el host de Google y piden los campos mínimos", () => {
  const ficha = new URL(urlFichaDrive(pdf.id));
  expect(ficha.origin).toBe("https://www.googleapis.com");
  expect(ficha.pathname).toBe("/drive/v3/files/" + pdf.id);
  expect(ficha.searchParams.get("fields")).toBe("id,name,mimeType,size");
  const descarga = new URL(urlDescargaDrive(pdf.id));
  expect(descarga.searchParams.get("alt")).toBe("media");
  expect(descarga.pathname).toBe("/drive/v3/files/" + pdf.id);
});

test("la descarga acotada devuelve los bytes dentro del límite y nada por encima", async () => {
  const dentro = await leerRespuestaAcotada(new Response(Buffer.from("hola")), 10);
  expect(dentro?.toString()).toBe("hola");
  expect(await leerRespuestaAcotada(new Response(Buffer.from("demasiado largo")), 5)).toBeUndefined();
  const sinCuerpo = new Response(null, { status: 204 });
  expect(await leerRespuestaAcotada(sinCuerpo, 5)).toBeUndefined();
});

test("una descarga parcial o con menos bytes de los declarados no se incorpora al asunto", async () => {
  const datos = Buffer.from("archivo local de prueba");
  expect(
    await leerRespuestaAcotada(new Response(datos, { status: 206 }), MB, datos.length),
  ).toBeUndefined();
  expect(await leerRespuestaAcotada(new Response(datos), MB, datos.length + 1)).toBeUndefined();
  expect(await leerRespuestaAcotada(new Response(datos), MB, datos.length)).toEqual(datos);
});
