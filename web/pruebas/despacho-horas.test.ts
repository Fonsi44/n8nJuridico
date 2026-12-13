import { createHmac, randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { leerHoras, operarHoras } from "../lib/despacho/horas";
import { cifrar, descifrar } from "../lib/integraciones/cifrado";
import { crearExpediente, modificarExpediente } from "../lib/expedientes/escritura";
import { cuentaActual, type Cuenta } from "../lib/cuenta/sesion";
import { GET, POST } from "../app/api/expedientes/[id]/horas/route";

import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";

vi.mock("../lib/cuenta/sesion", () => ({ cuentaActual: vi.fn() }));
let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(() => limpiar?.());

const sql = (texto: string, valores: unknown[] = []) => transaccion((c) => c.query(texto, valores));

test("partes_horas restringe nulos, operación, cronómetro, duración y despacho del asunto", async () => {
  const { asunto, cuenta } = await conAsunto();
  const otra = await conAsunto();
  const columnas = await sql(`SELECT column_name FROM information_schema.columns
    WHERE table_schema=current_schema() AND table_name='partes_horas' AND is_nullable='YES'
    ORDER BY column_name`);
  expect(columnas.rows.map((r) => r.column_name)).toEqual(["detalle_cifrado", "fin"]);
  const insertar = (
    op: string,
    fin: string | null,
    detalle: Buffer | null,
    origen = asunto.expediente,
  ) =>
    sql(
      `INSERT INTO partes_horas(id,despacho_id,expediente_id,autor_id,operacion_id,inicio,fin,version,detalle_cifrado)
      SELECT gen_random_uuid(),despacho_id,$1,$2,$3,'2026-03-01T00:00Z',$4,gen_random_uuid(),$5
      FROM expedientes WHERE id=$6`,
      [asunto.expediente, cuenta.id, op, fin, detalle, origen],
    );
  const sobre = Buffer.from("prueba");
  const op = randomUUID();
  await expect(insertar(op, null, null)).rejects.toMatchObject({ code: "23514" });
  await insertar(op, null, sobre);
  await expect(insertar(randomUUID(), null, sobre)).rejects.toMatchObject({ code: "23505" });
  await expect(insertar(op, "2026-03-02", sobre)).rejects.toMatchObject({ code: "23505" });
  await expect(insertar(randomUUID(), "2026-03-01T00:00Z", sobre)).rejects.toMatchObject({
    code: "23514",
  });
  await expect(
    insertar(randomUUID(), "2026-03-02", sobre, otra.asunto.expediente),
  ).rejects.toMatchObject({ code: "23503" });
});

const concepto = 'Análisis, "acción"';
const iniciar = () => ({
  accion: "iniciar",
  operacionId: randomUUID(),
  concepto,
  tarifa: "123,45",
});
const manual = () => ({ ...iniciar(), accion: "manual", fecha: "2026-03-29", segundos: 1800 });
type Identidad = { id: string; version: string };
const detener = ({ id, version }: Identidad) => ({ accion: "detener", id, version });
const vista = (...ids: string[]) => ({ accion: "previsualizar", ids });
const exportar = (revision: string, ...ids: string[]) => ({
  accion: "exportar",
  ids,
  revision,
  confirmada: true,
});

function api(cuenta: Cuenta | null, id: string) {
  const params = Promise.resolve({ id });
  const url = "https://ejemplo.test/api/expedientes/" + id + "/horas";
  return {
    get() {
      vi.mocked(cuentaActual).mockResolvedValue(cuenta);
      return GET(new Request(url), { params });
    },
    post(datos: unknown, origin = "https://ejemplo.test") {
      vi.mocked(cuentaActual).mockResolvedValue(cuenta);
      return POST(
        new Request(url, {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify(datos),
        }),
        { params },
      );
    },
  };
}

async function caso() {
  const { asunto, cuenta, carpeta } = await conAsunto();
  const alcance = { compartidoEsperado: false, accesoEsperado: carpeta.acceso };
  const { get, post } = api(cuenta, carpeta.id);
  const enviar = (datos: object) => post({ ...alcance, ...datos });
  return { cuenta, asunto, id: carpeta.id, alcance, get, post, enviar };
}

async function exito(respuesta: Promise<Response>) {
  const r = await respuesta;
  expect(r.status).toBe(200);
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  expect(r.headers.has("content-disposition")).toBe(false);
  expect(r.headers.get("content-type")).toContain("application/json");
  return r.json();
}

async function fallo(respuesta: Promise<Response>, estado: number) {
  const r = await respuesta;
  expect(r.status).toBe(estado);
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  expect(r.headers.has("content-disposition")).toBe(false);
  const datos = await r.json();
  expect(datos.message).toBeTruthy();
  expect(JSON.stringify(datos)).not.toContain("Análisis");
  return datos;
}

test("sin sesión, origen ajeno, identificador y contratos inválidos no escriben", async () => {
  const { cuenta, asunto, id, alcance, get, post, enviar } = await caso();
  await fallo(api(null, id).get(), 401);
  await fallo(api(null, id).post({}), 401);
  await fallo(post({ ...alcance, ...iniciar() }, "https://otro.test"), 403);
  await fallo(api(cuenta, "x").get(), 400);
  await fallo(api(cuenta, "x").post({ ...alcance, ...manual() }), 400);
  await fallo(api(cuenta, randomUUID()).get(), 404);
  await fallo(post(null), 400);
  await fallo(
    enviar({ ...manual(), segundos: Number.MAX_SAFE_INTEGER, tarifa: "9999999,99" }),
    400,
  );
  await fallo(enviar({ ...manual(), segundos: Number.MAX_SAFE_INTEGER, tarifa: "0" }), 400);
  await fallo(
    enviar({ ...manual(), fecha: "9999-12-31", segundos: 9_100_000_000_000, tarifa: "0" }),
    400,
  );
  const valido = { ...alcance, ...manual() };
  for (const cambio of [
    { accesoEsperado: undefined },
    { compartidoEsperado: undefined },
    { accesoEsperado: "x" },
    { compartidoEsperado: 1 },
    { operacionId: "x" },
    { autorId: cuenta.id },
    { despachoId: id },
    { accion: "iniciar" },
    { accion: "borrar" },
    { segundos: 0 },
    { segundos: 1.5 },
    { segundos: -1 },
    { fecha: "2026-02-29" },
    { tarifa: 1 },
    { tarifa: "0.2" },
    { concepto: "a\nb" },
  ])
    await fallo(post({ ...valido, ...cambio }), 400);
  for (const cambio of [
    { ...iniciar(), inicio: "2026-01-01" },
    { ...iniciar(), tarifa: "" },
    { accion: "detener", id },
    { accion: "detener", id, version: "x" },
    { ...detener({ id, version: id }), segundos: 30 },
    vista(),
    vista("x"),
    vista(id, id.toUpperCase()),
    { ...vista(id), confirmada: true },
    { ...exportar("0".repeat(64), id), confirmada: false },
    { ...exportar("0".repeat(64), id), confirmada: undefined },
    { ...exportar("0".repeat(64), id), revision: undefined },
    { ...exportar("0".repeat(64), id), ids: [] },
    { ...exportar("0".repeat(64), id), importe: 1 },
  ])
    await fallo(enviar(cambio), 400);
  await fallo(enviar({ ...manual(), accesoEsperado: randomUUID() }), 409);
  await fallo(enviar({ ...iniciar(), compartidoEsperado: true }), 409);
  await fallo(enviar({ accion: "detener", id, version: randomUUID() }), 404);
  await expect(operarHoras(asunto, { ...valido, actor: id })).rejects.toThrow();
  expect(await exito(get())).toEqual({ ...alcance, partes: [] });
});

test("alta manual idempotente, medianoche en Madrid, duración real, sin aparentar un horario observado", async () => {
  const { asunto, alcance, enviar } = await caso();
  const alta = manual();
  const [a, b] = await Promise.all([exito(enviar(alta)), exito(enviar(alta))]);
  expect(a).toEqual(b);
  expect(a.parte).toEqual({
    id: expect.any(String),
    version: expect.any(String),
    modalidad: "manual",
    fecha: alta.fecha,
    concepto,
    segundos: 1800,
    tarifaCentimosHora: 12345,
    inicio: null,
    fin: null,
  });
  for (const cambio of [
    { tarifa: "0" },
    { concepto: "Otro" },
    { fecha: "2025-01-01" },
    { segundos: 4 },
    { accion: "iniciar", fecha: undefined, segundos: undefined },
  ])
    await fallo(enviar({ ...alta, ...cambio }), 409);
  expect(await leerHoras({ ...asunto, expediente: asunto.expediente.toUpperCase() })).toEqual({
    ...alcance,
    partes: [a.parte],
  });
  for (const [fecha, utc] of [
    ["2026-03-29", "2026-03-28T23:00:00.000Z"],
    ["2026-10-25", "2026-10-24T22:00:00.000Z"],
  ]) {
    const { parte } = await exito(enviar({ ...manual(), fecha, segundos: 14400, tarifa: "0" }));
    expect(parte).toMatchObject({ fecha, segundos: 14400, tarifaCentimosHora: 0 });
    const {
      rows: [fila],
    } = await sql("SELECT inicio,fin FROM partes_horas WHERE id=$1", [parte.id]);
    expect(fila.inicio.toISOString()).toBe(utc);
    expect(fila.fin.getTime() - fila.inicio.getTime()).toBe(14400000);
    await fallo(enviar(detener(parte)), 409);
  }
  expect(
    (await sql("SELECT detalle FROM actividad WHERE expediente_id=$1", [asunto.expediente])).rows,
  ).toHaveLength(1);
});

test("inicios y paradas concurrentes, reintento incluso tras cierre y recarga del cronómetro", async () => {
  const { get, enviar, asunto } = await caso();
  const altas = [iniciar(), iniciar()];
  const resultados = await Promise.all(altas.map(enviar));
  expect(resultados.map((r) => r.status).sort()).toEqual([200, 409]);
  const i = resultados.findIndex((r) => r.ok);
  const { parte } = await resultados[i].json();
  expect(parte).toMatchObject({
    modalidad: "cronometro",
    segundos: null,
    inicio: expect.any(String),
    fin: null,
    concepto,
  });
  expect((await exito(get())).partes).toEqual([parte]);
  expect(await exito(enviar(altas[i]))).toEqual({ parte });
  await fallo(enviar({ ...altas[i], concepto: "Cambio" }), 409);
  await sql("UPDATE partes_horas SET inicio=clock_timestamp() WHERE id=$1", [parte.id]);
  await fallo(enviar(detener(parte)), 409);
  expect((await leerHoras(asunto)).partes[0]).toMatchObject({
    version: parte.version,
    segundos: null,
  });
  await sql(
    "UPDATE partes_horas SET inicio=clock_timestamp()-interval '61.8 seconds' WHERE id=$1",
    [parte.id],
  );
  await fallo(enviar({ ...detener(parte), version: randomUUID() }), 409);
  const cierres = await Promise.all([enviar(detener(parte)), enviar(detener(parte))]);
  expect(cierres.map((r) => r.status).sort()).toEqual([200, 409]);
  const { parte: cerrado } = await cierres.find((r) => r.ok)!.json();
  expect(cerrado.version).not.toBe(parte.version);
  expect(cerrado.segundos).toBeGreaterThanOrEqual(61);
  const {
    rows: [fila],
  } = await sql(
    "SELECT floor(extract(epoch from fin-inicio))::int AS s FROM partes_horas WHERE id=$1",
    [parte.id],
  );
  expect(cerrado.segundos).toBe(fila.s);
  expect(cerrado.fin).toBeTruthy();
  expect((await exito(get())).partes).toEqual([cerrado]);
  expect(await exito(enviar(altas[i]))).toEqual({ parte: cerrado });
  await fallo(
    enviar({ ...altas[i], accion: "manual", fecha: cerrado.fecha, segundos: cerrado.segundos }),
    409,
  );
  await fallo(enviar(detener(cerrado)), 409);
  await exito(enviar(altas[1 - i]));
});

async function datosGuardados(id: string) {
  const {
    rows: [fila],
  } = await sql(
    `SELECT p.*, k.clave FROM partes_horas p JOIN claves_documentos k USING(expediente_id) WHERE p.id=$1`,
    [id],
  );
  const clave = createHmac("sha256", fila.clave).update("horas/v1").digest();
  const contexto = (version: string) =>
    [fila.despacho_id, fila.expediente_id, fila.autor_id, id, version].join(":");
  const texto = descifrar(fila.detalle_cifrado, clave, contexto(fila.version));
  return {
    fila,
    texto,
    sellar: (version: string, contenido = texto) => cifrar(contenido, clave, contexto(version)),
  };
}

test("el inicio devuelto por INSERT rige la fecha cifrada incluso en medianoche y ambos saltos de hora", async () => {
  await sql(`CREATE TABLE reloj_horas(inicio timestamptz, fin timestamptz);
    CREATE FUNCTION fijar_instante() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP='INSERT' THEN
        IF NEW.detalle_cifrado IS NOT NULL OR NEW.fin IS NOT NULL OR
            abs(extract(epoch from NEW.inicio-clock_timestamp())) > 2 THEN RAISE EXCEPTION 'alta incorrecta'; END IF;
        SELECT inicio INTO NEW.inicio FROM reloj_horas;
      ELSIF NEW.fin IS NOT NULL THEN
        SELECT fin INTO NEW.fin FROM reloj_horas;
      END IF;
      RETURN NEW;
    END $$;
    CREATE TRIGGER fijar BEFORE INSERT OR UPDATE ON partes_horas FOR EACH ROW EXECUTE FUNCTION fijar_instante()`);
  try {
    const { enviar, get } = await caso();
    for (const [inicio, fin, fecha] of [
      ["2025-12-31T22:59:59.999Z", "2025-12-31T23:59:59.999Z", "2025-12-31"],
      ["2025-12-31T23:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01"],
      ["2026-03-29T00:30:00.000Z", "2026-03-29T01:30:00.999Z", "2026-03-29"],
      ["2026-07-14T22:00:00.000Z", "2026-07-14T23:00:00.001Z", "2026-07-15"],
      ["2026-10-25T00:30:00.000Z", "2026-10-25T01:30:00.000Z", "2026-10-25"],
    ]) {
      await sql("DELETE FROM reloj_horas");
      await sql("INSERT INTO reloj_horas VALUES($1,$2)", [inicio, fin]);
      const { parte } = await exito(enviar(iniciar()));
      expect(parte).toMatchObject({ inicio, fecha, modalidad: "cronometro", segundos: null });
      const { fila, texto } = await datosGuardados(parte.id);
      expect(fila.detalle_cifrado.includes(concepto)).toBe(false);
      expect(JSON.parse(texto)).toEqual({
        concepto,
        fecha,
        modalidad: "cronometro",
        tarifaCentimosHora: 12345,
      });
      const { parte: cierre } = await exito(enviar(detener(parte)));
      expect(cierre).toMatchObject({ inicio, fin, fecha, segundos: 3600 });
      const nuevo = await datosGuardados(parte.id);
      expect(JSON.parse(nuevo.texto)).toEqual(JSON.parse(texto));
      expect(nuevo.fila.detalle_cifrado).not.toEqual(fila.detalle_cifrado);
      expect((await exito(get())).partes).toContainEqual(cierre);
    }
  } finally {
    await sql(
      "DROP TRIGGER fijar ON partes_horas; DROP FUNCTION fijar_instante(); DROP TABLE reloj_horas",
    );
  }
});

test("un fallo interno del INSERT no se confunde con un intervalo fuera de rango", async () => {
  const { enviar } = await caso();
  await sql("ALTER TABLE partes_horas ADD CONSTRAINT impedir_alta CHECK (false) NOT VALID");
  try {
    const error = await fallo(enviar(manual()), 503);
    expect(error.message).not.toContain("impedir_alta");
  } finally {
    await sql("ALTER TABLE partes_horas DROP CONSTRAINT impedir_alta");
  }
});

test("si se omite el UPDATE tras el INSERT se revierte toda el alta", async () => {
  const { id, enviar, asunto, alcance } = await caso();
  const alta = iniciar();
  await sql(`CREATE FUNCTION omitir_detalle() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RETURN NULL; END $$;
    CREATE TRIGGER omitir BEFORE UPDATE ON partes_horas FOR EACH ROW EXECUTE FUNCTION omitir_detalle()`);
  try {
    // El módulo detecta el UPDATE omitido incluso antes de la restricción diferida de la BD.
    await expect(operarHoras(asunto, { ...alcance, ...alta })).rejects.toThrow(
      "No se guardó el detalle del parte.",
    );
    await fallo(enviar(alta), 503);
    expect((await sql("SELECT * FROM partes_horas WHERE expediente_id=$1", [id])).rowCount).toBe(0);
  } finally {
    await sql("DROP TRIGGER omitir ON partes_horas; DROP FUNCTION omitir_detalle()");
  }
  await exito(enviar(alta));
});

test("la descarga requiere confirmación de los mismos valores, selección y versiones ordenadas", async () => {
  const { enviar } = await caso();
  const { parte: a } = await exito(enviar(manual()));
  const { parte: b } = await exito(
    enviar({ ...manual(), fecha: "2026-03-28", concepto: "=2", tarifa: "0,01", segundos: 3600 }),
  );
  const { parte: c } = await exito(
    enviar({ ...manual(), fecha: "2026-03-28", concepto: "=2", tarifa: "0,01", segundos: 3600 }),
  );
  const ids = [a.id, b.id, c.id];
  const previa = await exito(enviar(vista(...ids)));
  const iguales = [b.id, c.id].sort().map((id) => ({
    id,
    fecha: "2026-03-28",
    concepto: "=2",
    segundos: 3600,
    tarifaCentimosHora: 1,
    importeCentimos: 1,
  }));
  expect(previa).toEqual({
    lineas: [
      ...iguales,
      {
        id: a.id,
        fecha: a.fecha,
        concepto,
        segundos: 1800,
        tarifaCentimosHora: 12345,
        importeCentimos: 6173,
      },
    ],
    totalCentimos: 6175,
    revision: expect.stringMatching(/^[0-9a-f]{64}$/),
  });
  expect(await exito(enviar(vista(c.id, b.id, a.id.toUpperCase())))).toEqual(previa);
  const { fila: origen } = await datosGuardados(a.id);
  const claveRevision = createHmac("sha256", origen.clave).update("horas/v1/revision").digest();
  const versiones = [a, b, c].map((p) => [p.id, p.version]).sort();
  const canonica = JSON.stringify([
    [origen.despacho_id, origen.expediente_id, origen.autor_id],
    versiones,
    { lineas: previa.lineas, totalCentimos: previa.totalCentimos },
  ]);
  expect(previa.revision).toBe(createHmac("sha256", claveRevision).update(canonica).digest("hex"));
  const solicitud = exportar(previa.revision, c.id, a.id, b.id);
  await fallo(enviar({ ...solicitud, confirmada: false }), 400);
  await fallo(enviar({ ...solicitud, revision: "f".repeat(64) }), 409);
  await fallo(enviar(exportar(previa.revision, a.id, b.id)), 409);
  const archivo = await enviar(solicitud);
  expect(archivo.status).toBe(200);
  expect(archivo.headers.get("content-disposition")).toBe('attachment; filename="minuta.csv"');
  expect(archivo.headers.get("cache-control")).toBe("private, no-store");
  expect(archivo.headers.get("content-type")).toBe("text/csv; charset=utf-8");
  expect(archivo.headers.get("x-content-type-options")).toBe("nosniff");
  expect(await archivo.text()).toBe(
    "fecha,concepto,segundos,tarifa_centimos_hora,importe_centimos\r\n" +
      '2026-03-28,"\'=2",3600,1,1\r\n'.repeat(2) +
      '2026-03-29,"Análisis, ""acción""",1800,12345,6173\r\n',
  );
  await sql("UPDATE partes_horas SET fin=fin+interval '1 second' WHERE id=$1", [a.id]);
  await fallo(enviar(solicitud), 409);
  await sql("UPDATE partes_horas SET fin=fin-interval '1 second' WHERE id=$1", [a.id]);
  const { sellar, texto } = await datosGuardados(a.id);
  const version = randomUUID();
  await sql("UPDATE partes_horas SET version=$2,detalle_cifrado=$3 WHERE id=$1", [
    a.id,
    version,
    sellar(version),
  ]);
  await fallo(enviar(solicitud), 409);
  const nueva = await exito(enviar(vista(...ids)));
  expect(nueva.lineas).toEqual(previa.lineas);
  expect(nueva.revision).not.toBe(previa.revision);
  // La fecha de a pasa de última a primera con los mismos UUID. Esto fuerza
  // una reordenación aunque los UUID aleatorios ya coincidiesen con el orden inicial.
  const corregido = JSON.stringify({ ...JSON.parse(texto), fecha: "2026-03-27" });
  await sql("UPDATE partes_horas SET detalle_cifrado=$2 WHERE id=$1", [
    a.id,
    sellar(version, corregido),
  ]);
  await fallo(enviar(exportar(nueva.revision, ...ids)), 409);
  const corregida = await exito(enviar(vista(...ids)));
  expect(corregida.lineas).toEqual([{ ...previa.lineas[2], fecha: "2026-03-27" }, ...iguales]);
});

test("asignación, partes propios y 404 indistinguible para cada mezcla no exportable", async () => {
  const { cuenta, id, asunto, get, post, alcance } = await caso();
  const otro = await caso();
  const { cuenta: miembro } = otro;
  const invitado = api(miembro, id);
  await fallo(invitado.get(), 404);
  await fallo(invitado.post({ ...alcance, ...manual() }), 404);
  await sql(
    "INSERT INTO miembros(despacho_id,cuenta_id,rol) SELECT despacho_id,$2,'miembro' FROM expedientes WHERE id=$1",
    [id, miembro.id],
  );
  await fallo(invitado.get(), 404);
  const ficha = await modificarExpediente(cuenta, id, {
    accion: "compartir",
    compartido: true,
    miembros: [miembro.id],
  });
  const alcanceActual = { accesoEsperado: ficha.acceso, compartidoEsperado: true };
  const autor = (datos: object) => post({ ...alcanceActual, ...datos });
  const colega = (datos: object) => invitado.post({ ...alcanceActual, ...datos });
  const alta = manual();
  const { parte: valido } = await exito(autor(alta));
  const { parte: ajeno } = await exito(colega({ ...alta, concepto: "Solo colega", tarifa: "0" }));
  const { parte: abierto } = await exito(autor(iniciar()));
  const { parte: activoAjeno } = await exito(colega(iniciar()));
  const { parte: externo } = await exito(otro.enviar(manual()));
  await fallo(autor(detener(activoAjeno)), 404);
  const mismo = await crearExpediente(cuenta, { nombre: "Segundo asunto" });
  const { parte: distinto } = await exito(
    api(cuenta, mismo.id).post({
      ...alta,
      accesoEsperado: mismo.acceso,
      compartidoEsperado: false,
    }),
  );
  expect((await exito(get())).partes).toHaveLength(2);
  expect((await exito(get())).partes).toEqual(expect.arrayContaining([valido, abierto]));
  expect((await exito(invitado.get())).partes).toEqual(
    expect.arrayContaining([ajeno, activoAjeno]),
  );
  const { revision } = await exito(autor(vista(valido.id)));
  const ausente = await fallo(autor(vista(randomUUID())), 404);
  expect(Object.keys(ausente)).toEqual(["message"]);
  for (const invalido of [abierto.id, ajeno.id, distinto.id, externo.id, randomUUID()]) {
    const ids = [valido.id, invalido];
    expect(await fallo(autor(vista(...ids)), 404)).toEqual(ausente);
    expect(await fallo(autor(exportar(revision, ...ids)), 404)).toEqual(ausente);
  }
  await fallo(autor({ ...vista(valido.id), accesoEsperado: randomUUID() }), 409);
  await fallo(autor({ ...exportar(revision, valido.id), compartidoEsperado: false }), 409);
  const previa = await exito(colega(vista(ajeno.id)));
  expect(previa.totalCentimos).toBe(0);
  await modificarExpediente(cuenta, id, {
    accion: "compartir",
    compartido: true,
    miembros: [],
    accesoEsperado: ficha.acceso,
  });
  await fallo(colega(exportar(previa.revision, ajeno.id)), 404);
  await fallo(invitado.get(), 404);
  await expect(leerHoras({ ...asunto, cuenta: miembro })).rejects.toThrow();
});

test("sobre trasplantado y versión alterada fallan sin filtrar datos", async () => {
  const { enviar, get } = await caso();
  const { parte: a } = await exito(enviar(manual()));
  const { parte: b } = await exito(enviar({ ...manual(), concepto: "Otra línea" }));
  const { fila } = await datosGuardados(b.id);
  await sql("UPDATE partes_horas SET detalle_cifrado=$2 WHERE id=$1", [a.id, fila.detalle_cifrado]);
  const error = await fallo(get(), 503);
  expect(await fallo(enviar(vista(a.id)), 503)).toEqual(error);
  await exito(enviar(vista(b.id)));
  await sql("UPDATE partes_horas SET version=gen_random_uuid() WHERE id=$1", [b.id]);
  expect(await fallo(enviar(vista(b.id)), 503)).toEqual(error);
});
