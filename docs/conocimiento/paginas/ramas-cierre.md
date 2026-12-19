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
- Una rama está **integrada** solo si consta en el registro `tmp_codex/ramas-integradas.jsonl` del principal con su punta
  actual (lo escribe `integrar`; `ramas.mjs marcar <rama>` para lo integrado a mano) o si `git merge-tree --write-tree main <rama>`
  da el árbol de main. **`git cherry` ya no decide**: no ve los merges (un merge con trabajo propio se perdería) y da «-» por lo
  integrado y luego revertido. Un conflicto, un árbol distinto (retoques posteriores, un revert) o un fallo la dejan abierta:
  entonces solo la cierra `marcar` (Dirección sabe que está dentro) o la disposición. El registro manda sobre merge-tree.
  Si la rama avanzó tras registrarse, el registro ya no la cubre.
- `node herramientas/ramas.mjs estado`: por worktree, lo que lo retiene (commits sin integrar, cambios sin comitear, ignorados
  que no se regeneran, `.lanzar.lock`, proceso con su cwd dentro, actividad en los últimos 120 min, HEAD suelto, `git worktree lock`).
  Si no se puede listar los procesos (`lsof`), no se cierra. Regenerables: `node_modules/`, `coverage/`, `reports/`,
  `.stryker-tmp/`, `graphify-out/`, `.next/`, `.cache/`, `*.tsbuildinfo`, `next-env.d.ts`, `.projectmem/summary.md`.
  Un ignorado idéntico al del principal (p. ej. `.env.local` copiado) no cuenta. Un `.env*` cuenta **en cualquier ruta**, también dentro
  de un directorio regenerable (salvo plantillas `.example`, `.sample`, `.template`, `.dist` y lo que haya en `tmp_codex/`, que se archiva).
  Lo que `git update-index --assume-unchanged` o `--skip-worktree` esconde a `git status` cuenta como cambio sin comitear (`git ls-files -v`).
- `node herramientas/ramas.mjs cerrar [--aplicar]`: sin `--aplicar` solo dice qué haría y no escribe nada. Con él, por rama cerrable:
  1. etiqueta `archivo/<rama>` en su punta (**siempre**, también las ramas sin worktree; con sufijo `-2` si ya hay otra en otra punta);
  2. eventos propios (los que main no tiene por `id` ni por `summary`+`type`) a `tmp_codex/archivo-worktrees/<slug>/events-propios.jsonl`
     del checkout principal (sin duplicar; `pjm` no tiene importación y `events.jsonl` no se edita a mano);
  3. `tmp_codex/` a `<slug>.tgz` (si existe, `<slug>.2.tgz`; se lee con `tar -tzf` antes de seguir);
  4. `git worktree remove` sin `--force`;
  5. `git update-ref -d refs/heads/<rama> <sha evaluado>`: solo borra si la punta no se movió, y se niega si la rama tiene un worktree
     (a diferencia de `branch -D`, `update-ref` no lo mira). Recuperar una rama borrada: `git branch <rama> archivo/<rama>`.
  Un fallo en una rama no detiene las demás ni pierde nada: cada paso se puede repetir. Un cerrojo en el directorio común de git
  (el mismo con PID y tomas anunciadas que usa integrar) evita dos cierres a la vez, también con un cerrojo huérfano, y no actúa
  si hay una integración en curso.
- **Informe**: `--informe` añade una línea JSON con fecha a `tmp_codex/ramas-cierre-informe.jsonl` (nunca sobrescribe): rama, sha,
  etiqueta y tgz de lo cerrado, fallos y número de abiertas. El texto de `cerrar` también imprime rama y sha.
- **Disposición de Dirección**: `tmp_codex/ramas-disposicion.json` del principal, `{"claude/x": "descartada"}` o
  `{"claude/x": {"estado": "aparcada", "motivo": "…"}}`. Esas ramas se cierran aunque su árbol no esté en main (solo la
  disposición salva eso); los cambios sin comitear, el lock y el uso las siguen reteniendo.
- `node herramientas/ramas.mjs integrar <rama>`: desde el principal, en main y limpio, cherry-pick de lo pendiente y cierre de la
  rama en la misma orden. Se niega antes de tocar main si la rama tiene merges propios sin integrar (hay que aplicarlos a mano). Si tras
  aplicar el árbol de la rama sigue sin estar en main (p. ej. integrada y revertida), deja lo aplicado, avisa y **no** registra ni cierra.
  Con conflicto aborta y main queda intacta. No empuja ni verifica.
- **Automático, con interruptor**: el gancho `inicio` solo lanza el barrido si existe `tmp_codex/ramas-auto.on` en el principal
  (lo crea o borra Dirección; sin él, nada, ni siquiera el informe). Lanza `ramas.mjs cerrar --aplicar --informe --raiz <principal>`
  aparte (una vez cada 10 min como mucho, con un manejador de `error` para que un fallo del spawn no tumbe el gancho). La raíz
  viaja siempre como `--raiz`: el cierre nunca la deduce del cwd que herede. Le pasa `--sesion` con las rutas de la sesión (este
  checkout, `CLAUDE_PROJECT_DIR`, el cwd del evento y el del gancho): su worktree no se cierra aunque ningún proceso lo tenga de cwd.
  Dirección lo ejecuta además tras cada integración.
- **Las pruebas nunca tocan el repo real** (19/12): un mutante de Stryker que quitó las opciones del `spawn` de `lanzarCierre`
  hizo que una prueba lanzara un `cerrar --aplicar` real con el cwd heredado (un sandbox dentro de este worktree) y cerró 79 ramas
  a las 03:31 CET. Ahora `ramas.test.mjs` hace `process.chdir` a un directorio temporal sin repo antes de todo, las raíces se inyectan
  siempre y una prueba lo comprueba.
- Ramas sin worktree: las `claude/*` y `codex/*` ya integradas (por registro o árbol) se borran igual, con su etiqueta; las de la
  disposición también. Las pendientes y las de otro prefijo no se tocan.
