import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

const ESPERA_SEGUNDOS = 60;

export function entornoPostgres(cwd, env) {
  const enGitHub = env.GITHUB_ACTIONS === "true";
  const url = enGitHub ? env.DATABASE_URL
    : parseEnv(readFileSync(path.join(cwd, ".env.example"), "utf8")).DATABASE_URL;
  if (!url?.trim()) throw new Error("Falta DATABASE_URL para la verificación con Postgres");
  if (!enGitHub) asegurarPostgres(cwd, env);
  return { ...env, DATABASE_URL: url, N8N_VERIFICAR: "1", N8N_LIVE: "0" };
}

function asegurarPostgres(cwd, env) {
  // El pre-push verifica copias temporales. Comparte el servicio del checkout principal y su puerto.
  const resultado = spawnSync("docker-compose", [
    "-p", "n8njuridico", "--env-file", ".env.example", "-f", "docker-compose.yml",
    "up", "-d", "--wait", "--wait-timeout", String(ESPERA_SEGUNDOS), "db",
  ], {
    cwd, env, encoding: "utf8", timeout: 90_000, killSignal: "SIGKILL",
  });
  if (resultado.status === 0) return;
  const detalle = resultado.error?.message ?? resultado.stderr?.trim();
  throw new Error(
    `No se pudo levantar Postgres sano (espera del healthcheck: ${ESPERA_SEGUNDOS} s). ` +
    `Si Docker no responde, arranca colima y comprueba docker-compose.\n${detalle ?? ""}`,
  );
}
