import { afterAll, beforeAll, expect, test } from "vitest";
import { randomUUID } from "node:crypto";
import { transaccion } from "../lib/bd/conexion";
import { servicioDe, configurarPermiso } from "../lib/integraciones/servicios";
import { seleccionMensaje, identificadorMensaje } from "../lib/correo/contrato";
import { revalidarLectura } from "../lib/integraciones/entrada";
import { decodificarMensaje, urlConsulta, urlOriginal, descargarMensaje } from "../lib/correo/buzon";
import { repositorioDocumentos } from "../lib/documentos";
import { mensajePropio } from "./mensaje";
import { conAsunto, permisoDePrueba } from "./integraciones";
import { aleatorio, prepararEsquema } from "./aislamiento";
let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());

const msg = "<prueba+documento@ejemplo.test>";
test("solo selecciona el identificador de un mensaje, sin filtros adicionales ni identificadores de origen", () => {
  expect(identificadorMensaje.parse(msg)).toEqual(msg);
  expect(identificadorMensaje.parse(" prueba+documento@ejemplo.test ")).toEqual(msg);
  for (const mensaje of [
    "",
    "from:uno OR newer:2024",
    "<dos@uno> <otro@dos>",
    "<valor@demo",
    "uno@dos'",
    "<prueba@uno>\r\nBcc:",
    "a".repeat(600) + "@email.test",
  ])
    expect(identificadorMensaje.safeParse(mensaje).success).toBe(false);
  const p = {
    titulo: null,
    compartidoEsperado: false,
    accesoEsperado: randomUUID(),
    usoAutorizado: true,
    sinTerceros: true,
    mensaje: msg,
    servicio: "gmail",
  };
  expect(seleccionMensaje.parse(p)).toEqual(p);
  for (const cambio of [
    { servicio: "drive" },
    { sinTerceros: false },
    { usoAutorizado: false },
    { idExterno: "uno" },
    { versionPermiso: randomUUID() },
  ])
    expect(seleccionMensaje.safeParse({ ...p, ...cambio }).success).toBe(false);
});
test("el permiso y las dos consultas de cada buzón piden solo leer un mensaje y su original", () => {
  const id = randomUUID();
  for (const [proveedor, servicio, alcance] of [
    ["google", "gmail", "https://www.googleapis.com/auth/gmail.readonly"],
    ["microsoft", "outlook", "https://graph.microsoft.com/Mail.Read"],
  ] as const) {
    const s = servicioDe(proveedor, servicio)!;
    expect(s.uso).toBe("correo");
    const autorizar = new URL(
      configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(autorizar.searchParams.get("scope")?.split(" ")).toEqual(
      proveedor === "google" ? ["openid", alcance] : ["openid", alcance, "offline_access"],
    );
    const q = new URL(urlConsulta(servicio, msg));
    const r = new URL(urlOriginal(servicio, id));
    expect(r.origin).toBe(q.origin);
    expect(r.searchParams.has("access_token")).toBe(false);
    if (servicio === "gmail") {
      expect(q.origin + q.pathname).toBe("https://gmail.googleapis.com/gmail/v1/users/me/messages");
      expect(q.searchParams.get("q")).toBe("rfc822msgid:" + msg);
      expect(q.searchParams.get("maxResults")).toBe("2");
      expect(q.searchParams.get("fields")).toBe("messages(id),nextPageToken");
      expect(r.pathname).toBe(q.pathname + "/" + id);
      expect(r.searchParams.get("format")).toBe("raw");
      expect(r.searchParams.get("fields")).toBe("id,raw");
    } else {
      expect(q.origin + q.pathname).toBe("https://graph.microsoft.com/v1.0/me/messages");
      expect(q.searchParams.get("$filter")).toBe("internetMessageId eq '" + msg + "'");
      expect(q.searchParams.get("$select")).toBe("id,internetMessageId");
      expect(q.searchParams.get("$top")).toBe("2");
      expect(r.pathname).toBe(q.pathname + "/" + id + "/$value");
    }
    expect(() => urlConsulta(servicio, "from:otro")).toThrow();
    expect(() => urlOriginal(servicio, "otro?destino")).toThrow();
  }
});
test("un mensaje distinto, un permiso retirado y una nueva concesión invalidan una incorporación en curso", async () => {
  const { asunto, alcance, cuenta } = await conAsunto();
  const repo = repositorioDocumentos();
  const bytes = mensajePropio();
  const mensaje = /^Message-ID: (\S+)/m.exec(bytes.toString())![1];
  const permiso = { ...alcance, titulo: null, sinTerceros: true as const };
  const servicio = "gmail" as const;
  const origen = {
    servicio,
    idExterno: randomUUID(),
    mensaje,
    versionPermiso: await permisoDePrueba(cuenta.id, servicio),
  };
  process.env.WEB_GMAIL = "1";
  try {
    await expect(descargarMensaje({ asunto, permiso }, servicio, mensaje)).rejects.toThrow(
      "no admite llamadas",
    );
    await expect(
      repo.guardarCorreo(asunto, permiso, bytes, { ...origen, mensaje: msg }),
    ).rejects.toMatchObject({ estado: 409 });
    const duplicado = Buffer.from(
      bytes.toString().replace("Message-ID: ", "Message-ID: " + msg + "\r\nMessage-ID: "),
    );
    await expect(repo.guardarCorreo(asunto, permiso, duplicado, origen)).rejects.toMatchObject({
      estado: 409,
    });
    const retirar = () =>
      transaccion((c) => c.query("DELETE FROM conexiones WHERE cuenta_id=$1", [cuenta.id]));
    const comprobar = () => revalidarLectura({ asunto, permiso }, servicio, origen.versionPermiso);
    await comprobar();
    await retirar();
    await expect(comprobar()).rejects.toMatchObject({ estado: 409 });
    await expect(repo.guardarCorreo(asunto, permiso, bytes, origen)).rejects.toMatchObject({
      estado: 409,
    });
    const versionPermiso = await permisoDePrueba(cuenta.id, servicio);
    await expect(repo.guardarCorreo(asunto, permiso, bytes, origen)).rejects.toMatchObject({
      estado: 409,
    });
    expect(await repo.listarCorreos(asunto)).toEqual([]);
    const guardado = await repo.guardarCorreo(asunto, permiso, bytes, { ...origen, versionPermiso });
    await retirar();
    expect(guardado.ficha.origenes).toEqual(["gmail"]);
    expect((await repo.abrirCorreo(asunto, guardado.ficha.id)).texto).toContain("Revisar el anexo");
    const { rows } = await transaccion((c) =>
      c.query("SELECT * FROM origenes_correo WHERE correo_id=$1", [guardado.ficha.id]),
    );
    expect(rows[0]).toMatchObject({
      id_externo: origen.idExterno,
      servicio,
      importado: expect.any(Date),
    });
    expect(JSON.stringify(rows)).not.toContain(mensaje);
  } finally {
    process.env.WEB_GMAIL = "0";
  }
});

test("el límite de Gmail se aplica al mensaje decodificado incluso si el exceso cabe en el margen del JSON", () => {
  const bytes = mensajePropio();
  expect(decodificarMensaje(bytes.toString("base64url"), bytes.length)).toEqual(bytes);
  for (const margen of [1, 4, 50]) {
    expect(() => decodificarMensaje(bytes.toString("base64url"), bytes.length - margen)).toThrow(
      expect.objectContaining({ estado: 413 }),
    );
  }
});
