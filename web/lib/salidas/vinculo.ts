import { z } from "zod";
import { solicitudRecordatorio } from "../agenda/contrato";

export const destinoReunion = z.enum(["meet", "teams"]);
export const consultaReunion = solicitudRecordatorio
  .omit({ titulo: true })
  .extend({ servicio: destinoReunion });
export type ConsultaReunion = z.infer<typeof consultaReunion>;

// Nunca se resuelve una URL ni se sigue su redirección. Solo se admite el
// enlace de incorporación del proveedor esperado, con el formato revisado.
const meet = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
const teams =
  /^https:\/\/teams\.microsoft\.com\/l\/meetup-join\/19%3[Aa]meeting_[A-Za-z0-9_-]{12,256}%40thread\.v2\/0\?context=([A-Za-z0-9%_-]{1,600})$/;
const datosContexto = z.strictObject({ Tid: z.guid(), Oid: z.guid() });
function esTeams(enlace: string) {
  const partes = teams.exec(enlace);
  if (!partes) return false;
  try {
    const texto = decodeURIComponent(partes[1]);
    const datos = datosContexto.parse(JSON.parse(texto));
    // Rechazar claves duplicadas y parámetros ajenos al contexto.
    return (
      JSON.stringify(datos) === texto || JSON.stringify({ Oid: datos.Oid, Tid: datos.Tid }) === texto
    );
  } catch {
    return false;
  }
}
const uri = z.string().max(1024);
export const vinculoReunion = z.discriminatedUnion("servicio", [
  z.strictObject({ servicio: z.literal("meet"), enlace: uri.regex(meet) }),
  z.strictObject({ servicio: z.literal("teams"), enlace: uri.refine(esTeams) }),
]);
export type VinculoReunion = z.infer<typeof vinculoReunion>;
