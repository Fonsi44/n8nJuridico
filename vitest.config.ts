import { configDefaults, defineConfig } from 'vitest/config';

if (process.env.N8N_VERIFICAR === '1' && !process.env.DATABASE_URL?.trim()) {
  throw new Error('Falta DATABASE_URL para ejecutar la verificación con Postgres');
}

export default defineConfig({
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    // Las pruebas contra el BOE real solo corren con N8N_LIVE=1 (pnpm test:live): ni pnpm test, ni la cobertura,
    // ni Stryker (que lanzaría cientos de peticiones) las ven.
    exclude: process.env.N8N_LIVE === '1' ? configDefaults.exclude : [...configDefaults.exclude, 'tests/live/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'eval/**/*.ts'],   // solo código: eval/ también tiene .jsonl y .md
      exclude: ['eval/cli.ts'],   // punto de entrada sin lógica (cableado con Postgres y la API real)
      // D27: el código del producto se prueba entero; cada archivo por separado, no solo la media.
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90, perFile: true },
    },
  },
});
