# #0328 P3 Bloque 14. P recorta turnos a 2000 caracteres y V los conserva enteros para no perder negaciones. Documentar la asimetría y probar hechos tras el corte.

- 2026-12-17T09:46:53Z `issue`: P3 Bloque 14. P recorta turnos a 2000 caracteres y V los conserva enteros para no perder negaciones. Documentar la asimetría y probar hechos tras el corte. [src/pipeline/run.ts:92]
- 2026-12-18T08:24:33Z `attempt`: historialParaPlan (plan.ts) deja enteros los turnos del usuario que ve el planificador y corta a 2000 solo los del asistente; makePlan y plan-congelado la usan. Las pruebas en rojo (fecha y negación tras el carácter 2000) pasan. Rama claude/conversacion, cf5910c9. [src/pipeline/plan.ts:118] (worked)
- 2026-12-18T08:24:33Z `fix`: cf5910c9 (claude/conversacion): la regla de turnos vive en historialParaPlan; fecha y negación tras el carácter 2000 llegan al plan (tests/pipeline/conversacion.test.ts). Asimetría restante documentada: el verificador no recibe turnos. Pendiente de integrar.
- 2026-12-18T10:56:02Z `fix`: #0328 integrado en main (a6f0ff6d y 8ae38388, revisión 20261218_0328-HISTORIAL): historialParaPlan es la regla única de turnos del planificador; la batería no cambia.
