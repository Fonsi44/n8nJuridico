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
