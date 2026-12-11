# Revisión de T31-CONTRADICCIONES

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Cuatro ejecuciones.

- Batería de contradicciones escrita por Codex sobre las 76 líneas de oro de la v1.1 (solo los tipos que admite cada
  línea), con motivo y pregunta; mitades asignadas por regla. Claude leyó las 68 de la mitad final (antes de T33).
- Con el auditor de T33: 69 válidas en ajuste, **66 en la final** (máximo 6 fallos con el 90 %) y 29 descartes. Batería
  congelada: sha256 `833f25f2…20ebe7`.
- `eval/contradicciones.ts` al 85,71 % de mutantes; integrado verificando como el pre-push: 0.
- Sellado pendiente: tras integrar T36, que cambia el juez con el que se calcula la validez.

Aprendido: [[trampas-encargos]]
