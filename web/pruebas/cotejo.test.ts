import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { unlink } from "node:fs/promises";
import { afterAll, beforeAll, expect, test } from "vitest";
import { repositorioDocumentos } from "../lib/documentos";
import { transaccion } from "../lib/bd/conexion";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { mensajePropio } from "./mensaje";
import { imagenDePrueba, pdfDePrueba } from "./archivos";
import { conAsunto, permisoDePrueba } from "./integraciones";

const repo = repositorioDocumentos();
const huella = (datos: Buffer) => createHash("sha256").update(datos).digest("hex");
let limpiar: (() => Promise<void>) | undefined;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(() => limpiar?.());

test("una misma copia se coteja como adjunto y como subida directa y conserva las dos posiciones", async () => {
  const { asunto, alcance } = await conAsunto();
  const pdf = await pdfDePrueba();
  const archivo = mensajePropio([pdf, pdf]);
  const datos = { ...alcance, titulo: "Carta propia", sinTerceros: true as const };
  const correo = (await repo.guardarCorreo(asunto, datos, archivo)).ficha;
  const [doc] = await repo.listar(asunto);
  const origenes = [1, 2].map((orden) => ({
    servicio: "adjunto",
    orden,
    correo: "Carta propia",
    importado: correo.creado,
  }));
  const cotejar = () => repo.cotejar(asunto, "documento", doc.id);
  const original = await cotejar();
  expect(original).toEqual({
    id: doc.id,
    tipo: "documento",
    creado: doc.creado,
    tamano: pdf.length,
    sha256: huella(pdf),
    origenes,
    adjuntos: null,
  });
  const entrada = { ...alcance, titulo: "Otra copia" };
  expect((await repo.guardar(asunto, entrada, pdf)).nuevo).toBe(false);
  const siguiente = await cotejar();
  expect(siguiente.origenes).toEqual([
    ...origenes,
    { servicio: "local", importado: expect.any(String) },
  ]);
  await repo.guardar(asunto, entrada, pdf);
  expect(await cotejar()).toEqual(siguiente);
  const eml = await repo.cotejar(asunto, "correo", correo.id);
  expect(eml).toEqual({
    id: correo.id,
    tipo: "correo",
    creado: correo.creado,
    sha256: huella(archivo),
    tamano: archivo.length,
    origenes: [{ servicio: "local", importado: correo.creado }],
    adjuntos: 2,
  });
  expect(await repo.listar(asunto)).toEqual([doc]);
});

test("el registro de Drive y OneDrive conserva el servicio y la fecha sin revelar los identificadores", async () => {
  const { cuenta, asunto, alcance } = await conAsunto();
  const imagen = await imagenDePrueba();
  const datos = { ...alcance, titulo: null };
  process.env.WEB_GOOGLE_DRIVE = "1";
  process.env.WEB_ONEDRIVE = "1";
  try {
    const { ficha } = await repo.guardar(asunto, datos, imagen, {
      proveedor: "google",
      servicio: "drive",
      idExterno: randomUUID(),
      versionPermiso: await permisoDePrueba(cuenta.id, "drive"),
    });
    const desdeMicrosoft = {
      proveedor: "microsoft",
      servicio: "onedrive",
      idExterno: randomUUID(),
      versionPermiso: await permisoDePrueba(cuenta.id, "onedrive"),
      venceGraph: new Date(Date.now() + 60000),
    } as const;
    await repo.guardar(asunto, datos, imagen, desdeMicrosoft);
    await repo.guardar(asunto, datos, imagen, desdeMicrosoft);
    const r = await repo.cotejar(asunto, "documento", ficha.id);
    expect(r.origenes).toEqual([
      { servicio: "drive", importado: ficha.creado },
      { servicio: "onedrive", importado: expect.any(String) },
    ]);
    expect(JSON.stringify(r)).not.toContain(desdeMicrosoft.idExterno);
  } finally {
    process.env.WEB_GOOGLE_DRIVE = "0";
    process.env.WEB_ONEDRIVE = "0";
  }
});

test("un archivo antiguo sin vía de entrada registrada no se presenta como subida directa", async () => {
  const { asunto, alcance } = await conAsunto();
  const { ficha } = await repo.guardar(asunto, { ...alcance, titulo: null }, await imagenDePrueba());
  const cotejar = () => repo.cotejar(asunto, "documento", ficha.id);
  expect((await cotejar()).origenes).toEqual([{ servicio: "local", importado: ficha.creado }]);
  await transaccion((c) => c.query("UPDATE documentos SET primera_subida=NULL WHERE id=$1", [ficha.id]));
  expect((await cotejar()).origenes).toEqual([]);
});

