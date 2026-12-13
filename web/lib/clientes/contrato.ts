import { z } from "zod";

export const correoCliente = z
  .string()
  .trim()
  .max(254)
  .pipe(z.email())
  .refine((v) => !v.includes("'"))
  .transform((v) => v.replace(/@(.+)$/, (_m, dominio: string) => "@" + dominio.toLowerCase()));
export const datosCliente = z.strictObject({
  nombre: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+$/u),
  correo: correoCliente,
});
export type DatosCliente = z.infer<typeof datosCliente>;
export const servicioContacto = z.enum(["people", "contactos"]);
export type ServicioContacto = z.infer<typeof servicioContacto>;
export const fuentes = { manual: "Manual", people: "Google", contactos: "Outlook" } as const;
const alcance = z.strictObject({ accesoEsperado: z.uuid(), compartidoEsperado: z.boolean() });
const permiso = alcance.extend({ usoAutorizado: z.literal(true), sinTerceros: z.literal(true) });
export type PermisoCliente = z.infer<typeof permiso>;
export const consultaCliente = permiso.extend({ servicio: servicioContacto, correo: correoCliente });
const seleccion = z
  .string()
  .min(40)
  .max(8192)
  .regex(/^[\w-]+$/);
export const vistaContacto = datosCliente.extend({ seleccion });
export type VistaContacto = z.infer<typeof vistaContacto>;
export const entradaCliente = z.discriminatedUnion("modo", [
  permiso.extend({ modo: z.literal("manual"), ...datosCliente.shape }),
  permiso.extend({ modo: z.literal("elegido"), seleccion }),
]);
export const quitarCliente = alcance.extend({ cliente: z.uuid() });
export type QuitarCliente = z.infer<typeof quitarCliente>;
export const fichaCliente = datosCliente.extend({
  id: z.uuid(),
  creado: z.iso.datetime(),
  origenes: z
    .array(
      z.strictObject({
        servicio: z.enum(["manual", "people", "contactos"]),
        importado: z.iso.datetime(),
      }),
    )
    .min(1),
  retirable: z.boolean(),
});
export type FichaCliente = z.infer<typeof fichaCliente>;
export type EntradaCliente = z.infer<typeof entradaCliente>;
export const rutaClientes = (id: string) => "/api/expedientes/" + id + "/clientes";
