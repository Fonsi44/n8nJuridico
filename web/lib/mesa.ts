import { historial } from "./chat/historial";
import type { Cuenta } from "./cuenta/sesion";
import { carpetas } from "./expedientes/permisos";

export async function perfilDe(cuenta: Cuenta) {
  const [registro, expedientes] = await Promise.all([historial(cuenta.id), carpetas(cuenta)]);
  return { correo: cuenta.correo, ...registro, expedientes };
}
export type Perfil = Awaited<ReturnType<typeof perfilDe>>;
