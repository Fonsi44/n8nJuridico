# Revisión de T47-COLA

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Cola: Stryker y suite exclusivos, cupo sobre núcleos libres, 30 % para compartidos, turno anidado, `--sin-mutantes`; verificación una vez por árbol (huella sin `docs/`, marcas solo de verificaciones completas en push, fuera de las rutas de Codex).
- 184 tests de herramientas, con y sin `.git` (repetidos por el coordinador tras instalar dependencias en el worktree).

Aprendido: [[encargos-codex]]
