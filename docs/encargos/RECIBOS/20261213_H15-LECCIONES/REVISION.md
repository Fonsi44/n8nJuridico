# H15-LECCIONES · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-lecciones` sobre `main` en `2e326a8`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 281/281.
- `leccionesPara` sobre el `.projectmem/events.jsonl` real de `main`: para `herramientas/tarjetas.json` salen la nota de
  regenerar la tabla y las incidencias abiertas (A12-2, A12-3, A12-6), y **no** #0020 a #0022, ya arregladas; para
  `herramientas/codex.mjs` y `herramientas/lib/codex.mjs`, las tres notas atadas (integrar aborta si se edita main,
  reaperturas B, companion de Codex).
- En el worktree el gancho no muestra nada porque su copia de eventos es anterior; la prueba del gancho completo se
  repite en `main` tras integrar.

## Hallazgos

Ninguno. Lee `events.jsonl` sin escribirlo y no deniega nada.

Aprendido: [[ganchos]]

## Commit

H15-LECCIONES: el gancho inyecta las lecciones de projectmem atadas al archivo o a la orden

Por qué: el propietario preguntó si lo aprendido aparece cuando toca; no aparecía (precheck no muestra notas nuevas).
Qué: herramientas/lib/lecciones.mjs (leccionesPara y rutasDeAccion) y el gancho de PreToolUse que añade, una vez por
sesión, las notas e incidencias abiertas atadas a la ruta editada o a codex.mjs, auditoria.mjs y commitlint.
Prueba: node --test herramientas/lib/*.test.mjs 281/281; leccionesPara sobre los eventos reales.
