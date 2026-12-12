import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { local } from "../lib/documentos/local";
import { huellaDe } from "../lib/documentos/almacen";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { imagenDePrueba } from "./archivos";
import { conAsunto } from "./integraciones";

let limpiar: (() => Promise<void>) | undefined;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(async () => {
  await limpiar?.();
});

test("el mismo original importado dos veces de distintos servicios conserva ambas procedencias y una sola copia", async () => {
  const { asunto, alcance } = await conAsunto();
  const bytes = await imagenDePrueba();
  const datos = { ...alcance, titulo: "Ejemplo" };
  const drive = { proveedor: "google", servicio: "drive", idExterno: randomUUID() } as const;
  const onedrive = { proveedor: "microsoft", servicio: "onedrive", idExterno: randomUUID() } as const;
  const { ficha } = await local.guardar(asunto, datos, bytes, drive);
  const repetido = await local.guardar(asunto, datos, bytes, onedrive);
  await local.guardar(asunto, datos, bytes, drive);
  expect(repetido).toEqual({ ficha, nuevo: false });
  const { rows } = await transaccion((c) =>
    c.query(
      "SELECT o.servicio,o.id_externo,o.importado,d.sha256 FROM origenes_documento o JOIN documentos d ON o.documento_id=d.id WHERE d.id=$1 ORDER BY o.servicio",
      [ficha.id],
    ),
  );
  expect(rows).toEqual(
    [drive, onedrive].map((o) => ({
      servicio: o.servicio,
      id_externo: o.idExterno,
      importado: expect.any(Date),
      sha256: huellaDe(bytes),
    })),
  );
  expect((await local.abrir(asunto, ficha.id)).bytes).toEqual(bytes);
});

test("si falla el registro del origen tampoco queda visible el documento o el alta en la actividad", async () => {
  const { asunto, alcance } = await conAsunto();
  await expect(
    local.guardar(asunto, { ...alcance, titulo: null }, await imagenDePrueba(), {
      proveedor: "microsoft",
      servicio: "onedrive",
      idExterno: "",
    }),
  ).rejects.toThrow();
  expect(await local.listar(asunto)).toEqual([]);
  expect(
    (
      await transaccion((c) =>
        c.query("SELECT id FROM actividad WHERE expediente_id=$1", [asunto.expediente]),
      )
    ).rowCount,
  ).toBe(1);
});
