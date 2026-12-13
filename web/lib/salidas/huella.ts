import { createHash } from "node:crypto";

// Se serializan objetos construidos por el servidor con campos y orden fijos.
export function huellaFinal(propuesta: object) {
  return createHash("sha256").update(JSON.stringify(propuesta), "utf8").digest("hex");
}
