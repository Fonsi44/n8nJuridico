import { createHmac, randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { POST } from "../app/api/expedientes/[id]/clientes/conflictos/route";
import { transaccion } from "../lib/bd/conexion";
import type { Interviniente } from "../lib/clientes/conflictos";
import { altaCliente, retirarCliente } from "../lib/clientes/registro";
import {
  comprobarConflictos,
  registrarDecision,
  type Consulta,
  type Decision,
} from "../lib/clientes/revision";
import { cuentaActual, type Cuenta } from "../lib/cuenta/sesion";
import type { Asunto } from "../lib/documentos/repositorio";
import { crearExpediente, modificarExpediente } from "../lib/expedientes/escritura";
import { guardarFicha } from "../lib/expedientes/ficha";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { descifrar } from "../lib/integraciones/cifrado";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";

vi.mock("../lib/cuenta/sesion", () => ({ cuentaActual: vi.fn() }));
const sql = (texto: string, valores: unknown[] = []) => transaccion((c) => c.query(texto, valores));
let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
  // El esquema de producto aún no modela el cierre. Marca solo en el esquema desechable.
  await sql("ALTER TABLE expedientes ADD COLUMN cerrado boolean NOT NULL DEFAULT false");
});
afterAll(() => limpiar?.());

const persona: Interviniente = {
  papel: "representante",
  nombre: "Luna Sintética",
  documento: "FA-7812",
  grupo: "Grupo Cobalto",
};
const referencia = "Archivo ficticio 827";
const obligatorio = { estado: "revision_necesaria", revision_necesaria: true, motivos: [] };
const posible = (...motivos: string[]) => ({
  estado: "posible_coincidencia",
  revision_necesaria: true,
  motivos,
});
const huella = expect.stringMatching(/^[0-9a-f]{64}$/);
const alcance = (carpeta: { acceso: string; compartido: boolean }) => ({
  accesoEsperado: carpeta.acceso,
  compartidoEsperado: carpeta.compartido,
});
const consulta = (carpeta: Parameters<typeof alcance>[0]): Consulta => ({
  interviniente: persona,
  ...alcance(carpeta),
  sinTerceros: true,
});
function decidir(q: Consulta, revision: string): Decision {
  return {
    ...q,
    revision,
    decision: "pedir_autorizacion",
    referenciaEscrita: referencia,
    confirmada: true,
  };
}
async function caso() {
  const { cuenta, carpeta, asunto } = await conAsunto();
  const id = carpeta.id;
  const despacho: string = (await sql("SELECT despacho_id FROM expedientes WHERE id=$1", [id]))
    .rows[0].despacho_id;
  const q = consulta(carpeta);
  return {
    cuenta,
    carpeta,
    asunto,
    id,
    despacho,
    q,
    comprobar: () => comprobarConflictos(asunto, q),
    filas: async () =>
      (
        await sql("SELECT * FROM decisiones_conflicto WHERE despacho_id=$1 AND expediente_id=$2", [
          despacho,
          id,
        ])
      ).rows,
  };
}
async function miembro(despacho: string, cuenta: Cuenta) {
  await sql("INSERT INTO miembros(despacho_id,cuenta_id,rol) VALUES($1,$2,'miembro')", [
    despacho,
    cuenta.id,
  ]);
}
function post(cuenta: Cuenta | null, id: string, body: object, origin = "https://mesa.test") {
  vi.mocked(cuentaActual).mockResolvedValue(cuenta);
  const req = new Request("https://mesa.test/api/expedientes/" + id + "/clientes/conflictos", {
    method: "POST",
    headers: { "Content-Type": "application/json", origin },
    body: JSON.stringify(body),
  });
  return POST(req, { params: Promise.resolve({ id }) });
}
async function respuesta(res: Promise<Response>, estado: number) {
  const r = await res;
  expect(r.status).toBe(estado);
  expect(r.headers.get("Cache-Control")).toBe("private, no-store");
  return r.json();
}
function contacto(a: Asunto, q: Consulta) {
  return altaCliente(
    a,
    {
      modo: "manual",
      nombre: persona.nombre,
      correo: "luna@ejemplo.test",
      usoAutorizado: true,
      sinTerceros: true,
      accesoEsperado: q.accesoEsperado,
      compartidoEsperado: q.compartidoEsperado,
    },
    null,
  );
}
function ficha(a: Asunto, q: Consulta, version: string | null = null, nombre = persona.nombre) {
  return guardarFicha(a.cuenta, a.expediente, {
    version,
    accesoEsperado: q.accesoEsperado,
    compartidoEsperado: q.compartidoEsperado,
    datos: {
      organo: "Órgano privado",
      procedimiento: "",
      cuantiaCentimos: null,
      partes: [{ papel: "procurador", nombre, clienteId: null }],
      cuestiones: [
        { titulo: "Cuestión privada", fecha: "2026-03-16", fundamento: "Motivo privado" },
      ],
    },
  });
}

