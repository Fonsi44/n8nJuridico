---
name: encargo-codex
description: Úsala cuando, como coordinador (Claude), vayas a encargar a Codex una tarea del plan. Cubre preparar, rellenar el ENCARGO, comprobar y lanzar. No la uses si eres Codex ejecutando un encargo.
---

# Encargar una tarea a Codex (D7, D22, D24)

Detalle completo: `docs/conocimiento/paginas/encargos-codex.md`. Órdenes: `node herramientas/codex.mjs --help`.

1. `git status` limpio y todo comiteado: el worktree parte de HEAD.
2. `node herramientas/codex.mjs preparar <TARJETA> <slug>`.
3. Rellena el `ENCARGO.md` del recibo:
   - `Complejidad: baja|media|alta|muy alta (motivo)`, que fija modelo y esfuerzo (D24).
     «Muy alta» corre con esfuerzo high, como alta (D24, 14/12). Un encargo del chat que solo diagnostica o prepara
     datos de prueba es «media» (va en sol).
   - `Skills:` con las que aplican (al menos superpowers:test-driven-development y verification-before-completion).
   - Antecedentes con la búsqueda hecha: `rg -i "<tema>" docs/` y `pjm search "<tema>"`.
   - Codex no tiene Context7 ni MCP (D22). Comprueba tú las versiones y las API (Context7, `npm view`)
     y escribe lo comprobado en el encargo.
   - Pasos copiados del plan, una lista cerrada de archivos, las órdenes de test exactas y la aceptación.
   - En `## Comprobación previa`, registra el rojo observado sobre el código actual (o por qué no aplica),
     la fuente de cada cifra y el cotejo entre alcance, órdenes y aceptación.
   - Las reglas que antepone `lanzar` ya fijan tests sin `.git`, Node puro en herramientas, Postgres del
     proyecto, Stryker focal al 85 %, `pnpm verificar --sin-mutantes` y la prohibición de la API de Anthropic.
4. `node herramientas/codex.mjs comprobar <TARJETA>` → «encargo listo».
5. Comitea el ENCARGO en main con el asunto `<TARJETA>: encargo …`.
6. Lanza en segundo plano (Bash `run_in_background`): `node herramientas/codex.mjs lanzar <TARJETA>`.
   No consultes el estado sin motivo: llega una notificación al terminar.
   Al cortar por tiempo o señal, el lanzador lista y termina los procesos del encargo, incluidos los nietos del bróker.
7. Después, la skill `integrar-encargo`.
