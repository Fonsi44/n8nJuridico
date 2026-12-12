import { expect, test } from "vitest";
import {
  destinoDeDescarga,
  leerElegidoOneDrive,
  respuestaAComando,
  urlContenidoOneDrive,
  urlFichaOneDrive,
  validarFichaOneDrive,
} from "../lib/integraciones/onedrive";

const MB = 1024 * 1024;
const ficha = {
  id: "A1B2C3D4E5F6A7B8!1234",
  name: "Escrito.pdf",
  size: 2048,
  file: { mimeType: "application/pdf" },
};

test("una ficha PDF dentro del límite se acepta con su formato y su título", () => {
  expect(validarFichaOneDrive(ficha, 20 * MB)).toEqual({
    ok: true,
    formato: "pdf",
    titulo: "Escrito.pdf",
    id: ficha.id,
    tamano: ficha.size,
  });
});

test("DOCX, PNG y JPEG se reconocen y un tipo desconocido se rechaza con el motivo", () => {
  const docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  expect(validarFichaOneDrive({ ...ficha, file: { mimeType: docx } }, MB)).toMatchObject({
    ok: true,
    formato: "docx",
  });
  expect(validarFichaOneDrive({ ...ficha, file: { mimeType: "image/png" } }, MB)).toMatchObject({
    ok: true,
    formato: "png",
  });
  const r = validarFichaOneDrive({ ...ficha, file: { mimeType: "application/zip" } }, MB);
  expect(r.ok === false && r.motivo).toMatch(/PDF o Word/);
});

test("una carpeta, un tamaño excesivo o desconocido y un id peligroso se rechazan", () => {
  expect(
    validarFichaOneDrive({ id: ficha.id, name: "Carpeta", folder: { childCount: 1 } }, MB),
  ).toMatchObject({ ok: false });
  expect(validarFichaOneDrive({ ...ficha, size: MB + 1 }, MB)).toMatchObject({ ok: false });
  expect(validarFichaOneDrive({ ...ficha, size: undefined }, MB)).toMatchObject({ ok: false });
  for (const id of ["../x", "a/b", "a?b=1", "", "a b"]) {
    expect(validarFichaOneDrive({ ...ficha, id }, MB)).toMatchObject({ ok: false });
  }
});

test("un título con caracteres de control se sustituye por uno neutro", () => {
  const r = validarFichaOneDrive({ ...ficha, name: "a\u0000b.pdf" }, MB);
  expect(r.ok && r.titulo).toBe("Documento de OneDrive");
});

test("las URL de Graph usan solo graph.microsoft.com con el disco y el elemento codificados", () => {
  const u = new URL(urlFichaOneDrive("B!dr1", "ITEM!22"));
  expect(u.origin).toBe("https://graph.microsoft.com");
  expect(u.pathname).toBe("/v1.0/drives/B!dr1/items/ITEM!22");
  expect(u.searchParams.get("$select")).toBe("id,name,size,file,folder");
  expect(new URL(urlContenidoOneDrive("B!dr1", "ITEM!22")).pathname).toBe(
    "/v1.0/drives/B!dr1/items/ITEM!22/content",
  );
});

test("el resultado del selector se reduce al disco y al elemento del único archivo elegido", () => {
  const orden = {
    command: "pick",
    items: [{ id: "ITEM!22", parentReference: { driveId: "B!dr1" }, name: "x" }],
  };
  expect(leerElegidoOneDrive(orden)).toEqual({ driveId: "B!dr1", itemId: "ITEM!22" });
});

test("un resultado sin archivos, sin disco o con identificadores peligrosos no produce elección", () => {
  expect(leerElegidoOneDrive({ command: "pick", items: [] })).toBeNull();
  expect(
    leerElegidoOneDrive({ command: "pick", items: [{ id: "A1", parentReference: {} }] }),
  ).toBeNull();
  expect(
    leerElegidoOneDrive({
      command: "pick",
      items: [{ id: "../x", parentReference: { driveId: "D1" } }],
    }),
  ).toBeNull();
  expect(leerElegidoOneDrive(null)).toBeNull();
});

test("el selector recibe el token al autenticar y un error claro si no hay token", () => {
  expect(respuestaAComando("authenticate", "tok")).toEqual({ result: "token", token: "tok" });
  expect(respuestaAComando("authenticate", null)).toMatchObject({
    result: "error",
    error: { code: "unableToObtainToken" },
  });
});

test("elegir un archivo se confirma, cerrar no responde y un comando desconocido da error", () => {
  expect(respuestaAComando("pick", null)).toEqual({ result: "success" });
  expect(respuestaAComando("close", null)).toBeNull();
  expect(respuestaAComando("otra", null)).toMatchObject({
    result: "error",
    error: { code: "unsupportedCommand", message: "otra" },
  });
  expect(respuestaAComando(undefined, null)).toMatchObject({ result: "error" });
});

test("la elección debe ser única y los segmentos de ruta deben identificar un recurso concreto", () => {
  const elemento = (id: string) => ({ id, parentReference: { driveId: "D1" } });
  for (const items of [[elemento(".")], [elemento("..")], [elemento("D1"), elemento("D2")]]) {
    expect(leerElegidoOneDrive({ command: "pick", items })).toBeNull();
  }
  expect(() => urlFichaOneDrive("..", "A")).toThrow();
  expect(() => urlContenidoOneDrive("D1", ".")).toThrow();
});

test("la descarga temporal se limita a HTTPS y a los servidores de archivos personales", () => {
  const permitida = "https://b0mpua-by3301.files.1drv.com/ejemplo";
  expect(destinoDeDescarga(permitida)?.hostname).toBe("b0mpua-by3301.files.1drv.com");
  for (const url of [
    null,
    "/relativa",
    "https://127.0.0.1",
    "https://files.1drv.com.ejemplo.test/",
    "http://a.files.1drv.com/",
    "https://a.files.1drv.com:444/",
  ]) {
    expect(destinoDeDescarga(url)).toBeNull();
  }
});

test("el selector permite volver a elegir cuando no se ha devuelto un elemento utilizable", () => {
  expect(respuestaAComando("pick", null, false)).toMatchObject({
    result: "error",
    error: { code: "unusableItem" },
  });
});
