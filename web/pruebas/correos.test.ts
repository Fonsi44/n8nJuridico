import { randomUUID, createHash } from "node:crypto";
import { join } from "node:path";
import { readFile, readdir, unlink } from "node:fs/promises";
import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto } from "./integraciones";
import { mensajePropio } from "./mensaje";
import { pdfDePrueba } from "./archivos";
import { repositorioDocumentos } from "../lib/documentos";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { CambioDeAcceso } from "../lib/expedientes/escritura";
import { DocumentoInvalido } from "../lib/documentos/repositorio";
import { extraerTexto } from "../lib/correo/texto";
import { interpretarCorreo } from "../lib/correo/mime";
let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const repo = repositorioDocumentos();

test("el lector extrae el texto del correo codificado y devuelve solo el contenido de cada adjunto", async () => {
  const pdf = await pdfDePrueba();
  const datos = await interpretarCorreo(mensajePropio([pdf], true));
  expect(datos.asunto).toBe("Revisión del anexo");
  expect(datos.remitente).toContain("archivo@ejemplo.test");
  expect(datos.texto).toContain("Revisar el anexo de prueba.");
  expect(datos.adjuntos).toEqual([pdf]);
  expect(datos).not.toHaveProperty("html");
  expect(datos).not.toHaveProperty("headers");
  expect(datos.texto).not.toContain("<img");
  for (const invalido of [
    Buffer.alloc(0),
    pdf,
    Buffer.from("Una nota sin cabeceras"),
    mensajePropio(Array(11).fill(pdf)),
  ])
    await expect(interpretarCorreo(invalido)).rejects.toBeInstanceOf(DocumentoInvalido);
});
test("el original queda cifrado y deduplicado con un índice sin cabeceras ni nombres. El permiso sigue al expediente", async () => {
  const { cuenta, asunto, alcance } = await conAsunto();
  const otra = await conAsunto();
  const datos = { ...alcance, titulo: null, sinTerceros: true as const };
  const pdf = await pdfDePrueba();
  const original = mensajePropio([pdf, pdf]);
  const primero = await repo.guardarCorreo(asunto, datos, original);
  expect(primero.nuevo).toBe(true);
  expect(primero.ficha).toMatchObject({ titulo: null, adjuntos: 2, origenes: ["local"] });
  const id = primero.ficha.id;
  const repetido = await repo.guardarCorreo(asunto, { ...datos, titulo: "Distinto" }, original);
  expect(repetido).toEqual({ ...primero, nuevo: false });
  const raiz = join(process.env.WEB_ALMACEN_DIR!, asunto.expediente);
  const contenido = await readFile(join(raiz, id, sha(original)));
  expect(contenido.includes(Buffer.from("archivo@ejemplo.test"))).toBe(false);
  expect(await readdir(raiz)).toHaveLength(2);
  const fichas = await repo.listarCorreos(asunto);
  expect(fichas).toEqual([primero.ficha]);
  expect(JSON.stringify(fichas)).not.toContain("ejemplo.test");
  const { adjuntos, texto } = await repo.abrirCorreo(asunto, id);
  expect(texto).toContain("Revisar el anexo");
  expect(adjuntos).toHaveLength(2);
  expect(adjuntos[0].id).toBe(adjuntos[1].id);
  expect((await repo.abrir(asunto, adjuntos[0].id)).bytes).toEqual(pdf);
  expect(await repo.listar(asunto)).toHaveLength(1);
  const r = await transaccion((c) =>
    c.query("SELECT id_externo,servicio,importado FROM origenes_correo WHERE correo_id=$1", [id]),
  );
  expect(r.rows[0]).toMatchObject({
    servicio: "local",
    id_externo: sha(original),
    importado: expect.any(Date),
  });
  await expect(repo.listarCorreos({ ...asunto, cuenta: otra.cuenta })).rejects.toBeInstanceOf(
    RecursoAusente,
  );
  await expect(repo.abrirCorreo(otra.asunto, id)).rejects.toBeInstanceOf(RecursoAusente);
  await expect(
    repo.guardarCorreo({ ...asunto, cuenta: otra.cuenta }, datos, original),
  ).rejects.toBeInstanceOf(RecursoAusente);
  await expect(
    repo.guardarCorreo(asunto, { ...datos, accesoEsperado: randomUUID() }, original),
  ).rejects.toBeInstanceOf(CambioDeAcceso);
  expect(await repo.listarCorreos({ ...asunto, cuenta })).toHaveLength(1);
});
test("no hay mensaje ni primer archivo si falla el último adjunto o cambia el acceso", async () => {
  const { asunto, alcance } = await conAsunto();
  const datos = { ...alcance, sinTerceros: true as const, titulo: "Referencia de correo" };
  const original = mensajePropio([await pdfDePrueba(), Buffer.from("Otro tipo de archivo")]);
  await expect(repo.guardarCorreo(asunto, datos, original)).rejects.toBeInstanceOf(DocumentoInvalido);
  expect(await repo.listar(asunto)).toHaveLength(0);
  expect(await repo.listarCorreos(asunto)).toHaveLength(0);
  expect(await readdir(process.env.WEB_ALMACEN_DIR!)).not.toContain(asunto.expediente);
});
test("el cupo de documentos se comprueba sobre todo el lote antes de escribir", async () => {
  const { asunto, alcance } = await conAsunto();
  await transaccion((c) =>
    c.query(
      "INSERT INTO documentos(expediente_id,autor_id,formato,tamano,paginas,sha256) SELECT $1,$2,'pdf',100,1,lpad(i::text,64,'a') FROM generate_series(1,49) i",
      [asunto.expediente, asunto.cuenta.id],
    ),
  );
  const original = mensajePropio([
    await pdfDePrueba(),
    await pdfDePrueba({ info: { Title: "Segundo documento" } }),
  ]);
  await expect(
    repo.guardarCorreo(asunto, { ...alcance, sinTerceros: true, titulo: null }, original),
  ).rejects.toMatchObject({ estado: 413 });
  expect(await repo.listar(asunto)).toHaveLength(49);
  expect(await repo.listarCorreos(asunto)).toHaveLength(0);
  expect(await readdir(process.env.WEB_ALMACEN_DIR!)).not.toContain(asunto.expediente);
});

