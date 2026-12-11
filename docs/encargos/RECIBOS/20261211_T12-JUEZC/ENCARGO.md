# T12-JUEZC · Reforzar los tests del juez hasta ≥ 90 % de Stryker

Complejidad: alta (el juez es la vara de medir de la v1; cada mutante vivo es una forma de dar por bueno lo que no lo es)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- El juez ya está integrado (`eval/judge.ts`, `eval/schema.ts`). Lee `docs/encargos/RECIBOS/20261211_T12-JUEZ/REVISION.md`.
- **P1 de la auditoría**: Stryker deja `eval/judge.ts` al **68 %** (93 supervivientes) y `eval/schema.ts` al **73 %**,
  aunque la cobertura de ramas sea alta.
- Las reglas que debe cumplir el juez están en la Tarea 12 del plan y en la spec §9: los tres P0, los cinco ejes,
  «aprobado», `citasEmitidas` y `citasCorrectas`, y los canarios.

## Lo que hay que hacer

1. `pnpm mutar` y leer cada `[Survived]` de `eval/judge.ts` y `eval/schema.ts`. Redirige la salida a
   `tmp_codex/salidas/stryker.txt` y lee con `rg`.
2. Por cada superviviente, una de dos:
   - añadir el test que lo mata, con un caso que tenga **sentido jurídico** (una cita de otra versión, un artículo que no
     es el esperado, un término clave que no aparece en la fuente…);
   - si es equivalente, justificarlo en RESULTADO.md.
3. Agrupar los tests por regla del juez (P0, cada eje, aprobado, citas correctas y validación del esquema), no por mutante.
4. **No cambies `eval/`**. Si un mutante revela un **fallo real** del juez, escribe el test que lo demuestra, déjalo con
   `test.fails` y explícalo en RESULTADO.md. El coordinador decide el arreglo.

## Archivos que puedes tocar

`tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Nada más.

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval`
- `pnpm verificar`, **por la cola común** y en el propio worktree: sin `N8N_PESADO_DIR` propio ni copias del repo.

## Aceptación

- `pnpm verificar` sale a 0, con `eval/judge.ts` y `eval/schema.ts` **≥ 90 %** en Stryker. Lo que falte hasta 90 son
  equivalentes, cada uno justificado.
- RESULTADO.md, con «## Skills usadas», incluye la puntuación antes y después, los equivalentes y cualquier fallo real
  encontrado.
- Solo cambia `tests/eval/`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
