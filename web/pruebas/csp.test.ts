import { expect, test } from "vitest";
import { politicaReferente, politicaSeguridad } from "../lib/csp";

const directivas = (p: string) =>
  Object.fromEntries(p.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]));

test("sin Google Drive la política no menciona ningún host de Google", () => {
  const p = politicaSeguridad({ nonce: "n", desarrollo: false, googleDrive: false });
  expect(p).not.toMatch(/google|gstatic/);
  const d = directivas(p);
  expect(d["default-src"]).toEqual(["'self'"]);
  expect(d["frame-ancestors"]).toEqual(["'none'"]);
  expect(d["object-src"]).toEqual(["'none'"]);
});

test("con Google Drive solo se abren los hosts del Picker, sin comodines generales", () => {
  const d = directivas(politicaSeguridad({ nonce: "n", desarrollo: false, googleDrive: true }));
  expect(d["frame-src"]).toEqual(
    expect.arrayContaining(["https://docs.google.com", "https://content.googleapis.com"]),
  );
  expect(d["connect-src"]).toEqual(expect.arrayContaining(["'self'", "https://www.googleapis.com"]));
  expect(d["script-src"]).toContain("https://apis.google.com");
  for (const lista of Object.values(d)) expect(lista).not.toContain("*");
  expect(d["frame-ancestors"]).toEqual(["'none'"]);
});

test("el script lleva nonce y strict-dynamic, nunca unsafe-inline, y el modo desarrollo solo añade unsafe-eval", () => {
  const prod = directivas(politicaSeguridad({ nonce: "abc", desarrollo: false, googleDrive: true }));
  expect(prod["script-src"]).toEqual(expect.arrayContaining(["'nonce-abc'", "'strict-dynamic'"]));
  expect(prod["script-src"]).not.toContain("'unsafe-inline'");
  expect(prod["script-src"]).not.toContain("'unsafe-eval'");
  const dev = directivas(politicaSeguridad({ nonce: "abc", desarrollo: true, googleDrive: false }));
  expect(dev["script-src"]).toContain("'unsafe-eval'");
  expect(dev["script-src"]).not.toContain("'unsafe-inline'");
});

test("el referente solo se envía como origen cuando Google Drive necesita validar la clave del Picker", () => {
  expect(politicaReferente({ googleDrive: false })).toBe("no-referrer");
  expect(politicaReferente({ googleDrive: true })).toBe("strict-origin");
});

test("con OneDrive solo se permite enviar el formulario del selector a onedrive.live.com", () => {
  const sin = directivas(
    politicaSeguridad({ nonce: "n", desarrollo: false, googleDrive: false, oneDrive: false }),
  );
  expect(sin["form-action"]).toEqual(["'self'"]);
  const con = directivas(
    politicaSeguridad({ nonce: "n", desarrollo: false, googleDrive: false, oneDrive: true }),
  );
  expect(con["form-action"]).toEqual(["'self'", "https://onedrive.live.com"]);
  expect(con["frame-ancestors"]).toEqual(["'none'"]);
  expect(
    politicaSeguridad({ nonce: "n", desarrollo: false, googleDrive: false, oneDrive: true }),
  ).not.toMatch(/google/);
});
