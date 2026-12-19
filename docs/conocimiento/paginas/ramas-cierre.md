---
titulo: Cierre de ramas y worktrees ya integrados
fuentes: [herramientas/ramas.mjs, herramientas/lib/ramas.mjs, herramientas/lib/ramas.test.mjs, herramientas/gancho.mjs, herramientas/codex.mjs]
actualizado: 2026-12-19
---

## Por qué
- Antes cerraba las ramas `codex.mjs integrar` → `retirar()` con `git branch --merged main`. Desde el 18/12 Dirección integra
  por cherry-pick o `git apply`: el hash cambia, `--merged` no ve nada y nadie llama a `retirar()`. Había 38 worktrees abiertos.
- Los «eventos propios» de projectmem (`.projectmem/events.jsonl`, ignorado por git) de esos worktrees son los que
  captura solos el gancho post-commit («New feature: …», `auto_captured`). Medido el 19/12: ninguno era manual
  (`pjm note`/`decision`), así que no son lecciones perdidas. Aun así se archivan antes de borrar.

## Norma
- Una rama está integrada si consta en el **registro** `tmp_codex/ramas-integradas.jsonl` del principal con su punta actual
  (lo escribe `integrar`, o `ramas.mjs marcar <rama>` para lo integrado a mano), si `git merge-tree --write-tree main <rama>` da
  el árbol de main o si `git cherry main <rama>` no tiene líneas «+». El registro manda: merge-tree falla cuando main retocó
  después lo integrado (pasó con `claude/cierre-sin-d33`). Si la rama avanzó tras registrarse, el registro ya no la cubre.
  Un conflicto o una diferencia la deja abierta. Manda el contenido, nunca el hash.
- `node herramientas/ramas.mjs estado`: por worktree, lo que lo retiene (commits sin integrar, cambios sin comitear, ignorados
  que no se regeneran, `.lanzar.lock`, proceso con su cwd dentro, actividad en los últimos 120 min, HEAD suelto, `git worktree lock`).
  Si no se puede listar los procesos (`lsof`), no se cierra. Regenerables: `node_modules/`, `coverage/`, `reports/`,
  `.stryker-tmp/`, `graphify-out/`, `.next/`, `.cache/`, `*.tsbuildinfo`, `next-env.d.ts`, `.projectmem/summary.md`.
  Un ignorado idéntico al del principal (p. ej. `.env.local` copiado) no cuenta.
- `node herramientas/ramas.mjs cerrar [--aplicar]`: sin `--aplicar` solo dice qué haría y no escribe nada. Con él, por worktree
  cerrable: eventos propios (los que main no tiene por `id` ni por `summary`+`type`) a `tmp_codex/archivo-worktrees/<slug>/events-propios.jsonl` del checkout principal (sin duplicar;
  `pjm` no tiene importación y `events.jsonl` no se edita a mano), `tmp_codex/` a `<slug>.tgz` (si existe, `<slug>.2.tgz`; se lee
  con `tar -tzf` antes de seguir), `git worktree remove` sin `--force` y `git branch -D`. Antes de borrar vuelve a mirar el estado.
  Un fallo en un worktree no detiene los demás ni pierde nada: cada paso se puede repetir. Un cerrojo en el directorio común de git
  evita dos cierres a la vez y no actúa si hay una integración en curso.
- **Disposición de Dirección**: `tmp_codex/ramas-disposicion.json` del principal, `{"claude/x": "descartada"}` o
  `{"claude/x": {"estado": "aparcada", "motivo": "…"}}`. Esas ramas se etiquetan `archivo/<rama>` antes de borrarlas, aunque
  tengan commits sin integrar; los cambios sin comitear, el lock y el uso las siguen reteniendo.
- `node herramientas/ramas.mjs integrar <rama>`: desde el principal, en main y limpio, cherry-pick de lo pendiente y cierre de la
  rama en la misma orden y anota en el registro qué rama entró en qué commit de main. Con conflicto aborta y main queda intacta.
  No empuja ni verifica.
- **Automático**: el gancho `inicio` lanza `ramas.mjs cerrar --aplicar --informe` aparte (una vez cada 10 min como mucho) y deja
  el informe en `tmp_codex/ramas-cierre-informe.txt` del principal. Dirección lo ejecuta además tras cada integración.
- Ramas sin worktree: las `claude/*` y `codex/*` ya integradas (84 el 19/12) se borran igual; las de la disposición se etiquetan antes. Las pendientes y las de otro prefijo no se tocan.
