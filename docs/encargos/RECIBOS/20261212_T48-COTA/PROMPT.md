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

# T48-COTA · El guarda de tamaño del evaluador no corta lo que el chat sí enviaría, y todo corte lleva su causa

Complejidad: alta (invalida las mediciones en vivo y toca la cota de gasto, D3)
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Comprobado por el coordinador, sin gastar:

- En las 4 réplicas en vivo (prueba y brazo base) hubo 45 abstenciones `llm_no_disponible` **sin `causaTecnica`**. El
  único lanzamiento de `LlmUnavailableError` en `src/` (`src/llm/anthropic.ts:63-65`) lleva siempre causa; así que las
  lanzan los tres sitios del envoltorio del evaluador, `eval/run.ts:93` (cota), `:102` (verificador inválido) y `:108`
  (implicación, desactivada en esas réplicas).
- Indicios de `:93` (entrada estimada > `LIMITE_ENTRADA` = 64 KiB): 27 casos distintos, 12 repetidos entre réplicas
  (hasta 4 veces), todos con búsquedas hechas; y las llamadas facturadas se amontonan bajo el límite (máximo 23.387
  tokens de entrada). **El chat no tiene ese guarda**: la medición salía del camino del chat (D27).
- `LIMITE_ENTRADA` también fija la cota previa por caso (`eval/run.ts:397-399`); el proveedor sigue reservando el coste
  máximo de cada llamada antes de hacerla (T20), así que el gasto real sigue acotado.

## Lo que hay que hacer

1. Los tres lanzamientos del envoltorio llevan una `causaTecnica` distinguible (sitio `cota_entrada`, `cota_salida` para
   `maxTokens`/`advisor`, `verificador_invalido`, `implicacion_invalida`), con la entrada estimada y el límite cuando
   aplique, y llegan al informe como las de T43.
2. `LIMITE_ENTRADA` sube a **192 KiB**; la cota previa se recalcula sola. Comprueba con la batería v1.1 cuál es la nueva
   cota por réplica (sin red: la estimación es local) y escríbela en RESULTADO.md.
3. Nada más cambia en el evaluador ni en `src/`.

## Archivos que puedes tocar

`eval/run.ts`, `tests/eval/run.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y
`.pnpm-store/`.

## Tests

- Primero en rojo: cada uno de los tres sitios produce una abstención con su `causaTecnica` en el informe; una petición
  de 100 KiB ya no se corta y una de 200 KiB sí, con causa `cota_entrada`.
- **Postgres: solo el del proyecto** (docker, `127.0.0.1:5433`, esquema propio). Nunca otro servidor de la máquina.
- Los tests no dependen del `.git`. Órdenes (todas a 0), con la salida pegada: los tests del área, `pnpm typecheck`,
  `pnpm lint` y Stryker **solo de `eval/run.ts`** (≥ 85 %). **No** ejecutes `pnpm verificar` completo ni el Stryker
  global: lo hace el coordinador al integrar (decisión de recursos del propietario).
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas» y la cota nueva por réplica. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
