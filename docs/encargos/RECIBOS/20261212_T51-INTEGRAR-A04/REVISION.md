# Revisión de T51-INTEGRAR-A04

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Hallazgos 5 y 6 de A04: `integrar` guarda las puntuaciones por huella, las reutiliza en un acierto de la caché y
  fuerza la verificación (`--forzar-producto`) si faltan; la puerta de main limpio no cuenta los recibos; el corte
  alcanza a procesos en subdirectorios del worktree.
- 200 tests de herramientas, con y sin `.git` (repetidos por el coordinador).

Aprendido: [[encargos-codex]]

## Commit
fix(herramientas): integrar admite lotes ya verificados y el corte alcanza a los subdirectorios (T51-INTEGRAR-A04)

Por qué: auditoría A04 (hallazgos 5 y 6): integrar fallaba tras un acierto de la caché de T47 y se bloqueaba con
recibos en curso; un nieto huérfano en un subdirectorio escapaba al corte.
Qué: puntuaciones por huella con --forzar-producto si faltan; la puerta ignora docs/encargos/RECIBOS/; búsqueda de
procesos por prefijo de ruta del worktree.
Prueba: 200 tests de herramientas, con y sin .git.
