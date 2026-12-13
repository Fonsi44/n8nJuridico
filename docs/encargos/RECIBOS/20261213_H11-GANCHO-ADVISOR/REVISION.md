# H11-GANCHO-ADVISOR · Revisión del coordinador (D7)

integrar la rama: SÍ
visto bueno del propietario: 13/12/2026, «sí, intégrala y sigue con el plan»
verificado: SÍ (worktree `n8nJuridico-wt-gancho-advisor` sobre `main` en `0839c28`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 257/257; con `GIT_DIR=/nonexistent`: 257/257. `saber lint`: ok.
- Lectura del diff de `herramientas/lib/advisor.mjs`: la marca de tiempo es la del registro del resultado del advisor;
  los avisos de un `tool_use` sin resultado de datos (subagente, `ctx_execute`, `lanzar`, `integrar`) no anulan; los de
  un Bash con `bashProduceResultado` o con id sin resolver sí; la espera solo corre si la orden exige consulta y la
  primera lectura no la ve (20 × 100 ms con `tool_use_id`, 3 × 300 ms sin él).
- Aceptación pendiente tras integrar, en uso real: una consulta y un `lanzar` en la misma respuesta deben pasar.

## Hallazgos

Ninguno. En `ctx_execute` con lenguajes distintos del shell la detección es heurística (ruta protegida más escritura):
guarda contra descuidos, no contra evasión, como dice la página.

Aprendido: [[gancho-advisor]]

## Commit

H11-GANCHO-ADVISOR: D32 sin bloqueos falsos ni consultas repetidas, y ctx_execute bajo la misma regla

Por qué: el propietario pidió optimizar el control del advisor; en la transcripción del 13/12 hubo dos bloqueos falsos
por leer el JSONL antes de que constara la consulta (sospecha, no causa probada: nota de la auditoría A12-8), 19 avisos de tarea que la anularon y commits de rutas protegidas
por ctx_execute que el gancho no veía.
Qué: relectura acotada solo cuando la orden exige consulta; los avisos de tareas sin datos nuevos y el resumen de
compactación no anulan; lanzar vale con una consulta posterior al último commit de su ENCARGO; ctx_execute pasa por la
misma comprobación que Bash (heurística fuera del shell); gancho-advisor.md al día.
Prueba: node --test herramientas/lib/*.test.mjs 257/257 (también sin .git).
