# T01-ESQUELETO

## Bloqueado

- Las comprobaciones de aceptación terminaron con código 0. `projectmem` rechazó `start_session` y el prechequeo de archivos con `project="n8njuridico"` porque el servidor está fijado al worktree. El registro queda en este recibo.
- Context7 sirvió documentación actual de Next.js, Vitest y ESLint porque su índice carece de las tres versiones exactas solicitadas. Las configuraciones se comprobaron con las versiones instaladas.

## Cambiado

- `package.json` fija el proyecto privado ESM, Node ≥ 24, pnpm 12.8.1, las dependencias y los ocho scripts del encargo.
- `pnpm-lock.yaml` fija la resolución que pasó la instalación con `--frozen-lockfile`.
- `pnpm-workspace.yaml` autoriza únicamente el script de instalación de `esbuild`.
- `tsconfig.json` configura TypeScript estricto, acceso indexado comprobado, resolución `bundler` y el complemento de Next.
- `eslint.config.mjs` extiende las configuraciones oficiales de Next, aplica las exclusiones pedidas y fuerza las reglas de tipo y de directivas en línea.
- `vitest.config.ts` descubre `tests/**/*.test.ts`. Solo el script `test` excluye `tests/live/`.
- `next.config.ts` exporta la configuración mínima tipada.
- `.env.example` contiene las trece variables del plan y la referencia de precio de Haiku 5.5.
- `.gitignore` añade únicamente `.next/`, `.pnpm-store/`, `next-env.d.ts` y `*.tsbuildinfo`.
- `src/domain/types.ts` implementa los tipos acordados y comprueba fechas de calendario mediante una ida y vuelta por UTC.
- `tests/domain/types.test.ts` cubre los seis casos requeridos.
- `docs/GLOSARIO.md` incorpora cinco términos en orden alfabético y conserva las entradas existentes.
- `tmp_codex/RESULTADO.md` recoge la evidencia del encargo.

## Encontrado

