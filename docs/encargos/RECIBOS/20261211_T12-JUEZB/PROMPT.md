# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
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
