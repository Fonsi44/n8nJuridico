import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";
import { puertosPrueba } from "./lib/puertos.ts";

const nubes = process.env.PRUEBA_CONEXIONES === "1" ? "1" : "0";
const esquema = "web_prueba_" + randomBytes(12).toString("hex");
const carril = process.env.WEB_CARRIL ?? "0";
const puertos = puertosPrueba(carril);
export default defineConfig({
  testDir: "./recorridos",
  metadata: { esquema },
  globalSetup: "./recorridos/preparar.ts",
  workers: 1,
  reporter: "list",
  timeout: 35000,
  use: {
    channel: "chrome",
    baseURL: puertos.baseURL,
    locale: "es-ES",
    viewport: { width: 1440, height: 960 },
    screenshot: "only-on-failure",
    serviceWorkers: "block",
  },
  webServer: [
    {
      command: "node recorridos/grabaciones.mjs",
      url: puertos.estado,
      env: { WEB_CARRIL: carril },
      reuseExistingServer: false,
    },
    {
      command: `pnpm exec next start -H ::1 -p ${puertos.web}`,
      url: puertos.baseURL,
      reuseExistingServer: false,
      env: {
        WEB_CARRIL: carril,
        WEB_ESQUEMA_PRUEBA: esquema,
        WEB_TOKEN_KEY: randomBytes(32).toString("base64"),
        WEB_MFA_KEY: randomBytes(32).toString("base64"),
        AUTH_SECRET: randomBytes(40).toString("base64"),
        AUTH_GOOGLE_ID: "",
        AUTH_GOOGLE_SECRET: "",
        AUTH_MICROSOFT_ENTRA_ID_ID: "",
        AUTH_MICROSOFT_ENTRA_ID_SECRET: "",
        WEB_GOOGLE_PICKER_KEY: "",
        WEB_ALMACEN_DIR: resolve(".cache", "almacenes", esquema),
        WEB_LIMITE_DOCUMENTO_MB: "1",
        WEB_GOOGLE_DOCS: nubes,
        WEB_ONEDRIVE_WORD: nubes,
        WEB_GOOGLE_CONTACTS: nubes,
        WEB_OUTLOOK_CONTACTS: nubes,
        WEB_GOOGLE_TASKS: nubes,
        WEB_MICROSOFT_TODO: nubes,
        WEB_GOOGLE_MEET: nubes,
        WEB_MICROSOFT_TEAMS: nubes,
        WEB_MOTOR: "0",
        WEB_GOOGLE_DRIVE: nubes,
        WEB_ONEDRIVE: nubes,
        WEB_GOOGLE_CALENDAR: nubes,
        WEB_OUTLOOK_CALENDAR: nubes,
        WEB_GMAIL: nubes,
        WEB_OUTLOOK: nubes,
        WEB_PREGUNTAR_DOCUMENTO: "0",
        WEB_CUOTA_DIARIA: "2",
        CHAT_API_URL: puertos.chat,
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
});
