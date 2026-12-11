# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. projectmem: solo lectura y siempre con project="n8njuridico" (el worktree no está registrado). Las decisiones y fallos van a RESULTADO.md; el coordinador los registra.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T01-ESQUELETO · Esqueleto Next.js, verificación única y tipos del dominio

Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 1 (léela entera, con «Global Constraints»)

## Antecedentes

- Es el primer encargo de producto: todavía no hay `package.json` ni `src/`. Las herramientas de
  `herramientas/` son Node sin dependencias (D13) y no se tocan.
- Búsqueda `rg -il "glosario|esqueleto|tsconfig" docs/`: el plan, `docs/README.md` y **`docs/GLOSARIO.md`, que ya
  existe**. El plan dice «Escribir `GLOSARIO.md`»; el glosario vive en `docs/GLOSARIO.md` (lo enlaza
  `herramientas/saber.mjs`). No crees uno en la raíz: amplía ese.
- `.gitignore` ya existe (ya tiene `node_modules/`, `.env*.local`, `tmp_codex/`): añade solo lo que falte.
- `herramientas/verificar.mjs` (pre-push y CI) ejecuta `pnpm verificar` cuando `package.json` tiene ese script.
  La CI (`.github/workflows/verificar.yml`) instala pnpm a partir del campo `packageManager`.
- Versiones comprobadas por el coordinador el 2026-12-11 (npm, Context7):
  - Node v24.22.2 y pnpm 12.8.1 en esta máquina.
  - `typescript-eslint@8.75.0` y `eslint-config-next@16.5.1` exigen `typescript >=4.8.4 <6.1.0`.
    Por eso se usa **typescript 6.0.3**, no la 7.
  - ESLint 10: configuración plana. Next 16 ya no trae `next lint`, así que el script es `eslint`.
    Configuración oficial de Next 16:
    `import { defineConfig, globalIgnores } from 'eslint/config'; import nextVitals from 'eslint-config-next/core-web-vitals'; import nextTs from 'eslint-config-next/typescript'; export default defineConfig([...nextVitals, ...nextTs, globalIgnores(['.next/**','out/**','build/**','next-env.d.ts'])])`.
  - Vitest 5: el `--exclude` de la CLI se suma al de la configuración. No pongas `tests/live` en
    `vitest.config.ts`, porque `pnpm test:live` tiene que encontrarlo.
  - pnpm 11 y 12: los scripts de instalación de las dependencias se autorizan en `pnpm-workspace.yaml` con
    `allowBuilds: { <paquete>: true }`. Los ajustes `onlyBuiltDependencies` y similares ya no existen.
  - Codex escribe solo dentro del worktree: el almacén global de pnpm no está disponible. Instala con
    `pnpm install --store-dir .pnpm-store` y añade `.pnpm-store/` a `.gitignore`.

## Lo que hay que hacer

1. **package.json** (con `pnpm init` o a mano): `"private": true`, `"type": "module"`,
   `"packageManager": "pnpm@12.8.1"` y `"engines": { "node": ">=24" }`. Dependencias:
   - `next@16.5.1`, `react@19.3.1`, `react-dom@19.3.1`, `zod@4.6.7`, `fast-xml-parser@5.12.1`, `pg@8.23.1`,
     `openai@7.72.0`, `@anthropic-ai/sdk@1.20.0`.
   - Desarrollo: `typescript@6.0.3`, `vitest@5.1.2`, `tsx@4.23.15`, `eslint@10.16.0`, `eslint-config-next@16.5.1`,
     `typescript-eslint@8.75.0`, `@types/node@26.6.12`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`,
     `@types/pg@8.23.1`.
   - Si una versión no se instala, usa la más cercana compatible y explícalo en RESULTADO.md.

   Scripts exactos:
   - `dev`: `next dev`
   - `build`: `next build`
   - `test`: `vitest run --exclude "tests/live/**"`
   - `test:live`: `vitest run tests/live`
   - `typecheck`: `tsc --noEmit`
   - `lint`: `eslint --max-warnings 0`
   - `verificar`: `pnpm typecheck && pnpm lint && pnpm test`
   - `eval`: `tsx eval/run.ts`
2. **pnpm-workspace.yaml**: solo el `allowBuilds` imprescindible (por ejemplo `esbuild: true`, si pnpm
   avisa de scripts ignorados). Nada más.
3. **tsconfig.json**: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noEmit": true`,
   `"moduleResolution": "bundler"`, `"module": "esnext"`, `"target": "ES2023"`, `"jsx": "preserve"`, el plugin `next`.
   `include` abarca `src`, `tests`, `app`, `eval` y `*.ts`; `exclude` abarca `node_modules`, `herramientas`,
   `tmp_codex` y `.pnpm-store`.
