// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Ejemplos } from "../componentes/Inicio";

test("un ejemplo escribe una pregunta editable sin enviarla", () => {
  let consulta = "";
  render(
    <Ejemplos
      elegir={(texto) => {
        consulta = texto;
      }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /alquiler/i }));
  expect(consulta).toMatch(/¿.*vivienda.*\?/);
});
