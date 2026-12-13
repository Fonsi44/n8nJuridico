import { acceder } from "../../../lib/cuenta/acceso";

export async function POST(peticion: Request) {
  return acceder(peticion, "alta");
}
