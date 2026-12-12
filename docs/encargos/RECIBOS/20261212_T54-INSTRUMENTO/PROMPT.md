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

# T54-INSTRUMENTO · La evaluación guarda en cada caso las candidatas y los bloques previos al verificador

Complejidad: media (sin esto no se puede medir la recuperación por brazos)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Plan de medición de `docs/conocimiento/paginas/recuperacion.md` (auditoría A05, P1): para cada caso, el informe debe
guardar las 5 normas candidatas y los bloques seleccionados **antes del verificador**, y aparte el veredicto del
verificador. Hoy `eval/run.ts` guarda candidatas solo en las abstenciones y la evidencia citada solo en las respuestas, y
pasa un `emit` vacío al pipeline (`eval/run.ts:506`: `runQuestion(…, () => {})`).

El evento `fetching` (`src/pipeline/run.ts:158`) sale **antes** del filtro de vigencia: lista intentos, no evidencia.
La evidencia se fija en `run.ts:164` (`evidence.push`), antes del verificador (`run.ts:240-254`). Falta además un evento
cuando una norma entra en las candidatas (`run.ts:131`).

## Lo que hay que hacer

1. Dos eventos nuevos en `ProgressEvent` (`src/pipeline/contrato.ts`): `{ type: 'candidata'; normaId }` en `run.ts:131`
   y `{ type: 'evidencia'; normaId; blockId }` justo en `evidence.push` (`run.ts:164`). Nada más cambia en el pipeline;
   ningún consumidor de la interfaz filtra por tipo de evento (`rg ProgressEvent src`: solo `contrato.ts` y `run.ts`).
2. `eval/run.ts` recoge los eventos de cada caso y añade a **todas** las respuestas del informe (respuestas y
   abstenciones, también en la etapa de búsqueda): `candidatasPipeline` (normas, en orden) y `bloquesPrevios`
   (`normaId#blockId` de los eventos `evidencia`, en orden), además de lo que ya guarda. El veredicto del verificador sale del motivo de la
   abstención o de la respuesta.
3. `docs/evidencia/2026-12-12-alcance.py` no se toca (su huella está sellada).

## Comprobación previa

El coordinador leyó `ProgressEvent` (`src/pipeline/contrato.ts:14-19`), el `emit` vacío de `eval/run.ts:506` y el
evento `fetching` de `run.ts:158`. Hay otro encargo (T44, sin integrar) que toca `relajaciones` en `src/pipeline/run.ts`:
toca solo la línea 131 y el import del tipo, para no chocar.

## Archivos que puedes tocar

`src/pipeline/contrato.ts`, `src/pipeline/run.ts` (solo las dos emisiones, líneas 131 y 164), `eval/run.ts`, `tests/eval/run.test.ts`,
`tests/pipeline/run.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: una respuesta y una abstención del informe llevan `candidatasPipeline` y `bloquesPrevios`; una
  abstención del verificador conserva los bloques que el verificador rechazó; el pipeline emite `candidata` una vez por
  norma.
- Órdenes (todas a 0), con la salida pegada: los tests del área, `pnpm typecheck`, `pnpm lint`, Stryker de `eval/run.ts`
  (≥ 85 %) y `pnpm verificar --sin-mutantes`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (los eventos nuevos no deben llegar al navegador)

`integrar` falló en `pnpm typecheck` (`app/components/Progress.tsx(6,60): error TS2366`), lo que tu RESULTADO ya decía
en «Bloqueado» y el coordinador no leyó. `src/server/chat.ts:87` reenvía al navegador todos los eventos sin mirar su tipo,
así que ampliar `ProgressEvent` cambia lo que ve el usuario. Decisión del coordinador (conservadora):

1. `ProgressEvent` vuelve a ser exactamente el de antes. Los dos eventos nuevos van en un tipo propio de instrumentación
   (p. ej. `EventoInstrumento = { type: 'candidata'; normaId } | { type: 'evidencia'; normaId; blockId }`) y el `emit` del
   pipeline acepta la unión de ambos.
2. `src/server/chat.ts` reenvía al navegador **solo** los `ProgressEvent` (filtra los de instrumentación).
3. `eval/run.ts` sigue recogiéndolos para el informe.
4. Nada de `app/` cambia.

Tests en rojo primero: el flujo SSE de una pregunta no lleva ni `candidata` ni `evidencia`; el informe de la evaluación
sigue teniendo `candidatasPipeline` y `bloquesPrevios`. Archivos adicionales permitidos: `src/server/chat.ts`,
`tests/server/chat.test.ts`. Tu rama ya tiene el commit de `integrar`: deja tus cambios sin comitear encima. Órdenes, todas
a 0 y con la salida pegada: `pnpm typecheck`, `pnpm lint`, los tests del área y Stryker de `eval/run.ts` (≥ 85 %; si el
tiempo no da, dilo en «Bloqueado» con la cifra parcial).