4. **eslint.config.mjs**: la configuración oficial de arriba, más:
   - `{ linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' } }`;
   - reglas `@typescript-eslint/no-explicit-any: 'error'` y `@typescript-eslint/ban-ts-comment: 'error'`;
   - en `globalIgnores`, también `herramientas/**`, `docs/**`, `graphify-out/**`, `tmp_codex/**` y `.pnpm-store/**`.
5. **vitest.config.ts**: `defineConfig` de `vitest/config` con `test.include: ['tests/**/*.test.ts']`.
   **next.config.ts**: mínimo (`const nextConfig: NextConfig = {}`).
6. **.env.example**: exactamente las variables del Step 1 del plan, con sus valores por defecto y el
   comentario del precio de referencia de Haiku.
7. **.gitignore**: añade `.next/`, `.pnpm-store/`, `next-env.d.ts` y `*.tsbuildinfo` si faltan.
8. **TDD**: primero `tests/domain/types.test.ts` con los tres tests del Step 2 del plan y estos tres más:
   - `boeDateToIso('19951301')` lanza;
   - `parseIsoDate('2024-2-1')` lanza (formato estricto `YYYY-MM-DD`);
   - `parseIsoDate('1900-02-29')` lanza (1900 no es bisiesto).
   Ejecuta `pnpm test tests/domain`: debe fallar porque no existe el módulo. Copia la línea del fallo en RESULTADO.md.
9. **src/domain/types.ts**: exactamente las interfaces del plan (`IsoDate` con marca, `parseIsoDate`,
   `boeDateToIso`, `SourceId`, `BlockVersion`, `NormaMeta`, `Block`, `Vigencia`, `Evidence`). Sin `any`, sin
   `as unknown as` y sin `@ts-ignore`. La marca solo se pone dentro de `parseIsoDate`. `boeDateToIso` valida
   `^\d{8}$` y delega en `parseIsoDate`. Un comentario de una línea por tipo, con el término del glosario.
10. **docs/GLOSARIO.md**: añade, en orden alfabético y con una línea cada uno, los términos del Step 4
    que faltan: norma, versión, fecha de referencia, cita literal y auditoría. Los que ya están no se duplican.
11. **Comprobación de «sin excepciones»**: añade de forma temporal a `src/domain/types.ts` un
    `// eslint-disable-next-line` seguido de `const x: any = 1`. `pnpm lint` debe fallar; copia el error en
    RESULTADO.md y quita el añadido.

## Archivos que puedes tocar

`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`,
`next.config.ts`, `next-env.d.ts`, `.gitignore`, `.env.example`, `src/domain/types.ts`, `tests/domain/types.test.ts`,
`docs/GLOSARIO.md`, `tmp_codex/RESULTADO.md`. También `node_modules/` y `.pnpm-store/`, que están ignorados.
Todo lo demás es solo lectura; en particular `herramientas/`, `.githooks/`, `.github/`, `.codex/`, `.claude/` y `docs/superpowers/`.

## Tests

Las tres deben salir a 0, en este orden:
- `pnpm install --store-dir .pnpm-store`
- `pnpm test tests/domain` (seis tests en verde)
- `pnpm verificar` (typecheck, lint con 0 avisos y test)

Además, `node herramientas/saber.mjs lint` debe seguir en 0 tras tocar `docs/GLOSARIO.md`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- RESULTADO.md recoge cuatro cosas: el fallo inicial del paso 8, el fallo de lint del paso 11, las
  versiones instaladas de verdad (`pnpm list --depth 0`) y cualquier desviación respecto al plan, con su motivo.
- No queda en el diff ni `any`, ni `eslint-disable`, ni `@ts-ignore`, ni `as unknown as`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
