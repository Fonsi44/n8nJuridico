import { test, expect } from "vitest";
import { detectarCitas } from "../lib/documentos/citas";
import { resolverCita } from "../lib/boe/resolver";

test("al seleccionar el párrafo solo se utiliza la referencia normativa", async () => {
  const referencias = detectarCitas(
    "Anexo de lectura.\nConsulte el artículo 9 de la Ley 29/1994 sobre el plazo del alquiler.",
  );
  expect(referencias).toEqual([{ clase: "Ley", numero: "29/1994", articulo: "9" }]);
  expect((await resolverCita(referencias[0])).map((r) => r.ruta)).toEqual([
    "/normas/BOE-A-1994-26003?bloque=a9#articulo",
  ]);
});
test("el artículo 12 de la LOPDGDD se localiza por título y el 9 bis de la LAU no se confunde con el 9", async () => {
  const referencias = detectarCitas(
    "Art. 12 de la Ley Orgánica 3/2018 y artículo 9 bis de la Ley 29 / 1994.",
  );
  expect(referencias).toHaveLength(2);
  expect((await resolverCita(referencias[0]))[0].ruta).toContain("?bloque=a1-4");
  expect((await resolverCita(referencias[1]))[0].ruta).toContain("?bloque=a9-2");
  expect(detectarCitas("Artículo 9 sin otra referencia")).toEqual([]);
  expect(detectarCitas("artículo 38 del Real Decreto Legislativo 2/2015")).toEqual([
    { clase: "Real Decreto Legislativo", numero: "2/2015", articulo: "38" },
  ]);
  expect(detectarCitas("Se aplica la Ley 29/1994, según la Ley 29/1994.")).toEqual([
    { clase: "Ley", numero: "29/1994" },
  ]);
});
