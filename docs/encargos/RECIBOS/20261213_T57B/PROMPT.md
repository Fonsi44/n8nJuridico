# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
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

# T57B · El tope de gasto de los embeddings comprueba la liquidación real al cerrar

Complejidad: media (cierre del gasto de una herramienta que ya funcionó en real; sin llamadas a la API en los tests)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- T57-EMBEDDINGS (`docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/REVISION.md`, integrar NO): embeddings de OpenAI por la
  API por lotes, reanudables y con tope (`src/indice/embeber.ts`, `src/indice/embeber-cli.ts`). Pendiente (P2 de A08):
  el tope se comprueba con la **estimación** al admitir (`comprobarTope`, `embeber.ts:98-100,166,421`) y el uso **real**
  se registra al terminar (`intento.tokensReales`, `embeber.ts:361`); si el real supera la estimación o el tope, nada avisa
  al cerrar. P3: la CLI no imprime progreso.
- Ya pagado y completo: 11 lotes, 528.210 vectores, 0 errores (`~/.local/state/n8njuridico/embeddings/`); el commit que lo
  produjo está etiquetado `medido/t57-embeddings-pagados`. El coordinador rebasó la rama sobre `main` (`f8cd396`; solo
  chocaba `package.json`, resuelto con los dos scripts `indice:cargar` e `indice:embeber`).
- Decisión del coordinador: al cerrar, si los tokens reales acumulados superan el tope → error con código distinto de 0 y
  el desglose; si superan la estimación pero no el tope → aviso en la salida. D3: el tope nunca se rebaja ni se ignora.
- Test de arquitectura de G-SALIDA (`tests/salida/arquitectura.test.ts`, carril B): `embeber.ts` usa
  `api.openai.com` y lo pone en rojo. No lo toques: el coordinador añade `src/indice/embeber.ts` a
  `src/salida/excepciones-transitorias.ts` y ajusta la condición del test al integrar (`--autor-claude`).

## Lo que hay que hacer

1. En `src/indice/embeber.ts`, al terminar cada lote y al final, comparar los tokens reales acumulados con el tope y con
   la estimación, con el comportamiento decidido arriba.
2. En `src/indice/embeber-cli.ts`, imprimir el progreso por lote (estado, tokens reales y coste acumulado).
3. Tests primero, en rojo, sin red (dobles de la API como los existentes en `tests/indice/embeber.test.ts`).

## Comprobación previa

- Rojo actual: un lote cuyo `usage.total_tokens` real supera el tope termina sin error (comprobable con los dobles de
  `tests/indice/embeber.test.ts`).

## Archivos que puedes tocar

`src/indice/embeber.ts`, `src/indice/embeber-cli.ts`, `tests/indice/embeber.test.ts`, `tests/indice/embeber-cli.test.ts`,
`tmp_codex/RESULTADO.md`.

## Tests

- Real por encima del tope → error con código distinto de 0 y desglose; por encima de la estimación y por debajo del tope
  → aviso; por debajo de ambos → nada nuevo; reanudar no cuenta dos veces lo ya liquidado; la CLI imprime el progreso.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/embeber.test.ts tests/indice/embeber-cli.test.ts`,
  `pnpm verificar --sin-mutantes` (fallará solo `tests/salida/arquitectura.test.ts` por `embeber.ts`: dilo y no lo
  arregles) y `pnpm mutar --mutate src/indice/embeber.ts,src/indice/embeber-cli.ts` con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 (salvo el test de arquitectura, como se indica) y su salida resumida está en
  tmp_codex/RESULTADO.md.
- Ninguna llamada real a OpenAI. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
