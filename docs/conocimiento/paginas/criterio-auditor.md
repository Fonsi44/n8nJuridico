---
titulo: Criterio del auditor Claude por la CLI (Opus con advisor Fable)
fuentes: [herramientas/auditar-claude.mjs, herramientas/lib/auditar-claude.mjs, docs/DECISIONES.md]
actualizado: 2026-12-14
---

- Para una petición de coordinación, `node herramientas/auditar-claude.mjs peticion <archivo>` pasa el texto por la entrada estándar a Opus 5.5 con Fable 5.2 configurado como asesor. La configuración por sí sola no acredita una consulta efectiva al asesor.
- El auditor dispone de Read, Grep y Glob. Cita archivo, línea y evidencia. Distingue lo comprobado por lectura de las pruebas que requieren ejecución. No abre archivos de entorno.
- P1 afecta a seguridad, datos o funcionalidad para el usuario. P2 identifica un defecto acotado y P3 uno menor.
- La primera línea debe ser `aceptado`, `aceptado con condiciones`, `corregir` o `pregunta`. La última recoge los recuentos en el formato `VEREDICTO: P1=<n> P2=<n> P3=<n>`.
- La CLI guarda la respuesta válida en `tmp_codex/mesa/respuestas/` con el nombre de la petición. Rechaza sobrescribir una respuesta. Una salida 0 acredita que recibió una respuesta válida. Hay que leer el dictamen y comprobar las condiciones antes de decidir.
