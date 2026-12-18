# D33 «Opus por la CLI» · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-conversación: `claude/d33-opus`. En main son `43ce5d13` (el cerrojo, `escribirMarca`), `46409681`
(`diaria` y `avanzar`) y `21fb1600` (los arreglos). Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1205-d33-opus-cfad6978.md` (un P1) y `20261218-1510-d33-arreglos-80663371.md`
(P1 y P2 cerrados).

## Evidencia y límites

- `auditar-claude.mjs diaria` audita un tramo de commits de Claude con Opus por la CLI, sin escribir en el repo.
  `avanzar --dictamen` avanza `AUDITADO_HASTA` solo sin P1, con el cerrojo de `codex.mjs auditado`.
- Falla cerrado ante un P1, P2 o P3 escrito fuera de forma, ante una ubicación inválida y ante un tramo fuera de la marca
  y HEAD. No duplica incidencias.
- Pruebas: `auditar-claude` 32/32, `auditoria-diaria` 12/12 y `marca-auditoria` 4/4. Las cinco mutaciones manuales de la
  revisora se detectan.
- **P2 residual antes del primer `avanzar` real** (rama `claude/d33-normaliza`): minúsculas, «P 1», «P-1», caracteres de
  ancho completo y cirílicos, y una segunda línea VEREDICTO.
- **P3:** la independencia del auditor depende solo de la instrucción, y `diaria` no encadena `avanzar`.
- El plist no está cargado: la coordinadora lo cargará tras cerrar el P2.

Aprendido: nada nuevo
