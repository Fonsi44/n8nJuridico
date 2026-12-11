# T23-MUTANTES · mutantes.mjs y las herramientas bajo Stryker

Complejidad: media (herramienta nueva y configuración de Stryker con command runner)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- D27 (herramientas probadas) y `docs/conocimiento/paginas/calidad.md`. Stryker ya muta `src/` y `eval/`
  (`stryker.config.json`, umbral 85) en `pnpm verificar`. Lo manual es convertir los supervivientes en encargos.
- `herramientas/*.mjs` no pasan por mutaciones (solo `node --test`). La auditoría T16 encontró ganchos que daban
  falsa seguridad.
- Se descartó mutahunter (Python, AGPL, llamadas de pago a un LLM).

## Lo que hay que hacer

1. **`node herramientas/mutantes.mjs [informe]`**: lee el informe JSON de Stryker (formato mutation-testing-report-schema;
   activa el reporter `json` en la configuración si falta) y, si hay supervivientes o sin cobertura, escribe un
   borrador de ENCARGO.md para `codex.mjs preparar` con, por archivo: línea, mutador, código original → mutado y el
   test más cercano. Agrupa por archivo y ordena por número de supervivientes. Sin supervivientes: «nada que matar», 0.
   Lógica pura en `herramientas/lib/mutantes.mjs`, con tests.
2. **Herramientas bajo Stryker**: una segunda configuración `stryker.herramientas.json` que muta `herramientas/lib/*.mjs`
   (sin los `.test.mjs`) con el `command` runner (`node --test herramientas/lib/*.test.mjs`), umbral de rotura que
   fijes según la puntuación inicial medida (redondeada hacia abajo a múltiplo de 5; anótala en RESULTADO.md).
   Script `mutar:herramientas` por la cola común; **no** lo metas todavía en `pnpm verificar` (lo decide el coordinador
   con el tiempo medido).
3. Documenta ambas cosas en `calidad.md` y en el `--help`.

## Archivos que puedes tocar

`herramientas/mutantes.mjs` (nuevo), `herramientas/lib/mutantes.mjs` (nuevo), `herramientas/lib/mutantes.test.mjs` (nuevo), `stryker.config.json` (solo reporters), `stryker.herramientas.json` (nuevo), `package.json` (solo el script nuevo), `docs/conocimiento/paginas/calidad.md`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, con el motivo esperado; después, el cambio mínimo. Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `node --test herramientas/lib/*.test.mjs`, `pnpm mutar:herramientas` (anota tiempo y puntuación), `node herramientas/saber.mjs lint`,
  `pnpm verificar` si tu sandbox puede (la cola necesita escribir en `~/.cache`; si da EPERM, dilo y el coordinador
  lo repite).
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea.
- Solo cambian los archivos permitidos, **incluidos los tests existentes que tu cambio obligue a actualizar** si están
  en la lista; si hace falta otro archivo, explícalo en RESULTADO.md en lugar de tocarlo. Sin `any`, `as unknown as`,
  `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