test("migración sin columnas opcionales ni texto libre, con identidad única y FK compuesta", async () => {
  const { id, despacho, cuenta } = await caso();
  const otro = await caso();
  const { rows } =
    await sql(`SELECT column_name,data_type,is_nullable FROM information_schema.columns
    WHERE table_schema=current_schema() AND table_name='decisiones_conflicto' ORDER BY column_name`);
  expect(rows.map((r) => [r.column_name, r.data_type, r.is_nullable])).toEqual([
    ["actor_id", "uuid", "NO"],
    ["creada", "timestamp with time zone", "NO"],
    ["despacho_id", "uuid", "NO"],
    ["evidencia_cifrada", "bytea", "NO"],
    ["expediente_id", "uuid", "NO"],
    ["id", "uuid", "NO"],
  ]);
  const insertar = (d: string, actor: string) =>
    sql(
      `INSERT INTO decisiones_conflicto
    (id,despacho_id,expediente_id,actor_id,evidencia_cifrada) VALUES ($1,$2,$3,$4,$5) RETURNING creada`,
      [id, d, id, actor, Buffer.from("sobre")],
    );
  await expect(insertar(otro.despacho, cuenta.id)).rejects.toMatchObject({ code: "23503" });
  await expect(insertar(despacho, randomUUID())).rejects.toMatchObject({ code: "23503" });
  expect((await insertar(despacho, cuenta.id)).rows[0].creada).toBeInstanceOf(Date);
  await expect(insertar(despacho, cuenta.id)).rejects.toMatchObject({ code: "23505" });
});

test("consulta privada sin alta y HMAC reproducible con versión, contexto y aviso genérico", async () => {
  const { id, cuenta, despacho, q, comprobar, filas } = await caso();
  const vista = await comprobar();
  expect(vista).toEqual({ aviso: obligatorio, revision: huella });
  expect(
    await respuesta(post(cuenta, id.toUpperCase(), { accion: "comprobar", ...q }), 200),
  ).toEqual(vista);
  expect(await filas()).toEqual([]);
  expect(
    (await sql("SELECT detalle FROM actividad WHERE expediente_id=$1", [id])).rows,
  ).toHaveLength(1);
  const clave = (await sql("SELECT clave FROM claves_documentos WHERE expediente_id=$1", [id]))
    .rows[0].clave;
  const subclave = createHmac("sha256", clave).update("conflictos/v1/revision").digest();
  const esperado = createHmac("sha256", subclave)
    .update(
      JSON.stringify([
        "conflictos/v1",
        despacho,
        id,
        cuenta.id,
        q,
        [],
        obligatorio,
        "Revisión interna necesaria",
      ]),
    )
    .digest("hex");
  expect(vista.revision).toBe(esperado);
});