- pnpm 12.8.1 rechazó el lockfile con `@anthropic-ai/sdk@1.20.0` y `@types/node@26.6.12` al aplicar su antigüedad mínima de publicación. Se eligieron las versiones publicadas compatibles inmediatamente anteriores según el registro npm, `1.19.0` y `26.6.11`, y se regeneró el lockfile con la política activa. Las demás versiones solicitadas coinciden con las instaladas.
- `pnpm peers check` detectó que `eslint-plugin-import@2.32.0`, `eslint-plugin-jsx-a11y@6.10.2` y `eslint-plugin-react@7.37.5`, dependencias transitivas de la configuración de Next, declaran un rango que termina en ESLint 9. Se mantuvo ESLint 10.16.0 con la configuración solicitada. El lint del esqueleto funcionó y la sonda comprobó que la directiva de exclusión carece de efecto.
- `@next/next/no-html-link-for-pages` imprime `Pages directory cannot be found` mientras el esqueleto carece de páginas. El formato JSON de ESLint confirmó 0 errores y 0 avisos contabilizados en los cinco archivos analizados.
- Se usó `docs/GLOSARIO.md`, que ya enlaza `saber.mjs`. `next-env.d.ts` queda reservado para cuando Next lo genere al añadir la aplicación.
- `ctx_execute` detectó una incompatibilidad del esquema de context-mode. Al diagnosticarla, `ctx_doctor` generó un informe fuera del worktree en `~/.context-mode/reports/doctor-2026-12-11T07-51-16-933Z.md`. La configuración global quedó fuera de la intervención.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `node --version` / `pnpm --version` | 0 / 0 | `v24.22.2` / `12.8.1`. |
| `git status --short --untracked-files=all` | 0 | Worktree limpio al inicio. |
| Consulta local de Firecrawl en `127.0.0.1:3002` / consulta al MCP de Context7 | 7 / 0 | Firecrawl local rechazó la conexión. Context7 respondió por HTTPS y sirvió documentación vigente. |
| `pnpm install --store-dir .pnpm-store` con las versiones iniciales | 1 | `ERR_PNPM_IGNORED_BUILDS` para `esbuild@0.28.2`. pnpm añadió dos excepciones temporales de antigüedad en su resolución inicial. |
| `pnpm peers check` | 1 | Tres dependencias transitivas declaran rangos que excluyen ESLint 10. |
| `pnpm install --store-dir .pnpm-store` tras autorizar `esbuild` | 0 | `esbuild@0.28.2 postinstall: Done`. |
| `pnpm test tests/domain` en rojo | 1 | `Error: Cannot find module '../../src/domain/types' imported from /Users/fonsi/Documents/n8nJuridico-wt-esqueleto/tests/domain/types.test.ts`. |
| `pnpm install --store-dir .pnpm-store` tras retirar las excepciones de antigüedad | 1 | `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` en las dos versiones iniciales. |
| Consulta de fechas de publicación al registro npm | 1 / 0 | La primera lectura de fechas con sufijo `Z` falló en Python 3.9. La consulta corregida identificó las dos versiones anteriores compatibles. |
| `pnpm install --store-dir .pnpm-store` con las versiones alternativas y el lockfile inicial | 1 | pnpm volvió a comprobar las dos entradas del lockfile inicial. |
| Regeneración del lockfile del encargo y tanda `pnpm install --store-dir .pnpm-store`, `pnpm test tests/domain`, `pnpm verificar` | 0 / 0 / 0 | Instalación con `@anthropic-ai/sdk@1.19.0` y `@types/node@26.6.11`. Seis pruebas verdes en ambas ejecuciones. |
| `pnpm lint` con la sonda temporal | 1 | `78:1 warning '// eslint-disable-next-line' has no effect because you have 'noInlineConfig' setting in your config`. `79:10 error Unexpected any. Specify a different type @typescript-eslint/no-explicit-any`. La sonda se retiró al terminar. |
| `pnpm install --store-dir .pnpm-store` definitivo | 0 | `Already up to date`. |
| `pnpm test tests/domain` definitivo | 0 | `Test Files 1 passed (1)`, `Tests 6 passed (6)`. |
| `pnpm verificar` definitivo | 0 | `tsc --noEmit`, `eslint --max-warnings 0` y Vitest con seis pruebas verdes, en ese orden. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 7 páginas`. |
| `pnpm list --depth 0` | 0 | 18 dependencias directas, detalladas abajo. |
| `pnpm install --store-dir .pnpm-store --frozen-lockfile` | 0 | Lockfile al día y validado por las políticas activas. |
| `pnpm exec eslint --max-warnings 0 --format json` | 0 | 5 archivos, 0 errores y 0 avisos. |
| Auditoría con `git status --porcelain`, `git diff --check` y comprobación de los archivos nuevos | 0 | Los doce archivos visibles en Git pertenecen a la lista permitida. Ocho scripts y trece variables exactos. El código TypeScript entregado carece de las excepciones prohibidas. |
| `git check-ignore -q` | 128 / 0 | El intento con varias rutas era inválido. La comprobación individual confirmó las seis rutas ignoradas, incluido este recibo. |

Versiones instaladas según `pnpm list --depth 0`

```text
@anthropic-ai/sdk@1.19.0  fast-xml-parser@5.12.1  next@16.5.1
openai@7.72.0  pg@8.23.1  react@19.3.1  react-dom@19.3.1  zod@4.6.7
@types/node@26.6.11  @types/pg@8.23.1  @types/react@19.3.3
@types/react-dom@19.3.0  eslint@10.16.0  eslint-config-next@16.5.1
tsx@4.23.15  typescript@6.0.3  typescript-eslint@8.75.0  vitest@5.1.2
```

Siguiente paso: auditar e integrar T01-ESQUELETO antes de iniciar la Tarea 2.
