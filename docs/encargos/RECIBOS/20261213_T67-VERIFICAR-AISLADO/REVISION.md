# Revisión de T67-VERIFICAR-AISLADO

integrar la rama: SÍ
verificado: SÍ (rama `codex/verificar-aislado` rebasada sobre `8a86846`)

*Segunda corrección (13/12/2026, tarde):* la causa de la lentitud no era T67. Medido a solas por el mismo camino que
falló (`verificar push --forzar-producto` desde su worktree, incremental vacío): **1.012 s**, Stryker completo en 16 min
17 s, 88,67 %, y 0 bases `verif_*` al terminar; `main` tardó 1.040 s por el mismo camino. El corte de la mañana (19 % a
los 90 minutos) se debió a que el Mac entró en reposo con la tapa cerrada: `pmset -g log` registra «Entering Sleep
state due to 'Clamshell Sleep'» a las 01:08 del 13/12 y despertares breves después, dentro de la ventana de la
verificación. La atribución de la lentitud a T67 se escribió en `.projectmem/plan.md` y en pjm
(«la lentitud la introduce T67», con una sola ejecución), y estaba mal; este recibo decía «causa sin reproducir».


*Corrección del coordinador (13/12/2026):* la primera versión de esta revisión decía «integrar: SÍ» y «verificado: SÍ», y
estaba mal. Al integrar, la verificación completa en modo push se cortó a los 5.449 s con Stryker al 19 % (2.279 de
5.889 mutantes, 55 agotados); el control sin T67 verificó en 1.004 s. Causa sin reproducir. Sigue T67B.

Auditado por Claude el 2026-12-13.

- Solo cambian los cinco archivos permitidos. Fuera de GitHub Actions, `entornoPostgres` crea
  `verif_<pid>_<milisegundos><aleatorio>` en `127.0.0.1:5433` y la borra al salir (`DROP DATABASE … WITH (FORCE)` en
  `process.once('exit')`). Rechaza toda URL que no sea de ese servidor o que apunte a una base protegida (la de
  `.env.example` o la de `.env.local`). Antes de crear la suya, borra las `verif_*` de más de 6 horas sin conexiones y
  cuyo proceso ya no existe. En GitHub Actions no cambia nada. No toca `verificar.mjs` (disjunto de T63).
- Codex ejecutó `pnpm verificar --sin-mutantes` real: usó `verif_97013_…` (con 001-005 dentro), al terminar quedaban 0
  bases `verif_*`, y la base `chat` tenía antes y después los mismos esquemas, tablas y filas de `schema_migrations`
  (capturas con el mismo SHA-256).
- Repetido por el coordinador: `node --test herramientas/lib/*.test.mjs` 210/210.
- P3: la limpieza de los 239 esquemas huérfanos ya existentes en `chat` (#0011) sigue pendiente; desde ahora los tests
  los crearán en la base temporal.

- La prueba de aceptación del encargo no incluía Stryker, que es donde aparece la lentitud.

- Pruebas versionadas (tablas, logs resumidos y líneas de `pmset`): `docs/evidencia/2026-12-13-tanda-0.md`.

Aprendido: [[encargos-codex]]

## Commit

T67-VERIFICAR-AISLADO: la verificación local usa una base temporal propia y nunca migra la base del proyecto

Por qué: pjm #0012. En local, integrar, el pre-push y Codex aplicaban a la base real las migraciones del árbol que
verificaban (la 004 y la 005 se aplicaron así antes de auditarlas) y dejaban esquemas huérfanos.
Qué: entornoPostgres crea y borra una base verif_* por proceso, protege las bases configuradas y limpia las huérfanas;
regla de lanzar y encargos-codex.md actualizadas.
Prueba: node --test herramientas/lib/*.test.mjs 210/210; verificar --sin-mutantes real en una base temporal con la base
chat idéntica antes y después.
