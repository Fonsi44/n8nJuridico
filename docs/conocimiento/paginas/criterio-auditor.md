---
titulo: Criterio del auditor Claude por la CLI (Opus con advisor Fable)
fuentes: [herramientas/auditar-claude.mjs, herramientas/lib/auditar-claude.mjs, docs/DECISIONES.md]
actualizado: 2026-12-14
---

Va con la suscripción del propietario (sin API key): no hay dinero ni topes de por medio (propietario, 14/12). Las
respuestas de 19:56 a 20:11 del 14/12 se dictaron leyendo el árbol de trabajo y no el commit citado: hay que auditarlas
de nuevo antes de apoyarse en ellas.

- `node herramientas/auditar-claude.mjs peticion <archivo>` pasa la petición por la entrada estándar a Opus 5.5 con
  Fable 5.2 como advisor, sin plugins, MCP, ganchos ni CLAUDE.md, y solo con Read, Grep y Glob. `.env*` está
  denegado con `--settings`.
- **Versión citada.** La CLI resuelve con git los commits (7-40 hex) y las ramas `codex/<slug>` que cita la petición
  y los deja como `anexos/<ref>.patch` en el directorio aislado, hasta 10 de 400 KB cada uno. Claude lee la versión
  citada sin tener Bash. No puede recalcular huellas sha256.
- **Advisor.** La instrucción exige consultarlo antes de responder. Solo se acredita si su modelo aparece en
  `modelUsage` del JSON de salida; si no aparece, la respuesta es inválida.
- **Respuesta.** La primera línea es `aceptado`, `aceptado con condiciones`, `corregir` o `pregunta`, y la última
  `VEREDICTO: P1=<n> P2=<n> P3=<n>`. Con un P1 no puede ser «aceptado» (A18-5). P1 afecta a seguridad, datos o
  funcionalidad para el usuario, P2 es un defecto acotado y P3 uno menor.
- **Salidas.** La respuesta válida va a `tmp_codex/mesa/respuestas/<nombre>`; nunca sobrescribe otra ni usa un nombre de
  `tmp_codex/mesa/peticiones/`, el buzón del redactor. La inválida no se tira: queda en
  `tmp_codex/salidas/peticiones-claude/<nombre>.invalida.json` y la orden sale con 1. Una salida 0 solo acredita el
  formato: hay que leer el dictamen y comprobar sus condiciones antes de decidir.
