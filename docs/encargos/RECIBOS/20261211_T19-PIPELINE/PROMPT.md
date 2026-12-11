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

# T19-PIPELINE · Pipeline: fecha, derogación, caché, selección y recuperación

Complejidad: muy alta (varios fallos que dan al usuario la ley equivocada)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría independiente T16: lee `docs/encargos/RECIBOS/20261211_T16-AUDITORIA/RESULTADO.md` entero; tus hallazgos se citan por su número. Todos se reprodujeron.
- Decisiones vigentes: `docs/DECISIONES.md` (D3, D20, D30, D31, D33). Spec: `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`.
- Hay otros encargos en paralelo sobre archivos disjuntos; no salgas de tu lista.

## Lo que hay que hacer

1. **P1-5 Fecha**: la fecha del planificador solo prevalece sobre `today()` si la pregunta o el historial la
   mencionan de forma explícita (fecha o año escritos por el usuario) y no es posterior a hoy. En otro caso se usa
   `today()`. Decide en código puro (`src/pipeline/plan.ts` o `run.ts`), no en el prompt.
2. **P1-6 Derogación sin fecha**: `estatus_derogacion: S` sin `fecha_derogacion` se conserva al parsear y la norma se
   trata como derogada de fecha desconocida → abstención explicada (nunca como vigente).
3. **P1-7 y P2-9 Caché**: la ficha y el texto de una norma no se mezclan de momentos distintos: si se pide el texto
   de nuevo, la ficha se revalida en la misma operación (o ambos salen de la caché). La escritura no puede reemplazar
   una ficha más reciente por otra anterior (comparar la fecha de actualización; también en el `UPSERT` de Postgres).
4. **P2-7 Selección**: «Artículo 18» encuentra «Artículo dieciocho» (números en letra), «Artículos 9 y 10» selecciona
   los dos, y las tablas de un bloque (p. ej. la DT 2.ª de la LAU) llegan al texto de la evidencia.
5. **P2-8 Recuperación**: si los candidatos de la búsqueda estricta no dan ningún bloque útil, se relaja igual que si
   no hubiera candidatos; un 503 de una ficha no aborta la recogida: se sigue con los demás candidatos y solo si
   ninguno sirve se informa `fuente_no_disponible` (no `llm_no_disponible`).
6. **P2-11 Log**: el error inesperado se registra con nombre, mensaje y pila, sin el objeto completo (sin campos
   arbitrarios de dependencias).

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `src/pipeline/run.ts`, `src/pipeline/select.ts`, `src/sources/boe/*`, `src/cache/*`, `src/core/vigencia.ts` (solo si hace falta para P1-6, sin cambiar sus reglas existentes), `tests/pipeline/*`, `tests/sources/*`, `tests/cache/*`, `tests/core/vigencia*.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: convierte la reproducción de cada hallazgo de T16 (scripts en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria/tmp_codex/`: `juez-repro.ts`,
  `pipeline-repro.ts`, `pipeline-repro-cache.ts`, `controles-*.ts|mjs`; léelos, no los copies tal cual) en un test
  de Vitest o `node --test` que falle por el motivo descrito. Después, el cambio mínimo que lo hace pasar.
- Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `pnpm test`, y
  `pnpm verificar` **por la cola común** en el propio worktree. Si cambia el esquema de Postgres, añade la migración y su test.
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- Cada hallazgo asignado tiene su test, que falló antes y pasa ahora, y RESULTADO.md, con «## Skills usadas», lo
  enumera hallazgo por hallazgo (`P1-n`/`P2-n` → test → archivo:línea del arreglo).
- Solo cambian los archivos permitidos. Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.
- Si un hallazgo te parece incorrecto o el arreglo exige tocar un archivo no permitido, no lo fuerces: explícalo en
  RESULTADO.md con la prueba.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
