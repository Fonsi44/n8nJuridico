import { createHmac, randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { migrar } from "../lib/bd/migraciones";
import { local } from "../lib/documentos/local";
import { crearExpediente, modificarExpediente } from "../lib/expedientes/escritura";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";
import { pdfDePrueba } from "./archivos";

import { cuentaActual, type Cuenta } from "../lib/cuenta/sesion";
import { leerExpediente } from "../lib/expedientes/lectura";
import { cifrar, descifrar } from "../lib/integraciones/cifrado";
import { operarHoras } from "../lib/despacho/horas";
import {
  accionPortal,
  ConflictoPortal,
  estadoPortal,
  leerPortal,
  operarPortal,
} from "../lib/despacho/portal";
import { GET, POST } from "../app/api/expedientes/[id]/portal/route";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

vi.mock("../lib/cuenta/sesion", () => ({ cuentaActual: vi.fn() }));

const pesada = { timeout: 35_000 };
let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
}, 35_000);
afterAll(() => limpiar?.(), 35_000);

const sql = (texto: string, valores: unknown[] = []) => transaccion((c) => c.query(texto, valores));
const titulo = "Justificante reservado";
const vence = "2099-12-31T23:59:59.999Z";
const alcance = ({ acceso, compartido }: { acceso: string; compartido: boolean }) => ({
  accesoEsperado: acceso,
  compartidoEsperado: compartido,
  confirmada: true,
});
type Caso = Awaited<ReturnType<typeof conAsunto>>;
const pedir = ({ carpeta }: Caso) => ({
  ...alcance(carpeta),
  accion: "pedir",
  operacionId: randomUUID(),
  titulo,
  vence,
});
const entregar = ({ carpeta }: Caso, documentoId: string) => ({
  ...alcance(carpeta),
  accion: "entregar",
  operacionId: randomUUID(),
  documentoId,
  vence,
});
const cancelar = ({ carpeta }: Caso, id: string) => ({
  ...alcance(carpeta),
  accion: "cancelar",
  id,
});

async function documento(caso: Caso) {
  const bytes = await pdfDePrueba();
  const { ficha } = await local.guardar(caso.asunto, { ...caso.alcance, titulo: null }, bytes);
  return { ficha, bytes };
}

test("028 repetible, nulabilidad, claves, operación única e intervalos", pesada, async () => {
  expect(await migrar()).toEqual([]);
  const columnas = await sql(`SELECT column_name FROM information_schema.columns
    WHERE table_schema=current_schema() AND table_name='preparaciones_portal' AND is_nullable='YES'
    ORDER BY column_name`);
  expect(columnas.rows.map((r) => r.column_name)).toEqual(["cancelada", "documento_id"]);
  const a = await conAsunto();
  const b = await conAsunto();
  const otro = await crearExpediente(a.cuenta, { nombre: "Otro" });
  const { ficha } = await documento(a);
  const fila = {
    id: randomUUID(),
    op: randomUUID(),
    autor: a.cuenta.id,
    origen: a.carpeta.id,
    expediente: a.carpeta.id,
    doc: ficha.id,
    fin: "2030-01-03",
    cancelada: null as string | null,
  };
  function insertar(cambios: Partial<typeof fila>) {
    const f = { ...fila, id: randomUUID(), op: randomUUID(), ...cambios };
    return sql(
      `INSERT INTO preparaciones_portal
      (id,despacho_id,expediente_id,autor_id,operacion_id,acceso,documento_id,compartido,creada,vence,cancelada,detalle_cifrado)
      SELECT $1,despacho_id,$2,$3,$4,acceso,$5,false,'2030-01-02',$6,$7,'prueba'
      FROM expedientes WHERE id=$8`,
      [f.id, f.expediente, f.autor, f.op, f.doc, f.fin, f.cancelada, f.origen],
    );
  }
  await insertar(fila);
  await insertar({ cancelada: "2030-01-02" });
  await insertar({ op: fila.op, autor: b.cuenta.id });
  for (const cambios of [{ id: fila.id }, { op: fila.op }])
    await expect(insertar(cambios)).rejects.toMatchObject({ code: "23505" });
  for (const cambios of [
    { autor: randomUUID() },
    { origen: b.carpeta.id },
    { expediente: otro.id },
    { doc: randomUUID() },
  ])
    await expect(insertar(cambios)).rejects.toMatchObject({ code: "23503" });
  for (const cambios of [
    { fin: "2030-01-02" },
    { fin: "2030-01-01" },
    { cancelada: "2030-01-01" },
    { cancelada: fila.fin },
  ])
    await expect(insertar(cambios)).rejects.toMatchObject({ code: "23514" });
});

