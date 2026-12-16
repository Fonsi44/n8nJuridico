# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
