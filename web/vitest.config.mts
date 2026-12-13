import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    setupFiles: ["./pruebas/entorno.ts"],
    include: ["pruebas/**/*.test.{ts,tsx}"],
    maxWorkers: 1,
    restoreMocks: true,
  },
});
