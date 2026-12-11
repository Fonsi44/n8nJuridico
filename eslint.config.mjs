import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      // D27: funciones simples (equivale al umbral CRAP < 10 de ub-mode junto con la cobertura).
      complexity: ['error', 10],
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'herramientas/**',
    'docs/**',
    'graphify-out/**',
    'tmp_codex/**',
    '.pnpm-store/**',
    'coverage/**',
    'reports/**',
    '.stryker-tmp/**',
  ]),
]);