test("un original ausente impide avalar la copia y el mensaje que lo adjunta", async () => {
  const { asunto, alcance } = await conAsunto();
  const otra = await conAsunto();
  const pdf = await pdfDePrueba();
  const datos = { ...alcance, titulo: null, sinTerceros: true as const };
  const { ficha } = await repo.guardarCorreo(asunto, datos, mensajePropio([pdf]));
  const [doc] = await repo.listar(asunto);
  const entradas = [
    ["correo", ficha.id],
    ["documento", doc.id],
  ] as const;
  for (const [tipo, id] of entradas) {
    await expect(repo.cotejar({ ...asunto, cuenta: otra.cuenta }, tipo, id)).rejects.toBeInstanceOf(
      RecursoAusente,
    );
    await expect(repo.cotejar(otra.asunto, tipo, id)).rejects.toBeInstanceOf(RecursoAusente);
  }
  await unlink(join(process.env.WEB_ALMACEN_DIR!, asunto.expediente, doc.id, huella(pdf)));
  for (const [tipo, id] of entradas)
    await expect(repo.cotejar(asunto, tipo, id)).rejects.toMatchObject({ estado: 409 });
});

test("un adjunto que no ocupa su posición en el mensaje impide validar el correo", async () => {
  const { asunto, alcance } = await conAsunto();
  const datos = { ...alcance, titulo: null, sinTerceros: true as const };
  const { ficha } = await repo.guardarCorreo(asunto, datos, mensajePropio([await pdfDePrueba()]));
  await transaccion((c) => c.query("UPDATE adjuntos_correo SET orden=2 WHERE correo_id=$1", [ficha.id]));
  await expect(repo.abrirCorreo(asunto, ficha.id)).rejects.toMatchObject({ estado: 409 });
  await expect(repo.cotejar(asunto, "correo", ficha.id)).rejects.toMatchObject({ estado: 409 });
});
test("cotejar tras importar el mismo mensaje de dos buzones distingue sus vías sin reenviar cabeceras", async () => {
  const { cuenta, asunto, alcance } = await conAsunto();
  const archivo = mensajePropio();
  const datos = { ...alcance, titulo: null, sinTerceros: true as const };
  const mensaje = /^Message-ID: (\S+)/m.exec(archivo.toString())![1];
  const { ficha } = await repo.guardarCorreo(asunto, datos, archivo);
  // Solo en el esquema desechable, reproducimos la procedencia de una copia ya cifrada.
  await transaccion(async (c) => {
    await c.query(
      `INSERT INTO origenes_correo (despacho_id,expediente_id,correo_id,servicio,id_externo,importado)
       SELECT despacho_id,expediente_id,id,'gmail',$2,creado FROM correos WHERE id=$1`,
      [ficha.id, randomUUID()],
    );
    await c.query("DELETE FROM origenes_correo WHERE correo_id=$1 AND servicio='local'", [ficha.id]);
  });
  process.env.WEB_OUTLOOK = "1";
  try {
    const copia = await repo.guardarCorreo(asunto, datos, archivo, {
      servicio: "outlook",
      mensaje,
      idExterno: randomUUID(),
      versionPermiso: await permisoDePrueba(cuenta.id, "outlook"),
    });
    expect(copia.nuevo).toBe(false);
  } finally {
    process.env.WEB_OUTLOOK = "0";
  }
  const fichas = await repo.listarCorreos(asunto);
  expect(fichas).toEqual([{ ...ficha, origenes: ["gmail", "outlook"] }]);
  const [unico] = fichas;
  expect((await repo.abrirCorreo(asunto, unico.id)).texto).toContain("Revisar el anexo");
  expect(JSON.stringify(fichas)).not.toContain(mensaje);
  const cotejo = await repo.cotejar(asunto, "correo", unico.id);
  expect(cotejo.origenes).toEqual([
    { servicio: "gmail", importado: unico.creado },
    { servicio: "outlook", importado: expect.any(String) },
  ]);
  expect(cotejo.adjuntos).toBe(0);
  expect(JSON.stringify(cotejo)).not.toMatch(/ejemplo.test|Revisión del anexo|cabecera|archivo@/i);
});