test("decisión humana cifrada, referencia sin efecto, actividad neutra e historial aun tras retirada", async () => {
  const { id, cuenta, asunto, despacho, q, filas, comprobar } = await caso();
  const cliente = await contacto(asunto, q);
  const vista = await comprobar();
  expect(vista).toEqual({ aviso: posible("nombre", "representante"), revision: huella });
  const d = decidir(q, vista.revision);
  const alta = await respuesta(post(cuenta, id, { accion: "decidir", ...d }), 201);
  expect(alta).toEqual({ id: expect.stringMatching(/^[a-f0-9-]{36}$/) });
  const registros = await filas();
  expect(registros).toHaveLength(1);
  const [fila] = registros;
  expect(fila).toMatchObject({
    id: alta.id,
    actor_id: cuenta.id,
    despacho_id: despacho,
    expediente_id: id,
  });
  const sobre: Buffer = fila.evidencia_cifrada;
  const actividad = (
    await sql("SELECT detalle FROM actividad WHERE expediente_id=$1 ORDER BY id DESC", [id])
  ).rows;
  expect(actividad[0]).toEqual({ detalle: "Registró una decisión de conflicto" });
  for (const texto of [
    persona.nombre,
    persona.documento!,
    persona.grupo!,
    referencia,
    d.decision,
    d.revision,
  ]) {
    expect(sobre.includes(texto)).toBe(false);
    expect(JSON.stringify([actividad, fila, alta])).not.toContain(texto);
  }
  const clave = (await sql("SELECT clave FROM claves_documentos WHERE expediente_id=$1", [id]))
    .rows[0].clave;
  const subclave = createHmac("sha256", clave).update("conflictos/v1/evidencia").digest();
  expect(
    JSON.parse(descifrar(sobre, subclave, [despacho, id, cuenta.id, alta.id].join(":"))),
  ).toEqual({
    entrada: q,
    ...vista,
    decision: d.decision,
    referenciaEscrita: referencia,
    confirmada: true,
  });
  await retirarCliente(asunto, {
    cliente: cliente.id,
    accesoEsperado: q.accesoEsperado,
    compartidoEsperado: false,
  });
  expect((await comprobar()).aviso).toEqual(
    posible("documento", "nombre", "grupo", "representante"),
  );
  const distinto = { ...persona, papel: "otro" as const, nombre: "Otra sociedad" };
  expect((await comprobarConflictos(asunto, { ...q, interviniente: distinto })).aviso).toEqual(
    posible("documento", "grupo"),
  );
  expect(
    (
      await comprobarConflictos(asunto, {
        ...q,
        interviniente: { ...distinto, grupo: null, documento: null },
      })
    ).aviso,
  ).toEqual(obligatorio);
});

test("un miembro en dos despachos no ve ni incorpora antecedentes reservados o del otro despacho", async () => {
  const t = await caso();
  const m = await caso();
  await miembro(t.despacho, m.cuenta);
  const destino = await modificarExpediente(t.cuenta, t.id, {
    accion: "compartir",
    compartido: true,
    miembros: [m.cuenta.id],
  });
  const q = consulta(destino);
  const a = { cuenta: m.cuenta, expediente: t.id };
  const ver = () => comprobarConflictos(a, q);
  const inicial = await ver();
  expect(inicial).toEqual({ aviso: obligatorio, revision: huella });
  expect((await comprobarConflictos(t.asunto, q)).revision).not.toBe(inicial.revision);
  await contacto(m.asunto, m.q);
  await ficha(m.asunto, m.q);
  await registrarDecision(m.asunto, decidir(m.q, (await m.comprobar()).revision));
  expect(await ver()).toEqual(inicial);
  const reservado = await crearExpediente(t.cuenta, { nombre: "Reservado sintético" });
  const oculto = { cuenta: t.cuenta, expediente: reservado.id };
  const pedido = consulta(reservado);
  await contacto(oculto, pedido);
  const primera = await ficha(oculto, pedido);
  await registrarDecision(
    oculto,
    decidir(pedido, (await comprobarConflictos(oculto, pedido)).revision),
  );
  expect(await ver()).toEqual(inicial);
  await ficha(oculto, pedido, primera.version, "Nombre sustituido");
  await sql("UPDATE claves_documentos SET clave=$1 WHERE expediente_id=ANY($2)", [
    Buffer.alloc(32),
    [reservado.id, m.id],
  ]);
  expect(await ver()).toEqual(inicial);
  await respuesta(post(m.cuenta, reservado.id, { accion: "comprobar", ...pedido }), 404);
  await sql("UPDATE expedientes SET compartido=true WHERE id=$1", [reservado.id]);
  expect(await ver()).toEqual(inicial);
  await registrarDecision(a, decidir(q, inicial.revision));
  expect(await t.filas()).toHaveLength(1);
});

test("una palabra completa de una ficha autorizada avisa por nombre y su cambio invalida la revisión", async () => {
  const { cuenta, id, q, filas } = await caso();
  const otro = await crearExpediente(cuenta, { nombre: "Archivo sintético" });
  const pasado = { cuenta, expediente: otro.id };
  const peticion = consulta(otro);
  const anterior = await ficha(pasado, peticion, null, "Sol Prado");
  const pedido: Consulta = {
    ...q,
    interviniente: { papel: "cliente", nombre: "Sol", documento: null, grupo: null },
  };
  const comprobar = () => respuesta(post(cuenta, id, { accion: "comprobar", ...pedido }), 200);

  const vista = await comprobar();
  expect(vista).toEqual({ aviso: posible("nombre"), revision: huella });

  await ficha(pasado, peticion, anterior.version, "Solana Prado");
  const actual = await comprobar();
  expect(actual).toEqual({ aviso: obligatorio, revision: huella });
  expect(actual.revision).not.toBe(vista.revision);
  await respuesta(post(cuenta, id, { accion: "decidir", ...decidir(pedido, vista.revision) }), 409);
  expect(await filas()).toHaveLength(0);
}, 30_000);

