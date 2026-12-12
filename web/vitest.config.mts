import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["pruebas/**/*.test.{ts,tsx}"], maxWorkers: 1, restoreMocks: true },
});
