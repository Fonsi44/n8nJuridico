import { volver } from "@/lib/integraciones/oauth";
export function GET(peticion: Request) {
  return volver(peticion, "google");
}
