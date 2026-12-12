import { test, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { decodificar } from "../lib/chat/flujo";
import { leerBorrador } from "../lib/redaccion/borradores";
import { insertar } from "../lib/redaccion/escrito";
import { randomUUID, createHash } from "node:crypto";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto, permisoDePrueba } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import { guardarBorrador, borrarBorrador } from "../lib/redaccion/borradores";
import { nuevoEscrito, componer } from "../lib/redaccion/escrito";
import { huellaVista } from "../lib/redaccion/impresion";
import { leerWord } from "./exportados";
import { prepararEscrito } from "../lib/salidas/escrito";
import { peticionEscrito } from "../lib/salidas/contrato";
import { huellaFinal } from "../lib/salidas/huella";
import { SinConexion, RequiereRevision, CopiaExistente } from "../lib/salidas/errores";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { CambioDeAcceso } from "../lib/expedientes/escritura";
import { configurarPermiso, disponible, servicioDe } from "../lib/integraciones/servicios";
import { confirmarEnlace } from "../lib/salidas/enlace";
let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());

async function escritoGuardado() {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const escrito = nuevoEscrito();
  escrito.titulo = "Duración inicial";
  escrito.apartados[1][0].texto = "Revisar el plazo de la consulta.";
  const b = await guardarBorrador(cuenta, id, { version: null, escrito });
  const orden = {
    accion: "revisar" as const,
    servicio: "docs" as const,
    version: b!.version,
    nombre: "Consulta",
    accesoEsperado: acceso,
    compartidoEsperado: false,
    huella_vista: await huellaVista(componer(escrito, [])),
  };
  return { id, cuenta, orden, escrito };
}
test("la copia necesita permiso propio, limitado a archivos abiertos con la app o a su carpeta", async () => {
  const { orden } = await escritoGuardado();
  expect(peticionEscrito.safeParse(orden).success).toBe(true);
  for (const extra of [
    { nombre: "NUL" },
    { nombre: "./otro" },
    { nombre: "a/b" },
    { nombre: "a\\" },
    { nombre: "final." },
    { nombre: "a\nb" },
    { contenido: "no" },
    { url: "https://ejemplo.test" },
    { version: null },
    { servicio: "drive" },
    { accion: "enviar" },
    { aprobado: true },
  ])
    expect(peticionEscrito.safeParse({ ...orden, ...extra }).success).toBe(false);
  for (const [proveedor, servicio, alcance] of [
    ["google", "docs", "https://www.googleapis.com/auth/drive.file"],
    ["microsoft", "word", "https://graph.microsoft.com/Files.ReadWrite.AppFolder"],
  ] as const) {
    const s = servicioDe(proveedor, servicio)!;
    const u = new URL(
      configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(u.searchParams.get("scope")?.split(" ")).toEqual(
      proveedor === "google" ? ["openid", alcance] : ["openid", alcance, "offline_access"],
    );
    process.env["WEB_" + s.bandera.toUpperCase()] = "1";
    try {
      expect(disponible(s)).toBe(false);
    } finally {
      process.env["WEB_" + s.bandera.toUpperCase()] = "0";
    }
  }
});
test("la puerta recibe los mismos bytes de la versión revisada y ningún archivo o dato del asunto ajeno al escrito", async () => {
  const { cuenta, id, orden } = await escritoGuardado();
  const otro = await conAsunto();
  await expect(prepararEscrito(cuenta, id, orden)).rejects.toBeInstanceOf(SinConexion);
  await permisoDePrueba(cuenta.id, "docs");
  await permisoDePrueba(cuenta.id, "word");
  await expect(prepararEscrito(otro.cuenta, id, orden)).rejects.toBeInstanceOf(RecursoAusente);
  await expect(
    prepararEscrito(cuenta, id, { ...orden, accesoEsperado: randomUUID() }),
  ).rejects.toBeInstanceOf(CambioDeAcceso);
  await expect(
    prepararEscrito(cuenta, id, { ...orden, huella_vista: "0".repeat(64) }),
  ).rejects.toBeInstanceOf(RequiereRevision);
  const copia = await prepararEscrito(cuenta, id, orden);
  expect(copia.modo).toBe("crear");
  expect(copia.contenido.destino).toBe("application/vnd.google-apps.document");
  const word = await prepararEscrito(cuenta, id, { ...orden, servicio: "word" });
  expect(word.contenido.nombre).toBe("Consulta.docx");
  expect(word.contenido.destino).toBe("approot");
  expect(word.referencia).not.toBe(copia.referencia);
  expect(word.contenido.archivo).toEqual(copia.contenido.archivo);
  const { base64, sha256, tamano } = copia.contenido.archivo;
  const bytes = Buffer.from(base64, "base64");
  expect(bytes.length).toBe(tamano);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(sha256);
  const { cuerpo } = await leerWord(bytes);
  expect(cuerpo).toContain("Revisar el plazo de la consulta.");
  expect(cuerpo).not.toContain("Pruebas de importación");
  expect(cuerpo).not.toContain(cuenta.correo);
  expect(cuerpo).not.toContain(id);
  const r = await transaccion((c) =>
    c.query("SELECT docx_cifrado FROM borradores WHERE expediente_id=$1", [id]),
  );
  expect(r.rows[0].docx_cifrado.includes(Buffer.from(base64))).toBe(false);
  expect(r.rows[0].docx_cifrado.includes(bytes)).toBe(false);
  expect(huellaFinal(await prepararEscrito(cuenta, id, orden))).toBe(huellaFinal(copia));
  expect(huellaFinal(await prepararEscrito(cuenta, id, { ...orden, nombre: "Otra copia" }))).not.toBe(
    huellaFinal(copia),
  );
  const recurso = { expediente: id, origen: id, cuenta: cuenta.id, version: orden.version };
  await transaccion((c) => confirmarEnlace(c, recurso, copia, randomUUID(), huellaFinal(copia)));
  await expect(prepararEscrito(cuenta, id, orden)).rejects.toBeInstanceOf(CopiaExistente);
});
test("editar descarta el archivo preparado e invalida la revisión, y al borrar no queda la copia privada", async () => {
  const { id, cuenta, orden, escrito } = await escritoGuardado();
  await permisoDePrueba(cuenta.id, "docs");
  const primero = await prepararEscrito(cuenta, id, orden);
  escrito.apartados[0][0].texto = "Añadido al final de la revisión.";
  const siguiente = await guardarBorrador(cuenta, id, { escrito, version: orden.version });
  const r = await transaccion((c) =>
    c.query("SELECT docx_cifrado,huella_vista FROM borradores WHERE expediente_id=$1", [id]),
  );
  expect(r.rows).toEqual([{ docx_cifrado: null, huella_vista: null }]);
  await expect(prepararEscrito(cuenta, id, orden)).rejects.toBeInstanceOf(RequiereRevision);
  const nueva = { ...orden, version: siguiente!.version };
  await expect(prepararEscrito(cuenta, id, nueva)).rejects.toBeInstanceOf(RequiereRevision);
  const p = { ...nueva, huella_vista: await huellaVista(componer(escrito, [])) };
  const segundo = await prepararEscrito(cuenta, id, p);
  expect(segundo.contenido.archivo.sha256).not.toBe(primero.contenido.archivo.sha256);
  expect(segundo.referencia).toBe(primero.referencia);
  expect(await borrarBorrador(cuenta, id, nueva.version)).toBe(true);
  await expect(prepararEscrito(cuenta, id, p)).rejects.toBeInstanceOf(RequiereRevision);
});

test("cada versión crea una copia independiente y la actividad no la confunde con una actualización", async () => {
  const { cuenta, id, orden, escrito } = await escritoGuardado();
  await permisoDePrueba(cuenta.id, "docs");
  async function confirmar(p: typeof orden) {
    const v = await prepararEscrito(cuenta, id, p);
    expect(v.modo).toBe("crear");
    await transaccion((c) =>
      confirmarEnlace(
        c,
        { expediente: id, origen: id, cuenta: cuenta.id, version: p.version },
        v,
        randomUUID(),
        huellaFinal(v),
      ),
    );
  }
  await confirmar(orden);
  escrito.apartados[1][0].texto = "Cambio en la copia posterior.";
  const nueva = await guardarBorrador(cuenta, id, { escrito, version: orden.version });
  await confirmar({
    ...orden,
    version: nueva!.version,
    huella_vista: await huellaVista(componer(escrito, [])),
  });
  const r = await transaccion((c) =>
    c.query("SELECT detalle FROM actividad WHERE expediente_id=$1 ORDER BY fecha DESC LIMIT 2", [id]),
  );
  expect(r.rows).toHaveLength(2);
  expect(r.rows[1].detalle).toBe("Completó una exportación autorizada.");
  expect(r.rows[0].detalle).toBe(r.rows[1].detalle);
});
test("la copia exacta mantiene la cita y su referencia en la nota, sin la pregunta ni el identificador de consulta", async () => {
  const { cuenta, id, orden, escrito } = await escritoGuardado();
  await permisoDePrueba(cuenta.id, "word");
  const conversacion = randomUUID(),
    turno = randomUUID();
  const respuesta = decodificar()(readFileSync("fixtures/chat-respuesta.sse"));
  const pregunta = "Pregunta reservada del expediente";
  await transaccion(async (c) => {
    await c.query("INSERT INTO conversaciones(id,cuenta_id,remota,titulo) VALUES ($1,$2,$3,$4)", [
      conversacion,
      cuenta.id,
      randomUUID(),
      pregunta,
    ]);
    await c.query("INSERT INTO turnos(id,conversacion_id,pregunta,respuesta) VALUES ($1,$2,$3,$4)", [
      turno,
      conversacion,
      pregunta,
      respuesta,
    ]);
    await c.query("INSERT INTO guardados(expediente_id,turno_id,autor_id) VALUES ($1,$2,$3)", [
      id,
      turno,
      cuenta.id,
    ]);
  });
  const { citas } = await leerBorrador(cuenta, id);
  const conCita = insertar(escrito, { apartado: 1, tramo: 0, posicion: 500 }, citas[0].id);
  const nuevo = await guardarBorrador(cuenta, id, { escrito: conCita, version: orden.version });
  const ordenNueva = {
    ...orden,
    servicio: "word" as const,
    version: nuevo!.version,
    huella_vista: await huellaVista(componer(conCita, citas)),
  };
  const v = await prepararEscrito(cuenta, id, ordenNueva);
  const { cuerpo, notas } = await leerWord(Buffer.from(v.contenido.archivo.base64, "base64"));
  expect(cuerpo).toContain(citas[0].literal);
  expect(notas).toContain("Copia actualizada el");
  expect(notas).toContain("BOE-A-2026-20823");
  for (const privado of [turno, conversacion, cuenta.correo, pregunta])
    expect(cuerpo + notas).not.toContain(privado);
  const desfasadas = citas.map((x) => ({ ...x, referencia: x.referencia + " · revisión pendiente" }));
  const huella_vista = await huellaVista(componer(conCita, desfasadas));
  await expect(prepararEscrito(cuenta, id, { ...ordenNueva, huella_vista })).rejects.toBeInstanceOf(
    RequiereRevision,
  );
});
