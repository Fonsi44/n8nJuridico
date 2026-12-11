---
name: cierre-de-sesion
description: Úsala antes de dar por terminada una sesión o una tanda de trabajo en este repo, para no dejar nada sin documentar, sin registrar o sin subir. Vale para Claude; Codex cierra con su RESULTADO.md.
---

# Cierre de sesión (D21, D22, D25)

El gancho Stop bloquea si quedan cambios sin documentar o si el lint falla. Esta skill cubre lo que el
gancho no puede ver.

1. `git status --short` vacío; cada commit dice por qué, qué y cómo se probó.
2. `node herramientas/saber.mjs lint` a 0. Lee los avisos de topes (CLAUDE.md ≤ 40, DECISIONES ≤ 30).
3. Lo aprendido y comprobado está en `docs/conocimiento/paginas/`. Cada decisión está en DECISIONES.md
   (en estado actual, D25) y en `pjm decision`.
4. Errores: `pjm log` al encontrarlos, `pjm attempt` por cada intento y `pjm fix` al cerrarlos.
   Gotchas: `pjm note "gotcha: …"`.
5. `.projectmem/plan.md` al día: casillas marcadas y pendientes nuevos añadidos.
6. `git push`, con la CI en verde (`gh run list --limit 1`).
7. Informe al propietario: qué se hizo, cómo se comprobó y qué queda pendiente.
