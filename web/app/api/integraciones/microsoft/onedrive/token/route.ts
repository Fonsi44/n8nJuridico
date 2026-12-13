import { paraSelector } from "@/lib/integraciones/oauth";
export function POST(peticion: Request) {
  return paraSelector(peticion, "microsoft", "onedrive");
}
