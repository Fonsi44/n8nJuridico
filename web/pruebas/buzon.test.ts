import { afterAll, beforeAll, expect, test } from "vitest";
import { randomUUID } from "node:crypto";
import { transaccion } from "../lib/bd/conexion";
import { servicioDe, configurarPermiso } from "../lib/integraciones/servicios";
import { seleccionMensaje, identificadorMensaje } from "../lib/correo/contrato";
import { revalidarLectura } from "../lib/integraciones/entrada";
import { DocumentoInvalido } from "../lib/documentos/repositorio";
import { RecursoAusente } from "../lib/expedientes/permisos";
import {
  opcionesLectura,
  leerSeleccion,
  leerOriginal,
  urlConsulta,
  urlOriginal,
  descargarMensaje,
} from "../lib/correo/buzon";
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
const bytesPrivados = mensajePropio();
const privado = bytesPrivados.toString();
const buscado = /^Message-ID: (\S+)/m.exec(privado)![1];

async function rechazo(accion: () => unknown, estado: number) {
  const error = await Promise.resolve()
    .then(accion)
    .catch((e: unknown) => e);
  expect(error).toBeInstanceOf(DocumentoInvalido);
  expect(error).toMatchObject({ estado });
  if (!(error instanceof DocumentoInvalido)) throw Error("Falta el error de documento.");
  expect(error.message).not.toBe("");
  expect(error.message).not.toContain(buscado);
  expect(error.message).not.toMatch(/ejemplo\.test|Revisar el anexo|Message-ID|Prueba local/);
  expect(JSON.stringify(error)).not.toContain(buscado);
  return error;
}

test("Gmail falla antes de validar parámetros, resolver el permiso o llamar a la red", async () => {
  const { asunto, alcance: permiso } = await conAsunto();
  for (const accion of [
    () => urlConsulta("gmail", buscado),
    () => urlConsulta("gmail", privado),
    () => urlOriginal("gmail", randomUUID()),
    () => urlOriginal("gmail", privado),
    () => descargarMensaje({ asunto, permiso }, "gmail", buscado),
  ])
    expect((await rechazo(accion, 404)).message).toBe("No disponible.");
});

test("Outlook solo pide lectura delegada, dos referencias y el original por id inmutable", () => {
  const s = servicioDe("microsoft", "outlook")!;
  expect(s.uso).toBe("correo");
  const autorizar = new URL(
    configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
  );
  expect(autorizar.searchParams.get("scope")?.split(" ")).toEqual([
    "openid",
    "https://graph.microsoft.com/Mail.Read",
    "offline_access",
  ]);
  const raiz = "https://graph.microsoft.com/v1.0/me/messages";
  const consulta = new URL(urlConsulta("outlook", msg));
  expect(consulta.origin + consulta.pathname).toBe(raiz);
  expect(Object.fromEntries(consulta.searchParams)).toEqual({
    $filter: "internetMessageId eq '" + msg + "'",
    $select: "id,internetMessageId",
    $top: "2",
  });
  expect(urlOriginal("outlook", "a/b+=")).toBe(raiz + "/a%2Fb%2B%3D/$value");
  expect(() => urlConsulta("outlook", "from:otro")).toThrow();
  expect(() => urlOriginal("outlook", "otro?destino")).toThrow();
  const opciones = opcionesLectura("local");
  expect(opciones).toMatchObject({
    method: "GET",
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
  });
  expect(new Headers(opciones.headers).get("Prefer")).toBe('IdType="ImmutableId"');
  expect(new Headers(opciones.headers).get("Authorization")).toBe("Bearer local");
  expect(opciones.signal).toBeInstanceOf(AbortSignal);
});

test("Graph exige exactamente una referencia literal sin página siguiente y acota el JSON", async () => {
  const ref = { id: "uno/+", internetMessageId: buscado };
  const correcto = JSON.stringify({ value: [ref] });
  expect(await leerSeleccion(new Response(correcto.padEnd(16384)), buscado)).toBe(ref.id);
  for (const datos of [
    { value: [] },
    { value: [ref, ref] },
    { value: [ref], "@odata.nextLink": "pagina" },
    { value: [{ ...ref, internetMessageId: buscado.toUpperCase() }] },
    { value: [{ ...ref, id: privado }] },
    { value: [{ id: ref.id }] },
    { messages: [ref] },
  ])
    await rechazo(() => leerSeleccion(Response.json(datos), buscado), 409);
  for (const cuerpo of [correcto.padEnd(16385), privado])
    await rechazo(() => leerSeleccion(new Response(cuerpo), buscado), 502);
});

test("el original de Outlook se limita en bytes y los errores no contienen el mensaje", async () => {
  const limite = bytesPrivados.length;
  expect(await leerOriginal(new Response(privado), limite)).toEqual(bytesPrivados);
  await rechazo(() => leerOriginal(new Response(privado), limite - 1), 413);
  await rechazo(
    () =>
      leerOriginal(
        new Response(privado, {
          headers: { "Content-Length": String(limite + 1) },
        }),
        limite,
      ),
    413,
  );
  await rechazo(() => leerOriginal(new Response(null, { status: 404 }), limite), 502);
  for (const status of [206, 302, 404]) {
    await rechazo(() => leerOriginal(new Response(privado, { status }), limite), 502);
    await rechazo(() => leerSeleccion(new Response(privado, { status }), buscado), 502);
  }
});

test("un fallo del flujo al descartar o leer la respuesta tampoco expone el original", async () => {
  for (const status of [200, 502]) {
    const flujo = new ReadableStream<Uint8Array>({
      start(control) {
        control.error(Error(privado));
      },
    });
    await rechazo(() => leerOriginal(new Response(flujo, { status }), bytesPrivados.length), 502);
  }
});

test("sin permiso de Outlook no hay lectura ni se revela el identificador", async () => {
  const { asunto, alcance: permiso } = await conAsunto();
  const error = await rechazo(() => descargarMensaje({ asunto, permiso }, "outlook", buscado), 409);
  expect(error.message).toContain("Conexiones");
});

test("un mensaje distinto, un permiso retirado y una nueva concesión invalidan una incorporación en curso", async () => {
  const { asunto, alcance, cuenta } = await conAsunto();
  const repo = repositorioDocumentos();
  const bytes = mensajePropio();
  const mensaje = /^Message-ID: (\S+)/m.exec(bytes.toString())![1];
  const permiso = { ...alcance, titulo: null, sinTerceros: true as const };
  const servicio = "outlook" as const;
  const origen = {
    servicio,
    idExterno: randomUUID(),
    mensaje,
    versionPermiso: await permisoDePrueba(cuenta.id, servicio),
  };
  await rechazo(() => descargarMensaje({ asunto, permiso }, servicio, mensaje), 409);
  process.env.WEB_OUTLOOK = "1";
  try {
    await expect(descargarMensaje({ asunto, permiso }, servicio, mensaje)).rejects.toThrow(
      "no admite llamadas",
    );
    await expect(
      repo.guardarCorreo(asunto, permiso, bytes, { ...origen, mensaje: msg }),
    ).rejects.toMatchObject({ estado: 409 });
    const ajeno = (await conAsunto()).asunto.expediente;
    await expect(
      descargarMensaje({ asunto: { ...asunto, expediente: ajeno }, permiso }, servicio, mensaje),
    ).rejects.toBeInstanceOf(RecursoAusente);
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
    expect(guardado.ficha.origenes).toEqual(["outlook"]);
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
    process.env.WEB_OUTLOOK = "0";
  }
});