test(
  "leer en vacío no crea clave, alta concurrente única y cascada aislada del asunto",
  pesada,
  async () => {
    const a = await conAsunto();
    const b = await conAsunto();
    const otra = await operarPortal(b.asunto, pedir(b));
    const ids = [a.carpeta.id];
    const claves = () => sql("SELECT 1 FROM claves_documentos WHERE expediente_id=$1", ids);
    expect(await leerPortal(a.asunto)).toEqual({ preparaciones: [] });
    expect((await claves()).rowCount).toBe(0);
    const datos = pedir(a);
    const guardar = () => operarPortal(a.asunto, datos);
    const [una, dos] = await Promise.all([guardar(), guardar()]);
    expect(una).toEqual(dos);
    expect((await claves()).rowCount).toBe(1);
    expect(await leerPortal(a.asunto)).toEqual({ preparaciones: [una] });
    await sql("DELETE FROM actividad WHERE expediente_id=$1", ids);
    await sql("DELETE FROM claves_documentos WHERE expediente_id=$1", ids);
    await sql("DELETE FROM expedientes WHERE id=$1", ids);
    expect((await sql("SELECT 1 FROM preparaciones_portal WHERE id=$1", [una.id])).rowCount).toBe(
      0,
    );
    expect(await leerPortal(b.asunto)).toEqual({ preparaciones: [otra] });
  },
);

