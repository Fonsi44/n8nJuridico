# D2-LEXNET-CONFIG — Resolver los módulos del cálculo de plazos desde el servidor web

Complejidad: media (resolución de dependencias y trazado de Next en dos configuraciones)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Parte E de D2-LEXNET (Plan 6, docs/superpowers/plans/2026-12-13-despacho.md:55–65). El consumidor de servidor y sus pruebas pertenecen a C. Coordinación verifica ambos cambios en un árbol temporal y los integra en un lote único. Lee las guías de Turbopack y Output File Tracing en web/node_modules/next/dist/docs/, docs/conocimiento/paginas/trampas-encargos.md, web/playwright.config.ts (import de resolve), web/next.config.ts:7–8, web/tsconfig.json y los imports de src/plazos/calculo.ts y calendario.ts.

## Lo que hay que hacer

1. Antes del cambio comprueba que las dos raíces están limitadas a web y que falta el alias exacto de Zod. Registra el resultado junto al rojo previo de coordinación. En web/next.config.ts usa `import { resolve } from "node:path";`. Calcula una sola vez `resolve(process.cwd(), "..")` desde el comando usual en web. Usa ese valor para turbopack.root y outputFileTracingRoot. Conserva todas las demás opciones.
2. En web/tsconfig.json añade solo `"zod": ["./node_modules/zod"]` a compilerOptions.paths junto al alias existente. No toques Vitest, controles, dependencias, versiones ni módulos del cálculo. Sin rutas absolutas locales ni ruta de sonda. No añadas un consumidor en E.
3. En el árbol de E comprueba tipos, lint, pruebas y compilación. Documenta qué queda por verificar en el lote. El consumidor real C importa el cálculo desde web/lib/agenda/lexnet.ts para el POST de expedientes. La configuración aislada no acredita ese flujo.

## Comprobación previa

En 7957849, coordinación cotejó una instalación exclusiva de web. createRequire desde web resolvió Zod y desde src/plazos/calculo.ts dio MODULE_NOT_FOUND. TypeScript falló con TS2307. El alias y turbopack.root corrigieron los tipos y Vitest, pero la compilación no resolvió el cálculo hasta ampliar también outputFileTracingRoot. La sonda retirada obtuvo 114 referencias existentes y ambos estados en servidor, sin coincidencias en estáticos. No reproduzcas esa ruta temporal.

## Archivos que puedes tocar

- `web/next.config.ts`
- `web/tsconfig.json`
- `tmp_codex/RESULTADO.md`

## Tests

- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` con Postgres temporal del proyecto.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `git diff --check`

## Aceptación

Órdenes a cero en E y diff mínimo en ambas configuraciones. Sin fuente de producto para mutar en E. El lote exige además el protocolo de D2-LEXNET en árbol conjunto con solo dependencias web, Postgres real, pruebas de propuesta sintética y abstención, mutación por fuente de C, build y traza de la ruta real sin referencias ausentes ni cálculo en cliente. Deja esa comprobación a coordinación y distingue los resultados de E.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
