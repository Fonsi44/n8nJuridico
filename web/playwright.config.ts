import { defineConfig } from "@playwright/test";

const url = "http://[::1]:3100";
export default defineConfig({
  testDir: "./recorridos",
  workers: 1,
  reporter: "list",
  timeout: 35000,
  use: {
    channel: "chrome",
    baseURL: url,
    locale: "es-ES",
    viewport: { width: 1440, height: 960 },
    screenshot: "only-on-failure",
    serviceWorkers: "block",
  },
  webServer: [
    {
      command: "node recorridos/grabaciones.mjs",
      url: "http://127.0.0.1:3199/estado",
      reuseExistingServer: false,
    },
    {
      command: "pnpm start --hostname ::1",
      url: url + "/mesa",
      reuseExistingServer: false,
      env: { CHAT_API_URL: "http://127.0.0.1:3199/api/chat", NEXT_TELEMETRY_DISABLED: "1" },
    },
  ],
});
