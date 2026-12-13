import { NextRequest } from "next/server";
import { test, expect } from "vitest";
import { peticionRegistrada } from "../lib/cuenta/retorno";

const ip = "http://127.0.0.1:3100";
const local = "http://localhost:3100";
const ruta = "/api/auth/";
function entrada(origen: string, camino: string, formulario = false) {
  return new NextRequest(local + ruta + camino, {
    headers: { host: new URL(origen).host },
    ...(formulario ? { method: "POST", body: new URLSearchParams({ callbackUrl: "/mesa" }) } : {}),
  });
}

test.each([ip, local])(
  "la entrada de Google conserva el formulario y el origen de %s",
  async (origen) => {
    const peticion = peticionRegistrada(entrada(origen, "signin/google", true));
    expect(peticion?.url).toBe(origen + ruta + "signin/google");
    expect(peticion?.method).toBe("POST");
    expect(peticion?.headers.get("content-type")).toContain("application/x-www-form-urlencoded");
    expect((await peticion?.formData())?.get("callbackUrl")).toBe("/mesa");
  },
);

test.each([ip, local])(
  "el regreso de Google y la solicitud inicial mantienen la misma dirección de %s",
  (origen) => {
    for (const camino of ["callback/google?error=access_denied", "providers", "csrf"]) {
      const peticion = peticionRegistrada(entrada(origen, camino));
      expect(peticion?.url).toBe(origen + ruta + camino);
      expect(peticion?.method).toBe("GET");
    }
  },
);

test("Microsoft solo inicia y recibe la entrada en el nombre registrado", () => {
  for (const camino of ["signin/microsoft-entra-id", "callback/microsoft-entra-id"]) {
    expect(peticionRegistrada(entrada(ip, camino))).toBeNull();
    expect(peticionRegistrada(entrada(local, camino))?.url).toBe(local + ruta + camino);
  }
  expect(peticionRegistrada(entrada("http://localhost:3199", "providers"))).toBeNull();
});
