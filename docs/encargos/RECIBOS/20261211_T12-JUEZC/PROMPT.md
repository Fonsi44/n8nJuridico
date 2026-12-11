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
