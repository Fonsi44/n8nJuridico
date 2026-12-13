import { defineConfig } from "@playwright/test";

// Solo lectura sobre la vista local ya arrancada. No utiliza el perfil del
// propietario, sus credenciales ni el servidor de grabaciones de chat.
export default defineConfig({
  testDir: "./recorridos",
  testMatch: "acceso.local.ts",
  outputDir: "./.cache/comprobacion-acceso",
  workers: 1,
  reporter: "list",
  timeout: 30000,
  use: {
    channel: "chrome",
    locale: "es-ES",
    serviceWorkers: "block",
    viewport: { width: 1440, height: 960 },
  },
});
