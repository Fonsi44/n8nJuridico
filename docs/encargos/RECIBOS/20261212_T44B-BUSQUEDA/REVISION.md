# Revisión de T44B-BUSQUEDA

integrar la rama: SÍ
verificado: SÍ (brazo de repetición desde `3d3e3ed`, informes en `93d65f8`; etiqueta `medido/t44b-3d3e3ed`)

Auditado por Claude el 2026-12-12.

- Adoptado por su regla (`eval/PRERREGISTRO.md`, regla de T44B y enmienda 1). Alcance 65, 60 y 62; P0 1, 0 y 1; citas
  1; vigencia falsa 0; cobertura de 0,42667 o más. Evidencia en `docs/evidencia/2026-12-12-brazos.md`, «Brazo T44B,
  repetición (cerrada)».
- Se integra **junto con T44** (`412e61e`, etiqueta `medido/t44-412e61e`): los seis archivos de `src/pipeline/` y sus
  tests, en un solo commit. Los dos commits medidos quedan con etiqueta para reproducir los informes.
- Repetido por el coordinador en el worktree: `tests/pipeline` 167/167; `tsc` y `eslint` a 0. Stryker de
  `verificador.ts` 88,24 % (Codex); `integrar` lo vuelve a medir.
- P2: se abstiene más que T44 (abstenciones indebidas 28, 37 y 37 frente a 35, 27 y 33), y quedan 2 P0 en casos sin
  respuesta. Con la búsqueda local (T61), las relajaciones de T44 para el «and» del BOE pueden quedar superadas.
- P3: el asunto va en formato convencional porque `T44B-…` no sigue la convención de reencargo, que pone la letra al
  final (`T44-BUSQUEDAB`; `tests/herramientas/commitlint.test.ts`). La tarjeta la nombré mal yo; pjm #0008 (no es un defecto).

Aprendido: [[recuperacion]]

## Commit

fix(pipeline): búsqueda por nombre de norma y verificador sin casos concretos a medias (T44 y T44B)

Por qué: regla de adopción de T44B (eval/PRERREGISTRO.md). T44 sola no se adoptó (P0 4/5/7); con la línea nueva del
verificador, el brazo de repetición cumple todas las guardas.
Qué: planificador que nombra la norma en tituloWords y relajaciones que pasan el final del título al texto (T44); una
línea en VERIFIER_SYSTEM: false si la pregunta pide decidir un caso concreto al que le falta un hecho (T44B).
Prueba: brazos de pago 96f79f5a (T44) y 0b6691bb (T44B; validez 0/2/0, D3 exacto, alcance 65/60/62, P0 1/0/1);
tests/pipeline 167/167; Stryker de verificador.ts 88,24 %. Commits medidos: medido/t44-412e61e y medido/t44b-3d3e3ed.
