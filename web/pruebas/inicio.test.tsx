// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Inicio } from "../componentes/Inicio";

test("un ejemplo escribe una pregunta editable sin enviarla", () => {
  let consulta = "";
  render(
    <Inicio
      elegir={(texto) => {
        consulta = texto;
      }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /alquiler/i }));
  expect(consulta).toMatch(/¿.*vivienda.*\?/);
});
