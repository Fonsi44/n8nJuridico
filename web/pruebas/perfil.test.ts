import { expect, test } from "vitest";
import { identidadDePerfil, regresoPropio, sinCookieDeSesion } from "../lib/cuenta/perfil";

const CONSUMIDOR = "9188040d-6c67-4c5b-b112-36a304b66dad";

test("Google solo da por verificado el correo con email_verified verdadero", () => {
  const base = { sub: "123", email: "Ana@Ejemplo.Test" };
  expect(identidadDePerfil("google", { ...base, email_verified: true })).toEqual({
    proveedor: "google",
    sujeto: "123",
    correo: "ana@ejemplo.test",
    correoVerificado: true,
  });
  expect(identidadDePerfil("google", { ...base, email_verified: false })?.correoVerificado).toBe(false);
  expect(identidadDePerfil("google", base)?.correoVerificado).toBe(false);
  expect(identidadDePerfil("google", { ...base, email_verified: "true" })?.correoVerificado).toBe(false);
});

test("Microsoft verifica el correo de una cuenta personal pero no el de una organización por defecto", () => {
  const personal = { sub: "p", oid: "o", tid: CONSUMIDOR, email: "yo@outlook.test" };
  expect(identidadDePerfil("microsoft", personal)?.correoVerificado).toBe(true);
  const organizacion = { sub: "p", oid: "o", tid: "6fac7bef-dfeb-44d6-a616-259a78511813", email: "yo@bufete.test" };
  expect(identidadDePerfil("microsoft", organizacion)?.correoVerificado).toBe(false);
});

test("Microsoft acepta el correo de una organización solo con la prueba de dominio xms_edov", () => {
  const organizacion = { sub: "p", tid: "6fac7bef-dfeb-44d6-a616-259a78511813", email: "yo@bufete.test" };
  expect(identidadDePerfil("microsoft", { ...organizacion, xms_edov: true })?.correoVerificado).toBe(true);
  expect(identidadDePerfil("microsoft", { ...organizacion, xms_edov: "1" })?.correoVerificado).toBe(true);
  expect(identidadDePerfil("microsoft", { ...organizacion, xms_edov: false })?.correoVerificado).toBe(false);
});

test("el sujeto de Microsoft incluye el inquilino para que dos organizaciones no se confundan", () => {
  const a = identidadDePerfil("microsoft", { sub: "mismo", tid: "t1", email: "a@x.test" });
  const b = identidadDePerfil("microsoft", { sub: "mismo", tid: "t2", email: "a@x.test" });
  expect(a?.sujeto).not.toBe(b?.sujeto);
});

test("un perfil sin identificador o sin correo bien formado no produce identidad", () => {
  expect(identidadDePerfil("google", { email: "a@x.test" })).toBeNull();
  expect(identidadDePerfil("google", { sub: "1" })).toBeNull();
  expect(identidadDePerfil("google", { sub: "1", email: "no-es-correo" })).toBeNull();
  expect(identidadDePerfil("microsoft", { tid: "t", email: "a@x.test" })).toBeNull();
});

test("la respuesta de Auth.js pierde su cookie de sesión y conserva el resto", () => {
  const cabeceras = new Headers({ Location: "/mesa" });
  cabeceras.append("Set-Cookie", "authjs.session-token=secreto; Path=/; HttpOnly");
  cabeceras.append("Set-Cookie", "__Secure-authjs.session-token=secreto; Path=/; Secure");
  cabeceras.append("Set-Cookie", "authjs.state=; Path=/; Max-Age=0");
  const limpia = sinCookieDeSesion(new Response(null, { status: 302, headers: cabeceras }));
  const restantes = limpia.headers.getSetCookie();
  expect(restantes).toEqual(["authjs.state=; Path=/; Max-Age=0"]);
  expect(limpia.status).toBe(302);
  expect(limpia.headers.get("Location")).toBe("/mesa");
});

test("el regreso del proveedor se entrega como página propia para que la cookie Strict viaje en la navegación siguiente", async () => {
  const cabeceras = new Headers({ Location: "http://localhost:3100/mesa" });
  cabeceras.append("Set-Cookie", "__Host-cotejo=valor; Path=/; Secure; HttpOnly; SameSite=Strict");
  const pagina = regresoPropio(new Response(null, { status: 302, headers: cabeceras }), "http://localhost:3100");
  expect(pagina.status).toBe(200);
  expect(pagina.headers.getSetCookie()).toEqual(["__Host-cotejo=valor; Path=/; Secure; HttpOnly; SameSite=Strict"]);
  expect(pagina.headers.get("Location")).toBeNull();
  expect(pagina.headers.get("Content-Type")).toContain("text/html");
  expect(await pagina.text()).toContain('<meta http-equiv="refresh" content="0;url=/mesa">');
});

test("un destino de otro sitio no se convierte en página de regreso", () => {
  const externa = new Response(null, { status: 302, headers: { Location: "https://otro.test/mesa" } });
  expect(regresoPropio(externa, "http://localhost:3100").status).toBe(302);
});

test("una respuesta que no es redirección queda igual", () => {
  expect(regresoPropio(new Response("{}", { status: 200 }), "http://localhost:3100").status).toBe(200);
});