test("antecedente autorizado antiguo y cerrado, cambios de versión y retirada de la asignación", async () => {
  const t = await caso();
  const m = await caso();
  await miembro(t.despacho, m.cuenta);
  const compartir = (id: string) =>
    modificarExpediente(t.cuenta, id, { accion: "compartir", compartido: true });
  const q = consulta(await compartir(t.id));
  const a = { cuenta: m.cuenta, expediente: t.id };
  const previa = await comprobarConflictos(a, q);
  const otro = await crearExpediente(t.cuenta, { nombre: "Archivo" });
  const pasado = { cuenta: t.cuenta, expediente: otro.id };
  const peticion = consulta(await compartir(otro.id));
  const anterior = await ficha(pasado, peticion);
  await sql("UPDATE expedientes SET creado='1999-01-01', cerrado=true WHERE id=$1", [otro.id]);
  const vista = await comprobarConflictos(a, q);
  expect(vista).toEqual({ aviso: posible("nombre", "representante"), revision: huella });
  expect(vista.revision).not.toBe(previa.revision);
  await ficha(pasado, peticion, anterior.version);
  const actual = await comprobarConflictos(a, q);
  expect(actual.aviso).toEqual(vista.aviso);
  expect(actual.revision).not.toBe(vista.revision);
  await respuesta(post(m.cuenta, t.id, { accion: "decidir", ...decidir(q, vista.revision) }), 409);
  await modificarExpediente(t.cuenta, otro.id, {
    accion: "compartir",
    compartido: true,
    miembros: [],
    accesoEsperado: peticion.accesoEsperado,
  });
  expect(await comprobarConflictos(a, q)).toEqual(previa);
  await respuesta(post(m.cuenta, t.id, { accion: "decidir", ...decidir(q, actual.revision) }), 409);
  await modificarExpediente(t.cuenta, t.id, { accion: "compartir", compartido: false });
  await respuesta(post(m.cuenta, t.id, { accion: "decidir", ...decidir(q, previa.revision) }), 404);
  expect(await t.filas()).toEqual([]);
});

test("rechaza datos extra, sesión u origen ajenos, alcance obsoleto y cambios en la consulta", async () => {
  const { cuenta, id, asunto, q, filas, comprobar } = await caso();
  const ajeno = await caso();
  const d = decidir(q, (await comprobar()).revision);
  const c = { accion: "comprobar", ...q };
  const alta = { accion: "decidir", ...d };
  await respuesta(post(null, id, c), 401);
  await respuesta(post(cuenta, id, alta, "https://ajeno.test"), 403);
  await respuesta(post(cuenta, randomUUID(), alta), 404);
  await respuesta(post(ajeno.cuenta, id, alta), 404);
  await respuesta(post(cuenta, ajeno.id, alta), 404);
  await respuesta(post({ ...cuenta, correo: "distinto@ejemplo.test" }, id, alta), 404);
  await expect(registrarDecision({ ...asunto, cuenta: ajeno.cuenta }, d)).rejects.toBeInstanceOf(
    RecursoAusente,
  );
  for (const invalido of [
    { ...c, accion: "consulta" },
    { ...c, despacho_id: ajeno.despacho },
    { ...c, revision: d.revision },
    { ...c, sinTerceros: false },
    { ...c, accesoEsperado: "x" },
    { ...c, compartidoEsperado: 1 },
    { ...c, interviniente: { ...persona, nombre: "SL" } },
    { ...c, interviniente: { ...persona, direccion: "x" } },
    { ...alta, confirmada: false },
    { ...alta, confirmada: undefined },
    { ...alta, decision: "otra" },
    { ...alta, referenciaEscrita: "x".repeat(121) },
    { ...alta, referenciaEscrita: "a\nb" },
    { ...alta, referenciaEscrita: undefined },
    { ...alta, actor: cuenta.id },
    { ...alta, revision: "a".repeat(63) },
    { ...alta, revision: "g".repeat(64) },
    { ...alta, revision: "a".repeat(65) },
    { ...alta, revision: "" },
  ])
    expect(await respuesta(post(cuenta, id, invalido), 400)).toEqual({
      message: "Revise los datos de la comprobación.",
    });
  await expect(registrarDecision(asunto, { ...d, referenciaEscrita: " " })).rejects.toThrow();
  for (const desfasada of [
    { ...c, compartidoEsperado: true },
    { ...alta, accesoEsperado: randomUUID() },
    { ...alta, interviniente: { ...persona, nombre: "Nueva Identidad" } },
    { ...alta, revision: "b".repeat(64) },
  ])
    await respuesta(post(cuenta, id, desfasada), 409);
  expect(await filas()).toEqual([]);
  expect(await ajeno.filas()).toEqual([]);
});

