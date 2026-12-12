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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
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

## Reapertura (el límite sale de una medición; causas y parada de la regla de método; etapa de búsqueda)

**Retirado**: los 192 KiB de arriba no tenían fuente (A04, hallazgo 2). Sustituye los puntos 2 y 3.

Medido por el coordinador con `tmp_codex/sonda-tam.ts` (solo el planificador llama al modelo; el resto se mide sin
facturar) y el recuento de tokens gratuito de Anthropic (`messages.countTokens`): en `main`, 8 de 105 casos pasan de 64
KiB y el mayor son **421.329 bytes = 163.595 tokens**; con la búsqueda de T44, 13 pasan de 64 KiB (máximo 239.613
bytes). Por encima de 100.000 tokens, Haiku 5.5 cobra toda la petición a 0,50/2,50 $ por millón (no 0,10/0,50). El
mismo caso varía entre ejecuciones (el planificador no es determinista).

1. **Límite en tokens contados**, no en bytes: el envoltorio cuenta los tokens de entrada exactos de cada petición que
   no sea del planificador con un contador **inyectado** (en `eval/cli.ts`, `client.messages.countTokens` con el mismo
   modelo, sistema y mensajes) y corta si pasan de **95.000** (margen bajo el escalón de 100.000), con causa
   `cota_entrada` y los tokens contados. Los tests usan un contador falso: **sin red**.
2. **Cota previa en tokens**: la cota por caso usa 95.000 tokens por llamada (no bytes); el estimador la imprime.
3. **Causa de presupuesto** (A04, hallazgo 3): `abstainOnError` en `src/pipeline/run.ts:216` crea la abstención
   `presupuesto` sin `causaTecnica`; añádele una causa (`presupuesto_agotado`). No toques nada más de ese archivo
   (otro encargo cambia `relajaciones`).
4. **Parada tras una réplica inválida** (`docs/conocimiento/paginas/metodo-evaluacion.md`): el bucle de réplicas de
   `eval/run.ts` para el lote si una réplica supera el 2 % de abstenciones técnicas, como ya hace con el corte del BOE.
5. **Etapa de búsqueda** (decisión delegada, A04 conforme): opción `--etapa busqueda` en `pnpm eval`, **todo dentro de
   `eval/`** (no se toca `contrato.ts` ni el juez): el planificador llama al modelo y toda petición posterior se rechaza
   **sin facturar** con `causaTecnica` `etapa_busqueda`; en ese modo no se ejecuta el juez y la validez se calcula con
   las demás causas (las `etapa_busqueda` no cuentan para el 2 % ni para la parada del punto 4). Se conservan `kind`,
   `candidatas` e `intentos` de cada caso (el script de alcance no cambia). Los informes de la etapa llevan otro nombre
   de archivo y la marca de etapa parcial (D27: puede parar un cambio, nunca adoptarlo). En la etapa, cuenta las
   peticiones rechazadas cuya `entradaEstimada` pasa de 95.000 bytes y registra sus tokens contados: así se predicen
   los cortes que tendría una réplica de pago.
6. **Contador**: si `entradaEstimada` es ≤ 95.000 (cota de un token por byte), no se llama al contador. Si el contador
   falla, es una abstención técnica con causa propia (`contador_tokens`), nunca un pase.

## Comprobación previa

El coordinador comprobó: `abstainOnError` en `src/pipeline/run.ts:215-221`; el bucle de réplicas en
`eval/run.ts:540-545` solo para con `corteBoe`; el contador de tokens es gratuito (documentación oficial de Anthropic,
«Pricing and rate limits»: 5.000 peticiones por minuto en el nivel inicial); el worktree ya está sobre `main`.

Archivos adicionales permitidos: `eval/cli.ts`, `src/pipeline/run.ts` (solo `abstainOnError`), `tests/pipeline/run.test.ts`.
Stryker de `eval/run.ts` (≥ 85 %) y `pnpm verificar --sin-mutantes`. **Prohibido llamar a la API de Anthropic.**

**Tests de esta reapertura** (sustituyen a los de 100 y 200 KiB de arriba), primero en rojo: 95.000 tokens contados
pasan y 95.001 se cortan con `cota_entrada` y el recuento; con `entradaEstimada` ≤ 95.000 no se llama al contador; un
fallo del contador da `contador_tokens`; `presupuesto` lleva su causa; un lote para tras una réplica inválida; en la
etapa de búsqueda, tres réplicas con todos los casos rechazados terminan las tres y sus informes tienen otro nombre.
Archivos adicionales permitidos: `tests/eval/*`.
