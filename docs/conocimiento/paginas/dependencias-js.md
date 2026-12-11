---
titulo: Dependencias JS del producto (pnpm 12, TypeScript, ESLint)
fuentes: [package.json, pnpm-workspace.yaml, eslint.config.mjs, docs/encargos/RECIBOS/20261211_T01-ESQUELETO/RESULTADO.md, https://pnpm.io/settings]
actualizado: 2026-12-11
---

Comprobado al integrar T01 (2026-12-11):

- **TypeScript 6.0.x, no 7**: `typescript-eslint@8.75` y `eslint-config-next@16.5` piden
  `typescript >=4.8.4 <6.1.0`. Antes de subir de versión, mira `npm view typescript-eslint peerDependencies`.
- **pnpm 12 tiene una antigüedad mínima de publicación**: rechaza versiones recién publicadas
  (`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`). Por eso `@anthropic-ai/sdk` va en 1.19.0 y `@types/node`
  en 26.6.11. No se desactiva: es una defensa de la cadena de suministro.
- **Scripts de instalación**: se autorizan uno a uno en `pnpm-workspace.yaml` con `allowBuilds:`
  (pnpm ≥ 11; `onlyBuiltDependencies` ya no existe). Hoy solo `esbuild: true`.
- **ESLint 10 con eslint-config-next 16**: `eslint-plugin-import`, `jsx-a11y` y `react` declaran sus
  peers solo hasta ESLint 9 (`pnpm peers check` avisa). El lint funciona; si un plugin falla tras una
  actualización, este es el primer sospechoso.
- **Sin excepciones en el lint**: `noInlineConfig: true` hace que un `eslint-disable` no tenga efecto y
  dé aviso; con `--max-warnings 0` el lint falla. Comprobado con una sonda de `any`.
- `@next/next/no-html-link-for-pages` imprime «Pages directory cannot be found» mientras no exista `app/`;
  no es un error.
- **Codex en su sandbox** no puede escribir en el almacén global de pnpm: usa
  `pnpm install --store-dir .pnpm-store`, que está en `.gitignore`.
- **Postgres local** (T06): colima + `docker-compose up -d db` (en esta máquina Compose es la orden suelta de
  Homebrew, no `docker compose`). Después, `pnpm db:migrate` (idempotente) y `DATABASE_URL` de `.env.example`.
- **Next 16 fija el `tsconfig`** al compilar (`jsx: react-jsx`, `lib`, `isolatedModules`, `.next/types`); se versiona tal cual.
  Con `react-jsx`, Vitest 5 (Vite 8, oxc) compila JSX sin configuración; con `preserve`, falla al analizar los `.tsx`.
