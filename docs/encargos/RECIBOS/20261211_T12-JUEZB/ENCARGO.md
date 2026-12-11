# T12-JUEZB · Tests que faltan en eval/ (cobertura y mutaciones del juez)

Complejidad: media (solo tests sobre código ya escrito; el juez es la vara de medir y no puede tener ramas sin probar)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Es el mismo worktree y la misma rama de T12-JUEZ (`codex/juez`), ya rebasada sobre `main`. Lee
  `docs/encargos/RECIBOS/20261211_T12-JUEZ/RESULTADO.md`.
- El coordinador amplió la medición a `eval/` (commit `78f539a`): Stryker muta `src/` y `eval/`, y la cobertura exige
  ≥ 90 % por archivo también en `eval/`. Con eso, `pnpm verificar` falla:
  - `eval/run.ts`: 75 % de ramas (sin cubrir, en torno a la línea 82);
  - `eval/fixtures.ts`: 86 % de ramas (en torno a la línea 89).
  Tras la cobertura, Stryker medirá `eval/` y debe quedar ≥ 85 % en total.

## Lo que hay que hacer

1. Añadir tests en `tests/eval/` que cubran las ramas sin probar de `eval/run.ts` y `eval/fixtures.ts`: errores de lectura,
   JSON inválido, casos sin evidencia, archivos que faltan, el modelo sin etiqueta y la escritura del informe.
2. Mirar los mutantes supervivientes de `eval/` (`pnpm verificar` los lista como `[Survived]`). Cada uno es un test que falta
   o un mutante equivalente, que se justifica en RESULTADO.md.
3. **No cambies el comportamiento del código de `eval/`**. Si una rama es inalcanzable o un error real lo impide, dilo en
   RESULTADO.md con el caso. El coordinador decide.

## Archivos que puedes tocar

`tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. **No toques
`eval/`, `src/` ni la configuración.**

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval`
- `pnpm verificar`, **por la cola común** y en el propio worktree: no pongas `N8N_PESADO_DIR` ni copies el repo.
  `coverage/` y `.stryker-tmp/` están en `.gitignore`.

## Aceptación

- `pnpm verificar` sale a 0. RESULTADO.md, con «## Skills usadas», indica la cobertura de ramas de `eval/run.ts` y
  `eval/fixtures.ts`, la puntuación de Stryker de `eval/` y los equivalentes justificados.
- Solo cambian archivos de `tests/eval/`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
