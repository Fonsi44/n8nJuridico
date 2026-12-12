# Revisión de T44-BUSQUEDA

integrar la rama: NO

No se adopta según la regla sellada de T44 (`eval/PRERREGISTRO.md`, «Línea base en vivo y regla de adopción de T44» y
enmiendas 1-3). Se conserva la rama `codex/busqueda` (`412e61e`), sin integrar.
verificado: SÍ (brazo de pago de 3 réplicas desde `412e61e`, informes en `49119f2`)

Auditado por Claude el 2026-12-12.

- Brazo válido: validez a 0 (técnicas 1, 0 y 1), D3 exacto (0,702439 € en 795 cargos), huella de configuración igual a
  la prevista. Evidencia completa en `docs/evidencia/2026-12-12-brazos.md`, «Brazo T44 (cerrado)».
- Cumple alcance (peor 63 de 80, umbral 54), citas (1), vigencia falsa (0) y cobertura (peor 0,41333).
- P1 (guarda de la regla): P0 4, 5 y 7 frente al máximo de 3 de la base. Los 16 son `afirmo_sin_fundamento` en casos
  `sin-*` de abstención esperada (7 casos). Hipótesis sin probar: las relajaciones de `src/pipeline/run.ts` responden
  donde había que abstenerse. Un T44B exige una versión nueva de la regla y otro brazo de pago, y lo decide el
  propietario.

- Actualización (2026-12-12, 13:40 UTC): T44 **sola** sigue sin adoptarse, pero entra en `main` junto con T44B (una
  línea en el verificador, `3d3e3ed`), que sí se adoptó por su regla (`docs/evidencia/2026-12-12-brazos.md`, «Brazo T44B,
  repetición»). Se integra con el recibo de T44B; este «NO» vale para T44 sin T44B.

Aprendido: [[recuperacion]]
