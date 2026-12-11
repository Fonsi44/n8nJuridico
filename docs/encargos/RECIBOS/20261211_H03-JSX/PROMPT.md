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

# H03-JSX · Pasar la interfaz de createElement a JSX

Complejidad: baja (refactor mecánico con los tests como red; sin cambiar comportamiento)
Skills: superpowers:verification-before-completion

## Antecedentes

- En T11 los componentes usaron `createElement` porque, con el `tsconfig` de entonces (`jsx: preserve`), Vitest no
  compilaba JSX. Next 16 fijó `jsx: react-jsx` y `vitest.config.ts` ya incluye `tests/**/*.test.{ts,tsx}`. JSX funciona
  en los tests sin más configuración (comprobado por el coordinador).
- Usan `createElement`: `app/components/{Answer,Sources,Progress,Chat,Notices,Abstention}.tsx` y
  `tests/ui/{answer,chat}.test.ts`.

## Lo que hay que hacer

1. Reescribir esos componentes con JSX, **sin cambiar el comportamiento**: los mismos elementos, atributos, textos, `aria-*`,
   `id` y clases, y sin `dangerouslySetInnerHTML`.
2. Renombrar los tests de interfaz que renderizan componentes a `.test.tsx` y usar JSX en ellos. Las aserciones no cambian:
   son la red de seguridad del refactor.
3. Eliminar los imports de `createElement` que queden sin uso.

## Archivos que puedes tocar

`app/components/*.tsx`, `tests/ui/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y
`.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/ui`: los mismos tests, con los mismos nombres, en verde antes y después del cambio.
- `pnpm build`
- `pnpm verificar`, **por la cola común** y en el propio worktree: sin `N8N_PESADO_DIR` propio ni copias del repo.

## Aceptación

- Las órdenes salen a 0. RESULTADO.md, con «## Skills usadas», confirma que el número y el nombre de los tests de
  `tests/ui` no cambian.
- `rg -n createElement app tests/ui` no devuelve nada.
- Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