test("solo aparece el texto del HTML, con párrafos y entidades, sin atributos ni bloques no visibles", () => {
  const html =
    '<style>contenido</style><p>Uno &amp; dos</p><p><a href="https://ejemplo.test/">Enlace</a><img src="https://ejemplo.test/a.png"></p><script>contenido</script><div hidden>oculto</div>';
  expect(extraerTexto(html)).toBe("Uno & dos\nEnlace");
});

test("la lectura rechaza un enlace a un adjunto distinto aunque coincida el número de ficheros", async () => {
  const { asunto, alcance } = await conAsunto();
  const datos = { ...alcance, titulo: null, sinTerceros: true as const };
  const otro = await repo.guardar(
    asunto,
    { ...alcance, titulo: null },
    await pdfDePrueba({ info: { Title: "No es el adjunto" } }),
  );
  const { ficha } = await repo.guardarCorreo(asunto, datos, mensajePropio([await pdfDePrueba()]));
  await transaccion((c) =>
    c.query("UPDATE adjuntos_correo SET documento_id=$2 WHERE correo_id=$1", [ficha.id, otro.ficha.id]),
  );
  await expect(repo.abrirCorreo(asunto, ficha.id)).rejects.toMatchObject({ estado: 409 });
});

test("una cuota de entrada menor no impide abrir los originales ya incorporados", async () => {
  const { asunto, alcance } = await conAsunto();
  const permiso = { ...alcance, titulo: null, sinTerceros: true as const };
  const limite = process.env.WEB_LIMITE_DOCUMENTO_MB;
  const datos = mensajePropio()
    .toString()
    .replace("\r\n\r\n", "\r\n\r\n" + "Preámbulo\r\n".repeat(100000));
  const original = Buffer.from(datos);
  try {
    process.env.WEB_LIMITE_DOCUMENTO_MB = "2";
    const { ficha } = await repo.guardarCorreo(asunto, permiso, original);
    process.env.WEB_LIMITE_DOCUMENTO_MB = "1";
    await expect(repo.guardarCorreo(asunto, permiso, original)).rejects.toMatchObject({ estado: 413 });
    expect((await repo.abrirCorreo(asunto, ficha.id)).texto).toContain("Revisar el anexo");
  } finally {
    if (limite === undefined) delete process.env.WEB_LIMITE_DOCUMENTO_MB;
    else process.env.WEB_LIMITE_DOCUMENTO_MB = limite;
  }
});
test("un adjunto que falta en disco impide reutilizar su ficha o confirmar el lote", async () => {
  const { asunto, alcance } = await conAsunto();
  const permiso = { ...alcance, titulo: null, sinTerceros: true as const };
  const pdf = await pdfDePrueba(),
    original = mensajePropio([pdf]);
  const { ficha } = await repo.guardarCorreo(asunto, permiso, original);
  const [doc] = await repo.listar(asunto);
  await unlink(join(process.env.WEB_ALMACEN_DIR!, asunto.expediente, doc.id, sha(pdf)));
  await expect(repo.abrirCorreo(asunto, ficha.id)).rejects.toMatchObject({ estado: 409 });
  await expect(repo.guardarCorreo(asunto, permiso, original)).rejects.toMatchObject({ estado: 409 });
  await expect(repo.guardarCorreo(asunto, permiso, mensajePropio([pdf]))).rejects.toMatchObject({
    estado: 409,
  });
  await expect(repo.guardar(asunto, { ...alcance, titulo: null }, pdf)).rejects.toMatchObject({
    estado: 409,
  });
  expect(await repo.listarCorreos(asunto)).toHaveLength(1);
});
test("si Postgres rechaza el COMMIT, se retiran únicamente los ficheros nuevos del lote", async () => {
  const { asunto, alcance } = await conAsunto();
  const pdf = await pdfDePrueba();
  const { ficha } = await repo.guardar(asunto, { ...alcance, titulo: null }, pdf);
  const otro = await pdfDePrueba({ info: { Title: "Segundo documento de prueba" } });
  await transaccion((c) =>
    c.query(
      "CREATE TABLE destinos_permitidos (expediente_id uuid PRIMARY KEY); ALTER TABLE correos ADD CONSTRAINT destino_habilitado FOREIGN KEY(expediente_id) REFERENCES destinos_permitidos(expediente_id) DEFERRABLE INITIALLY DEFERRED NOT VALID",
    ),
  );
  try {
    await expect(
      repo.guardarCorreo(
        asunto,
        { ...alcance, titulo: null, sinTerceros: true },
        mensajePropio([pdf, otro]),
      ),
    ).rejects.toMatchObject({ code: "23503" });
    expect(await repo.listarCorreos(asunto)).toEqual([]);
    expect(await repo.listar(asunto)).toEqual([ficha]);
    expect(await readdir(join(process.env.WEB_ALMACEN_DIR!, asunto.expediente))).toEqual([ficha.id]);
    expect((await repo.abrir(asunto, ficha.id)).bytes).toEqual(pdf);
  } finally {
    await transaccion((c) =>
      c.query("ALTER TABLE correos DROP CONSTRAINT destino_habilitado; DROP TABLE destinos_permitidos"),
    );
  }
});