function api({ cuenta, expediente }: { cuenta: Cuenta | null; expediente: string }) {
  const params = Promise.resolve({ id: expediente });
  const url = "https://ejemplo.test/api/expedientes/" + expediente + "/portal";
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

const ausente = "No se encontró el elemento solicitado. Revise sus expedientes.";
const invalida = "Revise los datos de la preparación.";
const conflicto = "Revise la preparación y su vencimiento.";
const interno = "No se ha podido abrir el expediente. Vuelva a intentarlo.";
const guardo = "Guardó una preparación privada del portal.";
const cancelo = "Canceló una preparación privada del portal.";
const creada = "Creó el expediente privado.";

async function respuesta(p: Promise<Response>, codigo: number, esperado: unknown) {
  const r = await p;
  expect(r.status).toBe(codigo);
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  expect(r.headers.get("content-type")).toContain("application/json");
  const cuerpo = await r.json();
  expect(cuerpo).toEqual(typeof esperado === "string" ? { message: esperado } : esperado);
  return cuerpo;
}
const eventos = async (a: Caso) =>
  (await leerExpediente(a.cuenta, a.carpeta.id)).actividad.map((e) => e.detalle);
async function instantanea(a: Caso) {
  const leer = async (tabla: string) =>
    (await sql(`SELECT * FROM ${tabla} WHERE expediente_id=$1 ORDER BY 1`, [a.carpeta.id])).rows;
  return {
    claves: await leer("claves_documentos"),
    preparaciones: await leer("preparaciones_portal"),
    actividad: await leer("actividad"),
    documentos: await leer("documentos"),
  };
}

test("sesión, origen, parámetros y cuerpos estrictos sin efectos", pesada, async () => {
  const a = await conAsunto();
  const previo = await instantanea(a);
  const ruta = api(a.asunto);
  const sin = api({ ...a.asunto, cuenta: null });
  const mal = api({ ...a.asunto, expediente: "incorrecto" });
  const datos = pedir(a);
  await respuesta(sin.get(), 401, "Inicie sesión para acceder a la mesa.");
  await respuesta(sin.post(datos), 401, "Inicie sesión para acceder a la mesa.");
  await respuesta(
    ruta.post(datos, "https://otro.test"),
    403,
    "Vuelva a abrir el expediente desde la mesa.",
  );
  await respuesta(mal.get(), 400, invalida);
  await respuesta(mal.post(datos), 400, invalida);
  const baja = cancelar(a, randomUUID());
  const entrega = entregar(a, randomUUID());
  const invalidos = [
    null,
    {},
    { ...datos, accion: "publicar" },
    { ...datos, titulo: " " },
    { ...datos, titulo: "a".repeat(121) },
    { ...datos, titulo: "a\u200bb" },
    { ...datos, operacionId: "x" },
    { ...datos, operacionId: undefined },
    { ...datos, documentoId: randomUUID() },
    { ...entrega, titulo },
    { ...entrega, documentoId: "x" },
    { ...baja, id: "x" },
    { ...baja, vence },
    { ...baja, operacionId: randomUUID() },
    ...[
      undefined,
      "no",
      "2025-02-29T00:00:00.000Z",
      "2099-12-31T23:59:59Z",
      "2099-12-31T23:59:59.999+00:00",
    ].map((vence) => ({ ...datos, vence })),
    ...[datos, baja, entrega].flatMap((d) => [
      { ...d, confirmada: false },
      { ...d, confirmada: undefined },
      { ...d, accesoEsperado: "x" },
      { ...d, accesoEsperado: undefined },
      { ...d, compartidoEsperado: undefined },
      { ...d, compartidoEsperado: 1 },
      ...["bytes", "contacto", "usuario", "despacho", "estado", "enlace"].map((k) => ({
        ...d,
        [k]: "dato",
      })),
    ]),
  ];
  for (const entrada of invalidos) {
    expect(accionPortal.safeParse(entrada).success).toBe(false);
    await respuesta(ruta.post(entrada), 400, invalida);
  }
  await expect(operarPortal(a.asunto, { ...datos, extra: true })).rejects.toThrow();
  await respuesta(ruta.post({ ...datos, vence: "2001-01-01T00:00:00.000Z" }), 409, conflicto);
  await respuesta(ruta.post(entrega), 404, ausente);
  await respuesta(ruta.post(baja), 404, ausente);
  expect(await instantanea(a)).toEqual(previo);
});

test("estado en el límite exacto y precedencia sobre el desfase", () => {
  const actual = { acceso: randomUUID(), compartido: false };
  const fila = { ...actual, vence: new Date(1000), cancelada: null };
  expect(estadoPortal(fila, actual, new Date(999))).toBe("privada");
  expect(estadoPortal(fila, actual, new Date(1000))).toBe("caducada");
  expect(estadoPortal(fila, actual, new Date(1001))).toBe("caducada");
  for (const cambio of [
    { ...actual, acceso: randomUUID() },
    { ...actual, compartido: true },
  ]) {
    expect(estadoPortal(fila, cambio, new Date(999))).toBe("desfasada");
    expect(estadoPortal(fila, cambio, new Date(1000))).toBe("caducada");
    expect(estadoPortal({ ...fila, cancelada: new Date(999) }, cambio, new Date(1001))).toBe(
      "cancelada",
    );
  }
});

async function sobre(id: string, fecha?: string) {
  const {
    rows: [r],
  } = await sql(
    `SELECT p.*, k.clave FROM preparaciones_portal p
    JOIN claves_documentos k USING(expediente_id) WHERE p.id=$1`,
    [id],
  );
  const clave = createHmac("sha256", r.clave).update("portal/v1").digest();
  const contexto = JSON.stringify([
    r.despacho_id,
    r.expediente_id,
    r.autor_id,
    id,
    r.operacion_id,
    r.acceso,
    r.compartido,
    r.documento_id,
    fecha ?? r.vence.toISOString(),
  ]);
  return { clave, contexto, bytes: r.detalle_cifrado as Buffer };
}

test(
  "pedir y entregar por HTTP sin URL ni bytes, sobre autenticado, orden y reintentos",
  pesada,
  async () => {
    const a = await conAsunto();
    const original = await documento(a);
    const id = original.ficha.id;
    const datos = pedir(a);
    const ruta = api({ ...a.asunto, expediente: a.carpeta.id.toUpperCase() });
    const patron = {
      id: expect.stringMatching(/^[a-f0-9-]{36}$/),
      creada: expect.stringMatching(/\.\d{3}Z$/),
      vence,
      estado: "privada",
    };
    const una = await respuesta(
      ruta.post({
        ...datos,
        titulo: "  " + titulo + " ",
        accesoEsperado: datos.accesoEsperado.toUpperCase(),
        operacionId: datos.operacionId.toUpperCase(),
      }),
      200,
      { ...patron, detalle: { tipo: "pedir", titulo } },
    );
    expect(una.id).not.toBe(datos.operacionId);
    await respuesta(ruta.post(datos), 200, una);
    const entrega = entregar(a, id);
    const dos = await respuesta(ruta.post({ ...entrega, documentoId: id.toUpperCase() }), 200, {
      ...patron,
      detalle: { tipo: "entregar", documentoId: id },
    });
    await respuesta(ruta.post(entrega), 200, dos);
    for (const ficha of [una, dos]) {
      const { clave, contexto, bytes } = await sobre(ficha.id);
      expect(bytes.includes(titulo)).toBe(false);
      expect(JSON.parse(descifrar(bytes, clave, contexto))).toEqual(ficha.detalle);
    }
    for (const cambio of [
      { ...datos, titulo: "otro" },
      { ...datos, vence: "2098-01-01T00:00:00.000Z" },
      { ...entrega, operacionId: datos.operacionId },
    ])
      await respuesta(ruta.post(cambio), 409, conflicto);
    const tercera = await operarPortal(a.asunto, pedir(a));
    const empate = "2020-01-01T00:00:00.000Z";
    await sql("UPDATE preparaciones_portal SET creada=$1 WHERE id IN ($2,$3)", [
      empate,
      una.id,
      dos.id,
    ]);
    const orden = [una, dos]
      .map((f) => ({ ...f, creada: empate }))
      .sort((x, y) => x.id.localeCompare(y.id));
    await respuesta(ruta.get(), 200, { preparaciones: [tercera, ...orden] });
    expect(await local.abrir(a.asunto, id)).toEqual(original);
    expect((await eventos(a)).slice(0, 3)).toEqual([guardo, guardo, guardo]);
  },
);

test("doble alta y cancelación simultáneas, repetir no reactiva ni registra", pesada, async () => {
  const a = await conAsunto();
  const datos = pedir(a);
  const operar = (entrada: unknown) => operarPortal(a.asunto, entrada);
  const [una, dos] = await Promise.all([operar(datos), operar(datos)]);
  expect(dos).toEqual(una);
  const baja = cancelar(a, una.id);
  const cancelada = { ...una, estado: "cancelada" };
  expect(await Promise.all([operar(baja), operar(baja)])).toEqual([cancelada, cancelada]);
  const previa = await instantanea(a);
  await respuesta(api(a.asunto).post({ ...baja, id: una.id.toUpperCase() }), 200, cancelada);
  expect(await operar(datos)).toEqual(cancelada);
  expect(await instantanea(a)).toEqual(previa);
  expect(await eventos(a)).toEqual([cancelo, guardo, creada]);
});

test("reintento caducado conserva la preparación, no se puede cancelar", pesada, async () => {
  const a = await conAsunto();
  const datos = pedir(a);
  const ficha = await operarPortal(a.asunto, datos);
  const antes = "2001-01-01T00:00:00.000Z";
  const fin = "2002-01-01T00:00:00.000Z";
  const { clave, contexto } = await sobre(ficha.id, fin);
  await sql("UPDATE preparaciones_portal SET creada=$2,vence=$3,detalle_cifrado=$4 WHERE id=$1", [
    ficha.id,
    antes,
    fin,
    cifrar(JSON.stringify(ficha.detalle), clave, contexto),
  ]);
  const caducada = { ...ficha, creada: antes, vence: fin, estado: "caducada" };
  const ruta = api(a.asunto);
  await respuesta(ruta.post({ ...datos, vence: fin }), 200, caducada);
  await respuesta(ruta.get(), 200, { preparaciones: [caducada] });
  await respuesta(ruta.post(cancelar(a, ficha.id)), 409, conflicto);
  await expect(operarPortal(a.asunto, datos)).rejects.toBeInstanceOf(ConflictoPortal);
  expect(await eventos(a)).toEqual([guardo, creada]);
});

test(
  "404 antes de alcance, 409 antes de reintento y cancelación con acceso vigente",
  pesada,
  async () => {
    const a = await conAsunto();
    const { cuenta: miembro } = await conAsunto();
    const datos = pedir(a);
    const original = await operarPortal(a.asunto, datos);
    const baja = cancelar(a, original.id);
    const id = a.carpeta.id;
    const invitado = api({ cuenta: miembro, expediente: id });
    await respuesta(invitado.get(), 404, ausente);
    await respuesta(invitado.post(datos), 404, ausente);
    await sql(
      `INSERT INTO miembros(despacho_id,cuenta_id,rol)
    SELECT despacho_id,$2,'miembro' FROM expedientes WHERE id=$1`,
      [id, miembro.id],
    );
    await respuesta(invitado.get(), 404, ausente);
    const actual = await modificarExpediente(a.cuenta, id, {
      accion: "compartir",
      compartido: true,
      miembros: [miembro.id],
    });
    const renovado = alcance(actual);
    await respuesta(invitado.get(), 404, ausente);
    for (const d of [datos, baja, { ...datos, ...renovado }, { ...baja, ...renovado }])
      await respuesta(invitado.post(d), 404, ausente);
    const autor = api(a.asunto);
    const cambio = {
      message:
        "Ha cambiado el acceso al expediente. No se ha guardado. Revise quién puede leerlo antes de volver a guardar.",
      actual,
    };
    await respuesta(autor.post(datos), 409, cambio);
    await respuesta(autor.post(baja), 409, cambio);
    await respuesta(autor.get(), 200, { preparaciones: [{ ...original, estado: "desfasada" }] });
    await respuesta(autor.post({ ...datos, ...renovado }), 409, conflicto);
    await respuesta(autor.post({ ...baja, ...renovado }), 200, {
      ...original,
      estado: "cancelada",
    });
    await respuesta(autor.post({ ...datos, ...renovado }), 409, conflicto);
    const ficha = await leerExpediente(miembro, id);
    expect(ficha.actividad.map((x) => x.detalle)).toEqual([
      cancelo,
      "Compartió el expediente con el despacho. Miembros asignados · 1.",
      guardo,
      creada,
    ]);
    expect(JSON.stringify(ficha)).not.toContain(titulo);
    await sql("DELETE FROM miembros WHERE cuenta_id=$1", [a.cuenta.id]);
    await respuesta(autor.get(), 404, ausente);
    await respuesta(autor.post(datos), 404, ausente);
    await respuesta(autor.post(baja), 404, ausente);
  },
);

test(
  "cambio concurrente del acceso sin variar compartido invalida el reintento",
  pesada,
  async () => {
    const a = await conAsunto();
    const datos = pedir(a);
    const original = await operarPortal(a.asunto, datos);
    const ruta = api(a.asunto);
    let pendiente: Promise<Response> | undefined;
    const acceso = randomUUID();
    await transaccion(async (c) => {
      await c.query("UPDATE expedientes SET acceso=$1 WHERE id=$2", [acceso, a.carpeta.id]);
      pendiente = ruta.post(datos);
    });
    await respuesta(Promise.resolve(pendiente!), 409, {
      message:
        "Ha cambiado el acceso al expediente. No se ha guardado. Revise quién puede leerlo antes de volver a guardar.",
      actual: { ...a.carpeta, acceso },
    });
    await respuesta(ruta.post({ ...datos, accesoEsperado: acceso }), 409, conflicto);
    await respuesta(ruta.post({ ...cancelar(a, original.id), accesoEsperado: acceso }), 200, {
      ...original,
      estado: "cancelada",
    });
  },
);

test("operaciones, documentos y cancelaciones se aíslan por asunto y autor", pesada, async () => {
  const a = await conAsunto();
  const b = await conAsunto();
  const otro = await crearExpediente(a.cuenta, { nombre: "Segundo" });
  const ruta = api({ cuenta: a.cuenta, expediente: otro.id });
  for (const caso of [a, b]) {
    const { ficha } = await documento(caso);
    const privada = await operarPortal(caso.asunto, entregar(caso, ficha.id));
    await respuesta(ruta.post({ ...entregar(caso, ficha.id), ...alcance(otro) }), 404, ausente);
    await respuesta(ruta.post({ ...cancelar(caso, privada.id), ...alcance(otro) }), 404, ausente);
  }
  await respuesta(ruta.get(), 200, { preparaciones: [] });
  const datos = pedir(a);
  const propia = await operarPortal(a.asunto, datos);
  await sql("UPDATE preparaciones_portal SET autor_id=$1 WHERE id=$2", [b.cuenta.id, propia.id]);
  await respuesta(api(a.asunto).post(cancelar(a, propia.id)), 404, ausente);
  expect((await leerPortal(a.asunto)).preparaciones).toHaveLength(1);
  expect((await operarPortal(a.asunto, datos)).id).not.toBe(propia.id);
});

test(
  "trasplante, detalle inválido o documento incoherente cierran la lectura completa",
  pesada,
  async () => {
    const a = await conAsunto();
    const ruta = api(a.asunto);
    const datos = pedir(a);
    const una = await operarPortal(a.asunto, datos);
    const dos = await operarPortal(a.asunto, pedir(a));
    const { clave, contexto } = await sobre(una.id);
    const sobres = [
      (await sobre(dos.id)).bytes,
      ...[
        { tipo: "pedir", titulo, extra: true },
        { tipo: "entregar", documentoId: randomUUID() },
      ].map((d) => cifrar(JSON.stringify(d), clave, contexto)),
    ];
    for (const bytes of sobres) {
      await sql("UPDATE preparaciones_portal SET detalle_cifrado=$2 WHERE id=$1", [una.id, bytes]);
      const previo = await instantanea(a);
      await respuesta(ruta.get(), 503, interno);
      await respuesta(ruta.post(datos), 503, interno);
      await respuesta(ruta.post(cancelar(a, una.id)), 503, interno);
      expect(await instantanea(a)).toEqual(previo);
    }
  },
);

test("fallo de actividad revierte alta, clave y cancelación", pesada, async () => {
  const a = await conAsunto();
  const ruta = api(a.asunto);
  async function falla(datos: object) {
    const previo = await instantanea(a);
    await sql(
      "ALTER TABLE actividad ADD CONSTRAINT impedir_portal CHECK (detalle NOT LIKE '%privada del portal.') NOT VALID",
    );
    try {
      await respuesta(ruta.post(datos), 503, interno);
      expect(await instantanea(a)).toEqual(previo);
    } finally {
      await sql("ALTER TABLE actividad DROP CONSTRAINT impedir_portal");
    }
  }
  await falla(pedir(a));
  const ficha = await operarPortal(a.asunto, pedir(a));
  await falla(cancelar(a, ficha.id));
});

async function sinClave(a: Caso, ...entradas: object[]) {
  const ruta = api(a.asunto);
  await sql("DELETE FROM claves_documentos WHERE expediente_id=$1", [a.carpeta.id]);
  const previo = await instantanea(a);
  expect(previo.claves).toEqual([]);
  for (const llamada of [ruta.get, ...entradas.map((d) => () => ruta.post(d))]) {
    await respuesta(llamada(), 503, interno);
    expect(await instantanea(a)).toEqual(previo);
  }
}

test(
  "sin clave del portal no se lee, repite, cancela ni crea otra preparación",
  pesada,
  async () => {
    const a = await conAsunto();
    const datos = pedir(a);
    const ficha = await operarPortal(a.asunto, datos);
    await sinClave(a, datos, cancelar(a, ficha.id), pedir(a));
  },
);

test(
  "sin clave de un PDF previo se conserva el fichero y se rechazan ambas altas",
  pesada,
  async () => {
    const a = await conAsunto();
    const { ficha } = await documento(a);
    const previo = await instantanea(a);
    expect(previo.preparaciones).toEqual([]);
    const ruta = join(
      process.env.WEB_ALMACEN_DIR!,
      a.carpeta.id,
      ficha.id,
      previo.documentos[0].sha256,
    );
    const original = await readFile(ruta);
    await sinClave(a, pedir(a), entregar(a, ficha.id));
    expect(await readFile(ruta)).toEqual(original);
  },
);

test("un parte manual previo sin clave también impide la primera preparación", pesada, async () => {
  const a = await conAsunto();
  await operarHoras(a.asunto, {
    accion: "manual",
    operacionId: randomUUID(),
    concepto: "Sintético",
    tarifa: "1",
    fecha: "2026-03-29",
    segundos: 1800,
    accesoEsperado: a.carpeta.acceso,
    compartidoEsperado: false,
  });
  const parte = () => sql("SELECT * FROM partes_horas WHERE expediente_id=$1", [a.carpeta.id]);
  const anterior = (await parte()).rows;
  expect(anterior[0].detalle_cifrado).toBeInstanceOf(Buffer);
  await sinClave(a, pedir(a));
  expect((await parte()).rows).toEqual(anterior);
});

const clientes = `INSERT INTO clientes(id,despacho_id,expediente_id,autor_id,huella,ficha_cifrada)
  SELECT gen_random_uuid(),despacho_id,id,creador_id,repeat('a',64),'x' FROM expedientes WHERE id=$1`;
const previos = {
  correos: `INSERT INTO correos(despacho_id,expediente_id,autor_id,tamano,sha256)
    SELECT despacho_id,id,creador_id,1,repeat('b',64) FROM expedientes WHERE id=$1`,
  clientes,
  origenes_cliente: `WITH nuevo AS (${clientes} RETURNING *) INSERT INTO origenes_cliente
    (despacho_id,expediente_id,cliente_id,servicio,huella,origen_cifrado)
    SELECT despacho_id,expediente_id,id,'manual',huella,'x' FROM nuevo`,
  fichas_asunto: "INSERT INTO fichas_asunto VALUES ($1,gen_random_uuid(),'x')",
  decisiones_conflicto: `INSERT INTO decisiones_conflicto(id,despacho_id,expediente_id,actor_id,evidencia_cifrada)
    SELECT gen_random_uuid(),despacho_id,id,creador_id,'x' FROM expedientes WHERE id=$1`,
};
for (const [tabla, insertar] of Object.entries(previos)) {
  test("sin clave previa en " + tabla + " se falla íntegramente", pesada, async () => {
    const a = await conAsunto();
    await sql(insertar, [a.carpeta.id]);
    await sinClave(a, pedir(a));
  });
}

async function opcional(a: Caso, reunion: boolean, cifrado: boolean) {
  const bytes = cifrado ? Buffer.alloc(32) : null;
  if (!reunion) {
    await sql(
      `INSERT INTO borradores(expediente_id,cuenta_id,escrito,docx_cifrado,huella_vista)
      VALUES ($1,$2,'{}',$3,$4)`,
      [a.carpeta.id, a.cuenta.id, bytes, cifrado ? "c".repeat(64) : null],
    );
    return;
  }
  const sujeto = randomUUID();
  await sql("INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES('google',$1,$2)", [
    sujeto,
    a.cuenta.id,
  ]);
  await sql(
    `INSERT INTO enlaces_salida(despacho_id,expediente_id,cuenta_id,proveedor,sujeto,servicio,
    origen,version_enviada,recibo,huella,confirmado,reunion_cifrada)
    SELECT despacho_id,id,creador_id,'google',$2,'meet',gen_random_uuid(),gen_random_uuid(),
      gen_random_uuid(),repeat('d',64),now(),$3 FROM expedientes WHERE id=$1`,
    [a.carpeta.id, sujeto, bytes],
  );
}
for (const reunion of [false, true]) {
  test(
    "solo cuenta con valor cifrado en " + (reunion ? "enlaces_salida" : "borradores"),
    pesada,
    async () => {
      const a = await conAsunto();
      await opcional(a, reunion, true);
      await sinClave(a, pedir(a));
      const b = await conAsunto();
      await opcional(b, reunion, false);
      expect(await leerPortal(b.asunto)).toEqual({ preparaciones: [] });
      expect((await operarPortal(b.asunto, pedir(b))).estado).toBe("privada");
    },
  );
}
