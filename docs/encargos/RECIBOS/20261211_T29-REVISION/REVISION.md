# Revisión de T29-REVISION

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- La evaluación recibe la revisión de git inyectada (los tests no llaman a git) y se niega a medir con cambios sin
  comitear en `src/`, `eval/` o `tests/fixtures/`.
- Sin git (`GIT_DIR=/nonexistent`) pasan los 173 tests de eval; integrado verificando con `verificar.mjs push`
  (la misma copia sin `.git` que el pre-push): 0. Después, el push entró.

Aprendido: [[trampas-encargos]]
