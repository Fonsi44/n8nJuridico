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