test("el bloqueo consume la vista una sola vez incluso con dos confirmaciones simultáneas", async () => {
  const { cuenta, id, q, comprobar, filas } = await caso();
  const d = decidir(q, (await comprobar()).revision);
  const confirmar = (decision: string) =>
    post(cuenta, id, { ...d, accion: "decidir", decision, referenciaEscrita: null });
  const resultados = await Promise.all([confirmar("aceptar"), confirmar("rechazar")]);
  expect(resultados.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(await filas()).toHaveLength(1);
  expect(
    (await sql("SELECT detalle FROM actividad WHERE expediente_id=$1", [id])).rows,
  ).toHaveLength(2);
  expect((await confirmar("aceptar")).status).toBe(409);
});

test("un sobre trasplantado y una clave ausente detienen ambas operaciones sin divulgar excepciones", async () => {
  const { id, cuenta, asunto, q, comprobar, despacho, filas } = await caso();
  const decision = await registrarDecision(asunto, decidir(q, (await comprobar()).revision));
  const d = decidir(q, (await comprobar()).revision);
  await sql("UPDATE decisiones_conflicto SET id=gen_random_uuid() WHERE despacho_id=$1 AND id=$2", [
    despacho,
    decision.id,
  ]);
  const fallo = await respuesta(post(cuenta, id, { accion: "comprobar", ...q }), 503);
  expect(fallo).toEqual({ message: "No se ha podido abrir el expediente. Vuelva a intentarlo." });
  expect(await respuesta(post(cuenta, id, { accion: "decidir", ...d }), 503)).toEqual(fallo);
  expect(await filas()).toHaveLength(1);
  await sql("DELETE FROM claves_documentos WHERE expediente_id=$1", [id]);
  expect(await respuesta(post(cuenta, id, { accion: "comprobar", ...q }), 503)).toEqual(fallo);
  expect((await sql("SELECT 1 FROM claves_documentos WHERE expediente_id=$1", [id])).rows).toEqual(
    [],
  );
});

test("la actividad y la decisión se revierten juntas", async () => {
  const { id, cuenta, q, filas, comprobar } = await caso();
  const vista = await comprobar();
  await sql(`ALTER TABLE actividad ADD CONSTRAINT fallo_actividad
    CHECK (detalle <> 'Registró una decisión de conflicto') NOT VALID`);
  try {
    await respuesta(post(cuenta, id, { accion: "decidir", ...decidir(q, vista.revision) }), 503);
    expect(await filas()).toEqual([]);
    expect(await comprobar()).toEqual(vista);
  } finally {
    await sql("ALTER TABLE actividad DROP CONSTRAINT fallo_actividad");
  }
});

test("si se está cambiando otro asunto autorizado se pide revisar sin esperar al otro bloqueo", async () => {
  const { cuenta, id, comprobar, q, filas } = await caso();
  const otro = await crearExpediente(cuenta, { nombre: "En edición" });
  const vista = await comprobar();
  await transaccion(async (c) => {
    await c.query("SELECT id FROM expedientes WHERE id=$1 FOR UPDATE", [otro.id]);
    expect(
      await respuesta(post(cuenta, id, { accion: "decidir", ...decidir(q, vista.revision) }), 409),
    ).toEqual({ message: "La revisión ha cambiado. Vuelva a comprobar." });
  });
  expect(await filas()).toEqual([]);
});

test("incluso sin coincidencias la revisión vincula acceso, fuente y bytes de cada versión autorizada", async () => {
  const { asunto, id, cuenta, despacho, q, comprobar } = await caso();
  const f = await ficha(asunto, q, null, "Otro nombre");
  const vista = await comprobar();
  expect(vista.aviso).toEqual(obligatorio);
  const fila = (
    await sql(
      `SELECT k.clave,encode(sha256(a.ficha_cifrada),'hex') AS resumen
    FROM fichas_asunto a JOIN claves_documentos k USING(expediente_id) WHERE expediente_id=$1`,
      [id],
    )
  ).rows[0];
  const subclave = createHmac("sha256", fila.clave).update("conflictos/v1/revision").digest();
  const versiones = [[id, q.accesoEsperado, "asunto", f.version, fila.resumen]];
  expect(vista.revision).toBe(
    createHmac("sha256", subclave)
      .update(
        JSON.stringify([
          "conflictos/v1",
          despacho,
          id,
          cuenta.id,
          q,
          versiones,
          obligatorio,
          "Revisión interna necesaria",
        ]),
      )
      .digest("hex"),
  );
  await contacto(asunto, q);
  await respuesta(post(cuenta, id, { accion: "decidir", ...decidir(q, vista.revision) }), 409);
  await sql("UPDATE clientes SET ficha_cifrada=$1 WHERE despacho_id=$2 AND expediente_id=$3", [
    Buffer.alloc(32),
    despacho,
    id,
  ]);
  await respuesta(post(cuenta, id, { accion: "comprobar", ...q }), 503);
});

test("los cinco papeles de D1 y decisiones de otro profesional cuentan solo mientras son accesibles", async () => {
  const t = await caso();
  const m = await caso();
  await miembro(t.despacho, m.cuenta);
  const destino = await modificarExpediente(t.cuenta, t.id, {
    accion: "compartir",
    compartido: true,
  });
  const a = { cuenta: m.cuenta, expediente: t.id };
  const otro = await crearExpediente(t.cuenta, { nombre: "Consulta antigua" });
  const anterior = { cuenta: t.cuenta, expediente: otro.id };
  const papeles = ["cliente", "contrario", "procurador", "perito", "otro"] as const;
  const partes = papeles.map((papel, i) => ({ papel, nombre: "Ejemplo " + i, clienteId: null }));
  await guardarFicha(t.cuenta, otro.id, {
    ...alcance(otro),
    version: null,
    datos: { organo: "", procedimiento: "", cuantiaCentimos: null, partes, cuestiones: [] },
  });
  const p = consulta(otro);
  const { revision } = await comprobarConflictos(anterior, p);
  await registrarDecision(anterior, {
    ...decidir(p, revision),
    decision: "rechazar",
    referenciaEscrita: null,
  });
  const q = consulta(destino);
  const sinAcceso = await comprobarConflictos(a, q);
  expect(sinAcceso.aviso).toEqual(obligatorio);
  await modificarExpediente(t.cuenta, otro.id, { accion: "compartir", compartido: true });
  for (const { nombre } of partes) {
    const interviniente: Interviniente = {
      papel: "contrario",
      nombre,
      grupo: null,
      documento: null,
    };
    expect((await comprobarConflictos(a, { ...q, interviniente })).aviso).toEqual(
      posible("nombre"),
    );
  }
  expect((await comprobarConflictos(a, q)).aviso).toEqual(
    posible("documento", "nombre", "grupo", "representante"),
  );
  await sql("DELETE FROM claves_documentos WHERE expediente_id=$1", [otro.id]);
  await expect(comprobarConflictos(a, q)).rejects.toThrow("Falta la clave del antecedente.");
  await respuesta(post(m.cuenta, t.id, { accion: "comprobar", ...q }), 503);
  await modificarExpediente(t.cuenta, otro.id, { accion: "compartir", compartido: false });
  expect(await comprobarConflictos(a, q)).toEqual(sinAcceso);
});

test("un fallo SQL distinto de la contención da 503 y no se confunde con un cambio de acceso", async () => {
  const { cuenta, id, q } = await caso();
  await sql("ALTER TABLE decisiones_conflicto RENAME TO decisiones_en_prueba");
  try {
    expect(await respuesta(post(cuenta, id, { ...q, accion: "comprobar" }), 503)).toEqual({
      message: "No se ha podido abrir el expediente. Vuelva a intentarlo.",
    });
  } finally {
    await sql("ALTER TABLE decisiones_en_prueba RENAME TO decisiones_conflicto");
  }
});
