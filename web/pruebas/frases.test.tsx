// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Retiradas } from "../componentes/chat/Frases";

test("Frase retirada se presenta plegada y con su motivo (solo tipo de audit.ts, sin caso observado)", () => {
  render(
    <Retiradas
      frases={[{ kind: "removed", text: "Frase del caso de tipo", reason: "cita_no_literal" }]}
    />,
  );
  const resumen = screen.getByText(/Frase retirada/);
  const elemento = resumen.closest("details");
  expect(elemento?.open).toBe(false);
  resumen.click();
  expect(elemento?.open).toBe(true);
  expect(elemento?.textContent).toMatch(/la cita no coincide con el texto del BOE/i);
  expect(screen.queryByText("Cita literal comprobada")).toBeNull();
});
