import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { PoolClient } from "pg";
import { z } from "zod";
import { transaccion } from "../bd/conexion";
import { fallo, json } from "../http";
import { cifrar, descifrar } from "../integraciones/cifrado";
import {
  formatoCodigoRecuperacion,
  generarCodigosRecuperacion,
  regenerarCodigosRecuperacion,
  usarCodigoRecuperacion,
} from "./recuperacion";
import type { Cuenta } from "./sesion";
import { codificarBase32, decodificarBase32, verificarTotp } from "./totp";

const totp = z.string().regex(/^[0-9]{6}$/);
const recuperacion = z.string().regex(formatoCodigoRecuperacion);
const confirmacion = z.discriminatedUnion("accion", [
  z.strictObject({ accion: z.literal("confirmar"), codigo: totp }),
  z.strictObject({ accion: z.literal("recuperar"), codigo: recuperacion }),
  z.strictObject({ accion: z.literal("regenerar"), codigo: totp }),
  z.strictObject({
    accion: z.literal("reinscribir"),
    codigo: z.union([totp, recuperacion]),
  }),
]);
export const solicitudMfa = z.discriminatedUnion("accion", [
  z.strictObject({ accion: z.literal("preparar") }),
  ...confirmacion.options,
]);

export const invalida = () => fallo("Revise los datos del segundo factor.");
const rechazo = () => fallo("No se pudo verificar el acceso.", 401);
const limite = () => fallo("Demasiados intentos. Espere unos minutos.", 429);

export const nombreSesion = "__Host-cotejo";
export const nombreReto = "__Host-cotejo-mfa";
export const atributos = { path: "/", httpOnly: true, secure: true, sameSite: "strict" } as const;
type Almacen = Awaited<ReturnType<typeof cookies>>;

export function huella(valor: string) {
  return createHash("sha256").update(valor).digest("hex");
}

export function huellaActual(almacen: Almacen, nombre: string) {
  const valor = almacen.get(nombre)?.value;
  return valor && /^[A-Za-z0-9_-]{43}$/.test(valor) ? huella(valor) : null;
}

export function borrarCookie(almacen: Almacen, nombre: string) {
  almacen.set(nombre, "", { ...atributos, maxAge: 0, expires: new Date(0) });
}

function claveMfa() {
  const texto = process.env.WEB_MFA_KEY;
  const clave = Buffer.from(texto ?? "", "base64");
  if (
    clave.length !== 32 ||
    clave.toString("base64") !== texto ||
    clave.equals(Buffer.from(process.env.WEB_TOKEN_KEY ?? "", "base64"))
  )
    throw Error("Configuración de MFA no válida.");
  return clave;
}

async function actualizarVentana(c: PoolClient, id: string) {
  await c.query("SELECT cuenta_id FROM factores_mfa WHERE cuenta_id=$1 FOR UPDATE", [id]);
  await c.query(
    `UPDATE factores_mfa SET fallos=0, ventana_inicio=NULL
     WHERE cuenta_id=$1 AND ventana_inicio + interval '5 minutes' <= now()`,
    [id],
  );
}

export async function iniciarReto(obtener: (c: PoolClient) => Promise<Cuenta | null>) {
  claveMfa();
  const almacen = await cookies();
  const anterior = huellaActual(almacen, nombreSesion);
  const valor = randomBytes(32).toString("base64url");
  const creado = await transaccion(async (c) => {
    const cuenta = await obtener(c);
    if (!cuenta) return false;
    await c.query("INSERT INTO factores_mfa (cuenta_id) VALUES ($1) ON CONFLICT DO NOTHING", [
      cuenta.id,
    ]);
    await actualizarVentana(c, cuenta.id);
    await c.query("DELETE FROM retos_mfa WHERE cuenta_id=$1 AND vence<=now()", [cuenta.id]);
    await c.query(
      "INSERT INTO retos_mfa (huella, cuenta_id, vence) VALUES ($1,$2,now()+interval '5 minutes')",
      [huella(valor), cuenta.id],
    );
    // No mezclar la identidad de una sesión anterior con el nuevo acceso en este navegador.
    if (anterior) await c.query("DELETE FROM sesiones WHERE huella=$1", [anterior]);
    return true;
  });
  if (creado) {
    if (anterior) borrarCookie(almacen, nombreSesion);
    almacen.set(nombreReto, valor, { ...atributos, maxAge: 300 });
  }
  return creado;
}

type Estado = Cuenta & {
  alta: Buffer | null;
  factor: Buffer | null;
  ultimo: string | null;
  fallos: number;
  ahora: Date;
};

// Mismo orden que en la retirada. Tras esperar el bloqueo de la cuenta hay que
// volver a leer el reto y el factor: otra confirmación puede haberlos cambiado.
async function bloquear(c: PoolClient, reto: string) {
  const { rows } = await c.query<Cuenta>(
    `SELECT c.id, c.correo FROM cuentas c JOIN retos_mfa r ON r.cuenta_id=c.id
     WHERE r.huella=$1 FOR UPDATE OF c`,
    [reto],
  );
  if (!rows[0]) return rechazo();
  await actualizarVentana(c, rows[0].id);
  const estado = await c.query<Estado>(
    `SELECT c.id, c.correo, r.semilla_cifrada AS alta, f.semilla_cifrada AS factor,
            f.ultimo, f.fallos, clock_timestamp() AS ahora
     FROM cuentas c JOIN retos_mfa r ON r.cuenta_id=c.id
     JOIN factores_mfa f ON f.cuenta_id=c.id JOIN miembros m ON m.cuenta_id=c.id
     WHERE c.id=$1 AND r.huella=$2 AND r.vence>clock_timestamp()
     LIMIT 1 FOR UPDATE OF r FOR SHARE OF m`,
    [rows[0].id, reto],
  );
  const actual = estado.rows[0];
  if (!actual) return rechazo();
  if (actual.fallos >= 5) return limite();
  return actual;
}

