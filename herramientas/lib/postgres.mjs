import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

const ESPERA_SEGUNDOS = 60;
const COMPOSE = ["-p", "n8njuridico", "--env-file", ".env.example", "-f", "docker-compose.yml"];

export function entornoPostgres(cwd, env) {
  const enGitHub = env.GITHUB_ACTIONS === "true";
  const url = enGitHub ? env.DATABASE_URL : leerUrl(cwd, ".env.example");
  if (!url?.trim()) throw new Error("Falta DATABASE_URL para la verificación con Postgres");
  const DATABASE_URL = enGitHub ? url : crearTemporal(cwd, env, new URL(url));
  return { ...env, DATABASE_URL, N8N_VERIFICAR: "1", N8N_LIVE: "0" };
}

function leerUrl(cwd, archivo) {
  try {
    return parseEnv(readFileSync(path.join(cwd, archivo), "utf8")).DATABASE_URL;
  } catch (error) {
    if (error.code === "ENOENT") return undefined;
    throw error;
  }
}

function nombreBase(url) {
  return decodeURIComponent(url.searchParams.get("database") || url.pathname.slice(1) || url.username);
}

function crearTemporal(cwd, env, url) {
  const local = leerUrl(cwd, ".env.local");
  const protegidas = new Set([nombreBase(url), local && nombreBase(new URL(local))]);
  // Postgres no registra la fecha de creación. El sufijo guarda milisegundos y 64 bits aleatorios.
  const nombre = `verif_${process.pid}_${Date.now()}${randomBytes(8).toString("hex")}`;
  url.pathname = "/" + nombre;
  // Los parámetros de conexión de pg pueden sustituir el destino indicado en la ruta.
  if (!["postgres:", "postgresql:"].includes(url.protocol) || url.host !== "127.0.0.1:5433" ||
      url.search || url.hash || nombreBase(url) !== nombre || protegidas.has(nombre)) {
    throw new Error("URL local insegura: la verificación nunca puede usar la base del proyecto");
  }

  asegurarPostgres(cwd, env);
  function sql(input) {
    const r = spawnSync("docker-compose", [
      ...COMPOSE, "exec", "-T", "db", "psql", "-XAtq", "-v", "ON_ERROR_STOP=1",
      "-U", decodeURIComponent(url.username), "-d", "postgres",
    ], { cwd, env, input, encoding: "utf8", timeout: 30000, killSignal: "SIGKILL" });
    if (r.status !== 0) throw new Error(`Error administrando Postgres temporal: ${r.error?.message ?? r.stderr}`);
    return r.stdout.trim();
  }

  const bases = sql("SELECT datname FROM pg_stat_database WHERE datname ~ '^verif_' AND numbackends = 0;");
  for (const base of bases.split("\n")) {
    if (!protegidas.has(base) && esHuerfana(base)) sql(`DROP DATABASE IF EXISTS ${base};`);
  }
  sql(`CREATE DATABASE ${nombre};`);
  process.once("exit", () => {
    try {
      sql(`DROP DATABASE IF EXISTS ${nombre} WITH (FORCE);`);
    } catch (error) {
      console.error(`No se pudo borrar ${nombre}: ${error.message}`);
      process.exitCode ||= 1;
    }
  });
  return url.href;
}

function esHuerfana(base) {
  const datos = /^verif_([1-9]\d{0,8})_(\d{13})[a-f0-9]{16}$/.exec(base);
  if (!datos || Date.now() - Number(datos[2]) <= 6 * 3600000) return false;
  try {
    process.kill(Number(datos[1]), 0);
    return false;
  } catch (error) {
    return error.code === "ESRCH";
  }
}

function asegurarPostgres(cwd, env) {
  // El pre-push verifica copias temporales. Comparte el servicio del checkout principal y su puerto.
  const resultado = spawnSync("docker-compose", [
    ...COMPOSE,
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
