# T22-GANCHO · El gancho de cierre no bloquea mientras haya encargos en curso (D33)

Complejidad: baja (una condición más en una función pura)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- D33 y `docs/conocimiento/paginas/ganchos.md`. Hoy `motivoCierre` (`herramientas/lib/ganchos.mjs`) bloquea al final
  de **cada** respuesta (evento Stop) si hay commits de Claude sin auditar, aunque la auditoría ya esté planificada
  para cuando terminen los encargos en curso. El propietario pide que no bloquee mientras haya encargos en curso.
- `estadoTrabajo` ya sabe qué encargos están en curso (ramas `codex/*` con worktree).

## Lo que hay que hacer

1. `motivoCierre` recibe `encargosEnCurso` (número). Con pendientes > 0 y encargos en curso, **no bloquea**: devuelve
   un aviso informativo (`systemMessage`, sin `decision: block`) con la cuenta. Sin encargos en curso, bloquea como hoy.
2. Excepción: un worktree de auditoría `A<nn>-AUDITORIA` en curso cuenta como encargo en curso; uno de T16 ya revisado
   (con REVISION.md), no.
3. `gancho.mjs cierre` calcula `encargosEnCurso` con `git worktree list --porcelain` y los recibos (reutiliza la lógica
   de `estadoTrabajo`, sin duplicarla).
4. Documenta el comportamiento en `ganchos.md`.

## Archivos que puedes tocar

`herramientas/lib/ganchos.mjs`, `herramientas/lib/ganchos.test.mjs`, `herramientas/gancho.mjs`, `docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, con el motivo esperado; después, el cambio mínimo. Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`,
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