function contextoAlta({ id, factor }: Estado, reto: string) {
  return (factor ? "mfa:reinscripcion:" : "mfa:alta:") + id + ":" + reto;
}

async function altaPendiente(c: PoolClient, reto: string, estado: Estado, clave: Buffer) {
  const modo = estado.factor ? "reinscribir" : "alta";
  const contexto = contextoAlta(estado, reto);
  if (estado.alta) return json({ modo, semilla: descifrar(estado.alta, clave, contexto) });
  const semilla = codificarBase32(randomBytes(20));
  await c.query("UPDATE retos_mfa SET semilla_cifrada=$1 WHERE huella=$2", [
    cifrar(semilla, clave, contexto),
    reto,
  ]);
  return json({ modo, semilla });
}

export async function prepararAlta() {
  const reto = huellaActual(await cookies(), nombreReto);
  if (!reto) return rechazo();
  const clave = claveMfa();
  return transaccion(async (c) => {
    const estado = await bloquear(c, reto);
    if (estado instanceof Response) return estado;
    if (estado.factor && !estado.alta) return json({ modo: "verificar" });
    return altaPendiente(c, reto, estado, clave);
  });
}

// El rechazo es un resultado normal de la transacción para que el fallo se confirme.
async function registrarFallo(c: PoolClient, id: string) {
  const { rows } = await c.query<{ fallos: number }>(
    `UPDATE factores_mfa SET fallos=fallos+1, ventana_inicio=coalesce(ventana_inicio,now())
     WHERE cuenta_id=$1 RETURNING fallos`,
    [id],
  );
  return rows[0].fallos >= 5 ? limite() : rechazo();
}

type Resultado = { respuesta: Response; cuenta?: Cuenta };

export async function confirmarReto(
  c: PoolClient,
  reto: string | null,
  entrada: unknown,
): Promise<Resultado> {
  const datos = confirmacion.safeParse(entrada);
  if (!datos.success) return { respuesta: invalida() };
  if (!reto) return { respuesta: rechazo() };
  const clave = claveMfa();
  const estado = await bloquear(c, reto);
  if (estado instanceof Response) return { respuesta: estado };
  const { id, factor } = estado;
  if (!factor || estado.alta) return confirmarAlta(c, reto, estado, clave, datos.data);

  const { accion, codigo } = datos.data;
  const valida = formatoCodigoRecuperacion.test(codigo)
    ? await usarCodigoRecuperacion(c, id, codigo)
    : await verificarFactor(c, estado, factor, clave, codigo);
  if (!valida) return { respuesta: await registrarFallo(c, id) };
  if (accion === "reinscribir") {
    // Esta transacción consume la prueba incluso si el reto se abandona después.
    await c.query("DELETE FROM retos_mfa WHERE cuenta_id=$1 AND huella<>$2", [id, reto]);
    return { respuesta: await altaPendiente(c, reto, estado, clave) };
  }
  const codigos = accion === "regenerar" ? await regenerarCodigosRecuperacion(c, id) : undefined;
  return completarReto(c, estado, codigos);
}

async function completarReto(
  c: PoolClient,
  { id, correo }: Estado,
  codigosRecuperacion?: string[],
): Promise<Resultado> {
  await c.query("DELETE FROM retos_mfa WHERE cuenta_id=$1", [id]);
  const cuenta = { id, correo };
  return {
    cuenta,
    respuesta: json(codigosRecuperacion ? { ...cuenta, codigosRecuperacion } : cuenta),
  };
}

async function verificarFactor(
  c: PoolClient,
  { id, ultimo, ahora }: Estado,
  factor: Buffer,
  clave: Buffer,
  codigo: string,
) {
  const semilla = descifrar(factor, clave, "mfa:factor:" + id);
  const paso = verificarTotp(
    decodificarBase32(semilla),
    codigo,
    ahora,
    ultimo === null ? null : BigInt(ultimo),
  );
  if (paso === null) return false;
  await c.query("UPDATE factores_mfa SET ultimo=$1 WHERE cuenta_id=$2", [paso, id]);
  return true;
}

async function confirmarAlta(
  c: PoolClient,
  reto: string,
  estado: Estado,
  clave: Buffer,
  { accion, codigo }: z.infer<typeof confirmacion>,
): Promise<Resultado> {
  const { id, alta, ahora } = estado;
  // Durante la sustitución no se contrasta ni se consume otra prueba del factor viejo.
  if (!alta || accion !== "confirmar") {
    return { respuesta: estado.factor ? rechazo() : await registrarFallo(c, id) };
  }
  const semilla = descifrar(alta, clave, contextoAlta(estado, reto));
  // El intervalo del factor anterior no pertenece a esta semilla.
  const paso = verificarTotp(decodificarBase32(semilla), codigo, ahora, null);
  if (paso === null) return { respuesta: await registrarFallo(c, id) };
  await c.query("UPDATE factores_mfa SET semilla_cifrada=$1, ultimo=$2 WHERE cuenta_id=$3", [
    cifrar(semilla, clave, "mfa:factor:" + id),
    paso,
    id,
  ]);
  await c.query("DELETE FROM sesiones WHERE cuenta_id=$1", [id]);
  const codigos = estado.factor
    ? await regenerarCodigosRecuperacion(c, id)
    : await generarCodigosRecuperacion(c, id);
  return completarReto(c, estado, codigos);
}
