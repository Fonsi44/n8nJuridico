# F4-HECHOPREGUNTA · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-conversación: `claude/hecho-pregunta`, `71e97c0a` y `36fed5a7`. Revisiones independientes, sin
P1: `tmp_codex/mesas-claude/revision/20261218-1945-hecho-pregunta-71e97c0a.md` y `20261218-2010-hecho-pregunta-36fed5a7.md`;
la segunda cierra el P2-1 y el P3 de la primera.

## Evidencia y límites

- Causa de `sin-lsc-firma` (P0 en todas las réplicas): el planificador convierte «¿Firmaron…?» en «¿Deben firmar…?», y
  el chat contesta el deber en vez del hecho del caso.
- `src/pipeline/hecho.ts` detecta ese cambio entre la pregunta literal y la autónoma. `run.ts` se abstiene entonces con
  `sin_evidencia`, entre el verificador y el redactor, con un mensaje que nombra la norma sin citarla.
- No dispara si el usuario ya pregunta el deber, ni ante hechos de la propia norma (entrar en vigor, publicarse,
  derogarse, modificarse o promulgarse).
- Sin API, sobre las 927 respuestas con plan de tres ternas, solo dispara en `sin-lsc-firma` 9/9 y `sin-et-acta` 9/9.
  `07cd1ca1` es fuera de muestra.
- Pruebas: hecho + conversación 49/49. La mutación focal de `hecho.ts` da 89,71 %.
- **P3, límite conocido:** el deber solo se reconoce si abre una «¿…».

Aprendido: nada nuevo
