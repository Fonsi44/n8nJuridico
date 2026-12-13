import { z } from "zod";
import { transaccion } from "../bd/conexion";
import { cuerpo, fallo, json, mismoOrigen } from "../http";
import { comprobarClave, protegerClave } from "./clave";
import { reservarCorreo } from "./identidad";
import { abrirSesion, type Cuenta } from "./sesion";

const credenciales = z.strictObject({
  correo: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  clave: z.string().min(12).max(128),
});
type Credenciales = z.infer<typeof credenciales>;

async function alta({ correo, clave }: Credenciales) {
  const protegida = await protegerClave(clave);
  return abrirSesion(async (cliente) => {
    await reservarCorreo(cliente, correo);
    const resultado = await cliente.query<Cuenta>(
      `INSERT INTO cuentas (correo, clave) VALUES ($1, $2)
       ON CONFLICT (correo) DO NOTHING RETURNING id, correo`,
      [correo, protegida],
    );
    const cuenta = resultado.rows[0];
    if (!cuenta) return null;
    const despacho = await cliente.query<{ id: string }>(
      "INSERT INTO despachos DEFAULT VALUES RETURNING id",
    );
    await cliente.query(
      "INSERT INTO miembros (despacho_id, cuenta_id, rol) VALUES ($1, $2, 'titular')",
      [despacho.rows[0].id, cuenta.id],
    );
    return cuenta;
  });
}

async function iniciar({ correo, clave }: Credenciales) {
  const resultado = await transaccion((cliente) =>
    cliente.query<Cuenta & { clave: string | null }>(
      "SELECT id, correo, clave FROM cuentas WHERE correo = $1",
      [correo],
    ),
  );
  const cuenta = resultado.rows[0];
  const coincide = await comprobarClave(clave, cuenta?.clave ?? undefined);
  if (!cuenta || !coincide) return null;
  // La derivación se hace sin retener la conexión. Comprobar de nuevo bajo
  // bloqueo impide crear otra sesión si la cuenta se retiró mientras tanto.
  return abrirSesion(async (cliente) => {
    const { rows } = await cliente.query<Cuenta>(
      "SELECT id, correo FROM cuentas WHERE id=$1 AND correo=$2 AND clave=$3 FOR SHARE",
      [cuenta.id, correo, cuenta.clave],
    );
    return rows[0] ?? null;
  });
}

export async function acceder(peticion: Request, accion: "alta" | "inicio") {
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  const datos = await cuerpo(peticion, credenciales);
  if (!datos) {
    return fallo("Indique un correo válido y una contraseña de entre 12 y 128 caracteres.");
  }
  try {
    const cuenta = accion === "alta" ? await alta(datos) : await iniciar(datos);
    if (cuenta) return json({ id: cuenta.id, correo: cuenta.correo }, accion === "alta" ? 201 : 200);
    if (accion === "alta") {
      return fallo("No se pudo crear la cuenta. Pruebe a iniciar sesión o use otro correo.", 409);
    }
    return fallo("Revise el correo y la contraseña e inténtelo de nuevo.", 401);
  } catch {
    return fallo("El acceso a la cuenta no está disponible. Inténtelo más tarde.", 503);
  }
}
