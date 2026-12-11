import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src'],
      // D27: el código del producto se prueba entero; cada archivo por separado, no solo la media.
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90, perFile: true },
    },
  },
});
