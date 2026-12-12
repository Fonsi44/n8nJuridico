import { defineConfig } from "@playwright/test";

const url = "http://localhost:3100";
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
  webServer: {
    command: "pnpm start",
    url: url + "/mesa",
    reuseExistingServer: false,
    env: { CHAT_API_URL: "", NEXT_TELEMETRY_DISABLED: "1" },
  },
});
