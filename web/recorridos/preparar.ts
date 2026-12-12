import { loadEnvFile } from "node:process";
import type { FullConfig } from "@playwright/test";
import { prepararEsquema } from "../pruebas/aislamiento";
export default async function preparar(config: FullConfig) {
  loadEnvFile(".env.local");
  return prepararEsquema(config.metadata.esquema);
}
