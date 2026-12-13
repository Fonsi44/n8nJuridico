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

# G-REGISTROS · Registro por lista permitida; el chat deja de volcar mensajes y trazas

Complejidad: media (registro del núcleo; afecta a los errores del chat y del cliente del modelo)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta G-REGISTROS del Plan 3 (`docs/superpowers/plans/2026-12-12-motor-expedientes.md`) y spec del motor §9:
  «registros por lista permitida (hoy `run.ts:223-233` registra mensajes y trazas)». La hace el carril A con la regla de B.
- Hoy: `src/pipeline/run.ts:231` registra `logDetail(error)` con `name`, `message` y `stack` (`run.ts:235-242`); el
  mensaje de un error puede llevar texto de la pregunta o de la evidencia. `src/llm/anthropic.ts:65` registra la causa.
- Regla del coordinador (la «regla de B», que no estaba escrita):
  - Un registro es `{ evento, ...campos }` con `evento` de una lista cerrada y campos de una lista permitida: `sitio`,
    `clase`, `estadoHttp`, `codigo`, `intento`, `duracionMs`, `modelo`, `version`, `nombreError`.
  - Valores: números finitos o cadenas cortas con forma de identificador (`/^[a-z0-9_.:-]{1,64}$/i`); cualquier otro valor
    se sustituye por `"[omitido]"`. Campos desconocidos se descartan.
  - Nunca el mensaje de un error, su traza, el texto de la pregunta, de la respuesta ni de la evidencia.

## Lo que hay que hacer

1. `src/core/registro.ts`: `registrar(evento, campos)` con la regla de arriba, que escribe una línea JSON en stderr; y
   `campoDeError(error)` que solo devuelve el `name` saneado.
2. `src/pipeline/run.ts` y `src/llm/anthropic.ts`: sustituir sus `console.error` por `registrar`, sin mensaje ni traza.
3. Permanencia: `tests/core/sin-consola.test.ts` falla si aparece `console.` en `src/` fuera de una lista explícita de
   salidas de CLI (`src/sources/boe/copia-cli.ts`, `src/indice/cargar.ts` en su bloque de CLI, `src/indice/embeber.ts`
   por el aviso de gasto de T57B, `src/indice/embeber-cli.ts`, `src/indice/exportar-cli.ts`), cada una con su motivo.
   Distinto de `src/salida/registro.ts`, que es el registro de la puerta de salida.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: un error cuyo mensaje contiene el texto de la pregunta llega a `console.error` con ese texto
  (`run.ts:231`).

## Archivos que puedes tocar

`src/core/registro.ts`, `src/pipeline/run.ts`, `src/llm/anthropic.ts`, `tests/core/registro.test.ts`,
`tests/pipeline/run.test.ts`, `tests/llm/provider.test.ts`, `tests/core/sin-consola.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `registro.test.ts` (fast-check): ningún campo desconocido ni valor de texto libre llega a la salida; números y
  identificadores, sí; el nombre de un error sale saneado y su mensaje y su traza nunca.
- `run.test.ts`: un error inesperado con el texto de la pregunta en su mensaje se registra sin ese texto y la respuesta
  sigue siendo la abstención de hoy.
- `provider.test.ts`: la indisponibilidad del modelo se registra con `sitio`, `clase` y `estadoHttp`, sin texto.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/core/registro.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts`,
  `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/core/registro.ts,src/pipeline/run.ts,src/llm/anthropic.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- El comportamiento del chat no cambia salvo lo registrado. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
